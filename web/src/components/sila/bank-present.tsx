"use client";
import Link from "next/link";
import { useState } from "react";
import { CircleCheck, CircleDashed, Send, TriangleAlert } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { answersCall, bankCalls, creditConfirmed, creditOf, eblWithPresentation, examineBy, presentationDue, presentBy } from "@/lib/sila/bank";
import { docAs } from "@/lib/sila/catalog";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { collectingOf } from "@/lib/sila/engine";
import { canPresentNow, canSendSetOriginals } from "@/lib/sila/policy";
import { eblReady } from "@/lib/sila/kyb";
import { presentAsTheyAre } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx } from "../ui";
import { useTx } from "./bits";
import { RulebookNote, useRulebookField } from "./rulebook";
import { rulebookAccepted } from "@/lib/sila/parties";
import { SendOriginalsForm, setStanding } from "./bank-acts";
import { bankSetHref } from "@/lib/sila/plan";
import { owns } from "@/lib/i18n";

/** The latest set presented to the file's bank, not replaced by a later one. */
const presentedSet = (me: Me, s: Shipment) => (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && !!x.to && x.to === s.bank && !x.replacedBy)
  .sort((a, b) => (a.presentedAt ?? "").localeCompare(b.presentedAt ?? "")).at(-1);

/**
 * Each document the credit (or the collection) calls for, in or still to come, with who sends it: what the bank is
 * presented with once the last is in.
 */
