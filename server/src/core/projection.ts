import type { Pool } from "pg";
import { onImporterSide } from "@core/policy";
import { nameGoods, partiesOf } from "@core/engine";
import { seesDoc, viewFor } from "@core/view";
import { VERSION } from "@core/seed";
import type { Doc, KybAlert, Org, Person, Shipment, State, Ws } from "@core/types";
import { snapshot, type Q } from "../db/q";
import { annotate, REAL_DESK, realSince, shared } from "./world";
import { benchmarksFor } from "../reference/comtrade";
import { regulationState } from "../regulation/watch";
import { screeningState } from "../screening/screening";
import { latestRates } from "../reference/fx";
import { COLL, DECLARED, emptyState } from "./rows";

// What one viewer sees, in the State shape the screens read (docs/architecture/ARCHITECTURE.md §5). Everything is
// scoped in SQL by the viewer's company, workspace and post; what is left is trimmed of what other companies keep to
// themselves (their people's e-mail addresses, request links they didn't send), and of the documents the importer
// hasn't released to the viewer (docs/adr/0014).

export type Viewer =
  | { kind: "seat"; ws: Ws; org: string; person: string; post?: string }
  | { kind: "link"; org: string; shipment: string; request: string };

type Row = { id: string; data: unknown };

async function rows<T>(q: Q, table: string, where: string, params: unknown[], extra = ""): Promise<T[]> {
  const who = table === "orgs" || table === "people";
  const r = await q.query<Row & { created_at?: Date; kind?: Org["kind"] }>(
    `select id, data${who ? ", created_at" : ""}${table === "people" ? ", (select kind from orgs o where o.id = people.org) as kind" : ""} from ${table} where ${where} ${extra}`, params);
  // a company or officer of the workflow simulation, as the rules see it (core/world.ts)
  return r.rows.map((x) => (who ? annotate(table as "orgs" | "people", x.data as Org, x.created_at, x.kind) : x.data) as T);
}

/** The world a viewer works in (core/world.ts): the workflow simulation's, or the real one; null outside a sandbox. */
async function worldOf(q: Q, v: Viewer): Promise<boolean | null> {
  if (!realSince()) return null;
  const org = (await rows<Org>(q, "orgs", "id = $1", [v.org]))[0];
  if (org?.sim) return true;
  if (v.kind !== "seat" || !shared(org)) return false;
  return !!(await rows<Person>(q, "people", "id = $1", [v.person]))[0]?.sim;
}

const RECENT = { notices: 300, messages: 1000, mails: 500, audit: 1000 };

/**
 * The files a viewer's state carries: the ones still moving, and the ones finished (declared or cancelled) within the
 * last 90 days. Older ones come when asked for: a file opened by its address, or the whole history. So a company's,
 * a post's or Sila's years of files never load at once.
 */
const CURRENT = `((not cancelled and decl_state not in ${DECLARED}) or updated_at > now() - interval '90 days')`;
export type Reach = { files?: string[]; history?: boolean };

/** One viewer's state, read in one snapshot so that no command shows half done (`q` for a caller already in one). */
export async function projection(pool: Pool | Q, v: Viewer, reach: Reach = {}): Promise<State> {
  return "connect" in pool ? snapshot(pool as Pool, (q) => project(q, v, reach)) : project(pool, v, reach);
}

/** How many of the viewer's files the state leaves out (finished more than 90 days ago, not asked for). */
export async function olderFiles(pool: Pool, v: Viewer): Promise<number> {
  if (v.kind === "link") return 0;
  const [where, params] = scopeOf(v);
  return Number((await pool.query<{ n: string }>(`select count(*) as n from shipments where (${where}) and not ${CURRENT}`, params)).rows[0].n);
}

