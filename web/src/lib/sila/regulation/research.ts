import type { Bi } from "../../i18n";
import type { Measure, State } from "../types";
import { BODIES, type BodyId } from "../law";
import { COUNTRY } from "../catalog";
import type { CircularReading } from "./circular";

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
export type Skip = "not_in_force" | "not_found" | "no_issuer" | "not_a_decision" | "nothing_to_lift" | "already_on_sila" | "already_waiting";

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

/**
 * The decisions the records make, and why each record left out made none: a ban in force (its countries, regions,
 * exception and conditions), or a lift of a ban Sila has in force; a record not in force, not found, with no issuer
 * Sila knows, or of a decision already on Sila or waiting, is left out. Records of one decision come together: on whole
 * countries, one reading of them all; on regions, one reading for each country.
 */
export function decisionsOf(st: Pick<State, "orgs"> & Partial<Pick<State, "measures" | "regChanges">>, records: ResearchRecord[]) {
  const skipped: { id: string; why: Skip }[] = [];
  const groups = new Map<string, { r: ResearchRecord; issuer: BodyId; lift: boolean }[]>();
  for (const r of records) {
    const status = (r.status ?? "").trim().toLowerCase(), grade = (r.grade ?? "").trim().toLowerCase();
    if (grade === "not found" || status === "not found") { skipped.push({ id: r.id, why: "not_found" }); continue; }
    if (!decision(r)) { skipped.push({ id: r.id, why: "not_a_decision" }); continue; }
    if (status !== "in force" && status !== "lifted") { skipped.push({ id: r.id, why: "not_in_force" }); continue; }
    const issuer = issuerOf(r.issuer);
    if (!issuer) { skipped.push({ id: r.id, why: "no_issuer" }); continue; }
    // the lifting decision's own record: it ends the body's bans in force on the same goods from the same country
    if (liftsItself(r)) {
      if (status !== "in force") { skipped.push({ id: r.id, why: "not_in_force" }); continue; }
      const key = [issuer, refOf(r), "lifts", (r.scope?.countries ?? []).join(",")].join("|");
      groups.set(key, [...(groups.get(key) ?? []), { r, issuer, lift: true }]);
      continue;
    }
    const lift = status === "lifted";
    const regions = !lift && (r.scope?.regions ?? []).some((x) => x.trim());
    const key = [issuer, refOf(r), lift ? `lift:${r.lifted_or_amended_by ?? ""}` : "ban", regions ? (r.scope?.countries ?? []).join(",") : ""].join("|");
    groups.set(key, [...(groups.get(key) ?? []), { r, issuer, lift }]);
  }
  const decisions: ResearchDecision[] = [];
  for (const g of groups.values()) {
    const { r, issuer, lift } = g[0], ids = g.map((x) => x.r.id);
    const body = appliedBy(st, r, issuer), ref = refOf(r);
    const countries = [...new Set(g.flatMap((x) => x.r.scope?.countries ?? []).map((c) => c.trim().toUpperCase()).filter((c) => !!COUNTRY[c]))].sort();
    const lines = [...new Set(g.flatMap((x) => [x.r.text_ar, x.r.summary_en].map((l) => l?.trim() ?? "").filter(Boolean)))];
    const base = { id: "", issuer, instrument: r.instrument?.trim() ?? "", url: r.source_url?.trim() ?? "", lines, records: ids };
    if (lift && liftsItself(r)) {
      // the lifting decision itself: the bans in force it ends are the body's on these goods from these countries
      const codes = (r.scope?.hs ?? []).map(digits).filter(Boolean);
      const ends = (st.measures ?? []).filter((m: Measure) => !m.lifted && m.org === body && !!m.country && countries.includes(m.country) &&
        (!codes.length || codes.some((c) => m.hs.startsWith(c) || c.startsWith(m.hs))));
      if (!ends.length || !ref) { for (const id of ids) skipped.push({ id, why: "nothing_to_lift" }); continue; }
      const issued = (r.date_issued ?? "").match(/^\d{4}-\d{2}-\d{2}$/) ? r.date_issued : undefined;
      const reading: CircularReading = { action: "lift", body, ref, ...(issued ? { issued } : {}), lifts: [...new Set(ends.map((m) => m.ref))], hs: [], countries, issuer,
        missing: issued ? [] : ["issued"] };
      decisions.push({ ...base, id: researchId(issuer, ref, countries, true), reading });
      continue;
    }
    if (lift) {
      // the decision lifting it, by its own reference; only a ban Sila has in force is lifted
      const by = { number: r.lifted_or_amended_by, date_issued: undefined };
      const inForce = (st.measures ?? []).some((m: Measure) => !m.lifted && m.org === body && m.ref === ref);
      if (!inForce || !refOf(by)) { for (const id of ids) skipped.push({ id, why: "nothing_to_lift" }); continue; }
      const reading: CircularReading = { action: "lift", body, ref: refOf(by), lifts: [ref], hs: [], countries, issuer, missing: ["issued"] };
      decisions.push({ ...base, id: researchId(issuer, refOf(by), countries, true), reading });
      continue;
    }
    if ((st.measures ?? []).some((m) => !m.lifted && m.org === body && m.ref === ref && (!m.country || countries.includes(m.country)))) { for (const id of ids) skipped.push({ id, why: "already_on_sila" }); continue; }
    const regionsEn = g.flatMap((x) => x.r.scope?.regions ?? []), regionsAr = g.flatMap((x) => x.r.scope?.regions_ar ?? []);
    const regions = regionsEn.map((en, i) => ({ en: en.trim(), ar: regionsAr[i]?.trim() || en.trim() })).filter((x) => x.en);
    const hs = [...new Set(g.flatMap((x) => x.r.scope?.hs ?? []).map(digits).filter((c) => [2, 4, 6, 8, 10, 12].includes(c.length)))];
    const exceptOn = [...new Set(g.flatMap((x) => x.r.scope?.except_hs ?? []).map(digits).filter(Boolean))];
    const product = both(r.scope?.goods, r.scope?.goods_ar), hazard = both(r.hazard, r.hazard_ar), except = both(r.exceptions, r.exceptions_ar), conditions = both(r.conditions, r.conditions_ar);
    const issued = (r.date_issued ?? "").match(/^\d{4}-\d{2}-\d{2}$/) ? r.date_issued : undefined;
    // what the reviewer gives: what the records leave out, an Arabic text among it
    const missing: CircularReading["missing"] = [
      ...(ref ? [] : ["ref" as const]), ...(issued ? [] : ["issued" as const]), ...(product?.ar ? [] : ["product" as const]),
      ...(hazard?.ar ? [] : ["hazard" as const]), ...(hs.length ? [] : ["hs" as const])];
    const reading: CircularReading = { action: /sampl|test/i.test(r.topic ?? "") ? "test" : "ban", body, ...(ref ? { ref } : {}), ...(issued ? { issued } : {}),
      ...(product ? { product } : {}), ...(hazard ? { hazard } : {}), hs, countries, issuer, ...(base.instrument ? { instrument: base.instrument } : {}),
      ...(regions.length && countries.length === 1 ? { regions } : {}), ...(except?.ar ? { except } : {}), ...(except?.ar && exceptOn.length ? { exceptOn } : {}),
      ...(conditions?.ar ? { conditions } : {}), missing };
    decisions.push({ ...base, id: researchId(issuer, ref, countries), reading });
  }
  // a decision already waiting, or already reviewed, from an earlier load
  const out = decisions.filter((d) => {
    const there = (st.regChanges ?? []).some((c) => c.id === d.id);
    if (there) for (const id of d.records) skipped.push({ id, why: "already_waiting" });
    return !there;
  });
  return { decisions: out, skipped };
}

/** The ids the records' decisions would wait under, before anything on Sila is looked at (the server loads those
 * changes, so one already there is left out). */
export const researchIds = (records: ResearchRecord[]) => decisionsOf({ orgs: {} }, records).decisions.map((d) => d.id);
