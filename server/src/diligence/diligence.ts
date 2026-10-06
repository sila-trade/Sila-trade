import { createHash } from "node:crypto";
import type { Pool } from "pg";
import type { Diligenced } from "@core/actions";
import { DD_KINDS, domainOf, FREE_MAIL } from "@core/diligence";
import type { DdCheck, Org } from "@core/types";
import type { Config } from "../config";
import { execute, type Caller } from "../core/execute";
import type { Change } from "../http/bus";
import { get as httpGet, type Getter } from "../lib/get";
import { lookUpLei, type LeiRecord } from "../registries/gleif";
import { score, words } from "../screening/match";
import { screenNames } from "../screening/screening";
import { domainAge, news, parents, peps, type Sources } from "./sources";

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

export function diligenceFrom(config: Config, get: Getter = httpGet, pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))): DiligenceCtx | null {
  if (config.DILIGENCE !== "on") return null;
  return { everyDays: config.DILIGENCE_EVERY_DAYS, retryHours: config.DILIGENCE_RETRY_HOURS, src: { get, pause, wikidata: config.WIKIDATA_SPARQL, gdelt: config.GDELT_DOC, rdap: config.RDAP_BASE, gleif: config.GLEIF_BASE } };
}

type Party = { org: Org; people: { id: string; en: string; ar: string }[] };
const leiOf = (o: Org) => /^LEI\s+([A-Z0-9]{18}[0-9]{2})$/.exec(o.kyb?.checks.registry.ref?.trim() ?? "")?.[1];
/** what a run is made on: when it changes, the party is checked again */
const inputOf = (p: Party) => createHash("sha256").update(JSON.stringify([p.org.name.en, p.org.name.ar, p.org.email, p.org.country, leiOf(p.org) ?? "", p.people.map((x) => [x.en, x.ar]).sort()])).digest("hex").slice(0, 32);

async function partiesDue(pool: Pool, ctx: DiligenceCtx, only?: string): Promise<Party[]> {
  const orgs = (await pool.query<{ id: string; data: Org }>("select id, data from orgs where kind = any($1)" + (only ? " and id = $2" : ""), only ? [DD_KINDS, only] : [DD_KINDS])).rows;
  const people = (await pool.query<{ id: string; org: string; en: string | null; ar: string | null }>(
    `select p.id, p.org, p.data->'name'->>'en' as en, p.data->'name'->>'ar' as ar from people p join orgs o on o.id = p.org
     where o.kind = any($1) and p.data->>'left' is null`, [DD_KINDS])).rows;
  const runs = new Map((await pool.query<{ org: string; input: string; at: string; failed: string | null }>("select org, input, at, failed from diligence_runs")).rows.map((r) => [r.org, r]));
  const hours = (iso: string) => (Date.now() - Date.parse(iso)) / 3_600_000;
  const all = orgs.map((r) => ({ org: { ...r.data, id: r.id }, people: people.filter((p) => p.org === r.id).map((p) => ({ id: p.id, en: p.en ?? "", ar: p.ar ?? "" })) }));
  if (only) return all;
  return all.filter((p) => {
    const run = runs.get(p.org.id);
    return !run || run.input !== inputOf(p) || hours(run.at) >= ctx.everyDays * 24 || (!!run.failed && hours(run.at) >= ctx.retryHours);
  }).sort((x, y) => Number(runs.has(x.org.id)) - Number(runs.has(y.org.id)) || (runs.get(x.org.id)?.at ?? "").localeCompare(runs.get(y.org.id)?.at ?? ""));
}

const failed = (key: DdCheck["key"], source: { en: string; ar: string }, e: unknown): Omit<DdCheck, "review"> =>
  ({ key, state: "failed", at: new Date().toISOString(), source, note: b(`Couldn't be read: ${(e as Error).message}`.slice(0, 300), `تعذّرت القراءة: ${(e as Error).message}`.slice(0, 300)) });
const span = (p: { start?: string; end?: string }) => (p.start || p.end ? ` (${(p.start ?? "").slice(0, 4)}–${(p.end ?? "").slice(0, 4)})` : "");

const WIKIDATA = b("Wikidata: people holding or who held a public position", "ويكي بيانات: من يشغلون أو شغلوا منصباً عاماً");
const GLEIF_SRC = b("Global LEI register (GLEIF)", "السجل العالمي لرموز الكيانات القانونية (GLEIF)");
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

