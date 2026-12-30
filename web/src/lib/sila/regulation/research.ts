import type { Bi } from "../../i18n";
import type { Measure, State } from "../types";
import { BODIES, type BodyId } from "../law";
import { COUNTRY } from "../catalog";
import type { CircularReading } from "./circular";
import { codesLeft, codesMeet, regionsLeft, regionsMeet } from "./scope";

// Research records into decisions for Sila's reviewer (the audit's R0): the records a researcher gathers from Kuwait's
// primary sources (the research prompt's T*.json: one record per decision and country, region or goods group, with its
// issuer, number, dates, status, scope, exception and conditions) are read by fixed rules into the measure each
// decision orders, as a change waiting for the reviewer: approved as read, corrected, or set aside. Nothing reaches a
// file until the reviewer records it, with the decision's own reference (actions.ts publishBan, liftBan).

/** A record as the research prompt asks for it; the `_ar` fields, `hazard`, `except_hs` and `applied_by` are Sila's
 * additions (each optional), for what a decision says in Arabic and the codes its exception can cover. */
export type ResearchRecord = {
  id: string; topic?: string; issuer?: string; instrument?: string; number?: string; date_issued?: string; in_force_from?: string;
  status?: string; lifted_or_amended_by?: string;
  scope?: { countries?: string[]; regions?: string[]; regions_ar?: string[]; hs?: string[]; goods?: string; goods_ar?: string; except_hs?: string[] };
  exceptions?: string; exceptions_ar?: string; conditions?: string; conditions_ar?: string; hazard?: string; hazard_ar?: string; applied_by?: string;
  text_ar?: string; summary_en?: string; source_url?: string; file?: string; grade?: string; checked_on?: string; notes?: string;
};

/** Why a record became no decision for the reviewer. */
export type Skip = "not_in_force" | "not_found" | "no_issuer" | "not_a_decision" | "nothing_to_lift" | "already_on_sila" | "already_waiting"
  /** a ban a later decision in the same load lifts whole, and that lift, which ends nothing on Sila besides */
  | "lifted_in_load" | "applied_in_load";

/** A decision read from its records: the reading the reviewer approves, where it came from, and the records it holds. */
export type ResearchDecision = { id: string; reading: CircularReading; issuer: BodyId; instrument: string; url: string; lines: string[]; records: string[] };

const both = (en?: string, ar?: string): Bi | undefined => (en?.trim() ? { en: en.trim(), ar: ar?.trim() ?? "" } : undefined);
const digits = (x: string) => x.replace(/\D/g, "");

/** The body a record names as its issuer, by its initials or its id ("MOCI", "paaf"): the name it starts with, as a
 * researcher writes who relayed it after it ("MOCI (on PAFN's recommendation; relayed by KGAC)", "PAAF (per KGAC list
 * 3.2)", "MOCI on PAFN letter 407 of 8/2/2026"). */
export function issuerOf(name?: string): BodyId | undefined {
  const x = (name ?? "").trim().toLowerCase().match(/^[a-z][a-z-]*/)?.[0] ?? "";
  return x ? BODIES.find((b) => b.id === x || b.abbr?.toLowerCase() === x)?.id : undefined;
}

/** A record of one decision on goods by origin, its topic ending in what it is: a ban, or the lift of one. Records that
 * sum up a country, report a search, settle a name or a wording, set a condition (a requirement, not a ban), or belong
 * to another task (a duty, a tariff line, a box on the declaration, an entry of customs' lists) are not decisions, and a
 * record naming two decisions at once isn't one. */
const decision = (r: ResearchRecord) => /\b(ban|lift)\s*(\([^)]*\))?\s*$/i.test(r.topic ?? "") && !/\bexport\b/i.test(r.topic ?? "") &&
  !/;|,/.test(r.number ?? "") && !!(r.number ?? "").trim();
/** A lift recorded by the decision that lifts (its own record, in force), not by the ban it ended (status "lifted"). */
const liftsItself = (r: ResearchRecord) => /\blift\b/i.test(r.topic ?? "");

/** The agency on Sila that applies a decision: the one the record names; the issuer where it is one; MOCI's food bans,
 * issued on PAFN's letter, PAFN; everything else at the border, customs. */