function Calls({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const calls = [...new Set(bankCalls(me.st, s))];
  return (
    <ul className="divide-y divide-line border-t border-line text-[12.5px]">
      {calls.map((t) => {
        const it = s.checklist.find((i) => !i.question && answersCall(t, i.type));
        // (a document its sender added unasked, a bill of exchange under D/P, goes with the others once it is in)
        const added = !it ? s.docs.map((id) => me.st.docs[id]).find((d) => !!d && answersCall(t, d.type)) : undefined;
        const done = it?.state === "checked" || !!added;
        const who = it ? L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" }) : "";
        // the viewer's own documents: what it still does, not its own name
        const mine = !!it && it.owner === me.org.id;
        return (
          <li key={t} className="flex items-center gap-2.5 px-5 py-2">
            {done ? <CircleCheck className="size-4 shrink-0 text-ok" /> : <CircleDashed className="size-4 shrink-0 text-faint" />}
            <span className="min-w-0 flex-1 truncate">{L(docAs(s, it?.doc ? me.st.docs[it.doc] : added, t))}</span>
            <span className="shrink-0 text-muted">{done ? tx("In", "وصل") : it?.state === "needs_correction" ? (mine ? tx("To correct", "للتصحيح") : tx(`Being corrected by ${who}`, `قيد التصحيح لدى ${who}`))
              // in, with a read its sender still confirms: it counts once confirmed
              : it?.state === "in_review" ? (mine ? tx("To confirm", "للتأكيد") : tx(`Being confirmed by ${who}`, `قيد التأكيد لدى ${who}`)) : mine ? tx("To send", "للإرسال") : who ? tx(`From ${who}`, `من ${who}`) : tx("Not asked yet", "لم يُطلب بعد")}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The seller's view of its presentation to the buyer's bank: the documents go to the bank as they come in, and with the
 * last one they are presented, with nothing to make or send. Held only when Sila's pre-check found something: the
 * seller corrects the document, or presents them as they are (signed). Then where the bank stands on them.
 */
export function PresentToBank({ s, me, token, className }: { s: Shipment; me: Me; token?: string; className?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [signing, setSigning] = useState(false);
  const rulebookField = useRulebookField(me.org);
  const st = me.st;
  if (me.org.id !== s.exporter || !(s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) return null;
  const lc = s.payment === "lc";
  const bank = s.bank ? L(st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : "";
  const buyerName = L(st.orgs[s.importer]?.short ?? { en: "the buyer", ar: "المشتري" });
  const set = presentedSet(me, s);
  const due = s.bank ? presentationDue(st, s, new Date(clock()).toISOString()) : undefined;
  const last = lc ? presentBy(st, s) : undefined;
  const ref = creditOf(st, s)?.ref;
  const can = canPresentNow(st, s, me.actor);
  // the eBL the seller holds goes with the documents, under the same signature, when the bank is its next holder
  const ebl = eblWithPresentation(st, s, me.org.id);
  const eblGoes = !!ebl && eblReady(st, me.org.id) && eblReady(st, ebl.to);
  const eblDoc = ebl ? st.docs[ebl.doc] : undefined;
  // the signature accepts Sila's eBL Rulebook for the company too, once a version (eBL Rulebook, 2.2)
  const termsLine = eblGoes && <RulebookNote org={me.org} className="mt-3 text-[12.5px] text-muted" />;
  // presented: where the bank stands on them, and the set itself
  if (set && !due) {
    const by = lc ? examineBy(set) : undefined;
    return (
      <Card id="bank" className={className}>
        {/* (once the bank acted, the step above says what it did: here, when they went to it) */}
        <CardHeader title={tx(`Presented to ${bank}`, `قُدّمت إلى ${bank}`)} sub={set.acts?.length && set.presentedAt && !set.replacedBy ? tx(`On ${fmtDate(set.presentedAt, "en")}`, `في ${fmtDate(set.presentedAt, "ar")}`) : `${setStanding(me, s, set, lang)}${by && !set.acts?.length ? tx(`. It examines them by ${fmtDate(by, "en")}`, `، ويفحصها بحلول ${fmtDate(by, "ar")}`) : ""}`}
          action={<Link href={bankSetHref(me, s, set.id, token)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Open", "افتحوا")}</Link>} />
        {/* the originals follow the scans by courier: the bank examines or presents them once it has them */}
        {canSendSetOriginals(st, s, me.actor, set) && <SendOriginalsForm s={s} me={me} set={set} />}
      </Card>
    );
  }
  const title = s.bank ? tx(`Your documents for ${bank}`, `مستنداتكم إلى ${bank}`) : tx("Your documents for the bank", "مستنداتكم إلى البنك");
  return (
    <Card id="bank" className={className}>
      <CardHeader title={title}
        sub={!s.bank ? tx(`They go to ${owns(L(st.orgs[s.importer]?.short ?? { en: "the buyer", ar: "المشتري" }))} bank once it names it.`, `تُرسل إلى بنك ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "المشتري" })} بعد أن يسمّيه.`)
          : due?.held.length ? tx("Held: Sila found problems to look at before presenting them.", "متوقفة: وجدت صلة ملاحظات تستدعي المراجعة قبل تقديمها.")
          : due ? tx("All in.", "اكتملت.")
          : !lc && collectingOf(s)?.answer !== "accepted" ? tx(`They go to ${bank} once it agrees to handle the collection.`, `تُرسل إلى ${bank} بعد أن يقبل التحصيل.`)
          // (a collection's documents go with the seller's instruction, URC 522 Art. 4)
          : !lc && !s.collectionTerms ? tx(`They go to ${bank} with your collection instruction, below.`, `تُرسل إلى ${bank} مع تعليمات التحصيل أدناه.`)
          : tx(`Each goes to ${bank} as it comes in. With the last one they are presented${lc ? ` under ${ref ?? "the credit"}` : " for collection"}, and ${lc ? "it checks them" : "it presents them to the buyer"}.${last ? ` Last day: ${fmtDate(last, "en")}.` : ""}`,
            `يصل كل مستند إلى ${bank} عند وروده، ومع آخرها تُقدَّم ${lc ? `بموجب ${ref ?? "الاعتماد"}` : "للتحصيل"}، ${lc ? "فيفحصها" : "فيقدّمها إلى المشتري"}.${last ? ` آخر يوم: ${fmtDate(last, "ar")}.` : ""}`)} />
      {due?.held.length ? (
        <div className="border-t border-line px-5 py-3.5 text-[12.5px]">
          <ul className="space-y-1.5">
            {due.held.map((r, i) => <li key={i} className="flex items-start gap-2 text-warn"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" /><span><span className="font-medium">{L(r.label)}</span>: {L(r.detail)}</span></li>)}
          </ul>
          <p className="mt-2.5 text-muted">{due.held.every((r) => r.credit) ? tx(`Once the credit is amended they go to ${bank}. Or present them as they are: ${bank} decides whether to take them up.`, `بعد تعديل الاعتماد تُرسل إلى ${bank}. أو قدّموها كما هي، ويقرّر ${bank} قبولها.`)
            : due.held.some((r) => r.credit) ? tx(`Correct the document, and ask ${buyerName} to have the credit amended for the rest. Then they go to ${bank}. Or present them as they are: ${bank} decides whether to take them up.`, `صحّحوا المستند، واطلبوا من ${buyerName} تعديل الاعتماد في الباقي، ثم تُرسل إلى ${bank}. أو قدّموها كما هي، ويقرّر ${bank} قبولها.`)
            : tx(`Correct the document and they go to ${bank} as corrected. Or present them as they are: ${bank} decides whether to take them up.`, `صحّحوا المستند فتُرسل إلى ${bank} مصحّحة. أو قدّموها كما هي، ويقرّر ${bank} قبولها.`)}</p>
          {can && termsLine}
          {can && <button onClick={() => setSigning(true)} className={cx(btn.secondary, "mt-3")}><Send className="size-4 rtl:-scale-x-100" />{eblGoes ? tx("Present them as they are, with the eBL", "قدّموها كما هي مع سند الشحن الإلكتروني") : tx("Present them as they are", "قدّموها كما هي")}</button>}
        </div>
      ) : due ? (
        <div className="border-t border-line px-5 py-3.5">
          {can && termsLine}
          {can && <button onClick={() => setSigning(true)} className={cx(btn.primary, termsLine ? "mt-3" : "")}><Send className="size-4 rtl:-scale-x-100" />{eblGoes ? tx(`Present them to ${bank} with the eBL`, `قدّموها إلى ${bank} مع سند الشحن الإلكتروني`) : tx(`Present them to ${bank}`, `قدّموها إلى ${bank}`)}</button>}
        </div>
      ) : s.bank ? <Calls s={s} me={me} /> : null}
      {due && (
        <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }} act={{ name: "presentAsTheyAre", subject: s.id }}
          title={due.held.length ? tx(`Present the documents to ${bank} as they are`, `تقديم المستندات إلى ${bank} كما هي`) : tx(`Present the documents to ${bank}`, `تقديم المستندات إلى ${bank}`)}
          fields={[
            { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
            ...(ref ? [{ label: tx("Credit", "الاعتماد"), value: ref, mono: true }] : []),
            { label: tx("Documents", "المستندات"), value: due.docs.map((d) => L(docAs(s, st.docs[d]))).join(tx(", ", "، ")) },
            ...(due.held.length ? [{ label: tx("Found by Sila's check", "ما وجده فحص صلة"), value: due.held.map((r) => L(r.label)).join(tx(", ", "، ")) }] : []),
            ...(eblGoes ? rulebookField : []),
            ...(eblGoes && eblDoc ? [{ label: ebl!.hand ? tx("eBL handed over", "سند الشحن الإلكتروني المسلَّم") : tx("eBL endorsed", "سند الشحن الإلكتروني المظهَّر"), value: `${eblDoc.number} → ${bank}`, mono: true }] : []),
          ]}
          confirmLabel={tx("Sign and present", "وقّعوا وقدّموا")}
          onSigned={() => { presentAsTheyAre(me.actor, s.id, eblGoes, eblGoes && !rulebookAccepted(me.org)); setSigning(false); }} />
      )}
    </Card>
  );
}

/**
 * The buyer's bank, before anything is presented to it: the documents its credit (or the collection) calls for, as
 * they come in. They are presented to it with the last of them, and its examination runs from then.
 */
export function ComingToBank({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const st = me.st;
  if (me.org.id !== s.bank || !(s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) return null;
  if ((st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === me.org.id)) return null;
  const calls = [...new Set(bankCalls(st, s))];
  const inNow = calls.filter((t) => s.checklist.some((i) => !i.question && answersCall(t, i.type) && i.state === "checked")).length;
  return (
    <Card className="mt-6">
      <CardHeader title={s.payment === "lc" ? tx("Documents under the credit", "المستندات بموجب الاعتماد") : tx("Documents for collection", "مستندات التحصيل")}
        sub={tx(`${inNow} of ${calls.length} in. Each reaches you as it comes in. With the last, they are presented to you${s.payment === "lc" ? ", and your examination runs from then" : ""}.`, `وصل ${inNow} من ${calls.length}. يصلكم كل مستند عند وروده، ومع آخرها تُقدَّم إليكم${s.payment === "lc" ? "، ويبدأ فحصكم من حينها" : ""}.`)} />
      <Calls s={s} me={me} />
    </Card>
  );
}
