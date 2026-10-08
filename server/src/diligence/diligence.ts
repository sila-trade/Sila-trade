import { createHash } from "node:crypto";
import type { Pool } from "pg";
import type { Diligenced } from "@core/actions";
import { DD_KINDS, domainOf, FREE_MAIL } from "@core/diligence";
import type { DdCheck, DdItem, Doc, DocType, Org } from "@core/types";
import { DOC } from "@core/catalog";
import { REAL_ORG } from "../core/world";
import type { Config } from "../config";
import { execute, type Caller } from "../core/execute";
import type { Change } from "../http/bus";
import { get as httpGet, type Getter } from "../lib/get";
import { lookUpLei, type LeiRecord } from "../registries/gleif";
import { arN } from "../../../web/src/lib/i18n";
import { fold, score, words } from "../screening/match";
import { screenNames } from "../screening/screening";
import { domainAge, domainExists, news, parents, peps, RESERVED, type Sources } from "./sources";

// Due diligence on every party, by one method (docs/adr/0021). When a party comes into play (a company registers, an
// importer names a supplier, a forwarder, a line or agent, a bank), and every DILIGENCE_EVERY_DAYS after, Sila checks
// the people who act for it against Wikidata's public office holders, looks it up at the Global LEI register with its
// parents (each screened against the sanctions lists), searches the news for it beside financial-crime terms, and reads
// its e-mail domain. What each check found goes to the party through the rules (`diligenced`); the risk follows from
// fixed rules (web/src/lib/sila/diligence.ts) and Sila's reviewer decides on every finding. Sanctions screening of the
// party and its people runs on its own, every day (screening.ts).

const SYSTEM: Caller = { kind: "system", actor: { org: "sila", person: "" } };
type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void };
const b = (en: string, ar: string) => ({ en, ar });

export type DiligenceCtx = { everyDays: number; retryHours: number; src: Sources };

/**
 * A public source asked again when it stumbles (the network, a busy answer, its own error): twice more, after 6 and then
 * 15 seconds, before the check says it couldn't be read. A shared host's address often shares a source's limit too.
 */
const patient = (get: Getter, pause: (ms: number) => Promise<void>): Getter => async (url, opts) => {
  for (let i = 0; ; i++) {
    const wait = i ? 15_000 : 6_000;
    try {
      const r = await get(url, opts);
      if ((r.status === 429 || r.status >= 500) && i < 2) { await pause(wait); continue; }
      return r;
    } catch (e) { if (i >= 2) throw e; await pause(wait); }
  }
};

export function diligenceFrom(config: Config, raw: Getter = httpGet, pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))): DiligenceCtx | null {
  if (config.DILIGENCE !== "on") return null;
  const get = patient(raw, pause);
  return { everyDays: config.DILIGENCE_EVERY_DAYS, retryHours: config.DILIGENCE_RETRY_HOURS, src: { get, pause, wikidata: config.WIKIDATA_SPARQL, gdelt: config.GDELT_DOC, rdap: config.RDAP_BASE, gleif: config.GLEIF_BASE, doh: config.DOH_BASE } };
}

/** a party, the people who act for it, the papers it gave (the documents' ids), and whether it is of the real world */
type Party = { org: Org; people: { id: string; en: string; ar: string }[]; papers: string[]; real: boolean };
const leiOf = (o: Org) => /^LEI\s+([A-Z0-9]{18}[0-9]{2})$/.exec(o.kyb?.checks.registry.ref?.trim() ?? "")?.[1];
/** what a run is made on: when it changes, the party is checked again */
const inputOf = (p: Party) => createHash("sha256").update(JSON.stringify([p.org.name.en, p.org.name.ar, p.org.email, p.org.country, leiOf(p.org) ?? "", p.people.map((x) => [x.en, x.ar]).sort(),
  [...p.papers].sort(), p.org.kyb?.given?.at ?? "", p.org.ids ?? {}])).digest("hex").slice(0, 32);