/** Which integrity briefs a viewer may read, as a where clause and its parameters (none: null). */
export async function briefsSeen(q: Q, v: Viewer): Promise<[string, unknown[]] | null> {
  if (v.kind !== "seat") return null;
  if (v.ws === "admin") return ["true", []];
  if (v.ws !== "customs") return null;
  // the briefs are the real world's: made from its files for its heads (ops/briefs.ts)
  const head = (await q.query(`select 1 from people where id = $1 and (data->>'admin')::boolean and data->>'left' is null and ${REAL_DESK()}`, [v.person])).rowCount;
  return head ? ["$1::text is null or post = $1", [v.post ?? null]] : null;
}

/** Which files a viewer may read at all, as a where clause and its parameters. */
function scopeOf(v: Viewer): [string, unknown[]] {
  if (v.kind === "link") return ["id = $1", [v.shipment]];
  if (v.ws === "admin") return ["true", []];
  if (v.ws === "customs") return ["shared and ($1::text is null or post = $1)", [v.post ?? null]];
  if (v.ws === "agency") return ["$1 = any(agency_orgs) and shared and not cancelled", [v.org]];
  return ["$1 = any(parties)", [v.org]];
}

async function project(q: Q, v: Viewer, reach: Reach = {}): Promise<State> {
  const st = emptyState("2026-01-01T00:00:00.000Z");
  st.v = VERSION;
  st.rules = await rows(q, "rules", "true", []);
  st.measures = await rows(q, "measures", "true", []);
  for (const r of (await q.query<Row>("select id, data from posts")).rows) st.posts[r.id] = r.data as State["posts"][string];

  const admin = v.kind === "seat" && v.ws === "admin";
  // the files: the ones the viewer may read, current unless the history or particular files were asked for
  const [scope, params] = scopeOf(v);
  const reach_ = v.kind === "link" || reach.history ? "" : ` and (${CURRENT} or id = any($${params.length + 1}))`;
  let files: Shipment[] = await rows(q, "shipments", `(${scope})${reach_}`, reach_ ? [...params, reach.files ?? []] : params, "order by opened_at desc");
  // the workflow simulation and the real world don't see each other: customs and the agencies see their own world's files
  const sim = admin ? null : await worldOf(q, v);
  // the workflow simulation's settings for a post are its own world's (core/world.ts)
  if (!admin && sim !== true) for (const c of Object.values(st.posts)) delete c.sim;
  if (sim !== null && v.kind === "seat" && (v.ws === "customs" || v.ws === "agency")) {
    const imps = (await rows<Org>(q, "orgs", "id = any($1)", [[...new Set(files.map((s) => s.importer))]]));
    const simImporter = new Set(imps.filter((o) => o.sim).map((o) => o.id));
    files = files.filter((s) => simImporter.has(s.importer) === sim);
  }
  st.shipments = files;
  const ids = files.map((s) => s.id);
  const byId = new Map(files.map((s) => [s.id, s]));

  // documents on them, and the company papers and appointments they point at
  for (const d of await rows<State["docs"][string]>(q, "docs", "shipment = any($1)", [ids])) st.docs[d.id] = d;
  const refs = files.flatMap((s) => [...s.docs, ...s.checklist.map((i) => i.doc).filter((x): x is string => !!x)]).filter((d) => !st.docs[d]);

  st.requests = await rows(q, "requests", "shipment = any($1)", [ids]);
  st.reviews = await rows(q, "reviews", "shipment = any($1)", [ids]);
  st.bankSets = await rows(q, "bank_sets", "shipment = any($1)", [ids]);
  // what the regulation watcher found, and the sources it reads: Sila's to review (ADR 0016)
  // each month's integrity brief: the post's head's (the head of the pre-arrival desk: every post's), and Sila's
  const briefs = await briefsSeen(q, v);
  if (briefs) st.briefs = await rows(q, "briefs", briefs[0], briefs[1], "order by id desc");
  if (admin) {
    st.regChanges = await rows(q, "reg_changes", "true", [], "order by at desc limit 500");
    st.regulation = await regulationState(q);
  }

  if (v.kind === "seat") {
    st.mandates = admin ? await rows(q, "mandates", "true", []) : await rows(q, "mandates", "importer = $1 or broker = $1", [v.org]);
    st.verifications = admin ? await rows(q, "verifications", "org not in (select id from orgs where data->'removed' is not null)", []) : (await rows<State["verifications"][number]>(q, "verifications", "org = $1", [v.org])).map((x) => ({
      ...x, evidence: x.evidence.map((e) => (e.label.en === "Sanctions lists" && e.ok === false ? { ...e, note: POSSIBLE } : e)),
    }));
    st.notices = await rows(q, "notices", "org = $1 and ws = $2 and (person is null or person = $3) and (post is null or $4::text is null or post = $4)", [v.org, v.ws, v.person, v.post ?? null], `order by at desc limit ${RECENT.notices}`);
    st.messages = await rows(q, "messages", "from_org = $1 or to_org = $1", [v.org], `order by at desc limit ${RECENT.messages}`);
    // the e-mails Sila sent this company; what it sent another company (a request, a message's copy) is theirs alone
    st.mails = admin ? await rows(q, "mails", "true", [], `order by at desc limit ${RECENT.mails}`) : await rows(q, "mails", "to_org = $1", [v.org], `order by at desc limit ${RECENT.mails}`);
    st.audit = admin ? await rows(q, "audit", "true", [], `order by at desc limit ${RECENT.audit}`)
      : v.ws === "customs" ? await rows(q, "audit", "ws = 'customs' and ($1::text is null or post = $1)", [v.post ?? null], `order by at desc limit ${RECENT.audit}`)
        : await rows(q, "audit", "org = $1", [v.org], "order by at desc limit 300");
  } else {
    st.messages = await rows(q, "messages", "shipment = $1 and (from_org = $2 or to_org = $2)", [v.shipment, v.org], `order by at desc limit ${RECENT.messages}`);
  }
  // a broker's requests: what each shipment an appointment it hasn't answered was signed for is, and from whom
  if (v.kind === "seat" && v.ws === "broker") {
    const asking = st.mandates.filter((m) => m.broker === v.org && m.state === "requested").map((m) => m.importer);
    if (asking.length) st.asked = (await rows<Shipment>(q, "shipments", "importer = any($1) and data->>'awaitingBroker' = $2 and not cancelled", [asking, v.org]))
      .filter((s) => !s.broker).map((s) => ({ id: s.id, importer: s.importer, exporter: s.exporter, goods: s.goods, mode: s.mode, post: s.post, eta: s.eta }));
  }
  // the papers the files use, and the viewer's own (a broker sees its clients')
  const clients = st.mandates.filter((m) => m.state === "active" && v.kind === "seat" && m.broker === v.org).map((m) => m.importer);
  const paperOrgs = [...new Set([...files.map((s) => s.importer), ...(v.kind === "seat" ? [v.org] : []), ...clients])];
  st.papers = admin ? await rows(q, "papers", "true", []) : await rows(q, "papers", "org = any($1)", [paperOrgs]);
  const more = [...refs, ...st.papers.map((p) => p.doc), ...st.mandates.map((m) => m.doc).filter((x): x is string => !!x)].filter((d) => !st.docs[d]);
  if (more.length) for (const d of await rows<State["docs"][string]>(q, "docs", "id = any($1)", [[...new Set(more)]])) st.docs[d.id] = d;
  // eBLs received from other platforms that their holder hasn't attached to a file yet
  if (v.kind === "seat" && (v.ws === "trade" || v.ws === "broker")) for (const d of await rows<State["docs"][string]>(q, "docs", "shipment is null and type = 'EBL' and data->'ebl'->>'holder' = $1", [v.org])) st.docs[d.id] = d;

  // the companies: the directory (everyone who isn't a trader or a bank, nor removed), and every trader and bank the viewer deals with
  // (a bank is named by the importer that shared a file with it, its contact with it). A brokerage someone invited that
  // hasn't registered is that someone's contact, not the directory's: only those who deal with it see it.
  const traders = new Set<string>([
    ...files.flatMap((s) => [s.importer, s.exporter, s.forwarder, s.agent, s.broker, s.line, s.createdBy, s.bl?.issuer, s.bl?.shipper, s.bl?.consignee, ...s.checklist.map((i) => i.owner), ...(s.releases ?? []).flatMap((r) => r.to)].filter((x): x is string => !!x)),
    ...st.mandates.flatMap((m) => [m.importer, m.broker]), ...st.messages.flatMap((m) => [m.from, m.to]), ...st.requests.flatMap((r) => [r.from, r.to]),
    ...Object.values(st.docs).flatMap((d) => [d.issuer, d.submittedBy, d.holder, d.consignee].filter((x): x is string => !!x)),
    ...st.verifications.map((x) => x.org), ...(st.asked ?? []).map((x) => x.exporter), v.org,
  ]);
  const orgs = admin ? await rows<Org>(q, "orgs", "true", []) : await rows<Org>(q, "orgs", "(kind not in ('trading', 'bank') and not (kind = 'broker' and coalesce((data->>'member')::boolean, false) = false) and data->'removed' is null) or id = any($1)", [[...traders]]);
  // the directory of the viewer's own world (a government body is in both); those it deals with are its world's anyway
  for (const o of orgs) if (admin || sim === null || traders.has(o.id) || shared(o) || !!o.sim === sim) st.orgs[o.id] = admin ? o : withoutMatches(o, v.org);
  // an importer's earlier products, for the agencies' first-import rule, without showing them the files
  if (v.kind === "seat" && v.ws === "agency") {
    const imps = [...new Set(files.map((s) => s.importer))];
    const r = await q.query<{ importer: string; hs: string[] }>(
      `select importer, array_agg(distinct substr(l->>'hs', 1, 6)) as hs from shipments, jsonb_array_elements(data->'lines') l where decl_state in ${DECLARED} and importer = any($1) group by importer`, [imps]);
    for (const x of r.rows) if (st.orgs[x.importer]) st.orgs[x.importer] = { ...st.orgs[x.importer], imported: [...new Set([...(st.orgs[x.importer].imported ?? []), ...x.hs])] };
  }

  const people = admin ? await rows<Person>(q, "people", "true", []) : await rows<Person>(q, "people", "org = any($1)", [Object.keys(st.orgs)]);
  // the companies the viewer works with: on its shipments, or under an appointment. Their people's work addresses are
  // the viewer's to see (who Sila writes to there); a government body's officers, and anyone else's, are not
  const partners = new Set([...files.flatMap((s) => [...partiesOf(s), s.line, s.awaitingBroker]), ...st.mandates.flatMap((m) => [m.importer, m.broker])]
    .filter((x): x is string => !!x && x !== v.org && !shared(st.orgs[x])));
  for (const p of people) {
    // a government body's officers of the other world stay out of sight, the viewer's own colleagues included
    if (!admin && sim !== null && shared(st.orgs[p.org]) && st.orgs[p.org]?.kind !== "operator" && !!p.sim !== sim) continue;
    st.people[p.id] = admin || p.org === v.org ? p : { ...p, email: partners.has(p.org) ? p.email : "", digest: undefined, checking: undefined, invited: undefined };
  }
  // and so are the measures its agencies' officers added
  const simPerson = new Map(people.map((p) => [p.id, !!p.sim] as const));
  if (!admin && sim !== null) st.measures = (st.measures ?? []).filter((m) => (m.sim ?? simPerson.get(m.by) ?? false) === sim);

  // customs and the agencies are in both worlds: what reached them from the other one stays out of sight
  if (!admin && sim !== null && v.kind === "seat" && (v.ws === "customs" || v.ws === "agency")) await ownWorldOnly(q, st, v.org, sim);
  // a body's log lists what its own people did there (and what Sila did for it), not someone no longer on its roll
  if (!admin && v.kind === "seat" && (v.ws === "customs" || v.ws === "agency")) {
    const names = people.filter((p) => p.org === v.org).map((p) => `${p.name.en} (`);
    st.audit = st.audit.filter((e) => !e.who.en.includes(" (") || names.some((x) => e.who.en.startsWith(x)));
  }
  // a request link is between the company that sent it and the one it is for: nobody else on the file holds it
  st.requests = st.requests.map((r) => (admin || r.from === v.org || r.to === v.org ? r : { ...r, token: "" }));
  // UN Comtrade's benchmarks for the products and origins on the goods lines in view
  const keys = new Set<string>();
  for (const l of [...st.shipments.flatMap((s) => s.lines ?? []), ...Object.values(st.docs).flatMap((d) => d.lines ?? [])]) {
    const hs = String(l.hs ?? "").replace(/\D/g, "");
    if (hs.length >= 6 && /^[A-Za-z]{2}$/.test(l.origin ?? "")) keys.add(`${hs.slice(0, 6)}-${l.origin.toUpperCase()}`);
  }
  st.benchmarks = await benchmarksFor(q, [...keys]);
  // the sanctions lists as last checked, and when the companies in view were last screened against them
  st.screening = await screeningState(q, Object.keys(st.orgs));
  // the Central Bank of Kuwait's rates the estimates convert with, so the browser's match the server's
  st.fx = await latestRates(q);
  // a document set is its maker's and the importer's side's, and the bank's it was presented to
  st.bankSets = st.bankSets!.filter((x) => { const s = byId.get(x.shipment); return admin || x.org === v.org || x.to === v.org || (s && onImporterSide(s, v.org)); });
  // each file's goods named as Sila names them now, from its tariff lines and invoice (not as when it was opened)
  for (const s of st.shipments) nameGoods(st, s);
  return viewFor(st, v.org);
}

