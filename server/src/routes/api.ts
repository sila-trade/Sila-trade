import { createHash } from "node:crypto";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { lineOf } from "@core/tariff";
import { hit, LIMITS } from "../auth/ratelimit";
import type { Config } from "../config";
import { execute, HttpError, parseArgs } from "../core/execute";
import { isSigned } from "../core/registry";
import { briefsSeen, olderFiles, projection, seesBlob, type Viewer } from "../core/projection";
import type { Brief } from "@core/types";
import { readBlob, storeBlob } from "../core/blobs";
import { bankSetPdf } from "../pdf/bank-set";
import { filingPdf } from "../pdf/filing";
import { sealFrom } from "../pdf/seal";
import { reportIdOf } from "@core/filing";
import { sendError, who, type Who } from "../http/caller";
import { sniff } from "../lib/sniff";
import { activePdf, clamScan } from "../lib/scan";
import type { Bus } from "../http/bus";
import { awake } from "../ops/idle";
import { createAuthToken } from "../auth/tokens";
import { PDFDocument } from "pdf-lib";

// The product's API: the viewer's state, every change as a command, live notice of changes, uploads, and Kuwait's
// tariff for look-ups.

const MAX_UPLOAD = 25 * 1024 * 1024;
export function apiRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus, interop = false) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>, opts: { bodyLimit?: number } = {}) =>
    app.route({ method, url, ...opts, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const uploader = (w: Who) => (w.kind === "seat" ? `user:${w.session.userId}` : `link:${w.requestId}`);
  // Sila's seal on the PDFs it makes, when a key and certificate are set (SEAL_KEY, SEAL_CERT); without, unsealed
  const seal = sealFrom(config);

  // the database is asked only while Sila is awake: the host's checks every few seconds don't keep it from sleeping
  route("GET", "/api/health", async () => {
    if (awake()) await pool.query("select 1");
    return { ok: true };
  });
  // temporary: how the host's proxies forward the client's address (removed once TRUST_PROXY is set from it)
  route("GET", "/api/health/forwarded", async (req) => {
    const h = (n: string) => (typeof req.headers[n] === "string" ? (req.headers[n] as string).slice(0, 300) : null);
    return { ip: req.ip, ips: req.ips?.slice(0, 8), socket: req.socket.remoteAddress ?? null, xff: h("x-forwarded-for"), cf: h("cf-connecting-ip"), tci: h("true-client-ip"), xri: h("x-real-ip") };
  });

  // the viewer's state: its current files, plus particular older ones (?files=a,b) or the whole history (?history=1)
  route("GET", "/api/state", async (req, reply) => {
    const w = await who(pool, config, req);
    const q = z.object({ files: z.string().max(2000).optional(), history: z.enum(["1"]).optional() }).safeParse(req.query);
    const files = (q.success ? q.data.files ?? "" : "").split(",").map((x) => x.trim()).filter((x) => /^[A-Za-z0-9-]{1,40}$/.test(x)).slice(0, 100);
    const history = q.success && q.data.history === "1";
    const st = await projection(pool, w.viewer, { files, history });
    reply.header("cache-control", "no-store");
    return {
      state: st, viewer: w.viewer, older: history ? 0 : await olderFiles(pool, w.viewer),
      me: w.kind === "seat" ? { org: w.org.id, person: w.person.id } : { org: w.caller.actor.org, person: w.caller.actor.person },
    };
  });

  route("POST", "/api/commands/:name", async (req) => {
    const w = await who(pool, config, req, { write: true });
    if (!(await hit(pool, LIMITS.commands(uploader(w))))) throw new HttpError(429, "too_many_attempts");
    const b = z.object({ args: z.array(z.unknown()).max(12), key: z.string().min(8).max(100), signature: z.string().uuid().optional() }).safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid", "body is { args: [...], key, signature? }");
    const { name, args } = parseArgs((req.params as { name: string }).name, b.data.args, w.caller);
    // an uploaded file named in a command must be one this caller uploaded
    if (name === "submitDocument" || name === "addDocument" || name === "renewPaper" || name === "addPaper" || name === "giveKyb") {
      // the file's place among the arguments (a supplier's verification carries its bank's letter too)
      const at = name === "submitDocument" || name === "addDocument" ? [2] : name === "giveKyb" ? [1, 2] : [1];
      for (const f of at.map((i) => args[i] as { sha256?: string } | undefined)) if (f?.sha256) {
        const r = await pool.query("select 1 from blob_uploads where sha256 = $1 and by = $2 union all select 1 from blobs where sha256 = $1 and created_by = $2 limit 1", [f.sha256, uploader(w)]);
        if (!r.rowCount) throw new HttpError(422, "unknown_file");
      }
    }
    // an eBL goes only to a platform (or a carrier) Sila is connected to
    if (name === "sendEblAway" || name === "surrenderElsewhere") {
      const platform = name === "sendEblAway" ? (args[2] as { platform: string }).platform.toUpperCase()
        : (await pool.query<{ p: string }>("select data->'ebl'->'dcsa'->'carrier'->>'platform' as p from docs where id = $1", [args[1]])).rows[0]?.p;
      const ok = interop && platform && (await pool.query("select 1 from dcsa_partners where kind = 'platform' and platform = $1 and base_url is not null and outbound_sealed is not null", [platform])).rowCount;
      if (!ok) throw new HttpError(422, "unknown_platform", "Sila isn't connected to that platform");
    }
    if (name === "askSurrender") {
      const ok = interop && (await pool.query("select 1 from docs d join dcsa_partners p on p.kind = 'carrier' and p.org = d.data->'ebl'->>'carrier' and p.base_url is not null and p.outbound_sealed is not null where d.id = $1", [args[1]])).rowCount;
      if (!ok) throw new HttpError(422, "unknown_carrier", "Sila can't reach this eBL's carrier");
    }
    // a consequential act goes only with the signature made for it
    if (isSigned(name) && !b.data.signature) throw new HttpError(428, "signature_required", "sign the act first");
    const out = await execute(pool, w.caller, name, args, b.data.key, { publicUrl: config.PUBLIC_URL, signature: isSigned(name) ? b.data.signature : undefined });
    if (out.changed && !out.quiet) bus.publish({ orgs: out.orgs, shipments: out.shipments });
    // a supplier verified from a link changed only the link's file: Sila carries where it stands to its other files
    if (name === "giveKyb" && w.caller.kind === "link" && out.changed && !out.replay) {
      const carried = await execute(pool, { kind: "system", actor: w.caller.actor }, "kybCarried", [w.caller.actor.org], `kyb-carried:${b.data.key}`, { publicUrl: config.PUBLIC_URL });
      if (carried.changed) bus.publish({ orgs: carried.orgs, shipments: carried.shipments });
    }
    if (out.mails.length || (["sendEblAway", "surrenderElsewhere", "askSurrender"].includes(name) && out.changed)) bus.wakeMailer();
    // what changed may be a party Sila checks (named, invited, its papers or details given): its checks run now
    if (out.changed && !out.replay) bus.wakeChecks();
    return { result: out.result, changed: out.changed, replay: !!out.replay };
  });

  // a company invited to register, its link for the inviter to pass on themselves (copied, or sent over WhatsApp):
  // the same one-time invitation Sila e-mails, while it waits; whoever registers from it still confirms their own e-mail
  route("POST", "/api/invitations/:org/link", async (req) => {
    const w = await who(pool, config, req, { write: true, link: false });
    if (w.kind !== "seat") throw new HttpError(403, "not_from_a_link");
    if (!(await hit(pool, LIMITS.commands(uploader(w))))) throw new HttpError(429, "too_many_attempts");
    const org = (req.params as { org: string }).org;
    const { rows } = await pool.query<{ email: string }>(
      `select o.email from orgs o join mandates m on m.data->>'state' = 'pending'
         and ((m.importer = o.id and m.broker = $2 and m.data->>'invitedBy' = $2) or (m.broker = o.id and m.importer = $2))
       where o.id = $1 and not o.member and o.email is not null limit 1`, [org, w.org.id]);
    if (!rows[0]) throw new HttpError(404, "not_found");
    const token = await createAuthToken(pool, "client-invite", { email: rows[0].email, data: { org } });
    return { url: `${config.PUBLIC_URL}/register/?invite=${encodeURIComponent(token)}` };
  });

  // live notice of changes: the screen refetches its state when something it shows changed
  route("GET", "/api/events", async (req, reply) => {
    const w = await who(pool, config, req);
    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive", "x-accel-buffering": "no" });
    res.write(": connected\n\n");
    const off = bus.subscribe(w.viewer, (e) => res.write(`event: changed\ndata: ${JSON.stringify(e)}\n\n`));
    const beat = setInterval(() => res.write(": beat\n\n"), 25_000);
    req.raw.on("close", () => { clearInterval(beat); off(); });
  });

  // ---------------------------------------------------------------- uploads

  app.addContentTypeParser(["application/pdf", "image/png", "image/jpeg", "image/tiff", "image/webp", "application/octet-stream"], { parseAs: "buffer", bodyLimit: MAX_UPLOAD }, (_req, body, done) => done(null, body));

  route("POST", "/api/blobs", async (req, reply) => {
    const w = await who(pool, config, req, { write: true });
    if (!(await hit(pool, LIMITS.upload(uploader(w))))) throw new HttpError(429, "too_many_attempts");
    const buf = req.body as Buffer;
    if (!Buffer.isBuffer(buf) || !buf.length) throw new HttpError(422, "empty_file");
    const mime = sniff(buf);
    if (!mime) throw new HttpError(415, "unsupported_file", "PDF, PNG, JPEG, TIFF or WebP");
    // a document is a page to read: one that runs code, starts a program or carries other files is refused
    if (mime === "application/pdf") {
      const active = await activePdf(buf);
      if (active.length) throw new HttpError(422, "active_content", `The PDF carries ${active.join(", ")}. Save it as a plain PDF (print to PDF) and upload that.`);
    }
    if (config.CLAMAV) {
      const [host, port] = config.CLAMAV.split(":");
      const v = await clamScan({ host, port: Number(port), timeoutMs: 15_000 }, buf).catch(() => null);
      if (!v) throw new HttpError(503, "scan_unavailable", "The file can't be scanned right now. Try again in a moment.");
      if (!v.clean) { req.log.warn({ signature: v.signature, by: uploader(w) }, "upload refused by the antivirus"); throw new HttpError(422, "infected", "The antivirus found something in this file; it wasn't kept."); }
    }
    const sha = createHash("sha256").update(buf).digest("hex");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const ins = await client.query("insert into blobs (sha256, size, mime, created_by) values ($1, $2, $3, $4) on conflict (sha256) do nothing", [sha, buf.length, mime, uploader(w)]);
      if (ins.rowCount) {
        const CHUNK = 512 * 1024;
        for (let i = 0, seq = 0; i < buf.length; i += CHUNK, seq++) await client.query("insert into blob_chunks (sha256, seq, bytes) values ($1, $2, $3)", [sha, seq, buf.subarray(i, i + CHUNK)]);
      } else {
        // the same bytes uploaded again by someone else: they may now name it too
        await client.query("update blobs set created_by = $2 where sha256 = $1 and created_by is distinct from $2 and not exists (select 1 from docs where blob = $1)", [sha, uploader(w)]);
      }
      // whoever uploads the same bytes again may name them too (the first uploader stays `created_by`)
      await client.query("insert into blob_uploads (sha256, by) values ($1, $2) on conflict do nothing", [sha, uploader(w)]);
      await client.query("COMMIT");
    } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
    reply.code(201);
    return { sha256: sha, size: buf.length, mime };
  }, { bodyLimit: MAX_UPLOAD });

  // a paper document photographed page by page (on a phone): its photos, uploaded each as above, joined into one PDF in
  // the order given, a page each at A4 width, kept as the document's file
  route("POST", "/api/blobs/pages", async (req, reply) => {
    const w = await who(pool, config, req, { write: true });
    if (!(await hit(pool, LIMITS.upload(uploader(w))))) throw new HttpError(429, "too_many_attempts");
    const b = z.object({ pages: z.array(z.string().regex(/^[0-9a-f]{64}$/)).min(2).max(30) }).safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid", "body is { pages: [sha256, ...] }, 2 to 30 photos");
    const pdf = await PDFDocument.create();
    for (const sha of b.data.pages) {
      if (!(await pool.query("select 1 from blob_uploads where sha256 = $1 and by = $2", [sha, uploader(w)])).rowCount) throw new HttpError(422, "unknown_file");
      const f = await readBlob(pool, sha);
      if (!f || (f.mime !== "image/jpeg" && f.mime !== "image/png")) throw new HttpError(415, "unsupported_file", "Photos as JPEG or PNG");
      const img = f.mime === "image/png" ? await pdf.embedPng(f.bytes) : await pdf.embedJpg(f.bytes);
      const h = (img.height * 595) / img.width;
      pdf.addPage([595, h]).drawImage(img, { x: 0, y: 0, width: 595, height: h });
    }
    const bytes = Buffer.from(await pdf.save());
    if (bytes.length > MAX_UPLOAD) throw new HttpError(413, "too_large", "The pages come to more than 25 MB together");
    const sha = createHash("sha256").update(bytes).digest("hex");
    await storeBlob(pool, sha, bytes, "application/pdf", uploader(w));
    reply.code(201);
    return { sha256: sha, size: bytes.length, mime: "application/pdf" };
  });

  route("GET", "/api/blobs/:sha", async (req, reply) => {
    const w = await who(pool, config, req);
    const sha = (req.params as { sha: string }).sha;
    if (!/^[0-9a-f]{64}$/.test(sha)) throw new HttpError(404, "not_found");
    if (!(await seesBlob(pool, w.viewer as Viewer, sha, uploader(w)))) throw new HttpError(404, "not_found");
    const meta = await pool.query<{ mime: string; size: number }>("select mime, size from blobs where sha256 = $1", [sha]);
    if (!meta.rows[0]) throw new HttpError(404, "not_found");
    const chunks = await pool.query<{ bytes: Buffer }>("select bytes from blob_chunks where sha256 = $1 order by seq", [sha]);
    reply.header("content-type", meta.rows[0].mime).header("cache-control", "private, max-age=86400, immutable").header("x-content-type-options", "nosniff").header("content-disposition", "inline");
    return Buffer.concat(chunks.rows.map((r) => r.bytes));
  });

  // a bank document set as one PDF, made by Sila from the documents' own files (server/src/pdf/bank-set.ts). Whoever
  // sees the set gets it; it is built from the whole set, so it is the same for everyone, kept once with its
  // fingerprint, and served as kept after
  route("GET", "/api/bank-sets/:id/pdf", async (req, reply) => {
    const w = await who(pool, config, req);
    const id = (req.params as { id: string }).id;
    if (!/^[A-Za-z0-9-]{1,60}$/.test(id)) throw new HttpError(404, "not_found");
    const at = (await pool.query<{ shipment: string }>("select shipment from bank_sets where id = $1", [id])).rows[0];
    if (!at) throw new HttpError(404, "not_found");
    const mine = (await projection(pool, w.viewer as Viewer, { files: [at.shipment] })).bankSets?.find((x) => x.id === id);
    if (!mine) throw new HttpError(404, "not_found");
    let sha = mine.pdf?.sha256;
    if (!sha) {
      const all = await projection(pool, { kind: "seat", ws: "admin", org: "sila", person: "system" }, { files: [at.shipment] });
      const set = all.bankSets!.find((x) => x.id === id)!;
      const made = await bankSetPdf(all, set, (h) => readBlob(pool, h), config.PUBLIC_URL, seal);
      const buf = Buffer.from(made.bytes);
      const h = createHash("sha256").update(buf).digest("hex");
      await storeBlob(pool, h, buf, "application/pdf", "sila");
      // a first request at the same moment may have kept its own: the set keeps one, and that one is served
      const out = await execute(pool, { kind: "system", actor: { org: "sila", person: "system" } }, "recordSetPdf", [at.shipment, id, { sha256: h, size: buf.length, pages: made.pages }], `set-pdf:${id}`, { publicUrl: config.PUBLIC_URL });
      sha = out.result as string;
      if (out.changed && !out.quiet) bus.publish({ orgs: out.orgs, shipments: out.shipments });
    }
    const file = await readBlob(pool, sha);
    if (!file) throw new HttpError(404, "not_found");
    reply.header("content-type", "application/pdf").header("content-disposition", `attachment; filename="${id}.pdf"`)
      .header("cache-control", "private, no-store").header("x-content-type-options", "nosniff").header("x-sila-sha256", sha);
    return file.bytes;
  });

  // the filing package the broker attaches in MicroClear, as one PDF made by Sila (server/src/pdf/filing.ts): for the
  // file's broker, built from the documents as the broker holds them, kept for the file's current check report
  route("GET", "/api/files/:id/package", async (req, reply) => {
    const w = await who(pool, config, req);
    const id = (req.params as { id: string }).id;
    if (!/^[A-Za-z0-9-]{1,40}$/.test(id)) throw new HttpError(404, "not_found");
    const v = w.viewer as Viewer;
    const seen = (await projection(pool, v, { files: [id] })).shipments.find((x) => x.id === id);
    const admin = v.kind === "seat" && v.ws === "admin";
    if (!seen?.broker || !(admin || (v.kind === "seat" && v.ws === "broker" && v.org === seen.broker))) throw new HttpError(404, "not_found");
    const held = await projection(pool, { kind: "seat", ws: "broker", org: seen.broker, person: v.kind === "seat" && !admin ? v.person : "system" }, { files: [id] });
    const s = held.shipments.find((x) => x.id === id)!;
    const report = reportIdOf(s);
    let sha = s.declaration.package?.report === report ? s.declaration.package.sha256 : undefined;
    if (!sha) {
      const made = await filingPdf(held, s, held.orgs[s.broker!], (h) => readBlob(pool, h), config.PUBLIC_URL, seal);
      const buf = Buffer.from(made.bytes);
      const h = createHash("sha256").update(buf).digest("hex");
      await storeBlob(pool, h, buf, "application/pdf", "sila");
      const out = await execute(pool, { kind: "system", actor: { org: "sila", person: "system" } }, "recordPackagePdf", [id, report, { sha256: h, size: buf.length, pages: made.pages }], `package-pdf:${id}:${report}`, { publicUrl: config.PUBLIC_URL });
      sha = out.result as string;
      if (out.changed && !out.quiet) bus.publish({ orgs: out.orgs, shipments: out.shipments });
    }
    const file = await readBlob(pool, sha);
    if (!file) throw new HttpError(404, "not_found");
    reply.header("content-type", "application/pdf").header("content-disposition", `attachment; filename="${report}.pdf"`)
      .header("cache-control", "private, no-store").header("x-content-type-options", "nosniff").header("x-sila-sha256", sha);
    return file.bytes;
  });

  // a post's integrity brief for a month, kept by Sila (server/src/ops/briefs.ts): for those whose state carries it
  route("GET", "/api/briefs/:id/pdf", async (req, reply) => {
    const w = await who(pool, config, req);
    const id = (req.params as { id: string }).id;
    if (!/^BRF-[A-Z]{2,20}-\d{4}-\d{2}$/.test(id)) throw new HttpError(404, "not_found");
    const seen = await briefsSeen(pool, w.viewer as Viewer);
    const brief = seen ? (await pool.query<{ data: Brief }>(`select data from briefs where id = $${seen[1].length + 1} and (${seen[0]})`, [...seen[1], id])).rows[0]?.data : undefined;
    const file = brief && await readBlob(pool, brief.pdf.sha256);
    if (!brief || !file) throw new HttpError(404, "not_found");
    reply.header("content-type", "application/pdf").header("content-disposition", `attachment; filename="${id}.pdf"`)
      .header("cache-control", "private, no-store").header("x-content-type-options", "nosniff").header("x-sila-sha256", brief.pdf.sha256);
    return file.bytes;
  });

  // ---------------------------------------------------------------- reference data

  // Kuwait's tariff is public data: anyone may look a line up, as often as a person typing would
  const looked = async (req: FastifyRequest) => { if (!(await hit(pool, LIMITS.tariff(req.ip)))) throw new HttpError(429, "too_many_attempts"); };

  route("GET", "/api/ref/tariff/:code", async (req) => {
    await looked(req);
    const code = (req.params as { code: string }).code.replace(/\D/g, "");
    const line = lineOf(code);
    if (!line) throw new HttpError(404, "not_in_the_tariff");
    return line;
  });

  route("GET", "/api/ref/tariff", async (req) => {
    await looked(req);
    const q = String((req.query as { q?: string }).q ?? "").trim().slice(0, 80);
    if (q.length < 2) return { lines: [] };
    const digits = q.replace(/\D/g, "");
    const { rows } = await pool.query<{ code: string; en: string; ar: string; rate: number | null; agencies: number[] }>(
      `select l.code, l.en, l.ar, l.rate, l.agencies from ref_tariff_lines l join ref_tariff_versions v on v.id = l.version and v.active
       where ($1 <> '' and l.code like $1 || '%') or l.en ilike '%' || $2 || '%' or l.ar like '%' || $2 || '%' order by l.code limit 50`, [digits, q]);
    return { lines: rows };
  });

  route("GET", "/api/ref/tariff-version", async () => {
    const { rows } = await pool.query("select id, checksum, source, lines, created_at as imported_at from ref_tariff_versions where active");
    return rows[0] ?? null;
  });
}
