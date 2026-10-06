import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { isHex32, verifyChain, type EventBody } from "@ledger/index";
import { hit, LIMITS } from "../auth/ratelimit";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";
import { buildBatch, listBatches, proofForEvent, proofsForFile } from "../ledger/batch";
import { checkLedger } from "../ledger/check";
import { anchoringFrom, anchorPending } from "../ledger/anchor";
import type { Viewer } from "../core/projection";
import type { ChainRecord, ChainRecords } from "@ledger/records";
import type { Org } from "@core/types";

// The evidence ledger over HTTP. Proofs and batches are public: whoever holds a file can check it without an account
// and without trusting Sila (research/23 §8.4); a proof names ids and hashes, never names or content. A file's whole
// history is for the file's own parties; the integrity check and building a batch on demand are Sila's.

export function ledgerRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const limited = async (req: FastifyRequest) => { if (!(await hit(pool, LIMITS.proof(req.ip)))) throw new HttpError(429, "too_many_attempts"); };
  const admin = async (req: FastifyRequest) => {
    const w = await who(pool, config, req, { write: req.method === "POST" });
    if (w.kind !== "seat" || w.viewer.kind !== "seat" || w.viewer.ws !== "admin") throw new HttpError(403, "forbidden");
    return w;
  };

  /** Every event that records a file with this SHA-256, each with its Merkle proof once batched. */
  route("GET", "/api/ledger/proof", async (req) => {
    await limited(req);
    const file = String((req.query as { file?: string }).file ?? "").toLowerCase();
    if (!isHex32(file)) throw new HttpError(422, "invalid", "file is a SHA-256 in hex");
    return { file, proofs: await proofsForFile(pool, file) };
  });

  route("GET", "/api/ledger/event/:hash", async (req) => {
    await limited(req);
    const hash = (req.params as { hash: string }).hash;
    if (!isHex32(hash)) throw new HttpError(404, "not_found");
    const p = await proofForEvent(pool, hash);
    if (!p) throw new HttpError(404, "not_found");
    return p;
  });

  /** Where the anchors are, and a public node to ask about them without going through Sila. */
  route("GET", "/api/ledger/chain", async () => ({
    chainId: config.ANCHOR_CHAIN_ID ?? null, contract: config.ANCHOR_CONTRACT ?? null,
    rpc: config.ANCHOR_PUBLIC_RPC_URL ?? null, explorer: config.ANCHOR_EXPLORER_URL ?? null,
  }));

  /** The batches, newest first: their roots, links and anchors. */
  route("GET", "/api/ledger/batches", async (req) => {
    await limited(req);
    const before = Number((req.query as { before?: string }).before) || undefined;
    return { batches: await listBatches(pool, before) };
  });

  /** Whether this viewer sees the file: one of its parties, the customs post or agency it is shared with, its link, or Sila. */
  async function seesFile(v: Viewer, id: string) {
    if (v.kind === "seat" && v.ws === "admin") return true;
    if (v.kind === "link") return v.shipment === id;
    const where = v.ws === "customs" ? "shared and ($2::text is null or post = $2)" : v.ws === "agency" ? "$2 = any(agency_orgs) and shared" : "$2 = any(parties)";
    return !!(await pool.query(`select 1 from shipments where id = $1 and ${where}`, [id, v.ws === "customs" ? v.post ?? null : v.org])).rowCount;
  }

  /**
   * A file's records on the public chain (docs/adr/0022), as far as this viewer is in them: the deliveries it sent or
   * received, each with its transaction, and the title moves of the file's eBLs, which every viewer of the file sees in
   * the file already. Sila sees them all.
   */
  route("GET", "/api/chain/file/:id", async (req) => {
    const id = (req.params as { id: string }).id;
    if (!/^[\w.-]{1,80}$/.test(id)) throw new HttpError(404, "not_found");
    const v = (await who(pool, config, req)).viewer;
    if (!(await seesFile(v, id))) throw new HttpError(404, "not_found");
    if (!config.CHAIN_DOCUMENTS) return { on: false, acts: [] } satisfies ChainRecords;
    const all = v.kind === "seat" && v.ws === "admin";
    type Row = { id: string; kind: string; from_org: string; state: string; tx: string | null; block: number | null; done_at: string | Date | null; created_at: string | Date;
      payload: { deliveries?: { doc: string; to: string; type: string }[]; move?: { kind: string; action?: string; key: string; by?: string; carrier?: string; to?: string } } };
    const rows = (await pool.query<Row>("select id, kind, from_org, state, tx, block, done_at, created_at, payload from chain_acts where shipment = $1 order by seq", [id])).rows;
    const at = (r: Row) => new Date(r.done_at ?? r.created_at).toISOString();
    const state = (r: Row) => (r.state === "done" ? "done" as const : "waiting" as const);
    const acts = rows.flatMap((r): ChainRecord[] => {
      if (r.kind === "title") {
        const m = r.payload.move!;
        return [{ kind: "title", doc: m.key.split(":")[0], action: m.kind === "move" ? m.action! : m.kind === "issue" ? "ISSUE" : "ARRIVE", by: m.by ?? m.carrier ?? r.from_org, to: m.to ?? null, state: state(r), tx: r.state === "done" ? r.tx : null, block: r.block, at: at(r) }];
      }
      const ds = (r.payload.deliveries ?? []).filter((d) => all || r.from_org === v.org || d.to === v.org);
      if (!ds.length) return [];
      return [{ kind: "delivery", from: r.from_org, docs: [...new Map(ds.map((d) => [d.doc, { doc: d.doc, type: d.type }])).values()], to: [...new Set(ds.map((d) => d.to))], state: state(r), tx: r.state === "done" ? r.tx : null, block: r.block, at: at(r) }];
    });
    const ids = [...new Set(acts.flatMap((a) => (a.kind === "title" ? [a.by, a.to] : [a.from, ...a.to])).filter((x): x is string => !!x))];
    const names = Object.fromEntries((await pool.query<{ id: string; short: Org["short"] }>("select id, data->'short' as short from orgs where id = any($1)", [ids])).rows.map((o) => [o.id, o.short]));
    const out: ChainRecords = { on: true, chainId: config.ANCHOR_CHAIN_ID ?? null, explorer: config.ANCHOR_EXPLORER_URL ?? null, documents: config.CHAIN_DOCUMENTS, titles: config.CHAIN_TITLES ?? null, names, acts };
    return out;
  });

  /** A file's (or company's) history, link by link, for its own parties and Sila. */
  route("GET", "/api/ledger/history/:chain", async (req) => {
    const chain = (req.params as { chain: string }).chain;
    const m = /^(file|org):([\w.-]{1,80})$/.exec(chain);
    if (!m) throw new HttpError(404, "not_found");
    const w = await who(pool, config, req);
    const v = w.viewer;
    let ok = v.kind === "seat" && v.ws === "admin";
    if (!ok && m[1] === "org") ok = v.org === m[2];
    if (!ok && m[1] === "file") ok = await seesFile(v, m[2]);
    if (!ok) throw new HttpError(404, "not_found");
    const events = (await pool.query<{ hash: string; body: EventBody; batch: number | null }>("select hash, body, batch from ledger_events where chain = $1 order by n", [chain])).rows;
    return { chain, events, verified: verifyChain(events) };
  });

  route("GET", "/api/ledger/check", async (req) => {
    await admin(req);
    const chain = (req.query as { chain?: string }).chain;
    return checkLedger(pool, chain ? { chain } : {});
  });

  route("POST", "/api/ledger/batch", async (req) => {
    await admin(req);
    return { batch: await buildBatch(pool) };
  });

  /** Anchor the built batches now, rather than at the next round. */
  route("POST", "/api/ledger/anchor", async (req) => {
    await admin(req);
    const a = anchoringFrom(config);
    if (!a) throw new HttpError(409, "anchoring_off", "anchoring isn't configured");
    return { anchored: await anchorPending(pool, a) };
  });
}