/**
 * At customs or an agency, the records of the viewer's own world only (docs/adr/0017): a notice, an e-mail or a message
 * about a file goes by the file's world (its importer's); one for a person by theirs; a line of the log by who did it
 * (marked when it was written, or, written before that, by the officer it names). What belongs to neither stays.
 */
async function ownWorldOnly(q: Q, st: State, org: string, sim: boolean) {
  const idOf = (href?: string) => href?.match(/[?&]id=([^&]+)/)?.[1];
  const ids = [...new Set([...st.notices.map((n) => n.file ?? idOf(n.href)), ...st.mails.map((m) => m.shipment), ...st.messages.map((m) => m.shipment)].filter((x): x is string => !!x))];
  const files = new Map<string, boolean>();
  if (ids.length) for (const r of (await q.query<{ id: string; data: Org; created_at: Date }>("select s.id, o.data, o.created_at from shipments s join orgs o on o.id = s.importer where s.id = any($1)", [ids])).rows)
    files.set(r.id, !!annotate("orgs", r.data, r.created_at).sim);
  const officers = await rows<Person>(q, "people", "org = $1", [org]);
  const people = new Map(officers.map((p) => [p.id, !!p.sim] as const));
  const named = officers.map((p) => [`${p.name.en} (`, !!p.sim] as const);
  const mine = (w: boolean | undefined) => w === undefined || w === sim;
  st.notices = st.notices.filter((n) => mine(n.sim ? true : files.get(n.file ?? idOf(n.href) ?? "") ?? (n.person ? people.get(n.person) : undefined)));
  st.mails = st.mails.filter((m) => mine(m.person && people.has(m.person) ? people.get(m.person) : m.shipment ? files.get(m.shipment) : undefined));
  st.messages = st.messages.filter((m) => {
    const other = st.orgs[m.from === org ? m.to : m.from];
    return m.shipment ? mine(files.get(m.shipment)) : !!other && mine(shared(other) ? undefined : !!other.sim);
  });
  st.audit = st.audit.filter((e) => mine(e.sim ? true : named.find(([n]) => e.who.en.startsWith(n))?.[1]));
}