async function partiesDue(pool: Pool, ctx: DiligenceCtx, only?: string): Promise<Party[]> {
  // the real world, as the sandbox draws it (without a sandbox, every company is real but one the simulation made)
  const sandboxed = (await pool.query<{ has: boolean }>("select to_regclass('sila_simulation') is not null as has")).rows[0]?.has;
  const real = sandboxed ? REAL_ORG() : "(data->>'sim') is distinct from 'true'";
  const orgs = (await pool.query<{ id: string; data: Org; real: boolean }>(`select id, data, ${real} as real from orgs where kind = any($1)` + (only ? " and id = $2" : ""), only ? [DD_KINDS, only] : [DD_KINDS])).rows;
  // the papers each gave: its company papers, and the registry extract a supplier gave to verify it
  const papers = (await pool.query<{ org: string; doc: string }>("select org, data->>'doc' as doc from papers where org = any($1)", [orgs.map((r) => r.id)])).rows;
  const people = (await pool.query<{ id: string; org: string; en: string | null; ar: string | null }>(
    `select p.id, p.org, p.data->'name'->>'en' as en, p.data->'name'->>'ar' as ar from people p join orgs o on o.id = p.org
     where o.kind = any($1) and p.data->>'left' is null`, [DD_KINDS])).rows;
  const runs = new Map((await pool.query<{ org: string; input: string; at: string; failed: string | null }>("select org, input, at, failed from diligence_runs")).rows.map((r) => [r.org, r]));
  const hours = (iso: string) => (Date.now() - Date.parse(iso)) / 3_600_000;
  const all = orgs.map((r) => ({ org: { ...r.data, id: r.id }, real: !!r.real, people: people.filter((p) => p.org === r.id).map((p) => ({ id: p.id, en: p.en ?? "", ar: p.ar ?? "" })),
    papers: [...papers.filter((x) => x.org === r.id && x.doc).map((x) => x.doc), ...(r.data.kyb?.given?.extract ? [r.data.kyb.given.extract] : [])] }));
  if (only) return all;
  return all.filter((p) => {
    const run = runs.get(p.org.id);
    return !run || run.input !== inputOf(p) || hours(run.at) >= ctx.everyDays * 24 || (!!run.failed && hours(run.at) >= ctx.retryHours);
  }).sort((x, y) => Number(runs.has(x.org.id)) - Number(runs.has(y.org.id)) || (runs.get(x.org.id)?.at ?? "").localeCompare(runs.get(y.org.id)?.at ?? ""));
}

/** Why a source couldn't be read, in words: a connection that failed on every address says so by its codes, not by its message. */
const why = (e: unknown) => {
  const x = e as Error & { code?: string; errors?: { code?: string }[] };
  return x.message || [...new Set((x.errors ?? []).map((y) => y.code).filter(Boolean))].join(", ") || x.code || x.name || "no answer";
};
const failed = (key: DdCheck["key"], source: { en: string; ar: string }, e: unknown): Omit<DdCheck, "review"> =>
  ({ key, state: "failed", at: new Date().toISOString(), source, note: b(`Couldn't be read: ${why(e)}`.slice(0, 300), `تعذّرت القراءة: ${why(e)}`.slice(0, 300)) });
const span = (p: { start?: string; end?: string }) => (p.start || p.end ? ` (${(p.start ?? "").slice(0, 4)}–${(p.end ?? "").slice(0, 4)})` : "");

const WIKIDATA = b("Wikidata: people holding or who held a public position", "ويكي بيانات: من يشغلون أو شغلوا منصباً عاماً");
const GLEIF_SRC = b("Global LEI register (GLEIF)", "السجل العالمي لمعرّفات الكيانات القانونية (GLEIF)");
const GLEIF_OWN = b("GLEIF's relationship records, the parents screened against the sanctions lists", "سجلات العلاقات لدى GLEIF، مع فحص الشركات الأم في قوائم العقوبات");
const GDELT_SRC = b("GDELT's index of the world's news, the last three months", "فهرس GDELT للأخبار العالمية، آخر ثلاثة أشهر");
const DOMAIN_SRC = b("The company's e-mail address; the domain's RDAP record", "بريد الشركة؛ سجل RDAP للنطاق");

