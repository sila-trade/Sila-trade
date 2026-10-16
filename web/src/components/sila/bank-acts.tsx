"use client";
import Link from "next/link";
import { Fragment, useState } from "react";
import { Check, Circle, FileStack, Landmark, PackageCheck, Printer, Send } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { actName, answersCall, bankCalls, collectionDue, DISPOSAL, examineBy, importerAsk, maturityOf, nextActs, presentBy, tenorText } from "@/lib/sila/bank";
import { docOn } from "@/lib/sila/catalog";
import { collectingOf, docOf, isOpen, orderBill } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { canActOnSet, canAnswerAmendment, canAnswerCollection, canAnswerPresentation, canAnswerWaiver, canDeclineAmendment, canDeclineCredit, canInstructCollection, canPresentSet, canReleaseGoods, canSetCollectionTerms, eblActive } from "@/lib/sila/policy";
import { answerAmendment, answerCollection, answerWaiver, declineAmendment, declineCredit, honourCollection, instructCollection, presentBankSet, recordBankAct, refuseCollection, releaseGoods, setCollectionTerms } from "@/lib/sila/store";
import type { BankAct, BankActKind, BankSet, CollectionInstruction, Disposal, Shipment } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";
import { StepList, type Step } from "./steps";
import { DocModal } from "./paper";
import { TermHelp } from "./explain";
import { arDocs, lowerFirst, owns } from "@/lib/i18n";
import { AskImporterButton } from "./credit-request";

const signer = (me: Me) => ({ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed });

/** Where a presented set stands, in one line: the bank, and its latest act with its reference. */
export function setStanding(me: Me, s: Shipment, set: BankSet, lang: "en" | "ar") {
  const L = (x: { en: string; ar: string }) => x[lang];
  if (!set.to) return "";
  if (set.replacedBy) return lang === "en" ? `Replaced by ${set.replacedBy}` : `حلّت محلها ${set.replacedBy}`;
  const bank = L(me.st.orgs[set.to]?.short ?? { en: "", ar: "" });
  const last = set.acts?.[set.acts.length - 1];
  if (!last) return set.to === me.org.id ? (lang === "en" ? `Presented to you ${fmtDate(set.presentedAt, "en")}` : `قُدّمت إليكم ${fmtDate(set.presentedAt, "ar")}`)
    : lang === "en" ? `Presented to ${bank} ${fmtDate(set.presentedAt, "en")}` : `قُدّمت إلى ${bank} ${fmtDate(set.presentedAt, "ar")}`;
  return `${bank}: ${L(actName(s, last.kind))}${last.ref ? ` · ${last.ref}` : ""}`;
}

/**
 * A set's way through the banks, for everyone who sees it: presented to the buyer's bank (through the seller's own),
 * then each act that bank recorded with its reference. The seller presents it from here; the bank records its acts.
 */
