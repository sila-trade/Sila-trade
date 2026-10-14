"use client";
import { answersCall, bankCalls, creditConfirmed } from "@/lib/sila/bank";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { agentRole, docOn } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { canSetDistribution, releaseTargets } from "@/lib/sila/policy";
import { releaseDocuments, setDistribution } from "@/lib/sila/store";
import { type Bi, arDocs } from "@/lib/i18n";
import type { DocType, Shipment, State } from "@/lib/sila/types";
import { CUSTOMS, currentDocs, needsDoc, releasePlan, seesDoc, toRelease, usersOf } from "@/lib/sila/view";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Modal, Switch } from "../ui";
import { useTx } from "./bits";

/** A party's role on the file, as a release names it. */
export function roleOn(st: Pick<State, "orgs">, s: Shipment, org: string): Bi {
  if (org === CUSTOMS) return { en: "", ar: "" };
  if (org === s.importer) return { en: "Importer", ar: "المستورد" };
  if (org === s.broker) return { en: "Customs broker", ar: "المخلّص الجمركي" };
  if (org === s.exporter) return { en: "Supplier", ar: "المورد" };
  if (org === s.forwarder && org === s.agent) return s.mode === "air" ? { en: "Forwarder and agent at the airport", ar: "وكيل الشحن والوكيل في المطار" } : { en: "Forwarder and agent at the port", ar: "وكيل الشحن والوكيل الملاحي في الميناء" };
  if (org === s.forwarder) return { en: "Forwarder", ar: "وكيل الشحن" };
  if (org === s.agent) return agentRole(s.mode);
  if (org === s.line) return { en: "Shipping line", ar: "الخط الملاحي" };
  if (st.orgs[org]?.kind === "agency") return { en: "Approves the goods", ar: "تعتمد البضاعة" };
  return { en: "", ar: "" };
}

import { partyLabel } from "@/lib/sila/plan";
export { partyLabel };

/**
 * The importer's own document goes, as it signs it into the file, to the parties that use it: the signing panel says
 * who. Nothing for anyone else's (it waits for the importer's release).
 */
export function sharedWith(me: Me, s: Shipment, type: DocType, L: (b: Bi) => string, tx: (en: string, ar: string) => string): { label: string; value: string }[] {
  // the seller's documents under a credit or a collection reach the buyer's bank, presented with the last of them
  if (me.org.id === s.exporter && s.bank && (s.payment === "lc" ? creditConfirmed(me.st, s) : s.payment === "cad") && bankCalls(me.st, s).some((t) => answersCall(t, type)))
    return [{ label: tx("Also goes to", "ويصل أيضاً إلى"), value: tx(`${L(me.st.orgs[s.bank]?.short ?? { en: "", ar: "" })}, presented with the last of the ${s.payment === "lc" ? "credit's" : "collection's"} documents`, `${L(me.st.orgs[s.bank]?.short ?? { en: "", ar: "" })}، ويُقدَّم مع آخر مستندات ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}`) }];
  if (me.org.id !== s.importer) return [];
  const targets = releaseTargets(me.st, me.actor, s);
  const to = usersOf(me.st, s, type).filter((o) => targets.includes(o));
  return to.length ? [{ label: tx("Then seen by", "ثم يطّلع عليه"), value: to.map((o) => L(partyLabel(me.st, s, o))).join(tx(", ", "، ")) }] : [];
}

/** Who, besides the importer, sees a document on the file. */
export function seenBy(st: State, s: Shipment, docId: string, me: Me): string[] {
  return releaseTargets(st, me.actor, s).filter((o) => seesDoc(st, s, o, docId));
}

/**
 * Sending documents on (docs/adr/0014): what is waiting, each document to the parties that use it, in one go; or
 * documents chosen by hand, each to the parties that use it (only those are offered). Nobody gets a document it has no
 * use for. Not a signed act: who sent what, and when, is in the file's history.
 */