/** Politically exposed people among those who act for the company. */
async function pepCheck(ctx: DiligenceCtx, p: Party): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString();
  if (!p.people.length) return { key: "pep", state: "none", at, source: WIKIDATA, note: b("No one acts for it on Sila yet", "لا يعمل أحد لديها في صلة بعد") };
  try {
    const items: NonNullable<DdCheck["items"]> = [];
    for (const person of p.people) {
      const hits = [...(person.en ? await peps(ctx.src, person.en, "en") : []), ...(person.ar && person.ar !== person.en && /\p{Script=Arabic}/u.test(person.ar) ? await peps(ctx.src, person.ar, "ar") : [])];
      for (const h of new Map(hits.map((x) => [x.qid, x])).values())
        items.push({ label: `${person.en || person.ar}: ${h.label} (${h.qid})`, detail: h.positions.slice(0, 4).map((x) => `${x.label}${span(x)}`).join("; ").slice(0, 500), url: `https://www.wikidata.org/wiki/${h.qid}` });
    }
    return items.length
      ? { key: "pep", state: "found", at, source: WIKIDATA, note: b(`${items.length} possible politically exposed ${items.length === 1 ? "person" : "people"}`, `${items.length} من الأشخاص المحتمل تعرّضهم سياسياً`), items: items.slice(0, 30) }
      : { key: "pep", state: "clear", at, source: WIKIDATA, note: b(`None of the ${p.people.length} people who act for it holds or recently held a public position there`, `لا أحد من ${p.people.length} يعملون لديها يشغل أو شغل مؤخراً منصباً عاماً فيها`) };
  } catch (e) { return failed("pep", WIKIDATA, e); }
}

/** A registration number as written: the same whatever its spaces, dashes, dots and case. */
const plainNo = (x?: string) => (x ?? "").replace(/[\s\-–./]/g, "").toUpperCase();

/**
 * The company's record at the Global LEI register: the one its registry check rests on, else the one holding the number
 * the company gave Sila in its country, else the best by name in its country. A record found by the number given but
 * under another name, or by the name but under another number, is for Sila's reviewer.
 */
async function registryCheck(ctx: DiligenceCtx, p: Party): Promise<{ check: Omit<DdCheck, "review">; record?: LeiRecord }> {
  const at = new Date().toISOString(), o = p.org;
  try {
    const lei = leiOf(o), given = o.kyb?.given?.registryNo?.trim();
    const ours = words(o.name.en), same = ours.join(" ");
    // how well a record's name is the company's: the same words outright (a short name like BRF too), else the match rule
    const fitOf = (n: string) => (same && words(n).join(" ") === same ? 1 : score("company", ours, words(n)) ?? 0);
    const fit = (r: LeiRecord) => Math.max(fitOf(r.legalName), ...r.otherNames.map(fitOf));
    const kept = (r: LeiRecord) => r.status === "ACTIVE" && ["ISSUED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"].includes(r.registration.status);
    const best = (rs: LeiRecord[]) => rs.filter((r) => (!o.country || r.country === o.country) && fit(r) > 0).sort((x, y) => fit(y) - fit(x) || Number(kept(y)) - Number(kept(x)))[0];
    let record: LeiRecord | undefined, byNumber = false;
    if (lei) record = (await lookUpLei(lei, ctx.src.get, ctx.src.gleif)).find((r) => r.lei === lei);
    if (!record && given) for (const n of new Set([given, plainNo(given)])) {
      const rs = (await lookUpLei(n, ctx.src.get, ctx.src.gleif, { registeredAs: n, country: o.country })).filter((r) => plainNo(r.registeredAs) === plainNo(given));
      if (rs.length) { record = best(rs) ?? rs[0]; byNumber = true; break; }
    }
    if (!record) record = best(await lookUpLei(o.name.en, ctx.src.get, ctx.src.gleif, { country: o.country }));
    // the register's search takes the words as written: with the legal form ("Arçelik A.Ş.") it may find nothing, so the
    // name's own words are searched too
    if (!record && same.length >= 3 && same !== fold(o.name.en)) record = best(await lookUpLei(same, ctx.src.get, ctx.src.gleif, { country: o.country }));
    if (!record) return { check: { key: "registry", state: "none", at, source: GLEIF_SRC, note: b("No record at the Global LEI register (most small companies have none)", "لا سجل لها في السجل العالمي (لا سجل لمعظم الشركات الصغيرة)") } };
    // the record's name that is the company's (a register may keep the English name among its other names), else one in
    // Latin letters, as the company's own is written
    const all = [record.legalName, ...record.otherNames].filter(Boolean);
    const name = all.filter((n) => fitOf(n) > 0).sort((x, y) => fitOf(y) - fitOf(x))[0] ?? all.find((n) => /\p{Script=Latin}/u.test(n)) ?? record.legalName;
    const where = record.registeredAt ? `${record.registeredAt.name ?? record.registeredAt.code}${record.registeredAs ? ` as ${record.registeredAs}` : ""}` : "";
    const whereAr = record.registeredAt ? `${record.registeredAt.name ?? record.registeredAt.code}${record.registeredAs ? ` برقم ${record.registeredAs}` : ""}` : "";
    const otherName = byNumber && !fit(record), otherNumber = !byNumber && !!given && !!record.registeredAs && plainNo(record.registeredAs) !== plainNo(given);
    const said = b(`LEI ${record.lei}: ${name}${where ? `, registered at ${where}` : ""}; ${record.status.toLowerCase()}, LEI ${record.registration.status.toLowerCase()}`,
      `LEI ${record.lei}: ${name}${whereAr ? `، مسجّلة لدى ${whereAr}` : ""}؛ ${record.status}، ${record.registration.status}`);
    const note = otherName ? b(`The registration number given, ${given}, is ${name}'s at the LEI register. ${said.en}`, `رقم التسجيل المقدَّم، ${given}، مسجّل باسم ${name} في سجل LEI. ${said.ar}`)
      : otherNumber ? b(`The register holds ${name} under ${record.registeredAs}; the company gave ${given}. ${said.en}`, `يحفظ السجل ${name} برقم ${record.registeredAs}، وقدّمت الشركة ${given}. ${said.ar}`)
        : said;
    return {
      record,
      check: {
        key: "registry", state: kept(record) && !otherName && !otherNumber ? "clear" : "found", at, source: GLEIF_SRC, lei: record.lei, entity: record.status, registration: record.registration.status,
        ...(record.registeredAs ? { registeredAs: record.registeredAs.slice(0, 80) } : {}),
        note: b(note.en.slice(0, 900), note.ar.slice(0, 900)),
        items: [{ label: name, detail: record.address.slice(0, 500), url: `https://search.gleif.org/#/record/${record.lei}` }],
      },
    };
  } catch (e) { return { check: failed("registry", GLEIF_SRC, e) }; }
}