export function SetAtBank({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const present = canPresentSet(st, s, me.actor, set);
  // with an eBL on the file, the documents are released by endorsing it to the importer: never recorded apart
  const viaEbl = eblActive(st, s);
  const acts = canActOnSet(st, me.actor, set) ? nextActs(s, set, st.bankSets).filter((k) => k !== "released" || !viaEbl) : [];
  const toEndorse = viaEbl && canActOnSet(st, me.actor, set) && nextActs(s, set, st.bankSets).includes("released");
  if (!set.to && !present && !(set.org === me.org.id && me.org.id === s.exporter)) return null;
  const bank = s.bank ? L(st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : "";
  return (
    <Card className="mb-6 print:hidden">
      <CardHeader title={tx("At the bank", "لدى البنك")}
        sub={set.to ? undefined : s.bank ? tx(`Present it to ${bank}, ${owns(L(st.orgs[s.importer]?.short ?? { en: "", ar: "" }))} bank for this ${s.payment === "lc" ? "credit" : "collection"}.`, `قدّمها إلى ${bank}، بنك ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} لهذا ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}.`)
          : tx(`${L(st.orgs[s.importer]?.short ?? { en: "The buyer", ar: "المشتري" })} hasn't named its bank yet. You present the set once it has.`, `لم يسمِّ ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "المشتري" })} بنكه بعد، وتقدّم المجموعة بعد أن يسمّيه.`)}
        action={present ? <PresentButton s={s} me={me} set={set} /> : undefined} />
      {set.to && (
        <ol className="divide-y divide-line">
          <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
            <Send className="mt-0.5 size-4 shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{tx(`Presented to ${L(st.orgs[set.to]?.short ?? { en: "", ar: "" })}`, `قُدّمت إلى ${L(st.orgs[set.to]?.short ?? { en: "", ar: "" })}`)}</div>
              <div className="text-[12.5px] text-muted">{L(st.orgs[set.org]?.short ?? { en: "", ar: "" })}{set.through ? tx(`, through ${set.through}`, `، عبر ${set.through}`) : ""} · {fmtDate(set.presentedAt, lang, true)}</div>
            </div>
          </li>
          {(set.acts ?? []).map((x, i, all) => (<Fragment key={i}>
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 font-medium">{x.kind === "presented" && me.org.id === s.importer ? s.collection === "da" ? tx("Presented to you for acceptance", "قُدّمت إليك للقبول") : tx("Presented to you for payment", "قُدّمت إليك للسداد") : L(actName(s, x.kind))}
                  {x.kind === "discrepant" && <Badge tone="bad">{tx("Refused", "مرفوض")}</Badge>}
                  {(x.kind === "released" || x.kind === "accepted") && <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge>}
                </div>
                <div className="text-[12.5px] text-muted">{x.ref && <><span className="ltr font-mono">{x.ref}</span> · </>}{L(st.orgs[set.to!]?.short ?? { en: "", ar: "" })} · {fmtDate(x.at, lang, true)}</div>
                {x.note && <p className="mt-1 text-[12.5px] text-fg">{x.note}</p>}
                {x.docs?.length ? <p className="mt-1 text-[12.5px] text-muted">{tx("Returned for correction", "أُعيدت للتصحيح")}: {x.docs.map((d) => L(docOn(s, st.docs[d]?.type ?? "OTHER") ?? { en: d, ar: d })).join(tx(", ", "، "))}</p> : null}
              </div>
            </li>
            {set.drawee && set.drawee.at >= x.at && (i === all.length - 1 || all[i + 1].at > set.drawee.at) && <DraweeSaid s={s} me={me} set={set} />}
            {set.atMaturity && set.atMaturity.at >= x.at && (i === all.length - 1 || all[i + 1].at > set.atMaturity.at) && <DraweeSaid s={s} me={me} set={set} due />}
          </Fragment>))}
          {set.waiver && (
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1">
                <div className="font-medium">{set.waiver.waive ? tx(`${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} waives the discrepancies`, `تتنازل ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} عن أوجه عدم المطابقة`) : tx(`${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} doesn't waive the discrepancies`, `لا تتنازل ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} عن أوجه عدم المطابقة`)}</div>
                <div className="text-[12.5px] text-muted">{L(st.people[set.waiver.by]?.name ?? { en: "", ar: "" })} · {fmtDate(set.waiver.at, lang, true)}</div>
              </div>
            </li>
          )}
          {set.replacedBy && (
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <FileStack className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1 text-muted">{tx(`Replaced by ${set.replacedBy}, presented in its place`, `حلّت محلها ${set.replacedBy}، المقدّمة بدلاً منها`)}</div>
            </li>
          )}
        </ol>
      )}
      {set.to && s.payment === "cad" && s.collectionTerms && <TermsLine s={s} />}
      {set.instruction && <p className="border-t border-line px-5 py-3 text-[13px]"><span className="font-medium">{tx(`${owns(L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" }))} instruction`, `تعليمات ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`)}: </span>{L(INSTRUCTION[set.instruction.kind])}{set.instruction.note ? ` · ${set.instruction.note}` : ""} <span className="text-muted">· {fmtDate(set.instruction.at, lang, true)}</span></p>}
      {acts.length > 0 && <RecordAct s={s} me={me} set={set} acts={acts} />}
      {canInstructCollection(st, s, me.actor, set) && <InstructBank s={s} me={me} set={set} />}
      {canAnswerWaiver(st, s, me.actor, set) && <WaiverAnswer s={s} me={me} set={set} />}
      {canAnswerPresentation(st, s, me.actor, set) && <PresentationAnswer s={s} me={me} set={set} />}
      {toEndorse && <p className="border-t border-line px-5 py-3.5 text-[13px] text-muted">{tx(`Endorsing the eBL to ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} releases these documents and the goods, under your reference.`, `تظهير البوليصة الإلكترونية إلى ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} يُفرج عن هذه المستندات والبضاعة، بمرجعكم.`)}</p>}
    </Card>
  );
}

/** The importer's answer to the collection presented to it, as one line among the bank's acts. */
function DraweeSaid({ s, me, set, due }: { s: Shipment; me: Me; set: BankSet; due?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const d = (due ? set.atMaturity : set.drawee)!, imp = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" }), da = s.collection === "da" && !due, lc = s.payment === "lc";
  if (due) return (
    <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
      <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{d.pay ? tx(`${imp} pays the draft when it falls due`, `تسدّد ${imp} الكمبيالة عند استحقاقها`) : tx(`${imp} won't pay the draft when it falls due`, `لن تسدّد ${imp} الكمبيالة عند استحقاقها`)}</div>
        <div className="text-[12.5px] text-muted">{L(me.st.people[d.by]?.name ?? { en: "", ar: "" })} · {fmtDate(d.at, lang, true)}</div>
        {d.reason && <p className="mt-1 text-[12.5px] text-fg">{d.reason}</p>}
      </div>
    </li>
  );
  if (lc) return (
    <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
      <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{tx(`${imp} settles the credit`, `تسوّي ${imp} الاعتماد`)}</div>
        <div className="text-[12.5px] text-muted">{L(me.st.people[d.by]?.name ?? { en: "", ar: "" })} · {fmtDate(d.at, lang, true)}</div>
      </div>
    </li>
  );
  return (
    <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
      <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{d.pay ? (da ? tx(`${imp} accepts the draft`, `تقبل ${imp} الكمبيالة`) : tx(`${imp} pays`, `تسدّد ${imp}`)) : da ? tx(`${imp} doesn't accept the draft`, `لا تقبل ${imp} الكمبيالة`) : tx(`${imp} doesn't pay`, `لا تسدّد ${imp}`)}</div>
        <div className="text-[12.5px] text-muted">{L(me.st.people[d.by]?.name ?? { en: "", ar: "" })} · {fmtDate(d.at, lang, true)}</div>
        {d.reason && <p className="mt-1 text-[12.5px] text-fg">{d.reason}</p>}
      </div>
    </li>
  );
}

/**
 * The importer answers the collection presented to it: it pays from its account with the bank (or accepts the draft),
 * signed as its instruction; or it says why it doesn't, which the bank records unpaid and passes on (URC 522 Art. 26).
 */
function PresentationAnswer({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [refusing, setRefusing] = useState(false);
  const [why, setWhy] = useState("");
  const [signing, setSigning] = useState(false);
  const st = me.st, ask = importerAsk(s, set);
  if (!ask) return null;
  const bank = L(st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" }), seller = L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" });
  const due = collectionDue(st, set), ref = set.acts?.find((x) => x.kind === "presented" || x.kind === "complying")?.ref, matures = maturityOf(set);
  const said = ask === "maturity" ? set.atMaturity : set.drawee;
  const W = {
    pay: { head: tx(`Pay ${due || bank}`, `سدّد ${due || bank}`), body: tx(`${bank} presents ${owns(seller)} documents, below, for payment. Tell it to pay from your account and it releases them to you once paid.`, `يقدّم ${bank} مستندات ${seller}، أدناه، للسداد. اطلب منه السداد من حسابك فيفرج عنها إليك بعد السداد.`),
      yes: tx("Pay from your account", "السداد من حسابك"), no: tx("Don't pay", "لا تسدّد"), noun: tx("pay", "السداد"), title: tx(`Pay the collection on set ${set.id}`, `سداد التحصيل في المجموعة ${set.id}`), says: tx(`Pay it from our account with ${bank}; release the documents to us`, `السداد من حسابنا لدى ${bank}، والإفراج عن المستندات إلينا`) },
    accept: { head: tx(`Accept the draft${due ? ` for ${due}` : ""}`, `اقبل الكمبيالة${due ? ` بمبلغ ${due}` : ""}`), body: tx(`${bank} presents ${owns(seller)} documents, below, against your acceptance of the draft. Accept it and the bank releases them to you.`, `يقدّم ${bank} مستندات ${seller}، أدناه، مقابل قبولك الكمبيالة. اقبلها فيفرج البنك عنها إليك.`),
      yes: tx("Accept the draft", "اقبل الكمبيالة"), no: tx("Don't accept", "لا تقبل"), noun: tx("accept", "القبول"), title: tx(`Accept the draft on set ${set.id}`, `قبول الكمبيالة في المجموعة ${set.id}`), says: tx(`Accept the draft drawn by ${seller}; release the documents to us`, `قبول الكمبيالة المسحوبة من ${seller}، والإفراج عن المستندات إلينا`) },
    settle: { head: tx(`Settle ${due || "the credit"} with ${bank}`, `سوِّ ${due || "الاعتماد"} مع ${bank}`), body: tx(`${bank} found ${owns(seller)} documents, below, complying with the credit and honours them. Tell it to debit your account and it releases them to you.`, `وجد ${bank} مستندات ${seller}، أدناه، مطابقة للاعتماد ويسدّد قيمتها. اطلب منه الخصم من حسابك فيفرج عنها إليك.`),
      yes: tx("Debit your account", "الخصم من حسابك"), no: "", noun: "", title: tx(`Settle the credit on set ${set.id}`, `تسوية الاعتماد في المجموعة ${set.id}`), says: tx(`Debit our account with ${bank} for the credit; release the documents to us`, `الخصم من حسابنا لدى ${bank} لقيمة الاعتماد، والإفراج عن المستندات إلينا`) },
    maturity: { head: tx(`Pay the draft${due ? ` for ${due}` : ""}${matures ? ` by ${fmtDate(matures, "en")}` : ""}`, `سدّد الكمبيالة${due ? ` بمبلغ ${due}` : ""}${matures ? ` بحلول ${fmtDate(matures, "ar")}` : ""}`), body: tx(`You accepted it, and it falls due${matures ? ` on ${fmtDate(matures, "en")}` : ""}. Tell ${bank} to pay it from your account then, or say why you won't.`, `قبلتها وتستحق${matures ? ` في ${fmtDate(matures, "ar")}` : ""}. اطلب من ${bank} سدادها من حسابك حينها، أو أبلغه بسبب عدم السداد.`),
      yes: tx("Pay from your account", "السداد من حسابك"), no: tx("Won't pay", "لن أسدّد"), noun: tx("pay", "السداد"), title: tx(`Pay the accepted draft on set ${set.id}`, `سداد الكمبيالة المقبولة في المجموعة ${set.id}`), says: tx(`Pay the draft from our account with ${bank} when it falls due`, `سداد الكمبيالة من حسابنا لدى ${bank} عند استحقاقها`) },
  }[ask];
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{W.head}</h3>
      <p className="mt-1 text-[12.5px] text-muted">{said ? tx(`You told ${bank} on ${fmtDate(said.at, "en")} that you won't ${W.noun}. You can still do it while it holds the documents.`, `أبلغت ${bank} في ${fmtDate(said.at, "ar")} بعدم ${W.noun}، ويمكنك ذلك ما دام يحتفظ بالمستندات.`) : W.body}</p>
      {refusing && <div className="mt-3"><label className={label} htmlFor={`why-${set.id}`}>{tx(`Why (${bank} and ${seller} read this)`, `السبب (يقرؤه ${bank} و${seller})`)}</label><textarea id={`why-${set.id}`} rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {!refusing ? <>
          <button onClick={() => setSigning(true)} className={btn.primary}>{W.yes}</button>
          {!said && W.no && <button onClick={() => setRefusing(true)} className={btn.secondary}>{W.no}</button>}
        </> : <>
          <button disabled={!why.trim()} onClick={() => { refuseCollection(me.actor, s.id, set.id, why.trim()); setRefusing(false); setWhy(""); }} className={btn.danger}>{tx(`Send to ${bank}`, `أرسل إلى ${bank}`)}</button>
          <button onClick={() => { setRefusing(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </>}
      </div>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "honourCollection", subject: s.id }}
        title={W.title}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Bank", "البنك"), value: bank },
          ...(ref ? [{ label: tx("Bank's reference", "مرجع البنك"), value: ref, mono: true }] : []),
          ...(due ? [{ label: tx("Amount", "المبلغ"), value: due, mono: true }] : []),
          ...(ask === "maturity" && matures ? [{ label: tx("Falls due", "تاريخ الاستحقاق"), value: fmtDate(matures, "en") }] : []),
          ...(ask === "accept" && s.collectionTerms?.tenor ? [{ label: tx("Tenor", "الأجل"), value: L(tenorText(s.collectionTerms.tenor)) }] : []),
          { label: tx("Your instruction", "تعليماتك"), value: W.says },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { honourCollection(me.actor, s.id, set.id); setSigning(false); }} />
    </div>
  );
}

const INSTRUCTION: Record<CollectionInstruction, { en: string; ar: string }> = {
  hold: { en: "Keep holding the documents", ar: "الاحتفاظ بالمستندات" },
  return: { en: "Return the documents", ar: "إعادة المستندات" },
  protest: { en: "Have the draft protested and return it", ar: "الاحتجاج على الكمبيالة وإعادتها" },
};

/** The seller's collection instruction as the collecting bank acts on it: proceeds, charges, protest, unpaid, tenor. */
function TermsLine({ s }: { s: Shipment }) {
  const { L } = useT();
  const tx = useTx();
  const k = s.collectionTerms!;
  return (
    <p className="border-t border-line px-5 py-3 text-[13px]"><span className="font-medium">{tx("Collection instruction", "تعليمات التحصيل")}: </span>
      {tx(`proceeds to ${k.account}${k.remitting ? `, ${k.remitting}` : ""}; charges for the ${k.charges === "drawee" ? "importer" : "seller"}; ${k.protest ? "protest if unpaid" : "no protest"}; if unpaid, ${lowerFirst(INSTRUCTION[k.onUnpaid].en)}${k.tenor ? `; draft at ${L(tenorText(k.tenor))}` : ""}.`,
        `الحصيلة إلى ${k.account}${k.remitting ? `، ${k.remitting}` : ""}؛ الرسوم على ${k.charges === "drawee" ? "المستورد" : "البائع"}؛ ${k.protest ? "احتجاج عند عدم السداد" : "دون احتجاج"}؛ وعند عدم السداد ${INSTRUCTION[k.onUnpaid].ar}${k.tenor ? `؛ الكمبيالة لأجل ${L(tenorText(k.tenor))}` : ""}.`)}
    </p>
  );
}

/** The seller tells its collecting bank what to do once the collection went unpaid (URC 522 Art. 26(c)). */
function InstructBank({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [kind, setKind] = useState<CollectionInstruction>(set.acts?.at(-1)?.kind === "dishonoured" ? "protest" : "hold");
  const [note, setNote] = useState("");
  const [signing, setSigning] = useState(false);
  const bank = L(me.st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" });
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{tx(`Instruct ${bank}`, `أعطِ ${bank} تعليماتك`)}</h3>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "instructCollection", subject: s.id }}
        title={tx(`Your instruction to ${bank} on set ${set.id}`, `تعليماتك إلى ${bank} على المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Bank", "البنك"), value: bank },
          { label: tx("Instruction", "التعليمات"), value: L(INSTRUCTION[kind]) },
          ...(note.trim() ? [{ label: tx("Note", "ملاحظة"), value: note.trim() }] : []),
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { instructCollection(me.actor, s.id, set.id, kind, note); setSigning(false); }} />
      <div className="mt-3 flex flex-wrap gap-2">
        {(["hold", "return", "protest"] as const).map((k) => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={cx(kind === k ? btn.primary : btn.secondary, "px-3 py-1.5")}>{L(INSTRUCTION[k])}</button>)}
      </div>
      <div className="mt-3 max-w-lg"><label htmlFor="ins-note" className={label}>{tx("Note to the bank (optional)", "ملاحظة للبنك (اختياري)")}</label><input id="ins-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} className={field} /></div>
      <button onClick={() => setSigning(true)} className={cx(btn.primary, "mt-3")}>{tx("Send the instruction", "أرسل التعليمات")}</button>
    </div>
  );
}

/** The seller's collection instruction (URC 522 Art. 4), given before its documents go for collection. */
export function CollectionTerms({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const k = s.collectionTerms;
  const [account, setAccount] = useState(k?.account ?? "");
  const [remitting, setRemitting] = useState(k?.remitting ?? "");
  const [charges, setCharges] = useState<"drawee" | "drawer">(k?.charges ?? "drawer");
  const [protest, setProtest] = useState(k?.protest ?? false);
  const [onUnpaid, setOnUnpaid] = useState<CollectionInstruction>(k?.onUnpaid ?? "hold");
  const [days, setDays] = useState(String(k?.tenor?.days ?? 60));
  const [from, setFrom] = useState<"sight" | "bl">(k?.tenor?.from ?? "sight");
  const [signing, setSigning] = useState(false);
  if (me.org.id !== s.exporter || s.payment !== "cad") return null;
  const can = canSetCollectionTerms(me.st, s, me.actor), da = s.collection === "da";
  if (!can && !k) return null;
  const bank = s.bank ? L(me.st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : tx("the collecting bank", "البنك المحصّل");
  const opt = (on: boolean, pick: () => void, text: string) => <button type="button" onClick={pick} aria-pressed={on} className={cx(on ? btn.primary : btn.secondary, "px-3 py-1.5")}>{text}</button>;
  return (
    <Card id="collection" className="mt-6">
      <CardHeader title={tx("Collection instruction", "تعليمات التحصيل")} sub={can ? tx(`Your documents go to ${bank} with it.`, `تُرسل مستنداتك إلى ${bank} معها.`) : tx(`Given ${fmtDate(k!.at, "en")}; it went with your documents.`, `أُعطيت في ${fmtDate(k!.at, "ar")}، وأُرسلت مع مستنداتك.`)} />
      {can ? (
        <div className="space-y-4 px-5 py-4 text-[13px]">
          <div className="flex flex-wrap gap-3">
            <div className="w-64"><label htmlFor="ct-account" className={label}>{tx("Account for the proceeds (IBAN)", "حساب الحصيلة (IBAN)")}</label><input id="ct-account" value={account} onChange={(e) => setAccount(e.target.value)} maxLength={80} className={cx(field, "ltr")} /></div>
            <div className="w-64"><label htmlFor="ct-bank" className={label}>{tx("Your bank (optional)", "بنككم (اختياري)")}</label><input id="ct-bank" value={remitting} onChange={(e) => setRemitting(e.target.value)} maxLength={120} className={field} /></div>
          </div>
          <div><div className={label}>{tx("Collection charges", "رسوم التحصيل")}</div><div className="flex flex-wrap gap-2">{opt(charges === "drawer", () => setCharges("drawer"), tx("Ours", "علينا"))}{opt(charges === "drawee", () => setCharges("drawee"), tx("The importer's", "على المستورد"))}</div></div>
          <div><div className={label}>{tx("Protest the draft if it isn't paid", "الاحتجاج على الكمبيالة إن لم تُسدَّد")}</div><div className="flex flex-wrap gap-2">{opt(!protest, () => setProtest(false), tx("No", "لا"))}{opt(protest, () => setProtest(true), tx("Yes", "نعم"))}</div></div>
          <div><div className={label}>{tx(`If ${da ? "the draft isn't accepted" : "it isn't paid"}`, `إن لم ${da ? "تُقبل الكمبيالة" : "تُسدَّد"}`)}</div><div className="flex flex-wrap gap-2">{(["hold", "return", "protest"] as const).map((x) => <Fragment key={x}>{opt(onUnpaid === x, () => setOnUnpaid(x), L(INSTRUCTION[x]))}</Fragment>)}</div></div>
          {da && <div className="flex flex-wrap items-end gap-3">
            <div className="w-28"><label htmlFor="ct-days" className={label}>{tx("Tenor, days", "الأجل بالأيام")}</label><input id="ct-days" type="number" min={1} max={360} value={days} onChange={(e) => setDays(e.target.value)} className={field} /></div>
            <div className="flex flex-wrap gap-2">{opt(from === "sight", () => setFrom("sight"), tx("After sight", "من الاطلاع"))}{opt(from === "bl", () => setFrom("bl"), tx("After the transport document's date", "من تاريخ مستند النقل"))}</div>
          </div>}
          <button disabled={!account.trim() || (da && !(Number(days) >= 1 && Number(days) <= 360))} onClick={() => setSigning(true)} className={btn.primary}>{k ? tx("Save the instruction", "احفظ التعليمات") : tx("Give the instruction", "أعطِ التعليمات")}</button>
          <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "setCollectionTerms", subject: s.id }}
            title={tx(`Collection instruction to ${bank}`, `تعليمات التحصيل إلى ${bank}`)}
            fields={[
              { label: tx("Proceeds to", "الحصيلة إلى"), value: `${account.trim()}${remitting.trim() ? `, ${remitting.trim()}` : ""}`, mono: true },
              { label: tx("Collection charges", "رسوم التحصيل"), value: charges === "drawer" ? tx("Ours", "علينا") : tx("The importer's", "على المستورد") },
              { label: tx("Protest", "الاحتجاج"), value: protest ? tx("Yes", "نعم") : tx("No", "لا") },
              { label: tx("If unpaid", "عند عدم السداد"), value: L(INSTRUCTION[onUnpaid]) },
              ...(da ? [{ label: tx("Tenor", "الأجل"), value: L(tenorText({ days: Math.round(Number(days)), from })) }] : []),
            ]}
            confirmLabel={tx("Sign and send", "وقّع وأرسل")}
            onSigned={() => { setCollectionTerms(me.actor, s.id, { account, remitting, charges, protest, onUnpaid, ...(da ? { tenor: { days: Math.round(Number(days)), from } } : {}) }); setSigning(false); }} />
        </div>
      ) : <TermsLine s={s} />}
    </Card>
  );
}

/** The applicant's signed answer to its bank's refusal: it waives the discrepancies, or not (the bank then decides). */
function WaiverAnswer({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [waive, setWaive] = useState<boolean | null>(null);
  const bank = L(me.st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" });
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{tx(`Answer ${owns(bank)} refusal`, `أجب على رفض ${bank}`)}</h3>
      <p className="mt-1 text-[12.5px] text-muted">{tx(`Tell ${bank} whether you waive the discrepancies. Whether it then takes up the documents is its decision.`, `أبلغ ${bank} إن كنت تتنازل عن أوجه عدم المطابقة. وقبوله المستندات بعد ذلك قراره.`)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setWaive(true)} className={btn.primary}>{tx("Waive the discrepancies", "تنازل عن أوجه عدم المطابقة")}</button>
        <button onClick={() => setWaive(false)} className={btn.secondary}>{tx("Don't waive", "لا تتنازل")}</button>
      </div>
      <SignDrawer open={waive !== null} onClose={() => setWaive(null)} tone="company" signer={signer(me)} act={{ name: "answerWaiver", subject: s.id }}
        title={waive ? tx(`Waive the discrepancies on set ${set.id}`, `التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`) : tx(`Don't waive the discrepancies on set ${set.id}`, `عدم التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Bank", "البنك"), value: bank },
          { label: tx("Refusal", "الرفض"), value: set.acts?.[set.acts.length - 1]?.ref ?? "", mono: true },
          { label: tx("Your answer", "إجابتك"), value: waive ? tx("Waive the discrepancies", "التنازل عن أوجه عدم المطابقة") : tx("Don't waive", "عدم التنازل") },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { answerWaiver(me.actor, s.id, set.id, !!waive); setWaive(null); }} />
    </div>
  );
}

/** The seller presents its set to the buyer's bank: through which bank of its own, then its signature. */
function PresentButton({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [signing, setSigning] = useState(false);
  const [through, setThrough] = useState(set.bank ?? "");
  const bank = L(me.st.orgs[s.bank ?? ""]?.short ?? { en: "", ar: "" });
  // the last day to present under the credit: 21 days after shipment, or its own period, and never after it expires
  const last = s.payment === "lc" ? presentBy(me.st, s) : undefined;
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.primary, "shrink-0 px-3 py-1.5 text-[12.5px]")}><Send className="size-4" />{tx(`Present to ${bank}`, `قدّمها إلى ${bank}`)}</button>
      <Modal open={open && !signing} onClose={() => setOpen(false)} title={tx(`Present ${set.id} to ${bank}`, `قدّم ${set.id} إلى ${bank}`)}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
        </>}>
        <div className="space-y-3 text-[13px]">
          <p className="text-muted">{s.payment === "lc" ? tx(`${bank} examines the documents against the credit and records its decision here, with its reference.`, `يفحص ${bank} المستندات مقابل الاعتماد ويسجّل قراره هنا بمرجعه.`) : s.collection === "da" ? tx(`${bank} presents the documents to the buyer and releases them against its acceptance of the bill of exchange, recording each step here with its reference.`, `يقدّم ${bank} المستندات إلى المشتري ويفرج عنها مقابل قبوله الكمبيالة، ويسجّل كل خطوة هنا بمرجعها.`) : tx(`${bank} presents the documents to the buyer and releases them against payment, recording each step here with its reference.`, `يقدّم ${bank} المستندات إلى المشتري ويفرج عنها مقابل السداد، ويسجّل كل خطوة هنا بمرجعها.`)}</p>
          {last && <p className="font-medium">{tx(`Present by ${fmtDate(last, "en")}.`, `قدّموها حتى ${fmtDate(last, "ar")}.`)}</p>}
          {/* the bank it gave when it made the set isn't asked again */}
          {s.sellerBank ? <p>{tx(`Through ${L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" })}.`, `عبر ${L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" })}.`)}</p>
            : set.bank ? <p>{tx(`Through ${set.bank}.`, `عبر ${set.bank}.`)}</p>
            : <div><label className={label} htmlFor="ps-through">{tx("Through your bank (optional)", "عبر بنكك (اختياري)")}</label><input id="ps-through" value={through} onChange={(e) => setThrough(e.target.value)} className={field} /></div>}
        </div>
      </Modal>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "presentBankSet", subject: s.id }}
        title={tx(`Present document set ${set.id} to ${bank}`, `تقديم مجموعة المستندات ${set.id} إلى ${bank}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Documents", "المستندات"), value: tx(`${set.docs.length} documents`, `${arDocs(set.docs.length)}`) },
          { label: tx("Presented to", "يُقدَّم إلى"), value: bank },
          ...(s.sellerBank ? [{ label: tx("Through", "عبر"), value: L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" }) }] : through.trim() ? [{ label: tx("Through", "عبر"), value: through.trim() }] : []),
          { label: tx("Under", "بموجب"), value: s.payment === "lc" ? tx("Letter of credit", "اعتماد مستندي") : tx("Documentary collection", "تحصيل مستندي") },
        ]}
        confirmLabel={tx("Sign and present", "وقّع وقدّم")}
        onSigned={() => { presentBankSet(me.actor, s.id, set.id, through); setSigning(false); setOpen(false); }} />
    </>
  );
}

/** The bank records what it did with the set: its decision, its own reference, and (refused) the discrepancies. `bare`:
 * inside a step of its own, which names it. */
function RecordAct({ s, me, set, acts, bare, initial }: { s: Shipment; me: Me; set: BankSet; acts: BankActKind[]; bare?: boolean; initial?: { kind: BankActKind; note?: string } }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [kind, setKind] = useState<BankActKind>(initial && acts.includes(initial.kind) ? initial.kind : acts[0]);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState(initial?.note ?? "");
  const [back, setBack] = useState<string[]>([]);
  const [signing, setSigning] = useState(false);
  const [maturity, setMaturity] = useState("");
  const [disposal, setDisposal] = useState<Disposal | null>(null);
  const pick = acts.includes(kind) ? kind : acts[0];
  const ok = (pick !== "discrepant" || (!!note.trim() && !!disposal)) && (pick !== "accepted" || !!maturity);
  const said = note.trim();
  // the last day to examine the presentation (UCP 600 Art. 14 b)
  const by = (pick === "complying" || pick === "discrepant") ? examineBy(set) : undefined;
  // a refusal can send the documents the discrepancies are on back to whoever sent them: those still the file's latest
  const st = me.st;
  const returnable = set.docs.filter((id) => s.checklist.some((i) => i.doc === id));
  const sent = pick === "discrepant" ? back.filter((id) => returnable.includes(id)) : [];
  return (
    <div className={bare ? "" : "border-t border-line px-5 py-4"}>
      {!bare && <h3 className="text-[13.5px] font-semibold">{tx("Record what you did", "سجّلوا ما قمتم به")}</h3>}
      {by && <p className="mt-0.5 text-[12.5px] text-muted">{tx(`Examine by ${fmtDate(by, "en")}, the fifth banking day after the presentation.`, `الفحص حتى ${fmtDate(by, "ar")}، اليوم المصرفي الخامس بعد التقديم.`)}</p>}
      <div className={cx(bare ? "" : "mt-2", "space-y-1.5", bare && acts.length < 2 && "hidden")}>
        {acts.map((k) => (
          <label key={k} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
            <input type="radio" name={`act-${set.id}`} checked={pick === k} onChange={() => setKind(k)} className="size-4 accent-sea-500" />{L(actName(s, k))}
          </label>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><label className={label} htmlFor={`ref-${set.id}`}>{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id={`ref-${set.id}`} value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
        {pick === "accepted" && <div><label className={label} htmlFor={`mat-${set.id}`}>{tx("Maturity date of the accepted draft", "تاريخ استحقاق الكمبيالة المقبولة")}</label><input id={`mat-${set.id}`} type="date" value={maturity} onChange={(e) => setMaturity(e.target.value)} className={cx(field, "ltr")} /></div>}
        <div className="sm:col-span-2"><label className={label} htmlFor={`note-${set.id}`}>{pick === "discrepant" ? tx("The discrepancies", "أوجه عدم المطابقة") : tx("Note (optional)", "ملاحظة (اختيارية)")}</label>
          <textarea id={`note-${set.id}`} rows={pick === "discrepant" ? 3 : 2} value={note} onChange={(e) => setNote(e.target.value)} className={field} /></div>
      </div>
      {pick === "discrepant" && (
        <fieldset className="mt-3">
          <legend className={label}>{tx("What you do with the documents", "ما تفعلونه بالمستندات")}</legend>
          <div className="space-y-1.5">
            {(Object.keys(DISPOSAL) as Disposal[]).map((k) => (
              <label key={k} className="flex cursor-pointer items-start gap-2.5 text-[13px]">
                <input type="radio" name={`disp-${set.id}`} checked={disposal === k} onChange={() => setDisposal(k)} className="mt-0.5 size-4 accent-sea-500" />{L(DISPOSAL[k])}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {pick === "discrepant" && returnable.length > 0 && (
        <fieldset className="mt-3">
          <legend className={label}>{tx("Return for correction", "أعيدوها للتصحيح")}</legend>
          <div className="space-y-1.5">
            {returnable.map((id) => (
              <label key={id} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
                <input type="checkbox" checked={back.includes(id)} onChange={() => setBack(back.includes(id) ? back.filter((x) => x !== id) : [...back, id])} className="size-4 accent-sea-500" />
                <span>{L(docOn(s, st.docs[id]?.type ?? "OTHER") ?? { en: id, ar: id })}</span>
                <span className="text-[12px] text-muted">{L(st.orgs[st.docs[id]?.submittedBy ?? ""]?.short ?? { en: "", ar: "" })}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button disabled={!ok} onClick={() => setSigning(true)} className={cx(btn.primary, "mt-3")}>{tx("Review and sign", "راجع ووقّع")}</button>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "recordBankAct", subject: s.id }}
        title={tx(`${L(actName(s, pick))}: set ${set.id}`, `${L(actName(s, pick))}: المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
          { label: tx("Recorded", "المسجّل"), value: L(actName(s, pick)) },
          ...(ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
          ...(said ? [{ label: pick === "discrepant" ? tx("Discrepancies", "أوجه عدم المطابقة") : tx("Note", "ملاحظة"), value: said }] : []),
          ...(pick === "discrepant" && disposal ? [{ label: tx("The documents", "المستندات"), value: L(DISPOSAL[disposal]) }] : []),
          ...(pick === "accepted" && maturity ? [{ label: tx("Matures on", "تستحق في"), value: fmtDate(maturity, lang) }] : []),
          ...(sent.length ? [{ label: tx("Returned for correction", "تُعاد للتصحيح"), value: sent.map((id) => L(docOn(s, st.docs[id]?.type ?? "OTHER") ?? { en: id, ar: id })).join(tx(", ", "، ")) }] : []),
        ]}
        confirmLabel={tx("Sign and record", "وقّع وسجّل")}
        onSigned={() => { recordBankAct(me.actor, s.id, set.id, pick, ref, said, sent, { ...(pick === "discrepant" && disposal ? { disposal } : {}), ...(pick === "accepted" && maturity ? { maturity: new Date(`${maturity}T12:00:00Z`).toISOString() } : {}) }); setSigning(false); setRef(""); setNote(""); setBack([]); setMaturity(""); setDisposal(null); }} />
    </div>
  );
}