export function ReleaseModal({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  return open ? <Picker s={s} me={me} onClose={onClose} /> : null;
}

function Picker({ s, me, onClose }: { s: Shipment; me: Me; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const targets = releaseTargets(st, me.actor, s);
  // it opens on everything waiting, each document to the parties that use it; or, chosen by hand
  const plan = releasePlan(st, s);
  const [byHand, setByHand] = useState(!plan);
  const docs = currentDocs(st, s).map((id) => st.docs[id]).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
  const [picked, setPicked] = useState<string[]>(() => (plan?.docs ?? []).filter((id) => docs.some((d) => d.id === id)));
  // a party unticked keeps none of the picked documents; every party that uses one is ticked to begin with
  const [held, setHeld] = useState<string[]>([]);
  const toggle = (xs: string[], set: (v: string[]) => void, x: string) => set(xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
  const name = (org: string) => L(partyLabel(st, s, org));
  const join = (xs: string[]) => (lang === "ar" ? xs.join("، ") : xs.join(", "));
  const docName = (id: string) => L(docOn(s, st.docs[id].type));
  // each picked document to the parties that use it (or had its earlier version) and don't have it yet
  const route = (ids: string[]) => ids.map((d) => ({ doc: d, to: targets.filter((o) => needsDoc(st, s, o, d) && !seesDoc(st, s, o, d)) })).filter((x) => x.to.length);
  const send = (plan: { doc: string; to: string[] }[]) => {
    if (!plan.length) return;
    releaseDocuments(me.actor, s.id, [...new Set(plan.flatMap((x) => x.to))], plan.map((x) => x.doc), plan);
    onClose();
  };
  if (plan && !byHand) {
    const waiting = route(plan.docs);
    return (
      <Modal open wide onClose={onClose} title={tx("Send documents", "إرسال المستندات")}
        footer={<>
          <button onClick={() => setByHand(true)} className={cx(btn.ghost, "me-auto")}>{tx("Choose documents", "اختر المستندات")}</button>
          <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button onClick={() => send(waiting)} className={btn.primary}>{tx("Send", "أرسل")}</button>
        </>}>
        <p className="mb-3 text-[13px] text-muted">{tx("Each document goes only to the parties that use it.", "يذهب كل مستند إلى الأطراف التي تستخدمه فقط.")}</p>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {waiting.map(({ doc: id, to }) => {
            const d = st.docs[id];
            return (
              <li key={id} className="px-3.5 py-2.5">
                <span className="block text-[13px] font-medium">{docName(id)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                <span className="block text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })}</span>
                <span className="mt-0.5 block text-[12.5px] text-fg">{tx(`To ${join(to.map(name))}`, `إلى ${join(to.map(name))}`)}</span>
              </li>
            );
          })}
        </ul>
      </Modal>
    );
  }
  const chosen = route(picked);
  // the parties that use one of the picked documents, each with what it gets
  const users = targets.filter((o) => chosen.some((x) => x.to.includes(o)));
  const gets = (o: string) => chosen.filter((x) => x.to.includes(o)).map((x) => x.doc);
  const out = chosen.map((x) => ({ doc: x.doc, to: x.to.filter((o) => !held.includes(o)) })).filter((x) => x.to.length);
  return (
    <Modal open wide onClose={onClose} title={tx("Send documents", "إرسال المستندات")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!out.length} onClick={() => send(out)} className={btn.primary}>{tx("Send", "أرسل")}</button>
      </>}>
      <div className="space-y-5">
        <section>
          <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Documents", "المستندات")}</h3>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {docs.map((d) => {
              const has = seenBy(st, s, d.id, me);
              return (
                <li key={d.id}>
                  <label className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                    <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(picked, setPicked, d.id)} aria-label={docName(d.id)} className="mt-0.5 size-4 shrink-0 accent-sea-500" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{docName(d.id)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                      <span className="block text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(d.at, lang)}</span>
                      <span className="block text-[12px] text-faint">{has.length ? tx(`Seen by ${join(has.map(name))}`, `يطّلع عليه ${join(has.map(name))}`) : tx("Not sent on yet", "لم يُرسل بعد")}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Goes to", "يذهب إلى")}</h3>
          {!picked.length ? <p className="text-[12.5px] text-muted">{tx("Pick the documents: the parties that use them show here.", "اختر المستندات لتظهر هنا الأطراف التي تستخدمها.")}</p>
            : !users.length ? <p className="text-[12.5px] text-muted">{tx("Every party that uses these documents has them already.", "لدى كل طرف يستخدم هذه المستندات نسخته منها.")}</p>
            : <ul className="divide-y divide-line rounded-xl border border-line">
              {users.map((o) => (
                <li key={o}>
                  <label className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                    <input type="checkbox" checked={!held.includes(o)} onChange={() => toggle(held, setHeld, o)} aria-label={name(o)} className="mt-0.5 size-4 shrink-0 accent-sea-500" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{name(o)}</span>
                      <span className="block text-[12px] text-muted">{join(gets(o).map(docName))}</span>
                    </span>
                    <span className="shrink-0 text-[12px] text-muted">{L(roleOn(st, s, o))}</span>
                  </label>
                </li>
              ))}
            </ul>}
        </section>
      </div>
    </Modal>
  );
}

/** The importer's view of who sees what on the file, and the way to update them. */
export function ReleaseCard({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const st = me.st;
  const targets = releaseTargets(st, me.actor, s);
  if (!targets.length) return null;
  const docs = currentDocs(st, s);
  const auto = !!s.autoRelease;
  // sending automatically, only what can't go yet waits (one returned for correction waits for it)
  const waiting = auto ? (releasePlan(st, s)?.docs.length ?? 0) : toRelease(st, s).length;
  // each party: the documents it sees, out of those it sees or uses (a party that uses none shows no count)
  const uses = (o: string, d: string) => !!st.docs[d] && usersOf(st, s, st.docs[d].type, d).includes(o);
  const parties = targets.filter((o) => o !== CUSTOMS || s.customs.shared).map((o) => ({ o, n: docs.filter((d) => seesDoc(st, s, o, d)).length, of: docs.filter((d) => seesDoc(st, s, o, d) || uses(o, d)).length }));
  return (
    <Card>
      <CardHeader title={tx("Parties", "الأطراف")} count={waiting || undefined} sub={waiting ? tx(`${waiting} document${waiting > 1 ? "s" : ""} not sent on yet`, `لم يُرسل بعد: ${arDocs(waiting)}`) : undefined}
        action={<button onClick={() => setOpen(true)} className={cx(waiting ? btn.primary : btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Share2 className="size-4" />{tx("Send documents", "إرسال المستندات")}</button>} />
      <ul className="divide-y divide-line text-[12.5px]">
        {parties.map(({ o, n, of }) => (
          <li key={o} className="flex items-center justify-between gap-3 px-5 py-2.5">
            <span className="min-w-0 truncate font-medium">{L(partyLabel(st, s, o))}</span>
            {of > 0 && <span className="shrink-0 text-muted">{tx(`${n} of ${of}`, `${n} من ${of}`)}</span>}
          </li>
        ))}
      </ul>
      {canSetDistribution(st, me.actor, s) && (
        <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 text-[12.5px]">
          <div className="min-w-0">
            <div className="font-medium text-fg">{tx("Send documents automatically", "إرسال المستندات تلقائياً")}</div>
            <div className="text-muted">{auto
              ? tx("Each document goes to the parties that use it as soon as it comes in.", "يذهب كل مستند إلى الأطراف التي تستخدمه فور وصوله.")
              : tx("Documents wait for you to send them on.", "تنتظر المستندات حتى ترسلها أنت.")}</div>
          </div>
          <Switch checked={auto} onChange={(on) => setDistribution(me.actor, s.id, on)} label={tx("Send documents automatically", "إرسال المستندات تلقائياً")} />
        </div>
      )}
      <ReleaseModal s={s} me={me} open={open} onClose={() => setOpen(false)} />
    </Card>
  );
}