/** Who owns the company, as its LEI record reports: each parent screened against the sanctions lists, with its country. */
async function ownershipCheck(ctx: DiligenceCtx, pool: Pool, record?: LeiRecord): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString();
  if (!record) return { key: "ownership", state: "none", at, source: GLEIF_OWN, note: b("No ownership record without an LEI", "لا سجل ملكية دون معرّف LEI") };
  try {
    const ps = await parents(ctx.src, record.lei);
    if (!ps.length) return { key: "ownership", state: "clear", at, source: GLEIF_OWN, note: b("No parent company reported to the register", "لم تُبلّغ السجل عن شركة أم") };
    const items: NonNullable<DdCheck["items"]> = [];
    let hit = false;
    for (const x of ps) {
      const hits = (await screenNames(pool, "company", [x.legalName, ...x.otherNames])) ?? [];
      if (hits.length) hit = true;
      items.push({ label: `${x.legalName} (${x.country})`, detail: hits.length ? `Possible match: ${hits.slice(0, 3).map((h) => `${h.listed} (${h.list.toUpperCase()} ${h.ref})`).join("; ")}`.slice(0, 500) : `LEI ${x.lei}`, url: `https://search.gleif.org/#/record/${x.lei}` });
    }
    const names = ps.map((x) => x.legalName).join("; ");
    return { key: "ownership", state: hit ? "found" : "clear", at, source: GLEIF_OWN, countries: [...new Set(ps.map((x) => x.country).filter((c) => /^[A-Z]{2}$/.test(c)))], items,
      note: hit ? b(`A parent may be on a sanctions list: ${names}`.slice(0, 900), `قد تكون شركة أم في قائمة عقوبات: ${names}`.slice(0, 900)) : b(`Parents: ${names}`.slice(0, 900), `الشركات الأم: ${names}`.slice(0, 900)) };
  } catch (e) { return failed("ownership", GLEIF_OWN, e); }
}