function appliedBy(st: Pick<State, "orgs">, r: ResearchRecord, issuer: BodyId): string {
  const gov = (id?: string) => !!id && (id === "kgac" || st.orgs[id]?.kind === "agency");
  if (gov(r.applied_by)) return r.applied_by!;
  if (gov(issuer)) return issuer;
  return issuer === "moci" && /food/i.test(r.topic ?? "") ? "pafn" : "kgac";
}

/** A decision's own reference: its number, with the year it was issued where the number doesn't carry one. */
export const refOf = (r: Pick<ResearchRecord, "number" | "date_issued">) => {
  const n = (r.number ?? "").trim();
  return !n || n.includes("/") || !r.date_issued ? n : `${n}/${r.date_issued.slice(0, 4)}`;
};

/** The change a decision waits as: one id for the same decision from the same research, so a file loaded twice adds
 * nothing. */
export const researchId = (issuer: string, ref: string, countries: string[], lift = false) =>
  `RC-R-${issuer}-${ref.replace(/[^\w]+/g, "-")}-${[...countries].sort().join("") || "all"}${lift ? "-lift" : ""}`;

const codesOf = (r: ResearchRecord) => [...new Set((r.scope?.hs ?? []).map(digits).filter((c) => [2, 4, 6, 8, 10, 12].includes(c.length)))].sort();
const countriesOf = (r: ResearchRecord) => [...new Set((r.scope?.countries ?? []).map((c) => c.trim().toUpperCase()).filter(Boolean))].sort();
/** A record's regions, each with its own Arabic (zipped within the record, never across records: audit CR9-007). */
const regionsOf = (r: ResearchRecord): Bi[] => (r.scope?.regions ?? []).map((en, i) => ({ en: en.trim(), ar: r.scope?.regions_ar?.[i]?.trim() || en.trim() })).filter((x) => x.en);
/** The day a decision was issued, for putting a ban and its lifts in order: its date, or its year from its number (a lift
 * known only by its year counts from the year's end, a ban from its start); undefined where neither is known. */
const dayOf = (r: ResearchRecord, end: boolean) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(r.date_issued ?? "")) return r.date_issued!;
  const y = refOf(r).match(/\/(\d{4})$/)?.[1];
  return y ? `${y}-${end ? "12-31" : "01-01"}` : undefined;
};
const regionKey = (rs?: Bi[]) => (rs ?? []).map((x) => x.en.toLowerCase()).sort().join(";");

/** One cell of a ban: a code from a country (none: every origin), in some of its regions or all of it. */
type Part = { country?: string; code: string; regions?: Bi[] };
/** A lift read from its own record in the same load: what it ends, and when. */
type LoadLift = { body: string; ref: string; day?: string; countries: string[]; codes: string[]; regions: Bi[]; used: boolean };

/** A ban's cells once a lift is taken off (scope.ts): the codes it leaves in all their regions, and the lifted codes in the
 * regions it leaves. A regional lift doesn't reach a ban on a whole country; a lift the tariff can't split while it loads
 * leaves the cell as it was, for the reviewer to give the codes (`unsplit`). */
function takeOff(p: Part, l: LoadLift): { parts: Part[]; unsplit?: boolean } {
  if (l.countries.length && !(p.country && l.countries.includes(p.country))) return { parts: [p] };
  // a ban whose records name no codes (the reviewer gives them): only a lift naming none reaches it
  if (!p.code && l.codes.length) return { parts: [p] };
  if (!codesMeet(p.code, l.codes) || !regionsMeet(p.regions ?? [], l.regions)) return { parts: [p] };
  if (l.regions.length && !p.regions?.length) return { parts: [p] };
  const left = codesLeft(p.code, l.codes);
  if (!left) return { parts: [p], unsplit: true };
  const lifted = !l.codes.length || l.codes.some((x) => p.code.startsWith(x)) ? [p.code] : l.codes.filter((x) => x.startsWith(p.code));
  const still = l.regions.length ? regionsLeft(p.regions ?? [], l.regions) : [];
  l.used = true;
  return { parts: [...left.map((code) => ({ ...p, code })), ...(still.length ? lifted.map((code) => ({ ...p, code, regions: still })) : [])] };
}

