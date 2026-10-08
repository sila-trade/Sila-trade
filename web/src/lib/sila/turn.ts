import { type Bi, arDocsOf } from "../i18n";
import { nextActs } from "./bank";
import { DOC } from "./catalog";
import { clock } from "./env";
import { isActionable, isOpen, stage } from "./engine";
import { isApproval } from "./process";
import type { Shipment, State } from "./types";
import { releasePlan } from "./view";

const b = (en: string, ar: string): Bi => ({ en, ar });
const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);

/**
 * Whose turn it is on a file, for the workflow simulation's overview: each party with something to do now, and what,
 * the one the file waits on most first. Worked out from the same rules the parties' own next steps follow.
 */
export function whoseTurn(st: Pick<State, "docs" | "orgs" | "mandates" | "bankSets">, s: Shipment, now = clock()): { org: string; what: Bi }[] {
  if (s.cancelled) return [];
  const out = new Map<string, Bi>();
  const add = (org: string | undefined, what: Bi) => { if (org && st.orgs[org] && !out.has(org)) out.set(org, what); };
  const d = s.declaration;
  const side = s.broker ?? s.importer;
  // a question in words from customs or an agency, waiting for its answer
  const q = s.customs.questions.find((x) => x.state === "open" && !x.type);
  if (q) add(side, q.org ? b(`Answer ${st.orgs[q.org]?.short.en ?? "the agency"}'s question`, `الرد على سؤال ${st.orgs[q.org]?.short.ar ?? "الجهة"}`) : b("Answer customs' question", "الرد على سؤال الجمارك"));
  // documents that came in, with the importer until it shares them
  const group = releasePlan(st, s);
  if (group) add(s.importer, group.docs.length === 1 ? b(`Send the ${lower(DOC[st.docs[group.docs[0]].type].name.en)} on`, `إرسال ${DOC[st.docs[group.docs[0]].type].name.ar} إلى الأطراف`) : b(`Send ${group.docs.length} documents on`, `إرسال ${arDocsOf(group.docs.length)} إلى الأطراف`));
  // documents owed now, the earliest first; the broker's appointment as the parties' own screens put it: the importer
  // chooses its broker, a brokerage asked accepts, one invited registers, and the importer signs once it has
  for (const it of s.checklist.filter((i) => isOpen(i) && isActionable(i, s, now)).sort((x, y) => (x.dueAt ?? "~").localeCompare(y.dueAt ?? "~"))) {
    if (it.type === "MANDATE" && !s.broker) {
      const m = s.awaitingBroker ? st.mandates.find((x) => x.importer === s.importer && x.broker === s.awaitingBroker && (x.state === "pending" || x.state === "requested")) : undefined;
      if (!m) add(s.importer, b("Choose the broker", "اختيار المخلّص"));
      else if (m.state === "requested") add(m.broker, b("Accept the appointment", "قبول التفويض"));
      else if (!st.orgs[m.broker]?.member) add(m.broker, b("Register on Sila", "التسجيل في صلة"));
      else add(s.importer, b("Sign the broker's appointment", "توقيع تفويض المخلّص"));
      continue;
    }
    // an approval is applied for at its agency first, and its certificate submitted once granted
    const ask = isApproval(it.type) ? (it.progress ? b(`Submit the ${lower(it.label.en)} once granted`, `تقديم ${it.label.ar} عند صدوره`) : b(`Apply for the ${lower(it.label.en)}`, `طلب ${it.label.ar}`)) : b(`Send the ${lower(it.label.en)}`, `إرسال ${it.label.ar}`);
    add(it.owner, it.state === "needs_correction" ? b(`Correct the ${lower(it.label.en)}`, `تصحيح ${it.label.ar}`) : ask);
  }
  // paid through the banks: the bank named, the documents presented to it, its acts
  if ((s.payment === "lc" || s.payment === "cad") && !s.bank && d.state === "not_ready") add(s.importer, b("Name its bank", "تسمية البنك"));
  for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id)) {
    if (!set.to && s.bank && set.org === s.exporter) add(s.exporter, b("Present the documents to the bank", "تقديم المستندات إلى البنك"));
    if (set.to && nextActs(s, set, st.bankSets).length) add(set.to, s.payment === "lc" ? b("Examine the documents presented", "فحص المستندات المقدّمة") : b("Record the collection", "تسجيل التحصيل"));
  }
  // the declaration, then customs' check and the release, then the goods out of the port
  if (s.broker) {
    if (d.state === "not_ready" && stage(s) === "ready") add(s.broker, b("Prepare the declaration", "إعداد البيان"));
    if (d.state === "draft") add(s.broker, b("Approve the declaration", "اعتماد البيان"));
    if (d.state === "approved") add(s.broker, b("File it in MicroClear", "تقديمه في مايكروكلير"));
    if ((d.state === "filed" || d.state === "audited") && d.duty && d.duty.amount > 0 && !d.duty.paidAt) add(s.importer, b("Pay the duty", "دفع الرسوم"));
    if (d.state === "filed" && (!d.duty || d.duty.amount <= 0 || d.duty.paidAt)) add(s.broker, b("Record the customs check", "تسجيل الفحص الجمركي"));
    if (d.state === "audited" && s.eta && Date.parse(s.eta) <= now) add(s.broker, b("Record the release", "تسجيل الإفراج"));
  }
  if (d.state === "released" && !s.port?.collectedAt) add(side, b("Collect the goods", "استلام البضاعة"));
  return [...out].map(([org, what]) => ({ org, what }));
}