/**
 * A possible sanctions match is not a finding: who it might be, on which list, is for Sila's reviewers. Everyone else
 * (the company itself included) sees that screening found a possible match, and its status.
 */
const POSSIBLE = { en: "Possible match with a name on a sanctions list", ar: "تطابق محتمل مع اسم في قائمة عقوبات" };
function withoutMatches(o: Org, viewer: string): Org {
  // due diligence's findings and the risk they make are for Sila's reviewers only (docs/adr/0021)
  if (o.dd) { o = { ...o }; delete o.dd; }
  // who else Sila told of a refused application is Sila's to know
  if (o.kyb?.refused && (o.kyb.refused.told || o.kyb.refused.importers)) o = { ...o, kyb: { ...o.kyb, refused: { ...o.kyb.refused, told: undefined, importers: undefined } } };
  // a supplier's refused consignments: each agency reads its own refusals (its risk rule needs no one else's); the
  // supplier reads its own without the buyers' files; nobody reads another buyer's
  if (o.refused?.length) o = { ...o, refused: viewer === o.id ? o.refused.map(({ file: _file, ...r }) => r) : o.refused.filter((r) => r.org === viewer) };
  const trim = (a: KybAlert): KybAlert => (a.kind === "sanctions" ? { ...a, text: POSSIBLE, matches: undefined, ...(a.decided ? { decided: { ...a.decided, note: "" } } : {}) } : a);
  if (!o.kyb?.alerts.some((a) => a.kind === "sanctions") && !o.alerts?.length) return o;
  return { ...o, ...(o.kyb ? { kyb: { ...o.kyb, alerts: o.kyb.alerts.map(trim) } } : {}), ...(o.alerts ? { alerts: o.alerts.map(trim) } : {}) };
}