/**
 * The decisions the records make, and why each record left out made none: a ban in force (its countries, regions,
 * exception and conditions), or a lift of a ban Sila has in force; a record not in force, not found, with no issuer
 * Sila knows, or of a decision already on Sila or waiting, is left out. Records of one decision on the same goods come
 * together (on regions, one reading for each country); a lift in the same load is taken off the bans it ends, in date
 * order, so each ban reads as it stands today (audit W1-002), and a lift carries the goods, countries and regions it
 * ends, never more (CR9-001).
 */
export function decisionsOf(st: Pick<State, "orgs"> & Partial<Pick<State, "measures" | "regChanges">>, records: ResearchRecord[]) {
  const skipped: { id: string; why: Skip }[] = [];
  // the measures on Sila whose records were checked again against the publisher, and the day (audit 228 KRC-08)
  const rechecked: { measures: string[]; checked: string }[] = [];
  const groups = new Map<string, { r: ResearchRecord; issuer: BodyId; lift: boolean }[]>();
  for (const r of records) {
    const status = (r.status ?? "").trim().toLowerCase(), grade = (r.grade ?? "").trim().toLowerCase();
    if (grade === "not found" || status === "not found") { skipped.push({ id: r.id, why: "not_found" }); continue; }
    if (!decision(r)) { skipped.push({ id: r.id, why: "not_a_decision" }); continue; }
    if (status !== "in force" && status !== "lifted") { skipped.push({ id: r.id, why: "not_in_force" }); continue; }
    const issuer = issuerOf(r.issuer);
    if (!issuer) { skipped.push({ id: r.id, why: "no_issuer" }); continue; }
    const goods = codesOf(r).join(",");
    // the lifting decision's own record: it ends the body's bans in force on these goods from these countries
    if (liftsItself(r)) {
      if (status !== "in force") { skipped.push({ id: r.id, why: "not_in_force" }); continue; }
      const key = [issuer, refOf(r), "lifts", countriesOf(r).join(","), goods].join("|");
      groups.set(key, [...(groups.get(key) ?? []), { r, issuer, lift: true }]);
      continue;
    }
    const lift = status === "lifted";
    const regional = !lift && regionsOf(r).length > 0;
    const key = [issuer, refOf(r), lift ? `lift:${r.lifted_or_amended_by ?? ""}` : "ban", goods, regional ? countriesOf(r).join(",") : ""].join("|");
    groups.set(key, [...(groups.get(key) ?? []), { r, issuer, lift }]);
  }
  const known = (cs: string[]) => cs.filter((c) => !!COUNTRY[c]);
  const decisions: ResearchDecision[] = [];
  const ids = new Set<string>();
  const unique = (id: string, codes: string[]) => { const out = ids.has(id) ? `${id}-${codes.join("")}` : id; ids.add(out); return out; };
  // the lifts read in this load, in date order, to take off the bans read with them
  const loadLifts = new Map<string, LoadLift>();
  for (const [key, g] of groups) {
    const { r, issuer, lift } = g[0];
    if (!lift || !liftsItself(r)) continue;
    loadLifts.set(key, { body: appliedBy(st, r, issuer), ref: refOf(r), day: dayOf(r, true), countries: known(g.flatMap((x) => countriesOf(x.r))),
      codes: [...new Set(g.flatMap((x) => codesOf(x.r)))], regions: g.flatMap((x) => regionsOf(x.r)), used: false });
  }
  const lifts = [...loadLifts.values()].sort((a, b) => (a.day ?? "").localeCompare(b.day ?? ""));
  // bans before lifts, so a lift taken off a ban in this load is known as used
  const order = [...groups].sort(([, a], [, b]) => Number(a[0].lift && liftsItself(a[0].r)) - Number(b[0].lift && liftsItself(b[0].r)));
  for (const [key, g] of order) {
    const { r, issuer, lift } = g[0], rs = g.map((x) => x.r.id);
    const body = appliedBy(st, r, issuer), ref = refOf(r);
    const listed = [...new Set(g.flatMap((x) => countriesOf(x.r)))], countries = known(listed);
    const lines = [...new Set(g.flatMap((x) => [x.r.text_ar, x.r.summary_en].map((l) => l?.trim() ?? "").filter(Boolean)))];
    const base = { id: "", issuer, instrument: r.instrument?.trim() ?? "", url: r.source_url?.trim() ?? "", lines, records: rs };
    // the day its records were last checked against the publisher's list (audit 228 KRC-08)
    const checked = g.map((x) => x.r.checked_on ?? "").filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().at(-1);
    // (a decision whose own day isn't printed, known only from a list that holds it in force, as customs' list of
    // prohibited imports of 1 February 2012: the day the list shows it in force)
    const iso = (x?: string) => (/^\d{4}-\d{2}-\d{2}$/.test(x ?? "") ? x : undefined);
    const issued = iso(r.date_issued) ?? iso(r.in_force_from);
    // the day it takes effect, where its record sets one after the day it was issued (audit R3-2-003)
    const fromDay = iso(r.in_force_from), from = fromDay && issued && fromDay > issued ? { from: fromDay } : {};
    if (lift && liftsItself(r)) {
      // the lifting decision itself: the bans in force on Sila it ends, on its goods, from its countries, in its regions
      const l = loadLifts.get(key)!;
      // a lift on conditions leaves the goods under them: a condition on the same goods from the same countries, by the
      // lifting decision (Customs Instruction 88/2007: PAAF's health conditions, a prior import permit, isolation, Rift
      // Valley fever vaccination, numbering; round 2 FA-127)
      const kept = both(r.conditions, r.conditions_ar), goodsOf = both(r.scope?.goods, r.scope?.goods_ar);
      if (kept?.ar && ref && l.codes.length && !(st.measures ?? []).some((m: Measure) => !m.lifted && m.org === body && m.ref === ref)) {
        const reading: CircularReading = { action: "ban", body, ref, ...(issued ? { issued } : {}), ...from, ...(goodsOf ? { product: goodsOf } : {}), hs: l.codes, countries: l.countries, issuer,
          ...(base.instrument ? { instrument: base.instrument } : {}), conditions: kept, ...(checked ? { checked } : {}), missing: [...(issued ? [] : ["issued" as const]), ...(goodsOf?.ar ? [] : ["product" as const]), "hazard" as const] };
        decisions.push({ ...base, id: unique(researchId(issuer, ref, l.countries), l.codes), reading });
      }
      const ends = (st.measures ?? []).filter((m: Measure) => !m.lifted && m.org === body && !!m.country && l.countries.includes(m.country) && codesMeet(m.hs, l.codes)
        && regionsMeet(m.regions ?? [], l.regions));
      if (!ends.length || !ref) { for (const id of rs) skipped.push({ id, why: l.used ? "applied_in_load" : "nothing_to_lift" }); continue; }
      const reading: CircularReading = { action: "lift", body, ref, ...(issued ? { issued } : {}), ...from, lifts: [...new Set(ends.map((m) => m.ref))], hs: l.codes, countries: l.countries,
        ...(l.regions.length ? { regions: l.regions } : {}), issuer, missing: issued ? [] : ["issued"] };
      decisions.push({ ...base, id: unique(researchId(issuer, ref, l.countries, true), l.codes), reading });
      continue;
    }
    if (lift) {
      // a ban recorded as lifted: the decision lifting it, by its own reference, on this record's goods and countries;
      // only a ban Sila has in force is lifted
      const by = { number: r.lifted_or_amended_by, date_issued: undefined };
      const inForce = (st.measures ?? []).some((m: Measure) => !m.lifted && m.org === body && m.ref === ref);
      if (!inForce || !refOf(by)) { for (const id of rs) skipped.push({ id, why: "nothing_to_lift" }); continue; }
      const codes = [...new Set(g.flatMap((x) => codesOf(x.r)))];
      const reading: CircularReading = { action: "lift", body, ref: refOf(by), lifts: [ref], hs: codes, countries, issuer, missing: ["issued"] };
      decisions.push({ ...base, id: unique(researchId(issuer, refOf(by), countries, true), codes), reading });
      continue;
    }
    // the ban's cells, and the lifts in this load taken off them, each issued on or after it
    const day = dayOf(r, false);
    const regions = regionsOf(r).length ? g.flatMap((x) => regionsOf(x.r)) : undefined;
    // its codes in the records' own order ("" where they name none)
    const codes = [...new Set(g.flatMap((x) => (x.r.scope?.hs ?? []).map(digits).filter((c) => [2, 4, 6, 8, 10, 12].includes(c.length))))];
    let parts: Part[] = (countries.length ? countries : [undefined]).flatMap((country) =>
      (codes.length ? codes : [""]).map((code) => ({ ...(country ? { country } : {}), code, ...(regions ? { regions } : {}) })));
    let unsplit = false;
    for (const l of lifts) {
      if (l.body !== body || (day && l.day && l.day < day)) continue;
      parts = parts.flatMap((p) => { const t = takeOff(p, l); unsplit ||= !!t.unsplit; return t.parts; });
    }
    if (!parts.length && listed.length === countries.length) { for (const id of rs) skipped.push({ id, why: "lifted_in_load" }); continue; }
    // one reading for each set of countries that kept the same goods (and, on regions, the same regions)
    const byCountry = new Map<string, Part[]>();
    for (const p of parts) byCountry.set(p.country ?? "", [...(byCountry.get(p.country ?? "") ?? []), p]);
    const shapes = new Map<string, { countries: string[]; hs: string[]; regions?: Bi[] }>();
    for (const [country, ps] of byCountry) {
      for (const rk of [...new Set(ps.map((p) => regionKey(p.regions)))]) {
        const these = ps.filter((p) => regionKey(p.regions) === rk), hs = [...new Set(these.map((p) => p.code))].filter(Boolean);
        const shape = `${[...hs].sort().join(",")}|${rk}${rk ? `|${country}` : ""}`;
        const at = shapes.get(shape) ?? { countries: [], hs, ...(these[0].regions?.length ? { regions: these[0].regions } : {}) };
        if (country) at.countries.push(country);
        shapes.set(shape, at);
      }
    }
    if (!shapes.size) shapes.set("", { countries: [], hs: [] });
    const exceptOn = [...new Set(g.flatMap((x) => x.r.scope?.except_hs ?? []).map(digits).filter(Boolean))];
    const product = both(r.scope?.goods, r.scope?.goods_ar), hazard = both(r.hazard, r.hazard_ar), except = both(r.exceptions, r.exceptions_ar), conditions = both(r.conditions, r.conditions_ar);
    for (const sh of shapes.values()) {
      const there = (st.measures ?? []).filter((m) => !m.lifted && m.org === body && m.ref === ref && (!m.country || sh.countries.includes(m.country)));
      if (there.length) { for (const id of rs) skipped.push({ id, why: "already_on_sila" }); if (checked) rechecked.push({ measures: there.map((m) => m.id), checked }); continue; }
      const on = exceptOn.filter((x) => sh.hs.some((h) => x.startsWith(h) || h.startsWith(x)));
      // what the reviewer gives: what the records leave out, an Arabic text among it, and a country Sila can't read
      const missing: CircularReading["missing"] = [
        ...(ref ? [] : ["ref" as const]), ...(issued ? [] : ["issued" as const]), ...(product?.ar ? [] : ["product" as const]),
        ...(hazard?.ar ? [] : ["hazard" as const]), ...(sh.hs.length && !unsplit ? [] : ["hs" as const]),
        ...(listed.length > countries.length || (listed.length && !sh.countries.length) ? ["countries" as const] : [])];
      const reading: CircularReading = { action: /sampl|test/i.test(r.topic ?? "") ? "test" : "ban", body, ...(ref ? { ref } : {}), ...(issued ? { issued } : {}), ...from,
        ...(product ? { product } : {}), ...(hazard ? { hazard } : {}), hs: sh.hs, countries: sh.countries, issuer, ...(base.instrument ? { instrument: base.instrument } : {}),
        ...(sh.regions?.length && sh.countries.length === 1 ? { regions: sh.regions } : {}), ...(except?.ar ? { except } : {}), ...(except?.ar && on.length ? { exceptOn: on } : {}),
        ...(conditions?.ar ? { conditions } : {}), ...(checked ? { checked } : {}), missing };
      decisions.push({ ...base, id: unique(researchId(issuer, ref, sh.countries), sh.hs), reading });
    }
  }
  // a decision already waiting, or already reviewed, from an earlier load
  const out = decisions.filter((d) => {
    const there = (st.regChanges ?? []).some((c) => c.id === d.id);
    if (there) for (const id of d.records) skipped.push({ id, why: "already_waiting" });
    return !there;
  });
  return { decisions: out, skipped, rechecked };
}

/** The ids the records' decisions would wait under, before anything on Sila is looked at (the server loads those
 * changes, so one already there is left out). */
export const researchIds = (records: ResearchRecord[]) => decisionsOf({ orgs: {} }, records).decisions.map((d) => d.id);
