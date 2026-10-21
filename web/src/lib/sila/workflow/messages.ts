import { docOn } from "../catalog";
import { lowerFirst } from "../../i18n";
import { CUSTOMS, docsOn, seesDoc } from "../view";
import type { Mail, Notice, Shipment, State } from "../types";

// What Sila tells the parties as a file runs, checked as each step's notices and e-mails go (docs/build/TRADE-FLOWS.md
// says who takes part in each step): each goes once, only to a company with a part in the file, never as a per-file
// e-mail to customs or an agency (their desks show the file), and what it says has happened has, for the one it tells.

/** A company with a part in the file: its parties, Sila's staff, customs, the agencies the file reaches. */
function partOf(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string): boolean {
  const o = st.orgs[org];
  if (!o) return false;
  if (o.kind === "operator" || org === CUSTOMS || o.kind === "agency") return true;
  return [s.importer, s.broker, s.awaitingBroker, s.exporter, s.forwarder, s.bank, s.sellerBank, s.bankHold?.bank, s.line, s.agent, s.bl?.issuer].includes(org)
    || docsOn(s).some((d) => st.docs[d]?.ebl?.steps.some((x) => x.to === org || x.by === org));
}

/**
 * What is wrong with the notices and e-mails a step sent about the file (`notices` and `mails`: only that step's). `was`:
 * the companies with a part in it before the step (one the step took off it hears so: a broker given another file).
 */
export function messageProblems(st: State, s: Shipment, notices: Notice[], mails: Mail[], was: string[] = []): string[] {
  const out: string[] = [];
  const about = (n: Notice) => n.href.includes(`id=${s.id}`) || n.title.en.includes(s.id) || n.body.en.includes(s.id);
  const mine = notices.filter(about), sent = mails.filter((m) => m.shipment === s.id);
  const name = (org: string) => st.orgs[org]?.short.en ?? org;
  // once: the same news to the same company twice in one step
  const twice = <T,>(xs: T[], key: (x: T) => string) => [...new Set(xs.map(key).filter((k, i, a) => a.indexOf(k) !== i))];
  for (const k of twice(mine, (n) => `${n.org}|${n.person ?? ""}|${n.title.en}`)) out.push(`told twice in one step: ${k.split("|")[2]} (${name(k.split("|")[0])})`);
  for (const k of twice(sent, (m) => `${m.to}|${m.email}|${m.subject.en}`)) out.push(`e-mailed twice in one step: ${k.split("|")[2]} (${name(k.split("|")[0])})`);
  // only to a company with a part in the file
  for (const n of mine) if (!partOf(st, s, n.org) && !was.includes(n.org)) out.push(`${name(n.org)} is told "${n.title.en}" about a file it has no part in`);
  for (const m of sent) if (!partOf(st, s, m.to) && !was.includes(m.to)) out.push(`${name(m.to)} is e-mailed "${m.subject.en}" about a file it has no part in`);
  // customs and the agencies get no e-mail per file: their desks list the files
  for (const m of sent) if (m.to === CUSTOMS || st.orgs[m.to]?.kind === "agency") out.push(`${name(m.to)} is e-mailed "${m.subject.en}" for one file`);
  // "X sent you the Y": the one told sees a Y on the file
  for (const n of mine) {
    const said = /sent you the (.+?) · /.exec(n.title.en)?.[1];
    if (!said) continue;
    const seen = docsOn(s).some((d) => st.docs[d] && lowerFirst(docOn(s, st.docs[d].type).en) === said && seesDoc(st, s, n.org, d));
    if (!seen) out.push(`${name(n.org)} is told "${n.title.en}" but sees no ${said} on the file`);
  }
  return out;
}