async function mediaCheck(ctx: DiligenceCtx, p: Party): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString();
  try {
    const found = await news(ctx.src, p.org.name.en);
    if (!found) return { key: "media", state: "none", at, source: GDELT_SRC, note: b("The name is too plain to search the news on", "الاسم أعمّ من أن يُبحث عنه في الأخبار") };
    if (!found.length) return { key: "media", state: "clear", at, source: GDELT_SRC, note: b("No news report names it with a financial-crime term", "لا تقرير إخبارياً يذكرها مع عبارة جريمة مالية") };
    return { key: "media", state: "found", at, source: GDELT_SRC, note: b(`${found.length} news ${found.length === 1 ? "report names" : "reports name"} it with a financial-crime term`, `${arN(found.length, ["تقرير إخباري واحد يذكرها", "تقريران إخباريان يذكرانها", "تقارير إخبارية تذكرها", "تقريراً إخبارياً يذكرها"])} مع عبارة جريمة مالية`),
      items: found.map((a) => ({ label: a.title || a.url, detail: [a.domain, a.date && `${a.date.slice(0, 4)}-${a.date.slice(4, 6)}-${a.date.slice(6, 8)}`].filter(Boolean).join(" · "), url: a.url })) };
  } catch (e) { return failed("media", GDELT_SRC, e); }
}

async function domainCheck(ctx: DiligenceCtx, p: Party): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString(), domain = domainOf(p.org.email);
  if (!domain) return { key: "domain", state: "none", at, source: DOMAIN_SRC, note: b("No e-mail address on record", "لا بريد مسجّل") };
  if (FREE_MAIL.has(domain)) return { key: "domain", state: "found", at, source: DOMAIN_SRC, freeMail: true, note: b(`Writes from ${domain}, a free mail service`, `تراسل من ${domain}، خدمة بريد مجانية`) };
  // a real company's domain: one reserved for examples, or one not in the DNS, belongs to no company (the workflow
  // simulation's made-up companies write from .example domains standing in for theirs)
  if (p.real && RESERVED.test(domain)) return { key: "domain", state: "found", at, source: DOMAIN_SRC, reserved: true, note: b(`${domain} is reserved for examples: no company can hold it`, `${domain} محجوز للأمثلة: لا تملكه أي شركة`) };
  if (p.real) {
    try {
      if (!await domainExists(ctx.src, domain)) return { key: "domain", state: "found", at, source: DOMAIN_SRC, exists: false, note: b(`${domain} doesn't exist in the DNS`, `${domain} غير موجود في نظام أسماء النطاقات`) };
    } catch (e) { return failed("domain", DOMAIN_SRC, e); }
  }
  try {
    const age = await domainAge(ctx.src, domain);
    if (age === undefined) return { key: "domain", state: "clear", at, source: DOMAIN_SRC, note: b(`${domain}: its registry publishes no registration date`, `${domain}: لا ينشر سجله تاريخ التسجيل`) };
    return { key: "domain", state: age < 183 ? "found" : "clear", at, source: DOMAIN_SRC, ageDays: age, note: b(`${domain}, registered ${age} days ago`, `${domain}، سُجّل قبل ${arN(age, ["يوم واحد", "يومين", "أيام", "يوماً"])}`) };
  } catch (e) { return failed("domain", DOMAIN_SRC, e); }
}

const PAPERS_SRC = b("The papers the company gave, against the files Sila holds", "الأوراق التي قدّمتها الشركة، مقابل الملفات التي تحفظها صلة");
const DAY_MS = 86_400_000;

/**
 * The papers a party gave, each against the files Sila holds: one Sila made itself (its own PDFs, or another simulated
 * company's papers) is no paper the issuer issued; one another company gave Sila first was not issued to this one; a
 * registry extract issued more than six months ago is out of date. Fixed rules on what Sila already has, no source read
 * (a paper's number and expiry against the registration are the registration review's: web/src/lib/sila/review.ts).
 */
