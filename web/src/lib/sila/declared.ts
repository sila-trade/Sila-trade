import type { Shipment } from "./types";
import { kwDay } from "../format";

// ---- the declaration's facts (docs/build/FACTS-PLAN.md): where it stands, and customs' side of the file. A reader takes
// the declaration's record from here for what it states (its numbers, who prepared and approved it, when)
/** The declaration's record. */
export const declarationOf = (s: Pick<Shipment, "declaration">) => s.declaration;
/** The importer's and broker's numbers the declaration was approved with, kept on it (audit DT-03). */
export const keptParties = (s: Pick<Shipment, "declaration">) => s.declaration.parties;
/** Where the declaration stands: not prepared, prepared (a draft), approved, filed, audited, released. */
export const declStage = (s: Pick<Shipment, "declaration">) => s.declaration.state;
/** Still being prepared: not approved yet (not prepared, or a draft). */
export const beingPrepared = (s: Pick<Shipment, "declaration">) => s.declaration.state === "not_ready" || s.declaration.state === "draft";
/** Prepared by the broker and not filed yet (a draft, or approved): its filing package is what the broker attaches next. */
export const packageDue = (s: Pick<Shipment, "declaration">) => !!s.declaration.preparedAt && (s.declaration.state === "draft" || s.declaration.state === "approved");
/** A day customs or a body acted after the filing: on or after the day the declaration was filed (none given, or not
 * filed yet: nothing to hold it to). One rule for the release, what customs shows after the filing, and the steps that
 * follow (audit CR5-003). */
export const onOrAfterFiling = (s: Pick<Shipment, "declaration">, on?: string) => { const f = registeredAt(s); return !on || !f || kwDay(on) >= kwDay(f); };
/** The day customs registered the declaration in its system, which its duties, its rate and every day counted from its
 * filing are those of: the day the broker gave as it recorded the number, which it may do days later (recordFiled's
 * `on`, audit R3-2-006), else the day it recorded it. As an instant, midday in Kuwait; none before it is filed. (The day
 * Sila heard of it, filedAt, counted instead: SIM03's 7 January registration shown and counted from 8 January, Run 3
 * SIM-S1-202.) */
export function registeredAt(s: Pick<Shipment, "declaration">): string | undefined {
  const d = s.declaration, day = d.registeredOn ?? (d.filedAt ? kwDay(d.filedAt) : undefined);
  return day ? `${day}T12:00:00+03:00` : undefined;
}
/** Filed in the customs system (and on: audited, released). */
export const filedInCustoms = (s: Pick<Shipment, "declaration">) => ["filed", "audited", "released"].includes(s.declaration.state);
/** Customs released the goods, as the importer's side recorded it from the customs system: its record. */
export const releaseOf = (s: Pick<Shipment, "declaration">) => s.declaration.release;
/** The release recorded by customs itself; one the importer or its broker marked is their word, not checked against
 * MicroClear (audit KWF-01). */
export const releaseByCustoms = (s: Pick<Shipment, "declaration">) => !!s.declaration.release?.customs;
/** The release's heading, as true as the record: released by customs where customs recorded it, else a release recorded
 * by whoever marked it (its line names them; audit run 2 t3-02, KWF-01). */
export const releaseHead = (s: Pick<Shipment, "declaration">) => (releaseByCustoms(s) ? "lead.planOf.476" : "act.afterFiling.releaseRecorded") as "lead.planOf.476" | "act.afterFiling.releaseRecorded";
/** A release the importer's side marked while the file shows no filing, or an agency's refusal recorded on it: which (audit KWF-01). */
export function releaseMarkedEarly(s: Pick<Shipment, "declaration" | "after">) {
  const r = s.declaration.release;
  if (!r || r.customs) return undefined;
  const refused = Object.entries(s.after ?? {}).some(([k, v]) => k.startsWith("decision:") && v.kind === "refused");
  return refused ? { org: r.org, why: "refused" as const } : !s.declaration.tempNo && !s.declaration.finalNo ? { org: r.org, why: "unfiled" as const } : undefined;
}
/** The goods' physical examination and its result, as recorded. */
export const examinationOf = (s: Pick<Shipment, "declaration">) => s.declaration.examination;
/** The duty customs asked, and whether it is paid. */
export const dutyOf = (s: Pick<Shipment, "declaration">) => s.declaration.duty;
export const dutyPaid = (s: Pick<Shipment, "declaration">) => !!s.declaration.duty?.paidAt;
/** Customs' side of the file: the importer's consent to share it before arrival, its reaching the post, customs' review,
 * questions, notes and views. */
export const customsSide = (s: Pick<Shipment, "customs">) => s.customs;
export const sharedWithCustoms = (s: Pick<Shipment, "customs">) => !!s.customs?.shared;
/** The agencies a file shared with customs reached (each with the first documents it uses: actions.ts reachAgency). */
export const agenciesReached = (s: Pick<Shipment, "customs">) => (s.customs?.shared ? s.customs.agencies ?? [] : []);
export const customsDeclined = (s: Pick<Shipment, "customs">) => !!s.customs?.declined;
export const sharesOnAccept = (s: Pick<Shipment, "customs">) => !!s.customs?.shareOnAccept;
export const reachedCustomsAt = (s: Pick<Shipment, "customs">) => s.customs?.reachedAt;
export const customsReview = (s: Pick<Shipment, "customs">) => s.customs?.reviewed;
export const customsQuestions = (s: Pick<Shipment, "customs">) => s.customs?.questions ?? [];
/** The file's documents released to parties by the importer (who, which documents, when). */
export const releasesOf = (s: Pick<Shipment, "releases">) => s.releases ?? [];