/**
 * Can this viewer see the document that carries an uploaded file? Its uploader can; anyone else where they see a file
 * that carries the document and the document is released to them (docs/adr/0014), or, for a company paper, where it
 * is their own or their client's under an appointment.
 */
export async function seesBlob(pool: Pool, v: Viewer, sha256: string, uploader: string): Promise<boolean> {
  const { rows } = await pool.query<{ id: string; shipment: string | null; by: string | null; data: Doc }>("select id, shipment, submitted_by as by, data from docs where blob = $1", [sha256]);
  const mine = await pool.query("select 1 from blob_uploads where sha256 = $1 and by = $2 union all select 1 from blobs where sha256 = $1 and created_by = $2 limit 1", [sha256, uploader]);
  if (mine.rowCount) return true;
  if (v.kind === "seat" && v.ws === "admin") return rows.length > 0;
  const org = (await pool.query<{ data: Org }>("select data from orgs where id = $1", [v.org])).rows[0]?.data;
  for (const r of rows) {
    if (!r.shipment && r.by === v.org) return true;
    if (!r.shipment && v.kind === "seat" && v.ws === "broker" && (await pool.query("select 1 from mandates where importer = $1 and broker = $2 and state = 'active'", [r.by, v.org])).rowCount) return true;
    // the files that carry it, as far as this viewer sees them
    const on = r.shipment ? "id = $1" : "data->'docs' @> jsonb_build_array($1::text)";
    const key = r.shipment ?? r.id;
    const files = v.kind === "link"
      ? await pool.query<{ data: Shipment }>(`select data from shipments where id = $2 and ${on}`, [key, v.shipment])
      : await pool.query<{ data: Shipment }>(`select data from shipments where ${on} and ${v.ws === "customs" ? "shared and ($2::text is null or post = $2)" : v.ws === "agency" ? "$2 = any(agency_orgs) and shared" : "$2 = any(parties)"}`, [key, v.ws === "customs" ? v.post ?? null : v.org]);
    for (const { data: s } of files.rows) {
      const mandates = (await pool.query<{ data: State["mandates"][number] }>("select data from mandates where importer = $1 and broker = $2", [s.importer, v.org])).rows.map((x) => x.data);
      if (seesDoc({ docs: { [r.id]: r.data }, orgs: org ? { [org.id]: org } : {}, mandates }, s, v.org, r.id)) return true;
    }
  }
  return false;
}

export const tableOf = (k: keyof State) => COLL[k].table;