async function papersCheck(pool: Pool, p: Party): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString(), o = p.org;
  if (!p.papers.length) return { key: "papers", state: "none", at, source: PAPERS_SRC, note: b("No papers given yet", "لم تُقدَّم أوراق بعد") };
  try {
    const rows = (await pool.query<{ id: string; type: DocType; data: Doc; made: string | null; copied: boolean }>(
      `select d.id, d.type, d.data, b.created_by as made,
              exists (select 1 from docs x where x.blob = d.blob and x.id <> d.id and x.submitted_by is distinct from $2 and x.data->>'at' < d.data->>'at') as copied
         from docs d left join blobs b on b.sha256 = d.blob where d.id = any($1)`, [p.papers, o.id])).rows;
    const items: DdItem[] = [];
    for (const r of rows) {
      const d = r.data, name = DOC[r.type]?.name.en ?? r.type, label = `${name}${d.number ? ` ${d.number}` : ""}`;
      if (r.made && (r.made === "sila" || (r.made.startsWith("simulation:") && r.made !== `simulation:${o.id}`))) items.push({ label, paper: r.type, finding: "made" });
      if (r.copied) items.push({ label, paper: r.type, finding: "copied" });
      if (r.type === "EXTRACT" && d.date && Date.now() - Date.parse(d.date) > 183 * DAY_MS) items.push({ label, paper: r.type, finding: "old", detail: d.date.slice(0, 10) });
    }
    return items.length
      ? { key: "papers", state: "found", at, source: PAPERS_SRC, note: b(`${items.length} thing${items.length === 1 ? "" : "s"} found on ${rows.length} paper${rows.length === 1 ? "" : "s"}`, `${arN(items.length, ["ملاحظة واحدة", "ملاحظتان", "ملاحظات", "ملاحظة"])} على ${arN(rows.length, ["ورقة واحدة", "ورقتين", "أوراق", "ورقة"])}`), items }
      : { key: "papers", state: "clear", at, source: PAPERS_SRC, note: b(`${rows.length} paper${rows.length === 1 ? "" : "s"}, each the company's own file`, `${arN(rows.length, ["ورقة واحدة", "ورقتان", "أوراق", "ورقة"])}، كلٌّ منها ملف الشركة نفسها`) };
  } catch (e) { return failed("papers", PAPERS_SRC, e); }
}

/** Every check on one party, then what they found through the rules. */
async function checkParty(pool: Pool, ctx: DiligenceCtx, p: Party, publish?: (c: Change) => void) {
  const pep = await pepCheck(ctx, p);
  const reg = await registryCheck(ctx, p);
  const own = await ownershipCheck(ctx, pool, reg.record);
  const media = await mediaCheck(ctx, p);
  const dom = await domainCheck(ctx, p);
  const papers = await papersCheck(pool, p);
  const checks = [pep, reg.check, own, media, dom, papers];
  const r: Diligenced = { checks };
  const key = `dd:${p.org.id}:${createHash("sha256").update(JSON.stringify(checks.map(({ at: _, ...c }) => c))).digest("hex").slice(0, 16)}`;
  const out = await execute(pool, SYSTEM, "diligenced", [p.org.id, r], key);
  if (out.changed) publish?.({ orgs: [...out.orgs, "sila"], shipments: out.shipments });
  const bad = checks.filter((c) => c.state === "failed").map((c) => c.key);
  await pool.query(`insert into diligence_runs (org, input, at, failed) values ($1, $2, now(), $3)
    on conflict (org) do update set input = $2, at = now(), failed = $3`, [p.org.id, inputOf(p), bad.length ? bad.join(",") : null]);
  return bad;
}

/**
 * Check the parties that are due (new, changed, or last checked DILIGENCE_EVERY_DAYS ago), a few at a time: the
 * public sources ask callers to go gently. `only`: one party, now (Sila's admin asking again).
 */
export async function diligenceDue(pool: Pool, ctx: DiligenceCtx, log: Log, publish?: (c: Change) => void, limit = 4, only?: string): Promise<{ checked: string[]; failed: string[] }> {
  const due = (await partiesDue(pool, ctx, only)).slice(0, only ? 1 : limit);
  const checked: string[] = [], bad: string[] = [];
  for (const p of due) {
    const f = await checkParty(pool, ctx, p, publish);
    checked.push(p.org.id);
    if (f.length) { bad.push(p.org.id); log.warn({ org: p.org.id, failed: f }, "due diligence: a source couldn't be read"); }
  }
  if (checked.length) log.info({ checked: checked.length, failed: bad.length }, "due diligence");
  return { checked, failed: bad };
}