/** On the bank's link: the sets presented to it, the one thing it does here; or, the seller's bank, those that went through it. */
export function PresentedToYou({ s, me, token }: { s: Shipment; me: Me; token: string }) {
  const { lang } = useT();
  const tx = useTx();
  const sets = (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === me.org.id || x.via === me.org.id)).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""));
  if (!sets.length) return null;
  const through = sets.every((x) => x.via === me.org.id);
  return (
    <Card className="mt-6">
      <CardHeader title={through ? tx("Presented through you", "مقدّمة عبركم") : s.payment === "lc" ? tx("Presented under the credit", "مقدّمة بموجب الاعتماد") : tx("For collection", "للتحصيل")} count={sets.length} />
      <ul className="divide-y divide-line">
        {sets.map((x) => {
          const todo = x.to === me.org.id && nextActs(s, x, me.st.bankSets).length > 0;
          return (
            <li key={x.id}>
              <Link href={`/request/bank-set/?t=${token}&set=${x.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                <FileStack className="size-4 shrink-0 text-faint" />
                <span className="min-w-0 flex-1">
                  <span className="ltr block truncate text-start font-mono text-[12.5px] font-medium">{x.id}</span>
                  <span className="block truncate text-[12px] text-muted">{tx(`${x.docs.length} documents`, `${arDocs(x.docs.length)}`)} · {setStanding(me, s, x, lang)}</span>
                </span>
                {todo && <span className="shrink-0 text-[12.5px] font-medium text-accent-text">{s.payment === "lc" && examineBy(x) ? tx(`Decide by ${fmtDate(examineBy(x), "en")}`, `قرّروا بحلول ${fmtDate(examineBy(x), "ar")}`) : tx("Record your decision", "سجّلوا قراركم")}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/**
 * On the bank's link, for goods consigned to it: release them to the importer, with the bank's own reference, once
 * the importer has paid or accepted. The carrier's agent issues the delivery order on it.
 */
export function GoodsAtBank({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [ref, setRef] = useState("");
  const [signing, setSigning] = useState(false);
  const hold = s.bankHold;
  // with an eBL, the bank releases the goods by endorsing it to the importer (its own card): nothing to do here till then
  if (!hold || hold.bank !== me.org.id || (!hold.released && eblActive(me.st, s))) return null;
  const imp = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  const can = canReleaseGoods(me.st, s, me.actor);
  // a bill of lading to order is endorsed; a waybill or a road or air consignment note takes the bank's release
  const tr = docOf(me.st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const endorse = s.mode === "sea" && (!tr || orderBill(tr, s));
  return (
    <Card className="mt-6">
      <CardHeader title={tx("Goods consigned to you", "بضاعة مرسلة إليكم")}
        sub={hold.released ? undefined : tx("The transport document names you as consignee.", "يذكركم مستند النقل مرسلاً إليه.")}
        action={hold.released ? <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge> : undefined} />
      {hold.released ? (
        <p className="flex items-start gap-3 px-5 py-3.5 text-[13px] text-muted"><PackageCheck className="mt-0.5 size-4 shrink-0 text-faint" />{tx(`Released to ${imp}`, `أُفرج عنها إلى ${imp}`)} · {hold.released.ref && <><span className="ltr font-mono">{hold.released.ref}</span> · </>}{fmtDate(hold.released.at, lang)}</p>
      ) : can ? (
        <div className="space-y-3 px-5 py-4 text-[13px]">
          <p className="text-muted">{tx(`Once ${imp} has paid or accepted, ${endorse ? "endorse the bill of lading to it" : "give the carrier your release for it"}; ${s.mode === "land" ? "the carrier delivers on it" : "the carrier's agent issues the delivery order on it"}.`, `بعد سداد ${imp} أو قبولها، ${endorse ? "ظهّروا بوليصة الشحن إليها" : "أعطوا الناقل إفراجكم لصالحها"}، ${s.mode === "land" ? "ويسلّم الناقل بناءً عليه" : "ويصدر وكيل الناقل إذن التسليم بناءً عليه"}.`)}</p>
          <div className="max-w-xs"><label className={label} htmlFor="gr-ref">{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id="gr-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <button onClick={() => setSigning(true)} className={btn.primary}><PackageCheck className="size-4" />{endorse ? tx(`Endorse the bill to ${imp}`, `ظهّروا البوليصة إلى ${imp}`) : tx(`Give your release for ${imp}`, `أعطوا إفراجكم لصالح ${imp}`)}</button>
          <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "releaseGoods", subject: s.id }}
            title={endorse ? tx(`Endorse the bill of lading on ${s.id} to ${imp}`, `تظهير بوليصة الشحن في ${s.id} إلى ${imp}`) : tx(`Your release on ${s.id} for ${imp}`, `إفراجكم في ${s.id} لصالح ${imp}`)}
            fields={[
              { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
              { label: tx("Released to", "أُفرج عنها إلى"), value: imp },
              ...(ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
            ]}
            confirmLabel={tx("Sign and release", "وقّع وأفرج")}
            onSigned={() => { releaseGoods(me.actor, s.id, ref.trim()); setSigning(false); setRef(""); }} />
        </div>
      ) : null}
    </Card>
  );
}

/**
 * On the seller's link: an amendment to the credit from its bank, to accept or reject, signed. Until it answers, the
 * credit stands as it was (UCP 600, Art. 10).
 */
export function AmendmentAnswer({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [accept, setAccept] = useState<boolean | null>(null);
  const st = me.st;
  const d = s.docs.map((id) => st.docs[id]).find((x) => x?.type === "LC" && x.amendment?.state === "pending" && canAnswerAmendment(st, s, me.actor, x.id));
  if (!d) return null;
  const bank = L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" });
  return (
    <Card id="amendment" className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`Amendment ${d.amendment!.no} to letter of credit ${d.number}`, `التعديل ${d.amendment!.no} على الاعتماد ${d.number}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx(`From ${bank}. Accept it and your documents follow the amended credit; reject it and the credit stands as it was.`, `من ${bank}. إن قبلتموه تتبع مستنداتكم الاعتماد المعدّل، وإن رفضتموه يبقى الاعتماد كما كان.`)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setAccept(true)} className={btn.primary}>{tx("Accept", "قبول")}</button>
        <button onClick={() => setAccept(false)} className={btn.secondary}>{tx("Reject", "رفض")}</button>
      </div>
      <SignDrawer open={accept !== null} onClose={() => setAccept(null)} tone="company" signer={signer(me)} act={{ name: "answerAmendment", subject: s.id }}
        title={accept ? tx(`Accept amendment ${d.amendment!.no}`, `قبول التعديل ${d.amendment!.no}`) : tx(`Reject amendment ${d.amendment!.no}`, `رفض التعديل ${d.amendment!.no}`)}
        fields={[
          { label: tx("Letter of credit", "الاعتماد المستندي"), value: d.number, mono: true },
          { label: tx("Amendment", "التعديل"), value: d.amendment!.no, mono: true },
          { label: tx("From", "من"), value: bank },
          { label: tx("Your answer", "إجابتكم"), value: accept ? tx("Accept", "قبول") : tx("Reject", "رفض") },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { answerAmendment(me.actor, s.id, d.id, !!accept); setAccept(null); }} />
    </Card>
  );
}

/** On the credit's bank's link: it may decline an amendment the applicant asked for, with its reference and reason. */
export function DeclineAmendment({ s, me, itemKey }: { s: Shipment; me: Me; itemKey: string }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [why, setWhy] = useState("");
  const [sign, setSign] = useState(false);
  const it = s.checklist.find((i) => i.key === itemKey);
  if (!it || !canDeclineAmendment(me.st, s, me.actor, it)) return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Decline the amendment", "اعتذر عن التعديل")}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={tx("Decline the amendment", "الاعتذار عن التعديل")}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!why.trim()} onClick={() => { setOpen(false); setSign(true); }} className={btn.danger}>{tx("Decline", "اعتذار")}</button>
        </>}>
        <div className="space-y-3">
          <div><label className={label} htmlFor="da-ref">{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id="da-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="da-why">{tx("Reason", "السبب")}</label><textarea id="da-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>
        </div>
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" signer={signer(me)} act={{ name: "declineAmendment", subject: s.id }}
        title={tx("Decline the amendment", "الاعتذار عن التعديل")}
        fields={[
          ...(ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
          { label: tx("Reason", "السبب"), value: why.trim() },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { declineAmendment(me.actor, s.id, itemKey, ref, why); setSign(false); }} />
    </>
  );
}

/** On the bank's link: it may decline the request for the credit, with its reference and its reason (the decision is its own). */
export function DeclineCredit({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [why, setWhy] = useState("");
  const [sign, setSign] = useState(false);
  if (!canDeclineCredit(me.st, s, me.actor)) return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Decline", "اعتذار")}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={tx("Decline the letter of credit", "الاعتذار عن الاعتماد المستندي")}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!why.trim()} onClick={() => { setOpen(false); setSign(true); }} className={btn.danger}>{tx("Decline", "اعتذار")}</button>
        </>}>
        <div className="space-y-3">
          <div><label className={label} htmlFor="dc-ref">{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id="dc-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="dc-why">{tx("Reason", "السبب")}</label><textarea id="dc-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>
        </div>
      </Modal>
      {/* the bank's decision on the application, under its own reference: signed like each of its acts */}
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" signer={signer(me)} act={{ name: "declineCredit", subject: s.id }}
        title={tx("Decline the letter of credit", "الاعتذار عن الاعتماد المستندي")}
        fields={[
          ...(ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
          { label: tx("Reason", "السبب"), value: why.trim() },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { declineCredit(me.actor, s.id, ref, why); setSign(false); }} />
    </>
  );
}

/** Whether Sila presented the set in the seller's name, as the last document it lists came in (older sets: by the file's record). */
const presentedBySila = (s: Shipment, set: BankSet) => !!set.auto || s.events.some((e) => e.actor.en === "Sila" && e.action.en.includes(`(set ${set.id})`));

/**
 * The collecting bank's page under a documentary collection, as its job runs (URC 522): take the collection on (or
 * decline it), the seller's documents received, presented to the importer for payment (or acceptance), paid and the
 * documents released, the proceeds remitted to the seller. Each act is the bank's, under its own reference.
 */
export function CollectionSteps({ s, me, token }: { s: Shipment; me: Me; token: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const st = me.st, bank = me.org.id;
  if (s.payment !== "cad" || s.bank !== bank) return null;
  const nm = (id?: string) => L(st.orgs[id ?? ""]?.short ?? { en: "", ar: "" });
  const imp = nm(s.importer), sel = nm(s.exporter);
  const answer = collectingOf(s);
  const set = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === bank && !x.replacedBy && !x.declined).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
  const acts = set?.acts ?? [];
  const act = (k: BankActKind) => acts.find((x) => x.kind === k);
  const next = set && canActOnSet(st, me.actor, set) ? nextActs(s, set, st.bankSets) : [];
  const da = s.collection === "da";
  const line = (x?: BankAct) => x && <>{x.ref && <><span className="ltr font-mono">{x.ref}</span> · </>}{fmtDate(x.at, lang)}{x.maturity ? tx(` · matures ${fmtDate(x.maturity, "en")}`, ` · تستحق في ${fmtDate(x.maturity, "ar")}`) : ""}{x.note ? ` · ${x.note}` : ""}</>;
  const ended = act("returned") ?? act("dishonoured");
  // the documents the collection lists: each as it stands on the file, or as it came in the set
  const calls = bankCalls(st, s);
  const listed = s.checklist.filter((i) => calls.some((t) => answersCall(t, i.type)) && !i.askedBy);
  const named = (id: string) => L(docOn(s, st.docs[id]?.type ?? "OTHER"));
  // a waybill (or a bill made out straight to the importer) gives the bank no hold on the goods: the carrier delivers to the consignee
  const tr = set ? set.docs.map((id) => st.docs[id]).find((d) => !!d && ["BL", "EBL", "SWB", "AWB", "CMR"].includes(d.type)) : docOf(st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const noHold = !!tr && !orderBill(tr, s) && (!tr.consignee || tr.consignee === s.importer) && s.bankHold?.bank !== bank;
  const toPay = da ? tx("for acceptance of the draft", "لقبول الكمبيالة") : tx("for payment", "للسداد");
  const due = set ? collectionDue(st, set) : "";
  // the importer's answer to the presentation, given in Sila: its instruction to pay (or its acceptance), or its reasons
  const said = set?.drawee;
  const take = da ? "accepted" as const : "released" as const;
  const answer2 = said && <p className="text-fg">{said.pay ? da ? tx(`${imp} accepted the draft on ${fmtDate(said.at, "en")}.`, `قبلت ${imp} الكمبيالة في ${fmtDate(said.at, "ar")}.`) : tx(`${imp} told you on ${fmtDate(said.at, "en")} to pay it from its account.`, `طلبت منكم ${imp} في ${fmtDate(said.at, "ar")} السداد من حسابها.`)
    : tx(`${imp} doesn't ${da ? "accept the draft" : "pay"}: ${said.reason ?? ""}`, `لا ${da ? "تقبل" : "تسدّد"} ${imp}${da ? " الكمبيالة" : ""}: ${said.reason ?? ""}`)}</p>;
  const pointed = said ? { kind: said.pay ? take : "unpaid" as const, note: said.pay ? "" : said.reason ?? "" } : undefined;
  // (a bank already acting on documents presented before banks answered a collection took it on by acting)
  const tookOn = answer?.answer === "accepted" || acts.length > 0;
  const steps: Step[] = [
    { name: tx("Take on the collection", "قبول التحصيل"), done: tx("You took on the collection", "قبلتم التحصيل"),
      state: tookOn ? "done" : "current", meta: answer ? <>{answer.ref && <><span className="ltr font-mono">{answer.ref}</span> · </>}{fmtDate(answer.at, lang)}</> : undefined,
      body: <AnswerCollection s={s} me={me} /> },
    { name: tx(`${owns(sel)} documents`, `مستندات ${sel}`), done: tx(`${owns(sel)} documents received`, `وصلت مستندات ${sel}`),
      state: set ? "done" : tookOn ? "current" : "later",
      hint: tx(`They come to you here with the last of them: ${listed.map((i) => lowerFirst(L(i.label))).join(", ")}.`, `تصلكم هنا مع آخرها: ${listed.map((i) => L(i.label)).join("، ")}.`),
      meta: set && <div className="space-y-1.5">
        <ul className="flex flex-wrap gap-x-3 gap-y-1">{set.docs.map((id) => <li key={id}><button onClick={() => setView(id)} className="font-medium text-accent-text hover:underline">{named(id)}</button></li>)}</ul>
        <div>{presentedBySila(s, set) ? tx(`Sila sent them for ${sel} on ${fmtDate(set.presentedAt, "en")}, when the last listed document came in; ${sel} signed each.`, `أرسلتها صلة باسم ${sel} في ${fmtDate(set.presentedAt, "ar")} عند ورود آخر مستند مذكور، وقد وقّعت ${sel} كلاً منها.`)
          : tx(`${sel} sent them on ${fmtDate(set.presentedAt, "en")}${set.through ? `, through ${set.through}` : ""}.`, `أرسلتها ${sel} في ${fmtDate(set.presentedAt, "ar")}${set.through ? `، عبر ${set.through}` : ""}.`)}{" "}
          <Link href={`/request/bank-set/?t=${token}&set=${set.id}`} className="inline-flex items-center gap-1 font-medium text-accent-text"><Printer className="size-3.5" />{tx(`Print set ${set.id}`, `اطبعوا المجموعة ${set.id}`)}</Link></div>
        {noHold && <div className="text-fg">{tx(`The ${lowerFirst(L(docOn(s, tr!.type)))} names ${imp} as consignee: the carrier delivers the goods to it without these documents, so they give you no hold on the goods.`, `تذكر ${L(docOn(s, tr!.type))} ${imp} مرسلاً إليه: يسلّم الناقل البضاعة إليها دون هذه المستندات، فلا تمنحكم سيطرة على البضاعة.`)}</div>}
      </div>,
      body: <ul className="space-y-1">{listed.map((i) => <li key={i.key} className="flex items-center gap-2">{isOpen(i) ? <Circle className="size-3.5 text-faint" /> : <Check className="size-3.5 text-ok" />}<span className={isOpen(i) ? "text-muted" : "text-fg"}>{L(i.label)}</span>{isOpen(i) && i.owner !== s.exporter && <span className="text-faint">{tx(`from ${nm(i.owner)}`, `من ${nm(i.owner)}`)}</span>}</li>)}</ul> },
    { name: tx(`Present them to ${imp} ${lowerFirst(toPay)}`, `قدّموها إلى ${imp} ${toPay}`), done: tx(`Presented to ${imp}`, `قُدّمت إلى ${imp}`),
      state: act("presented") ? "done" : tookOn && next.includes("presented") ? "current" : ended ? "skipped" : "later", meta: line(act("presented")),
      hint: tx(`${imp} gets the documents and the amount to pay, and answers you here.`, `تصل ${imp} المستندات والمبلغ المطلوب، وتجيبكم هنا.`),
      body: set && <><p className="text-muted">{tx(`Sila sends ${imp} the presentation: the ${set.docs.length} documents${due ? `, and ${due} to ${da ? "accept the draft for" : "pay"}` : ""}. ${imp} answers you here: it ${da ? "accepts the draft" : "pays"}, or says why not.`, `ترسل صلة إلى ${imp} التقديم: المستندات (${arDocs(set.docs.length)})${due ? `، والمبلغ ${due} ${da ? "لقبول الكمبيالة" : "للسداد"}` : ""}. وتجيبكم ${imp} هنا: ${da ? "تقبل الكمبيالة" : "تسدّد"}، أو تذكر السبب.`)}</p><RecordAct s={s} me={me} set={set} acts={["presented"]} bare /></> },
    da ? { name: tx(`${owns(imp)} acceptance of the draft`, `قبول ${imp} للكمبيالة`), done: tx("Draft accepted, documents released", "قُبلت الكمبيالة وأُفرج عن المستندات"),
      state: act("accepted") ? "done" : tookOn && next.includes("accepted") ? "current" : ended ? "skipped" : "later",
      meta: line(act("accepted") ?? ended), hint: tx("You release the documents against the importer's acceptance of the draft, with its maturity date.", "تفرجون عن المستندات مقابل قبول المستورد للكمبيالة، مع تاريخ استحقاقها."),
      body: set && <>{act("unpaid") && <p className="text-muted">{tx("Recorded not accepted", "سُجّلت غير مقبولة")} · {line(act("unpaid"))}</p>}{answer2 ?? (!act("unpaid") && <p className="text-muted">{tx(`Waiting for ${owns(imp)} answer.`, `بانتظار إجابة ${imp}.`)}</p>)}<RecordAct key={said?.at ?? "-"} s={s} me={me} set={set} acts={next.filter((k) => k !== "presented")} bare initial={pointed} /></> }
      : { name: tx(`${owns(imp)} payment, and the documents released`, `سداد ${imp} والإفراج عن المستندات`), done: tx(`Paid, documents released to ${imp}`, `سُدّدت وأُفرج عن المستندات إلى ${imp}`),
      state: act("released") ? "done" : tookOn && next.includes("released") ? "current" : ended ? "skipped" : "later",
      meta: line(act("released") ?? ended), hint: tx("You hand over the documents once the importer pays.", "تسلّمون المستندات عند سداد المستورد."),
      body: set && <>{act("unpaid") && <p className="text-muted">{tx("Recorded unpaid", "سُجّلت غير مسددة")} · {line(act("unpaid"))}</p>}{answer2 ?? (!act("unpaid") && <p className="text-muted">{tx(`Waiting for ${owns(imp)} answer.`, `بانتظار إجابة ${imp}.`)}</p>)}<RecordAct key={said?.at ?? "-"} s={s} me={me} set={set} acts={next.filter((k) => k !== "presented")} bare initial={pointed} /></> },
    ...(da ? [{ name: tx("Payment of the draft at maturity", "سداد الكمبيالة في موعد استحقاقها"), done: tx("Draft paid at maturity", "سُدّدت الكمبيالة في موعد استحقاقها"),
      state: act("paid") ? "done" as const : tookOn && next.includes("paid") ? "current" as const : ended ? "skipped" as const : "later" as const, meta: line(act("paid") ?? act("dishonoured")),
      body: set && <>{set.atMaturity ? <p className="text-fg">{set.atMaturity.pay ? tx(`${imp} told you on ${fmtDate(set.atMaturity.at, "en")} to pay it from its account when it falls due.`, `طلبت منكم ${imp} في ${fmtDate(set.atMaturity.at, "ar")} سدادها من حسابها عند استحقاقها.`) : tx(`${imp} won't pay it: ${set.atMaturity.reason ?? ""}`, `لن تسدّدها ${imp}: ${set.atMaturity.reason ?? ""}`)}</p>
        : maturityOf(set) ? <p className="text-muted">{tx(`It falls due on ${fmtDate(maturityOf(set), "en")}.`, `تستحق في ${fmtDate(maturityOf(set), "ar")}.`)}</p> : null}
        <RecordAct key={set.atMaturity?.at ?? "-"} s={s} me={me} set={set} acts={next} bare initial={set.atMaturity ? { kind: set.atMaturity.pay ? "paid" : "dishonoured", note: set.atMaturity.pay ? "" : set.atMaturity.reason ?? "" } : undefined} /></> }] : []),
    { name: tx(`Remit the proceeds to ${sel}`, `حوّلوا الحصيلة إلى ${sel}`), done: tx(`Proceeds remitted to ${sel}`, `حُوّلت الحصيلة إلى ${sel}`),
      state: act("remitted") ? "done" : tookOn && next.includes("remitted") ? "current" : ended ? "skipped" : "later", meta: line(act("remitted")),
      hint: tx("Once paid, without delay, less your charges.", "فور السداد ودون تأخير، بعد خصم رسومكم."),
      body: set && <RecordAct s={s} me={me} set={set} acts={["remitted"]} bare /> },
  ];
  const status = ended ? tx(`${L(actName(s, ended.kind))}${ended.ref ? ` · ${ended.ref}` : ""}`, `${L(actName(s, ended.kind))}${ended.ref ? ` · ${ended.ref}` : ""}`)
    : act("remitted") ? tx(`Done: the proceeds went to ${sel} on ${fmtDate(act("remitted")!.at, "en")}`, `اكتمل: حُوّلت الحصيلة إلى ${sel} في ${fmtDate(act("remitted")!.at, "ar")}`)
    : !tookOn ? tx(`${imp} named you as its bank for this collection. Take it on, or decline it.`, `سمّتكم ${imp} بنكاً لهذا التحصيل. اقبلوه أو اعتذروا عنه.`)
    : !set ? tx(`Waiting for ${owns(sel)} documents: ${listed.filter((i) => !isOpen(i)).length} of ${listed.length} in.`, `بانتظار مستندات ${sel}: وصل ${listed.filter((i) => !isOpen(i)).length} من ${listed.length}.`)
    : next.includes("presented") ? tx(`Present the documents to ${imp} ${lowerFirst(toPay)}.`, `قدّموا المستندات إلى ${imp} ${toPay}.`)
    : next.includes("remitted") ? tx(`Remit the proceeds to ${sel}.`, `حوّلوا الحصيلة إلى ${sel}.`)
    : said?.pay ? da ? tx(`${imp} accepted the draft. Release the documents and record it.`, `قبلت ${imp} الكمبيالة. أفرجوا عن المستندات وسجّلوا ذلك.`) : tx(`${imp} told you to pay. Record the payment and the documents' release.`, `طلبت منكم ${imp} السداد. سجّلوا السداد والإفراج عن المستندات.`)
    : said && !act("unpaid") ? da ? tx(`${imp} doesn't accept the draft. Record it not accepted.`, `لا تقبل ${imp} الكمبيالة. سجّلوها غير مقبولة.`) : tx(`${imp} doesn't pay. Record it unpaid.`, `لا تسدّد ${imp}. سجّلوها غير مسددة.`)
    : tx(`With ${imp} ${lowerFirst(toPay)}.`, `لدى ${imp} ${toPay}.`);
  return (
    <>
      <StepList className="mt-6" title={<>{da ? tx("Documents against acceptance", "المستندات مقابل القبول") : tx("Documents against payment", "المستندات مقابل الدفع")}<TermHelp term="collection" className="ms-1" /></>} status={status} steps={steps}
        action={tookOn && !ended && !act("remitted") ? <AskImporterButton s={s} me={me} /> : undefined} />
      <DocModal docId={view} st={st} me={me} onClose={() => setView(null)} />
    </>
  );
}

/** The bank named for a collection takes it on, under its reference, or declines it with its reason: signed, as each of its acts. */
function AnswerCollection({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const { L } = useT();
  const [why, setWhy] = useState("");
  const [declining, setDeclining] = useState(false);
  if (!canAnswerCollection(me.st, s, me.actor)) return null;
  const imp = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" }), sel = L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" });
  return (
    <div className="space-y-3">
      <p className="text-muted">{tx(`${sel} sends its documents through you to ${imp}, ${s.collection === "da" ? "against acceptance of a draft" : "against payment"}.`, `ترسل ${sel} مستنداتها عبركم إلى ${imp}، ${s.collection === "da" ? "مقابل قبول كمبيالة" : "مقابل الدفع"}.`)}</p>
      {declining && <div><label className={label} htmlFor="col-why">{tx(`Why you decline it (${imp} reads this)`, `سبب الاعتذار (تقرؤه ${imp})`)}</label><textarea id="col-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>}
      <div className="flex flex-wrap gap-2">
        {!declining ? <>
          <button onClick={() => answerCollection(me.actor, s.id, true)} className={btn.primary}>{tx("Take on the collection", "اقبلوا التحصيل")}</button>
          <button onClick={() => setDeclining(true)} className={btn.secondary}>{tx("Decline it", "اعتذروا عنه")}</button>
        </> : <>
          <button disabled={!why.trim()} onClick={() => answerCollection(me.actor, s.id, false, "", why.trim())} className={btn.danger}>{tx("Decline the collection", "اعتذروا عن التحصيل")}</button>
          <button onClick={() => { setDeclining(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </>}
      </div>
    </div>
  );
}