/** The company's record at the Global LEI register: the one its registry check rests on, or the best by name and country. */
async function registryCheck(ctx: DiligenceCtx, p: Party): Promise<{ check: Omit<DdCheck, "review">; record?: LeiRecord }> {
  const at = new Date().toISOString(), o = p.org;
  try {
    const lei = leiOf(o);
    const found = await lookUpLei(lei ?? o.name.en, ctx.src.get, ctx.src.gleif);
    const ours = words(o.name.en);
    const fit = (r: LeiRecord) => Math.max(score("company", ours, words(r.legalName)) ?? 0, ...r.otherNames.map((n) => score("company", ours, words(n)) ?? 0));
    const record = lei ? found.find((r) => r.lei === lei) : found.filter((r) => (!o.country || r.country === o.country) && fit(r) > 0).sort((x, y) => fit(y) - fit(x))[0];
    if (!record) return { check: { key: "registry", state: "none", at, source: GLEIF_SRC, note: b("No record at the Global LEI register (most small companies have none)", "لا سجل لها في السجل العالمي (لا سجل لمعظم الشركات الصغيرة)") } };
    const kept = record.status === "ACTIVE" && ["ISSUED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"].includes(record.registration.status);
    const where = record.registeredAt ? `${record.registeredAt.name ?? record.registeredAt.code}${record.registeredAs ? ` as ${record.registeredAs}` : ""}` : "";
    return {
      record,
      check: {
        key: "registry", state: kept ? "clear" : "found", at, source: GLEIF_SRC, lei: record.lei, entity: record.status, registration: record.registration.status,
        note: b(`LEI ${record.lei}: ${record.legalName}${where ? `, registered at ${where}` : ""}; ${record.status.toLowerCase()}, LEI ${record.registration.status.toLowerCase()}`.slice(0, 900),
          `LEI ${record.lei}: ${record.legalName}${where ? `، مسجّلة لدى ${where}` : ""}؛ ${record.status}، ${record.registration.status}`.slice(0, 900)),
        items: [{ label: record.legalName, detail: record.address.slice(0, 500), url: `https://search.gleif.org/#/record/${record.lei}` }],
      },
    };
  } catch (e) { return { check: failed("registry", GLEIF_SRC, e) }; }
}

/** Who owns the company, as its LEI record reports: each parent screened against the sanctions lists, with its country. */
async function ownershipCheck(ctx: DiligenceCtx, pool: Pool, record?: LeiRecord): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString();
  if (!record) return { key: "ownership", state: "none", at, source: GLEIF_OWN, note: b("No ownership record without an LEI", "لا سجل ملكية دون رمز LEI") };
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
    return { key: "media", state: "found", at, source: GDELT_SRC, note: b(`${found.length} news ${found.length === 1 ? "report names" : "reports name"} it with a financial-crime term`, `${found.length} من التقارير الإخبارية تذكرها مع عبارة جريمة مالية`),
      items: found.map((a) => ({ label: a.title || a.url, detail: [a.domain, a.date && `${a.date.slice(0, 4)}-${a.date.slice(4, 6)}-${a.date.slice(6, 8)}`].filter(Boolean).join(" · "), url: a.url })) };
  } catch (e) { return failed("media", GDELT_SRC, e); }
}

async function domainCheck(ctx: DiligenceCtx, p: Party): Promise<Omit<DdCheck, "review">> {
  const at = new Date().toISOString(), domain = domainOf(p.org.email);
  if (!domain) return { key: "domain", state: "none", at, source: DOMAIN_SRC, note: b("No e-mail address on record", "لا بريد مسجّل") };
  if (FREE_MAIL.has(domain)) return { key: "domain", state: "found", at, source: DOMAIN_SRC, freeMail: true, note: b(`Writes from ${domain}, a free mail service`, `تراسل من ${domain}، خدمة بريد مجانية`) };
  try {
    const age = await domainAge(ctx.src, domain);
    if (age === undefined) return { key: "domain", state: "clear", at, source: DOMAIN_SRC, note: b(`${domain}: its registry publishes no registration date`, `${domain}: لا ينشر سجله تاريخ التسجيل`) };
    return { key: "domain", state: age < 183 ? "found" : "clear", at, source: DOMAIN_SRC, ageDays: age, note: b(`${domain}, registered ${age} days ago`, `${domain}، سُجّل قبل ${age} يوماً`) };
  } catch (e) { return failed("domain", DOMAIN_SRC, e); }
}

/** Every check on one party, then what they found through the rules. */
async function checkParty(pool: Pool, ctx: DiligenceCtx, p: Party, publish?: (c: Change) => void) {
  const pep = await pepCheck(ctx, p);
  const reg = await registryCheck(ctx, p);
  const own = await ownershipCheck(ctx, pool, reg.record);
  const media = await mediaCheck(ctx, p);
  const dom = await domainCheck(ctx, p);
  const checks = [pep, reg.check, own, media, dom];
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
