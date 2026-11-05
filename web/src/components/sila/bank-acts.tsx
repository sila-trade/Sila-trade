"use client";
import Link from "next/link";
import { verifiedAccounts } from "@/lib/sila/kyb";
import { Fragment, useState } from "react";
import { Check, Circle, FileStack, FileText, FileUp, Landmark, PackageCheck, Printer, Send } from "lucide-react";
import { fmtDate, kwDay } from "@/lib/format";
import { clock } from "@/lib/sila/env";
import { financedBy, actName, actTo, protestOnReturn, adviceTotal, payByOf, awaitingOriginals, requestName, answersCall, bankCalls, DISPOSAL, dueFrom, examineBy, importerAsk, instructionWhat, maturityOf, bankOpen, nextActs, presentBy, SHORT, shortDue, shortList, shortOwed, tenorText, unpaidAdvice, unpaidInstruction, eucp } from "@/lib/sila/bank";
import { docAs, docOn } from "@/lib/sila/catalog";
import { collectingOf, docOf, isOpen, orderBill } from "@/lib/sila/engine";
import { certsToBank } from "@/lib/sila/originals";
import type { Me } from "@/lib/sila/me";
import { billNotHeld, unpaidEnded, saleBeforeRelease, canSendAdvice, canActOnSet, canAnswerAmendment, canAnswerCollection, canAnswerPresentation, canAnswerWaiver, canDeclineAmendment, canDeclineCredit, canInstructCollection, canPresentSet, canReleaseGoods, canSetCollectionTerms, canSendSetOriginals, canReceiveOriginals, eblActive } from "@/lib/sila/policy";
import { sendAdvice, sendSetOriginals, receiveOriginals, answerAmendment, answerCollection, answerWaiver, declineAmendment, declineCredit, honourCollection, instructCollection, presentBankSet, recordBankAct, refuseCollection, releaseGoods, setCollectionTerms } from "@/lib/sila/store";
import { SHORTS, type BankAct, type BankActKind, type BankSet, type CollectionInstruction, type Disposal, type Doc, type Shipment, type Short, type UnpaidInstruction } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, Modal } from "../ui";
import { bankSetHref } from "@/lib/sila/plan";
import { useTx } from "./bits";
import { StepList, type Step } from "./steps";
import { DocModal } from "./paper";
import { TermHelp } from "./explain";
import { arDocs, lowerFirst, owns, upperFirst } from "@/lib/i18n";
import { AddDocument } from "./add-document";

const signer = (me: Me) => ({ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed });

/** Where a presented set stands, in one line: the bank, and its latest act with its reference. */
export function setStanding(me: Me, s: Shipment, set: BankSet, lang: "en" | "ar") {
  const L = (x: { en: string; ar: string }) => x[lang];
  if (!set.to) return "";
  if (set.replacedBy) return lang === "en" ? `Replaced by ${set.replacedBy}` : `حلّت محلها ${set.replacedBy}`;
  const bank = L(me.st.orgs[set.to]?.short ?? { en: "", ar: "" });
  const last = set.acts?.[set.acts.length - 1];
  // before the bank holds the originals: where they are
  // (an eBL on the register with no certificate on paper: the eBL reaching the bank is the set received)
  const onReg = s.docs.some((id) => !!me.st.docs[id]?.ebl) && !certsToBank(me.st, s, set.docs).length;
  const orig = set.received ? "" : onReg ? (lang === "en" ? ". Received once the eBL reaches it" : "، وتُعدّ مستلمة حين يصله سند الشحن الإلكتروني") : set.originalsSent ? (lang === "en" ? `. Originals sent by ${set.originalsSent.courier ?? ""} on ${fmtDate(set.originalsSent.at, "en")}` : `، وأُرسلت الأصول عبر ${set.originalsSent.courier ?? ""} ${fmtDate(set.originalsSent.at, "ar")}`)
    : lang === "en" ? ". Originals not sent yet" : "، ولم تُرسل الأصول بعد";
  if (!last) return set.to === me.org.id ? (lang === "en" ? `Presented to you on ${fmtDate(set.presentedAt, "en")}${orig}` : `قُدّمت إليكم ${fmtDate(set.presentedAt, "ar")}${orig}`)
    : lang === "en" ? `Presented to ${bank} on ${fmtDate(set.presentedAt, "en")}${orig}` : `قُدّمت إلى ${bank} ${fmtDate(set.presentedAt, "ar")}${orig}`;
  const reader = me.org.id === s.importer ? "importer" as const : me.org.id === s.exporter ? "seller" as const : undefined;
  return `${set.to === me.org.id ? "" : `${bank}: `}${L(actTo(actName(s, last.kind, set.acts), reader))}${last.ref ? ` · ${last.ref}` : ""}`;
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
  // a collection is presented to the importer by sending it the bank's advice (SendAdvice), not recorded apart
  // (under Murabaha the documents are the bank's until it sells the goods to the importer: released once sold)
  const acts = canActOnSet(st, me.actor, set) ? nextActs(s, set, st.bankSets).filter((k) => (k !== "released" || !viaEbl) && (k !== "presented" || s.payment !== "cad")
    && ((k !== "released" && k !== "accepted") || saleBeforeRelease(s))) : [];
  const toEndorse = viaEbl && canActOnSet(st, me.actor, set) && nextActs(s, set, st.bankSets).includes("released");
  // the bank's advice, to the importer and the bank: with the presentation it made (its number is the act's), or on its own line
  const seesAdvice = !!set.advice && (me.org.id === s.importer || me.org.id === set.to);
  const advisedBy = set.advice?.ref ? (set.acts ?? []).findLastIndex((x) => x.kind === "presented" && x.ref === set.advice!.ref) : -1;
  if (!set.to && !present && !(set.org === me.org.id && me.org.id === s.exporter)) return null;
  const bank = s.bank ? L(st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : "";
  // the applicant's answer to a refusal, in its place: after the act it answers, before what the bank did on it
  const waiverAfter = set.waiver ? (set.acts ?? []).findLastIndex((x) => x.at <= set.waiver!.at) : -1;
  const waiverLine = set.waiver && (
    <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
      <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{set.waiver.waive ? tx(`${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} waives the discrepancies`, `يتنازل المستورد ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} عن أوجه عدم المطابقة`) : tx(`${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} doesn't waive the discrepancies`, `لا يتنازل المستورد ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} عن أوجه عدم المطابقة`)}</div>
        <div className="text-[12.5px] text-muted">{L(st.people[set.waiver.by]?.name ?? { en: "", ar: "" })} · {fmtDate(set.waiver.at, lang, true)}</div>
      </div>
    </li>
  );
  return (
    <Card className="mb-6 print:hidden">
      <CardHeader title={tx("At the bank", "لدى البنك")}
        sub={set.to ? undefined : s.bank ? tx(`Present it to ${bank}, ${owns(L(st.orgs[s.importer]?.short ?? { en: "", ar: "" }))} bank for this ${s.payment === "lc" ? "credit" : "collection"}.`, `قدّموها إلى ${bank}، بنك ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} لهذا ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}.`)
          : tx(`${L(st.orgs[s.importer]?.short ?? { en: "The buyer", ar: "المشتري" })} hasn't named its bank yet. You present the set once it has.`, `لم يسمِّ المستورد ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} بنكه بعد، وتقدّمون المجموعة بعد أن يسمّيه.`)}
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
          {set.originalsSent && <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
            <PackageCheck className="mt-0.5 size-4 shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{tx(`Originals sent by ${set.originalsSent.courier ?? ""}`, `أُرسلت الأصول عبر ${set.originalsSent.courier ?? ""}`)}{set.originalsSent.ref ? <span className="ltr font-mono text-[12px] font-normal text-muted"> {set.originalsSent.ref}</span> : null}</div>
              <div className="text-[12.5px] text-muted">{L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })} · {fmtDate(set.originalsSent.at, lang, true)}</div>
            </div>
          </li>}
          {set.received && <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
            <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              {/* (under eUCP the presentation in Sila is received at once: the paper, if sent beside it, is its own step) */}
              <div className="font-medium">{s.docs.some((id) => !!st.docs[id]?.ebl) && !certsToBank(st, s, set.docs).length ? tx("eBL received", "استُلمت سند الشحن الإلكتروني") : eucp(st, s) ? tx("Presentation received", "استُلم التقديم") : tx("Originals received", "استُلمت الأصول")}{set.received.ref && !(eucp(st, s) && set.paperIn) ? <span className="ltr font-mono text-[12px] font-normal text-muted"> {set.received.ref}</span> : null}</div>
              <div className="text-[12.5px] text-muted">{L(st.orgs[set.to]?.short ?? { en: "", ar: "" })} · {fmtDate(set.received.at, lang, true)}{s.payment === "lc" && !set.acts?.length && examineBy(set) && !set.originalsSent?.beside ? tx(` · examined by ${fmtDate(examineBy(set), "en")}`, ` · يُفحص بحلول ${fmtDate(examineBy(set), "ar")}`) : ""}</div>
            </div>
          </li>}
          {eucp(st, s) && set.paperIn && <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
            <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{tx("Paper originals received", "استُلمت الأصول الورقية")}{set.paperIn.ref ? <span className="ltr font-mono text-[12px] font-normal text-muted"> {set.paperIn.ref}</span> : null}</div>
              <div className="text-[12.5px] text-muted">{L(st.orgs[set.to]?.short ?? { en: "", ar: "" })} · {fmtDate(set.paperIn.at, lang, true)}{s.payment === "lc" && !set.acts?.length && examineBy(set) ? tx(` · examined by ${fmtDate(examineBy(set), "en")}`, ` · يُفحص بحلول ${fmtDate(examineBy(set), "ar")}`) : ""}</div>
            </div>
          </li>}
          {set.short && <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
            <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{tx("Advised: not as the collection instruction lists them", "أُبلغ: ليست كما تذكرها تعليمات التحصيل")}</div>
              <div className="text-[12.5px] text-muted">{L(st.orgs[set.to]?.short ?? { en: "", ar: "" })} · {fmtDate(set.short.at, lang, true)}</div>
              <p className="mt-1 text-[12.5px] text-fg">{L(shortList(st, s, set))}</p>
              {set.short.sent && <p className="mt-1 text-[12.5px] text-muted">{tx(`Sent by ${set.short.sent.courier}`, `أُرسلت عبر ${set.short.sent.courier}`)}{set.short.sent.ref ? <span className="ltr font-mono"> {set.short.sent.ref}</span> : null} · {fmtDate(set.short.sent.at, lang, true)}</p>}
              {set.short.in && <p className="mt-1 text-[12.5px] text-muted">{tx("Received", "استُلمت")}{set.short.in.ref ? <span className="ltr font-mono"> {set.short.in.ref}</span> : null} · {fmtDate(set.short.in.at, lang, true)}</p>}
            </div>
          </li>}
          {(set.acts ?? []).map((x, i, all) => (<Fragment key={i}>
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 font-medium">{x.kind === "presented" && me.org.id === s.importer ? s.collection === "da" ? tx("Presented to you for acceptance", "قُدّمت إليكم للقبول") : financedBy(s) === "murabaha" ? tx("Presented to you with the bank's Murabaha contract", "قُدّمت إليكم مع عقد المرابحة من البنك") : financedBy(s) === "trust_receipt" ? tx("Presented to you against a trust receipt", "قُدّمت إليكم مقابل إيصال الأمانة") : tx("Presented to you for payment", "قُدّمت إليكم للسداد") : L(actName(s, x.kind, all.slice(0, i + 1)))}
                  {x.kind === "discrepant" && <Badge tone="bad">{tx("Refused", "مرفوض")}</Badge>}
                  {(x.kind === "released" || x.kind === "accepted") && <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge>}
                </div>
                <div className="text-[12.5px] text-muted">{x.ref && <><span className="ltr font-mono">{x.ref}</span> · </>}{L(st.orgs[set.to!]?.short ?? { en: "", ar: "" })} · {fmtDate(x.at, lang, true)}</div>
                {x.note && <p className="mt-1 text-[12.5px] text-fg">{x.note}</p>}
                {x.docs?.length ? <p className="mt-1 text-[12.5px] text-muted">{tx("Returned for correction", "أُعيدت للتصحيح")}: {x.docs.map((d) => L(docAs(s, st.docs[d]) ?? { en: d, ar: d })).join(tx(", ", "، "))}</p> : null}
                {seesAdvice && advisedBy === i && <AdviceSent s={s} me={me} set={set} inline />}
              </div>
            </li>
            {seesAdvice && advisedBy === -1 && set.advice!.at >= x.at && (i === all.length - 1 || all[i + 1].at > set.advice!.at) && <AdviceSent s={s} me={me} set={set} />}
            {waiverAfter === i && waiverLine}
            {set.drawee && set.drawee.at >= x.at && (i === all.length - 1 || all[i + 1].at > set.drawee.at) && <DraweeSaid s={s} me={me} set={set} />}
            {set.atMaturity && set.atMaturity.at >= x.at && (i === all.length - 1 || all[i + 1].at > set.atMaturity.at) && <DraweeSaid s={s} me={me} set={set} due />}
          </Fragment>))}
          {set.waiver && waiverAfter === -1 && waiverLine}
          {set.replacedBy && (
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <FileStack className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1 text-muted">{tx(`Replaced by ${set.replacedBy}, presented in its place`, `حلّت محلها ${set.replacedBy}، المقدّمة بدلاً منها`)}</div>
            </li>
          )}
        </ol>
      )}
      {/* the seller's instruction is for its bank: the importer sees what it is asked (the amount, the charges, the tenor) */}
      {set.to && s.payment === "cad" && s.collectionTerms && me.org.id !== s.importer && <TermsLine s={s} />}
      {set.instruction && <p className="border-t border-line px-5 py-3 text-[13px]"><span className="font-medium">{tx(`${owns(L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" }))} instruction`, `تعليمات ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`)}: </span>{upperFirst(L(instructionWhat(st, s, set, set.instruction)))}{set.instruction.note ? ` · ${set.instruction.note}` : ""} <span className="text-muted">· {fmtDate(set.instruction.at, lang, true)}</span></p>}
      {canSendAdvice(st, s, me.actor, set) && <SendAdvice s={s} me={me} set={set} />}
      {canSendSetOriginals(st, s, me.actor, set) && <SendOriginalsForm s={s} me={me} set={set} />}
      {canReceiveOriginals(st, s, me.actor, set) && <ReceiveOriginalsForm s={s} me={me} set={set} />}
      {acts.length > 0 && <RecordAct s={s} me={me} set={set} acts={acts} />}
      {canInstructCollection(st, s, me.actor, set) && <InstructBank s={s} me={me} set={set} />}
      {canAnswerWaiver(st, s, me.actor, set) && <WaiverAnswer s={s} me={me} set={set} />}
      {canAnswerPresentation(st, s, me.actor, set) && <PresentationAnswer s={s} me={me} set={set} />}
      {toEndorse && <p className="border-t border-line px-5 py-3.5 text-[13px] text-muted">{tx(`Endorsing the eBL to ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} releases these documents and the goods, under your reference.`, `تظهير سند الشحن الإلكتروني إلى ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} يُفرج عن هذه المستندات والبضاعة، بمرجعكم.`)}</p>}
    </Card>
  );
}

/** The seller records sending the set's originals to the importer's bank: the courier and its tracking number. */
export function SendOriginalsForm({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [courier, setCourier] = useState("");
  const [ref, setRef] = useState("");
  const bank = L(me.st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" }), by = s.payment === "lc" ? presentBy(me.st, s) : undefined;
  // (what the collecting bank advised it lacks, URC 522 Art. 12(a))
  const owed = shortOwed(set);
  const fields = <>
      <div className="mt-3 grid max-w-lg gap-3 sm:grid-cols-2">
        <div><label className={label} htmlFor={`oc-${set.id}`}>{tx("Courier", "شركة البريد")}</label><input id={`oc-${set.id}`} value={courier} maxLength={80} onChange={(e) => setCourier(e.target.value)} className={field} /></div>
        <div><label className={label} htmlFor={`ot-${set.id}`}>{tx("Tracking number", "رقم التتبع")}</label><input id={`ot-${set.id}`} value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
      </div>
      <button disabled={!courier.trim()} onClick={() => sendSetOriginals(me.actor, s.id, set.id, courier.trim(), ref.trim())} className={cx(btn.primary, "mt-3")}>{tx("Record sending them", "سجّلوا الإرسال")}</button></>;
  // under eUCP the documents in Sila are the presentation: paper beside them is the seller's choice, folded away
  if (!owed && s.payment === "lc" && eucp(me.st, s)) return (
    <details id="set-originals" className="border-t border-line px-5 py-4">
      <summary className="cursor-pointer text-[13px] font-medium text-accent-text">{tx(`Also sending paper originals to ${bank}?`, `هل ترسلون أصولاً ورقية إلى ${bank} أيضاً؟`)}</summary>
      <p className="mt-2 text-[12.5px] text-muted">{tx("Under eUCP the documents presented here are the presentation, and the bank examines them without waiting for paper. If the credit also asks for paper originals, send them by courier and record it here.", "بموجب eUCP تُعدّ المستندات المقدّمة هنا هي التقديم، ويفحصها البنك دون انتظار أصول ورقية. وإن طلب الاعتماد أصولاً ورقية أيضاً فأرسلوها بالبريد السريع وسجّلوا ذلك هنا.")}</p>
      {fields}
    </details>);
  return (
    <div id="set-originals" className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{owed ? tx(`Send ${bank} what it lacks`, `أرسلوا إلى ${bank} ما ينقصه`) : tx(`Send the originals to ${bank}`, `أرسلوا الأصول إلى ${bank}`)}</h3>
      <p className="mt-0.5 text-[12.5px] text-muted">{owed ? L(shortList(me.st, s, set)) : s.payment === "lc" ? tx(`It examines the originals${by ? `, which must reach it by ${fmtDate(by, "en")}` : ""}.`, `يفحص الأصول${by ? `، ويجب أن تصله بحلول ${fmtDate(by, "ar")}` : ""}.`) : tx("It presents the originals to the importer.", "يقدّم الأصول إلى المستورد.")}</p>
      {fields}
    </div>
  );
}

/** The importer's bank records the set's originals received, under its own reference; then it examines or presents them. */
function ReceiveOriginalsForm({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [ref, setRef] = useState("");
  // a collecting bank checks the documents against the collection instruction's list, and names any missing or other
  // than listed (URC 522 Art. 12(a)); the rest are received as listed
  const [how, setHow] = useState<Record<string, Short | "">>({});
  const later = shortDue(set), listing = s.payment === "cad" && !later, paper = s.payment === "lc" && eucp(me.st, s);
  const short = Object.entries(how).filter(([, v]) => !!v).map(([doc, v]) => ({ doc, how: v as Short }));
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{later ? tx("Record the documents you advised of received", "سجّلوا استلام المستندات التي أبلغتم عنها") : paper ? tx("Record the paper originals received", "سجّلوا استلام الأصول الورقية") : tx("Record the originals received", "سجّلوا استلام الأصول")}</h3>
      <p className="mt-0.5 text-[12.5px] text-muted">{later ? L(shortList(me.st, s, set, false)) : paper ? tx("The seller sent them beside the documents presented here under eUCP. You may examine at once; your five banking days run from their receipt.", "أرسلها البائع إلى جانب المستندات المقدّمة هنا بموجب eUCP. ويمكنكم الفحص فوراً، وتُحسب أيام العمل المصرفية الخمسة من استلامها.") : s.payment === "lc" ? tx("You examine them within five banking days of receipt.", "وتفحصونها خلال خمسة أيام عمل مصرفية من استلامها.") : tx("Then present them to the importer.", "ثم قدّموها إلى المستورد.")}</p>
      {listing && <details className="mt-3 max-w-lg">
        <summary className="cursor-pointer text-[12.5px] font-medium text-accent">{tx("Not all as the collection instruction lists them", "ليست كلها كما تذكرها تعليمات التحصيل")}</summary>
        <ul className="mt-2 divide-y divide-line rounded-md border border-line">
          {set.docs.map((id) => { const d = me.st.docs[id]; return d ? (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12.5px]">
              <span className="min-w-0">{L(docAs(s, d))}{d.number ? <span className="ltr font-mono text-muted"> {d.number}</span> : null}</span>
              <select aria-label={L(docAs(s, d))} value={how[id] ?? ""} onChange={(e) => setHow({ ...how, [id]: e.target.value as Short | "" })} className={cx(field, "w-auto py-1 text-[12.5px]")}>
                <option value="">{tx("As listed", "كما في القائمة")}</option>
                {SHORTS.map((k) => <option key={k} value={k}>{L(SHORT[k])}</option>)}
              </select>
            </li>) : null; })}
        </ul>
        <p className="mt-1.5 text-[12px] text-muted">{tx("The seller hears it at once. You present the documents as you received them.", "يُبلَّغ البائع فوراً، وتقدّمون المستندات كما وصلتكم.")}</p>
      </details>}
      <div className="mt-3 max-w-sm"><label className={label} htmlFor={`or-${set.id}`}>{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id={`or-${set.id}`} value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
      <button onClick={() => receiveOriginals(me.actor, s.id, set.id, ref.trim(), short)} className={cx(btn.primary, "mt-3")}>{short.length ? tx("Record them received and advise the seller", "سجّلوا الاستلام وأبلغوا البائع") : tx("Record them received", "سجّلوا الاستلام")}</button>
    </div>
  );
}

/** The importer's record of what it did at the bank (or its refusal), as one line among the bank's acts. */
function DraweeSaid({ s, me, set, due }: { s: Shipment; me: Me; set: BankSet; due?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const d = (due ? set.atMaturity : set.drawee)!, imp = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" }), da = s.collection === "da" && !due, lc = s.payment === "lc";
  const on = fmtDate(d.on ?? d.at, lang), theirs = d.ref ? tx(`, its reference ${d.ref}`, `، مرجعها ${d.ref}`) : "";
  const what = d.pay
    ? due ? tx(`${imp} marked the draft paid on ${on}${theirs}`, `علّم المستورد ${imp} الكمبيالة مسدّدة في ${on}${theirs}`)
      : da ? tx(`${imp} marked the draft accepted on ${on}`, `علّم المستورد ${imp} الكمبيالة مقبولة في ${on}`)
      : financedBy(s) ? (financedBy(s) === "trust_receipt" ? tx(`${imp} marked the trust receipt signed on ${on}${theirs}`, `علّم المستورد ${imp} إيصال الأمانة موقّعاً في ${on}${theirs}`) : tx(`${imp} marked the Murabaha sale agreed on ${on}${theirs}`, `علّم المستورد ${imp} بيع المرابحة موافقاً عليه في ${on}${theirs}`))
      : lc ? tx(`${imp} marked the request as settled on ${on}${theirs}`, `علّم المستورد ${imp} الطلب مسوّى في ${on}${theirs}`)
      : tx(`${imp} marked the request as paid on ${on}${theirs}`, `علّم المستورد ${imp} الطلب مسدّداً في ${on}${theirs}`)
    : due ? tx(`${imp} won't pay the accepted draft`, `لن يسدّد المستورد ${imp} الكمبيالة المقبولة`)
      : da ? tx(`${imp} refuses to accept the draft`, `يرفض المستورد ${imp} قبول الكمبيالة`) : tx(`${imp} refuses the documents`, `يرفض المستورد ${imp} المستندات`);
  return (
    <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
      <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{what}</div>
        <div className="text-[12.5px] text-muted">{L(me.st.people[d.by]?.name ?? { en: "", ar: "" })} · {fmtDate(d.at, lang, true)}</div>
        {d.reason && <p className="mt-1 text-[12.5px] text-fg">{d.reason}</p>}
      </div>
    </li>
  );
}

/** The bank's advice on the set: its own document, what it asks and by when, to open as the bank issued it. */
function AdviceSent({ s, me, set, inline }: { s: Shipment; me: Me; set: BankSet; inline?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState(false);
  const adv = set.advice!, bank = L(me.st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" });
  const da = s.payment === "cad" && s.collection === "da", fin = financedBy(s);
  const asks = <>{da ? tx(`Draft for ${adviceTotal(adv)}`, `كمبيالة بمبلغ ${adviceTotal(adv)}`) : adviceTotal(adv)}{!adv.payBy ? "" : fin === "trust_receipt" ? tx(`, loan repaid by ${fmtDate(adv.payBy, "en")}`, `، ويُسدَّد القرض بحلول ${fmtDate(adv.payBy, "ar")}`) : fin === "murabaha" ? tx(`, price payable by ${fmtDate(adv.payBy, "en")}`, `، ويُسدَّد الثمن بحلول ${fmtDate(adv.payBy, "ar")}`) : tx(`,${payByOf(adv.payBy).en}`, `،${payByOf(adv.payBy).ar}`)}</>;
  const open = adv.doc && me.st.docs[adv.doc] ? <>
    <button onClick={() => setView(true)} className={cx(btn.secondary, "shrink-0 px-3 py-1.5 text-[12.5px]")}>{fin === "trust_receipt" ? tx("Open the trust receipt", "افتحوا إيصال الأمانة") : fin === "murabaha" ? tx("Open the contract", "افتحوا العقد") : tx("Open the request", "افتحوا الطلب")}</button>
    <DocModal docId={view ? adv.doc : null} st={me.st} me={me} onClose={() => setView(false)} />
  </> : null;
  // with the presentation it went with: what it asks, and the document itself
  if (inline) return <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5"><span className="text-[13px] text-fg">{tx(upperFirst(requestName(s).en), requestName(s).ar)}: {asks}</span>{open}</div>;
  return (
    <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
      <FileText className="mt-0.5 size-4 shrink-0 text-faint" />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{tx(`${owns(bank)} ${requestName(s).en}`, `${requestName(s).ar} من ${bank}`)}{adv.ref ? <span className="ltr font-mono text-[12px] font-normal text-muted"> {adv.ref}</span> : null}</div>
        <div className="text-[12.5px] text-muted">{asks} · {fmtDate(adv.at, lang, true)}</div>
      </div>
      {open}
    </li>
  );
}

/**
 * The importer's bank sends its advice: its own document, uploaded as its system issues it, with what it asks read into
 * the form and confirmed. Under a collection it presents the documents to the importer (again, on the seller's new
 * terms); a new one takes the last one's place while the importer hasn't answered.
 */
function SendAdvice({ s, me, set, bare }: { s: Shipment; me: Me; set: BankSet; bare?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const buyer = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  const presenting = s.payment === "cad" && nextActs(s, set, me.st.bankSets).includes("presented");
  const again = presenting && (set.acts ?? []).some((x) => x.kind === "unpaid");
  const da = s.payment === "cad" && s.collection === "da", lc = s.payment === "lc";
  // (financed by the bank: what it sends is the trust receipt the importer signs, or the Murabaha contract it agrees)
  const fin = financedBy(s), what = requestName(s);
  const title = presenting ? again ? tx(`Present the documents to ${buyer} again`, `قدّموا المستندات إلى ${buyer} مجدداً`) : tx(`Present the documents to ${buyer}`, `قدّموا المستندات إلى ${buyer}`)
    : set.advice ? (fin ? tx(`Send a new ${what.en}`, `أرسلوا ${what.ar} الجديد`) : tx("Send a new request", "أرسلوا طلباً جديداً")) : tx(`Send ${buyer} your ${what.en}`, `أرسلوا ${what.ar} إلى ${buyer}`);
  const sub = presenting ? tx(`Upload your ${what.en} as your system issues it. It goes to ${buyer} with the documents.`, `ارفعوا ${what.ar} كما يصدره نظامكم. يصل إلى المستورد ${buyer} مع المستندات.`)
    : set.advice ? (fin ? tx(`A new ${what.en} takes the place of ${set.advice.ref ?? "yours"} while ${buyer} hasn't answered it.`, `يحلّ ${what.ar} الجديد محل ${set.advice.ref ?? "السابق"} ما دام المستورد ${buyer} لم يجب عليه.`)
      : tx(`A new request takes the place of ${set.advice.ref ?? "yours"} while ${buyer} hasn't answered it.`, `يحلّ الطلب الجديد محل ${set.advice.ref ?? "طلبكم"} ما دام المستورد ${buyer} لم يجب عليه.`))
    : fin === "trust_receipt" ? tx(`Upload it as your system issues it. ${buyer} signs it with you and marks it here, then you release the documents against it.`, `ارفعوه كما يصدره نظامكم. يوقّعه المستورد ${buyer} لديكم ويعلّمه هنا، ثم تفرجون عن المستندات مقابله.`)
    : fin === "murabaha" ? tx(`Upload it as your system issues it. ${buyer} agrees it with you here, then you record the sale and release the documents.`, `ارفعوه كما يصدره نظامكم. يوافق عليه المستورد ${buyer} معكم هنا، ثم تسجّلون البيع وتفرجون عن المستندات.`)
    : tx(`Upload it as your system issues it. ${buyer} ${lc ? "settles" : da ? "accepts the draft" : "pays"} on it through you, and marks it here.`, `ارفعوه كما يصدره نظامكم. ${lc ? "يسوّي" : da ? "يقبل" : "يسدّد"} المستورد ${buyer}${da ? " الكمبيالة" : ""} بناءً عليه عبركم، ويعلّم ذلك هنا.`);
  return (
    <div id={bare ? undefined : "advice"} className={bare ? "mt-2" : "border-t border-line px-5 py-4"}>
      {!bare && <h3 className="text-[13.5px] font-semibold">{title}</h3>}
      {(!bare || (set.advice && !presenting)) && <p className="mt-0.5 text-[12.5px] text-muted">{sub}</p>}
      <button onClick={() => setOpen(true)} className={cx(set.advice && !presenting ? btn.secondary : btn.primary, bare ? "mt-2" : "mt-3")}><FileUp className="size-4" />{set.advice && !presenting ? (fin ? tx(`Upload a new ${what.en}`, `ارفعوا ${what.ar} الجديد`) : tx("Upload a new request", "ارفعوا طلباً جديداً")) : fin ? tx(`Upload the ${what.en}`, `ارفعوا ${what.ar}`) : tx("Upload the request", "ارفعوا الطلب")}</button>
      <AddDocument s={s} me={me} open={open} onClose={() => setOpen(false)} send={{
        type: "BANKADV", act: "sendAdvice", title: tx(`${upperFirst(what.en)} to ${buyer}`, `${what.ar} إلى ${buyer}`),
        // (named as what it is: a request for payment or for acceptance, the trust receipt, the Murabaha contract)
        name: tx(upperFirst(what.en), what.ar),
        ...(fin ? { about: fin === "trust_receipt" ? tx(`The bank's trust receipt for the documents it ${lc ? "honoured" : "paid for"}. ${buyer} signs it, holds the goods in trust for the bank and repays the import loan.`, `إيصال الأمانة من البنك عن المستندات التي ${lc ? "سدّد قيمتها" : "دفع قيمتها"}. يوقّعه المستورد ${buyer}، ويحتفظ بالبضاعة أمانةً للبنك، ويسدّد قرض الاستيراد.`)
          : tx(`The bank's Murabaha contract for the goods it bought ${lc ? "under the credit" : "on the seller's documents"}. ${buyer} agrees it, and the bank sells it the goods on deferred payment.`, `عقد المرابحة من البنك على البضاعة التي اشتراها ${lc ? "بموجب الاعتماد" : "بمستندات البائع"}. يوافق عليه المستورد ${buyer}، فيبيعه البنك البضاعة بثمن مؤجل.`) }
          : da ? { about: tx(`The bank's request to accept the draft, as its system issues it. It goes to ${buyer} with the documents.`, `طلب البنك قبول الكمبيالة كما يصدره نظامه. يصل إلى المستورد ${buyer} مع المستندات.`) } : {}),
        fields: [{ label: tx("Set", "المجموعة"), value: set.id, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("To", "إلى"), value: buyer },
          ...(presenting ? [{ label: tx("With it", "ومعه"), value: fin === "murabaha" ? tx("The documents, for your Murabaha sale", "المستندات، لبيع المرابحة") : fin === "trust_receipt" ? tx("The documents, released against the trust receipt", "المستندات، يُفرج عنها مقابل إيصال الأمانة") : tx(`The documents, presented for ${da ? "acceptance" : "payment"}`, `المستندات، مقدّمة ${da ? "للقبول" : "للسداد"}`) }] : [])],
        run: (file, entered) => sendAdvice(me.actor, s.id, set.id, file, entered) }} />
    </div>
  );
}

/**
 * What the importer's bank asks of it, as the bank's advice states it: the bill to pay, or the draft to accept. The
 * importer pays (or signs the draft) through the bank, never in Sila, and marks it done here; the bank confirms it and
 * releases the documents. Or, under a collection, it refuses them with its reasons (URC 522 Art. 26(c)(iii)).
 */
function PresentationAnswer({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st, ask = importerAsk(s, set);
  const asked = [...(set.acts ?? [])].reverse().find((x) => x.kind === "presented" || x.kind === "complying" || x.kind === "accepted");
  const today = kwDay(clock());
  const [mode, setMode] = useState<"" | "done" | "refuse">("");
  const [why, setWhy] = useState("");
  const [on, setOn] = useState(today);
  if (!ask) return null;
  const bank = L(st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" }), seller = L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" });
  const adv = set.advice, matures = maturityOf(set);
  const said = ask === "maturity" ? set.atMaturity : set.drawee;
  const refusable = ask !== "settle" && !said;
  const refuse = ask === "maturity" ? tx("Tell the bank you won't pay", "أبلغوا البنك أنكم لن تسدّدوا") : ask === "accept" ? tx("Refuse to accept", "ارفضوا القبول") : tx("Refuse the documents", "ارفضوا المستندات");
  // (financed by the bank: the importer agrees its Murabaha contract, or signs its trust receipt, and pays nothing now)
  const fin0 = ask === "settle" || ask === "pay" ? financedBy(s) : undefined;
  const mark = fin0 === "murabaha" ? tx("Mark it agreed", "علّموه موافقاً عليه") : fin0 === "trust_receipt" ? tx("Mark it signed", "علّموه موقّعاً")
    : ask === "accept" ? tx("Mark it accepted", "علّموها مقبولة") : ask === "settle" ? tx("Mark it settled", "علّموه مسوّى") : tx("Mark it paid", "علّموه مسدّداً");
  const refuseBox = mode === "refuse" && <div className="mt-3"><label className={label} htmlFor={`why-${set.id}`}>{tx(`Why (${bank} and ${seller} read this)`, `السبب (يقرؤه ${bank} و${seller})`)}</label><textarea id={`why-${set.id}`} rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>;
  const refuseButtons = <>
    <button disabled={!why.trim()} onClick={() => { refuseCollection(me.actor, s.id, set.id, why.trim()); setMode(""); setWhy(""); }} className={btn.danger}>{tx(`Send to ${bank}`, `أرسلوا إلى ${bank}`)}</button>
    <button onClick={() => { setMode(""); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
  </>;
  // no advice yet: nothing to pay against (the accepted draft at maturity is paid on the advice given with it)
  if (!adv && ask !== "maturity") return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{tx(`Waiting for ${owns(bank)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bank}`)}</h3>
      <p className="mt-1 text-[12.5px] text-muted">{tx(`${bank} sends you its ${requestName(s).en} here: what it asks, and by when.`, `يرسل إليكم ${bank} ${requestName(s).ar} هنا: ما يطلبه وموعده.`)}</p>
      {refuseBox}
      {refusable && <div className="mt-3 flex flex-wrap gap-2">{mode === "refuse" ? refuseButtons : <button onClick={() => setMode("refuse")} className={btn.secondary}>{refuse}</button>}</div>}
    </div>
  );
  // financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now
  const fin = ask !== "accept" ? financedBy(s) : undefined;
  const by = (k: "en" | "ar") => payByOf(adv?.payBy)[k];
  // (under financing, the day on the bank's document is the day the loan, or the Murabaha price, is repaid: never a day to sign by)
  const repaid = adv?.payBy ?? s.financing?.answer?.due, rb = (k: "en" | "ar") => (repaid ? (k === "en" ? ` by ${fmtDate(repaid, "en")}` : ` بحلول ${fmtDate(repaid, "ar")}`) : "");
  const what = fin === "trust_receipt" ? tx(`Sign ${owns(bank)} trust receipt for ${adviceTotal(adv!)}. Its import loan pays for the documents, and you repay the loan${rb("en")}. Then mark it signed, and the bank releases the documents to you against it.`, `وقّعوا إيصال الأمانة لدى ${bank} بمبلغ ${adviceTotal(adv!)}. يسدّد قرض الاستيراد قيمة المستندات، وتسدّدون القرض${rb("ar")}. ثم علّموه موقّعاً، فيفرج البنك عن المستندات إليكم مقابله.`)
    : fin === "murabaha" ? tx(`Agree ${owns(bank)} Murabaha sale. The bank buys the goods and sells them to you, payable${rb("en") || " later"}. Then mark it agreed, and the bank records its sale to you and releases the documents.`, `وافقوا على بيع المرابحة من ${bank}. يشتري البنك البضاعة ويبيعها لكم بثمن مؤجل${rb("ar")}. ثم علّموه موافقاً عليه، فيسجّل البنك بيعه إليكم ويفرج عن المستندات.`)
    : ask === "maturity" ? tx(`Pay the accepted draft${adv ? ` for ${adviceTotal(adv)}` : ""}${matures ? ` by ${fmtDate(matures, "en")}` : ""} through ${bank}, then mark it paid.`, `سدّدوا الكمبيالة المقبولة${adv ? ` بمبلغ ${adviceTotal(adv)}` : ""}${matures ? ` بحلول ${fmtDate(matures, "ar")}` : ""} عبر ${bank}، ثم علّموها مسدّدة.`)
    : ask === "accept" ? tx(`Sign your acceptance on the draft at ${bank}${by("en")}, then mark it accepted. The bank releases the documents to you against it.`, `وقّعوا قبولكم على الكمبيالة لدى ${bank}${by("ar")}، ثم علّموها مقبولة. ويفرج البنك عن المستندات إليكم مقابلها.`)
    : tx(`Pay ${adviceTotal(adv!)}${by("en")} through ${bank}, at the branch or in its online banking, as its request says. Then mark it ${ask === "settle" ? "settled" : "paid"}: the bank releases the documents to you once it has the funds.`, `سدّدوا ${adviceTotal(adv!)}${by("ar")} عبر ${bank}، في الفرع أو عبر خدماته المصرفية الإلكترونية، كما يذكر طلبه. ثم علّموه ${ask === "settle" ? "مسوّى" : "مسدّداً"}: ويفرج البنك عن المستندات إليكم بعد وصول المبلغ إليه.`);
  const min = asked ? kwDay(asked.at) : undefined;
  return (
    <div className="border-t border-line px-5 py-4">
      {said && !said.pay && <p className="mb-2 text-[13px] font-medium">{/* (under acceptance the documents went to the importer with its acceptance: the bank holds the accepted draft) */}
        {ask === "maturity" ? tx(`You said on ${fmtDate(said.at, "en")} that you won't pay it. While ${bank} holds the accepted draft you can still pay it.`, `أبلغتم في ${fmtDate(said.at, "ar")} أنكم لن تسدّدوها. وما دام ${bank} يحتفظ بالكمبيالة المقبولة يمكنكم سدادها.`)
          : tx(`You refused on ${fmtDate(said.at, "en")}. While ${bank} holds the documents you can still ${ask === "accept" ? "accept the draft" : "pay"}.`, `رفضتم في ${fmtDate(said.at, "ar")}. وما دام ${bank} يحتفظ بالمستندات يمكنكم ${ask === "accept" ? "قبول الكمبيالة" : "السداد"}.`)}</p>}
      <p className="text-[13px]">{what}</p>
      {mode === "done" && <div className="mt-3 max-w-xs"><label className={label} htmlFor={`on-${set.id}`}>{ask === "accept" || fin ? tx("Signed on", "تاريخ التوقيع") : tx("Paid on", "تاريخ السداد")}</label><input id={`on-${set.id}`} type="date" value={on} min={min} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>}
      {refuseBox}
      <div className="mt-3 flex flex-wrap gap-2">
        {mode === "" ? <>
          <button onClick={() => setMode("done")} className={btn.primary}>{mark}</button>
          {refusable && <button onClick={() => setMode("refuse")} className={btn.secondary}>{refuse}</button>}
        </> : mode === "refuse" ? refuseButtons : <>
          <button disabled={!on || on > today || (!!min && on < min)} onClick={() => { honourCollection(me.actor, s.id, set.id, new Date(`${on}T12:00:00Z`).toISOString()); setMode(""); }} className={btn.primary}>{tx("Confirm", "تأكيد")}</button>
          <button onClick={() => setMode("")} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </>}
      </div>
    </div>
  );
}

const INSTRUCTION: Record<CollectionInstruction, { en: string; ar: string }> = {
  hold: { en: "Keep holding the documents", ar: "الاحتفاظ بالمستندات" },
  return: { en: "Return the documents", ar: "إعادة المستندات" },
  protest: { en: "Have the draft protested and return it", ar: "الاحتجاج على الكمبيالة وإعادتها" },
};

/** The seller's collection instruction as the collecting bank acts on it: proceeds, charges, protest, unpaid, tenor. */
function TermsLine({ s, bare }: { s: Shipment; bare?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const k = s.collectionTerms!, da = s.collection === "da";
  // (bare: under its own heading, which names it already)
  const say = (x: string) => (bare ? `${x.charAt(0).toUpperCase()}${x.slice(1)}` : x);
  return (
    <p className="border-t border-line px-5 py-3 text-[13px]">{!bare && <span className="font-medium">{tx("Collection instruction", "تعليمات التحصيل")}: </span>}
      {/* (one short sentence each; protest only where there is a draft to protest) */}
      {/* (under D/P the protest is what the bank does if unpaid; under D/A, if the draft isn't accepted, and apart, at maturity) */}
      {tx(say(`proceeds to ${k.account}${k.remitting ? `, ${k.remitting}` : ""}. Charges for the ${k.charges === "drawee" ? "importer" : "seller"}. If ${da ? "the draft isn't accepted" : "unpaid"}, ${lowerFirst(INSTRUCTION[k.onUnpaid].en)}.${k.tenor ? ` Draft at ${L(tenorText(k.tenor))}.` : ""}${da ? k.protest ? " The draft is protested if unpaid at maturity." : " No protest at maturity." : ""}`),
        `الحصيلة إلى ${k.account}${k.remitting ? `، ${k.remitting}` : ""}. الرسوم على ${k.charges === "drawee" ? "المستورد" : "البائع"}. و${da ? "إن لم تُقبل الكمبيالة" : "عند عدم السداد"} ${INSTRUCTION[k.onUnpaid].ar}.${k.tenor ? ` الكمبيالة لأجل ${L(tenorText(k.tenor))}.` : ""}${da ? k.protest ? " ويُحتجّ على الكمبيالة إن لم تُسدَّد عند استحقاقها." : " دون احتجاج عند الاستحقاق." : ""}`)}
      {/* (the seller's other instructions, as it wrote them) */}
      {k.other && <span className="mt-1 block"><span className="font-medium">{tx("Other instructions", "تعليمات أخرى")}: </span><bdi className="whitespace-pre-line">{k.other}</bdi></span>}
    </p>
  );
}

/**
 * The seller instructs its collecting bank once the collection went unpaid (URC 522 Art. 26(c)(iii)), as its own bank
 * would on its behalf: hold the documents while the importer may still pay, present them again on new terms, release
 * them to another party it names, return them, or have the draft protested and return it.
 */
function InstructBank({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st, dishonoured = unpaidAdvice(set)?.kind === "dishonoured";
  const draft = dishonoured || set.docs.some((id) => st.docs[id]?.type === "BOE");
  const kinds: UnpaidInstruction[] = dishonoured ? ["hold", "protest", "return"] : ["hold", "amend", "deliver", "return", ...(draft ? ["protest" as const] : [])];
  const [kind, setKind] = useState<UnpaidInstruction>(dishonoured ? "protest" : "hold");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [waive, setWaive] = useState(false);
  const [to, setTo] = useState("");
  // released to the importer itself, the drawee, or to another party the seller names
  const [toBuyer, setToBuyer] = useState(true);
  const [against, setAgainst] = useState("");
  const [signing, setSigning] = useState(false);
  const bank = L(st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" });
  const full = dueFrom(st, set), cur = full?.currency ?? "";
  const n = (x: string) => (x.trim() ? Number(x) : undefined);
  const amt = n(amount), pay = n(against);
  const label_ = {
    hold: dishonoured ? tx("Hold the draft", "الاحتفاظ بالكمبيالة") : tx("Hold the documents", "الاحتفاظ بالمستندات"),
    amend: tx("Present again on new terms", "التقديم مجدداً بشروط جديدة"),
    deliver: tx("Release to a party you name", "الإفراج لطرف تسمّونه"),
    return: dishonoured ? tx("Return the draft", "إعادة الكمبيالة") : tx("Return the documents", "إعادة المستندات"),
    protest: tx("Protest the draft and return it", "الاحتجاج على الكمبيالة وإعادتها"),
  };
  const ok = kind === "amend" ? (amt !== undefined ? amt > 0 && (full?.total === undefined || amt <= full.total) : waive)
    : kind === "deliver" ? (toBuyer || !!to.trim()) && (pay === undefined || pay > 0) : true;
  const buyer = L(st.orgs[s.importer]?.name ?? { en: "", ar: "" });
  const terms = { ...(kind === "amend" && amt !== undefined ? { amount: amt } : {}), ...(kind === "amend" && waive ? { waiveCharges: true } : {}),
    ...(kind === "deliver" ? { ...(toBuyer ? { drawee: true as const, to: buyer } : { to: to.trim() }), ...(pay !== undefined ? { against: pay } : {}) } : {}) };
  const what = upperFirst(L(instructionWhat(st, s, set, { kind, at: "", by: "", ...terms })));
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{tx(`Instruct ${bank}`, `أعطوا ${bank} تعليماتكم`)}</h3>
      <p className="mt-0.5 text-[12.5px] text-muted">{tx(`Your own bank usually sends this instruction for you. Here you send it to ${bank} directly, and ${bank} records here what it does.`, `يرسل بنككم هذه التعليمات عادةً نيابة عنكم. وهنا ترسلونها إلى ${bank} مباشرة، ويسجّل هنا ما يفعله.`)}</p>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "instructCollection", subject: s.id }}
        title={tx(`Your instruction to ${bank} on set ${set.id}`, `تعليماتكم إلى ${bank} على المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Bank", "البنك"), value: bank },
          { label: tx("Instruction", "التعليمات"), value: what },
          ...(note.trim() ? [{ label: tx("Note", "ملاحظة"), value: note.trim() }] : []),
        ]}
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
        onSigned={() => { instructCollection(me.actor, s.id, set.id, kind, note, terms); setSigning(false); }} />
      <div className="mt-3 flex flex-wrap gap-2">
        {kinds.map((k) => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={cx(kind === k ? btn.primary : btn.secondary, "px-3 py-1.5")}>{label_[k]}</button>)}
      </div>
      {kind === "amend" && (
        <div className="mt-3 grid max-w-lg gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="ins-amt">{tx(`New amount${cur ? ` (${cur})` : ""}`, `المبلغ الجديد${cur ? ` (${cur})` : ""}`)}</label><input id="ins-amt" type="number" min="0" step="0.01" inputMode="decimal" value={amount} placeholder={full?.total !== undefined ? String(full.total) : ""} onChange={(e) => setAmount(e.target.value)} className={cx(field, "ltr")} /></div>
          {s.collectionTerms?.charges === "drawee" && <label className="flex items-center gap-2.5 self-end pb-2 text-[13px]"><input type="checkbox" checked={waive} onChange={(e) => setWaive(e.target.checked)} className="size-4 accent-sea-500" />{tx("Waive the collection charges", "التنازل عن رسوم التحصيل")}</label>}
        </div>
      )}
      {kind === "deliver" && (
        <div className="mt-3 grid max-w-lg gap-3 sm:grid-cols-2">
          <fieldset className="space-y-1.5 sm:col-span-2"><legend className={label}>{tx("Release to", "الإفراج إلى")}</legend>
            <label className="flex items-center gap-2.5 text-[13px]"><input type="radio" name="ins-whom" checked={toBuyer} onChange={() => setToBuyer(true)} className="size-4 accent-sea-500" />{buyer}</label>
            <label className="flex items-center gap-2.5 text-[13px]"><input type="radio" name="ins-whom" checked={!toBuyer} onChange={() => setToBuyer(false)} className="size-4 accent-sea-500" />{tx("Another party", "طرف آخر")}</label></fieldset>
          {!toBuyer && <div className="sm:col-span-2"><label className={label} htmlFor="ins-to">{tx("Its name and address", "اسمه وعنوانه")}</label><input id="ins-to" value={to} maxLength={200} onChange={(e) => setTo(e.target.value)} className={field} /></div>}
          <div><label className={label} htmlFor="ins-pay">{tx(`Amount to collect before release${cur ? ` (${cur})` : ""}`, `المبلغ المطلوب تحصيله قبل الإفراج${cur ? ` (${cur})` : ""}`)}</label><input id="ins-pay" type="number" min="0" step="0.01" inputMode="decimal" value={against} onChange={(e) => setAgainst(e.target.value)} className={cx(field, "ltr")} /><p className="mt-1 text-[12px] text-muted">{tx("Leave it empty to release the documents free of payment.", "اتركوه فارغاً للإفراج عن المستندات دون سداد.")}</p></div>
        </div>
      )}
      <div className="mt-3 max-w-lg"><label htmlFor="ins-note" className={label}>{tx("Note to the bank (optional)", "ملاحظة للبنك (اختياري)")}</label><input id="ins-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} className={field} /></div>
      <p className="mt-3 text-[13px]">{what}.</p>
      <button disabled={!ok} onClick={() => setSigning(true)} className={cx(btn.primary, "mt-3")}>{tx("Send the instruction", "أرسلوا التعليمات")}</button>
    </div>
  );
}

/** The seller's collection instruction (URC 522 Art. 4), given before its documents go for collection. */
export function CollectionTerms({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const k = s.collectionTerms;
  // the proceeds go to an account Sila verified for the seller when it has any: named among them, never typed (the
  // owner, 3 November); the file's named account first
  const verified = verifiedAccounts(me.st.orgs[s.exporter]);
  const [account, setAccount] = useState(k?.account ?? s.sellerAccount ?? verified[0]?.iban ?? "");
  const [remitting, setRemitting] = useState(k?.remitting ?? "");
  const [charges, setCharges] = useState<"drawee" | "drawer">(k?.charges ?? "drawer");
  const [protest, setProtest] = useState(k?.protest ?? false);
  const [onUnpaid, setOnUnpaid] = useState<CollectionInstruction>(k?.onUnpaid ?? "hold");
  const [days, setDays] = useState(k?.tenor ? String(k.tenor.days) : "");
  const [from, setFrom] = useState<"sight" | "bl">(k?.tenor?.from ?? "sight");
  const [other, setOther] = useState(k?.other ?? "");
  const [signing, setSigning] = useState(false);
  // given, it shows as one line; "Change" opens the form again while it can still change
  const [editing, setEditing] = useState(false);
  if (me.org.id !== s.exporter || s.payment !== "cad") return null;
  const can = canSetCollectionTerms(me.st, s, me.actor), da = s.collection === "da";
  // (a protest is of a bill of exchange: none to protest where the collection has no draft)
  // (under D/P, a sight draft the seller added to the file)
  const draft = da || s.checklist.some((i) => i.type === "BOE") || s.docs.some((id) => me.st.docs[id]?.type === "BOE");
  // (given with the documents, once the deal stands and the bank that collects is named: canSetCollectionTerms)
  if (!can && !k) return null;
  const bank = s.bank ? L(me.st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : tx("the collecting bank", "البنك المحصّل");
  const opt = (on: boolean, pick: () => void, text: string) => <button type="button" onClick={pick} aria-pressed={on} className={cx(on ? btn.primary : btn.secondary, "px-3 py-1.5")}>{text}</button>;
  return (
    <Card id="collection" className="mt-6">
      <CardHeader title={tx("Collection instruction", "تعليمات التحصيل")} sub={can && (!k || editing) ? tx(`Your documents go to ${bank} with it.`, `تُرسل مستنداتكم إلى ${bank} معها.`) : can ? tx(`Given ${fmtDate(k!.at, "en")}. It goes to ${bank} with your documents.`, `أُعطيت في ${fmtDate(k!.at, "ar")}، وتُرسل إلى ${bank} مع مستنداتكم.`) : tx(`Given ${fmtDate(k!.at, "en")}. It went with your documents.`, `أُعطيت في ${fmtDate(k!.at, "ar")}، وأُرسلت مع مستنداتكم.`)}
        action={k && can && !editing ? <button onClick={() => setEditing(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Change", "غيّروا")}</button> : undefined} />
      {can && (!k || editing) ? (
        <div className="space-y-4 px-5 py-4 text-[13px]">
          <div className="flex flex-wrap gap-3">
            <div className="w-64"><label htmlFor="ct-account" className={label}>{tx("Account for the proceeds", "حساب الحصيلة")}</label>
              {verified.length
                ? <select id="ct-account" value={account} onChange={(e) => { setAccount(e.target.value); const v = verified.find((x) => x.iban === e.target.value); if (v?.bank) setRemitting(v.bank); }} className={cx(field, "ltr")}>{verified.map((x) => <option key={x.iban} value={x.iban}>{x.iban}{x.bank ? ` · ${x.bank}` : ""}</option>)}</select>
                : <><input id="ct-account" value={account} onChange={(e) => setAccount(e.target.value)} className={cx(field, "ltr")} /><p className="mt-1 text-[12px] text-muted">{tx("Sila hasn't verified an account of yours: the bank reads this one as you give it.", "لم تتحقق صلة من أي حساب لكم: يقرأ البنك هذا الحساب كما تقدّمونه.")}</p></>}</div>
            <div className="w-64"><label htmlFor="ct-bank" className={label}>{tx("Your bank (optional)", "بنككم (اختياري)")}</label><input id="ct-bank" value={remitting} onChange={(e) => setRemitting(e.target.value)} maxLength={120} className={field} /></div>
          </div>
          <div><div className={label}>{tx("Collection charges", "رسوم التحصيل")}</div><div className="flex flex-wrap gap-2">{opt(charges === "drawer", () => setCharges("drawer"), tx("Ours", "علينا"))}{opt(charges === "drawee", () => setCharges("drawee"), tx("The importer's", "على المستورد"))}</div></div>
          {/* (under D/P, protest is among what the bank does if unpaid, below; under D/A, apart, at maturity) */}
          {da && <div><div className={label}>{tx("Protest the draft if it isn't paid at maturity", "الاحتجاج على الكمبيالة إن لم تُسدَّد عند استحقاقها")}</div><div className="flex flex-wrap gap-2">{opt(!protest, () => setProtest(false), tx("No", "لا"))}{opt(protest, () => setProtest(true), tx("Yes", "نعم"))}</div></div>}
          <div><div className={label}>{tx(`If ${da ? "the draft isn't accepted" : "it isn't paid"}`, `إن لم ${da ? "تُقبل الكمبيالة" : "تُسدَّد"}`)}</div><div className="flex flex-wrap gap-2">{(draft ? ["hold", "return", "protest"] as const : ["hold", "return"] as const).map((x) => <Fragment key={x}>{opt(onUnpaid === x, () => setOnUnpaid(x), L(INSTRUCTION[x]))}</Fragment>)}</div></div>
          {da && <div className="flex flex-wrap items-end gap-3">
            <div className="w-28"><label htmlFor="ct-days" className={label}>{tx("Tenor, days", "الأجل بالأيام")}</label><input id="ct-days" type="number" min={1} max={360} value={days} onChange={(e) => setDays(e.target.value)} className={field} /></div>
            <div className="flex flex-wrap gap-2">{opt(from === "sight", () => setFrom("sight"), tx("After sight", "من الاطلاع"))}{opt(from === "bl", () => setFrom("bl"), tx("After the transport document's date", "من تاريخ مستند النقل"))}</div>
          </div>}
          {/* anything else for the bank, in the seller's words (interest, a case-of-need, a waiver): carried as written */}
          <div className="max-w-xl"><label htmlFor="ct-other" className={label}>{tx("Other instructions to the bank (optional)", "تعليمات أخرى للبنك (اختياري)")}</label>
            <textarea id="ct-other" rows={2} maxLength={500} value={other} onChange={(e) => setOther(e.target.value)} className={field} />
            <p className="mt-1 text-[12px] text-muted">{tx("For anything the answers above don't cover, such as interest or a contact in case of need. The bank reads it as you write it.", "لما لا تشمله الإجابات أعلاه، كالفائدة أو جهة اتصال عند الحاجة. ويقرؤها البنك كما تكتبونها.")}</p></div>
          <div className="flex flex-wrap gap-2">
            <button disabled={!account.trim() || (da && !(Number(days) >= 1 && Number(days) <= 360))} onClick={() => setSigning(true)} className={btn.primary}>{k ? tx("Save the instruction", "احفظوا التعليمات") : tx("Give the instruction", "أعطوا التعليمات")}</button>
            {k && <button onClick={() => setEditing(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>}
          </div>
          <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "setCollectionTerms", subject: s.id }}
            title={tx(`Collection instruction to ${bank}`, `تعليمات التحصيل إلى ${bank}`)}
            fields={[
              { label: tx("Proceeds to", "الحصيلة إلى"), value: `${account.trim()}${remitting.trim() ? `, ${remitting.trim()}` : ""}`, mono: true },
              { label: tx("Collection charges", "رسوم التحصيل"), value: charges === "drawer" ? tx("Ours", "علينا") : tx("The importer's", "على المستورد") },
              ...(da ? [{ label: tx("Protest at maturity", "الاحتجاج عند الاستحقاق"), value: protest ? tx("Yes", "نعم") : tx("No", "لا") }] : []),
              { label: da ? tx("If not accepted", "عند عدم القبول") : tx("If unpaid", "عند عدم السداد"), value: L(INSTRUCTION[onUnpaid]) },
              ...(da ? [{ label: tx("Tenor", "الأجل"), value: L(tenorText({ days: Math.round(Number(days)), from })) }] : []),
              ...(other.trim() ? [{ label: tx("Other instructions", "تعليمات أخرى"), value: other.trim() }] : []),
            ]}
            confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
            onSigned={() => { setCollectionTerms(me.actor, s.id, { account, remitting, charges, protest: da ? protest : onUnpaid === "protest", onUnpaid, ...(da ? { tenor: { days: Math.round(Number(days)), from } } : {}), ...(other.trim() ? { other: other.trim() } : {}) }); setSigning(false); setEditing(false); }} />
        </div>
      ) : <TermsLine s={s} bare />}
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
      <h3 className="text-[13.5px] font-semibold">{tx(`Answer ${owns(bank)} refusal`, `أجيبوا على رفض ${bank}`)}</h3>
      <p className="mt-1 text-[12.5px] text-muted">{tx(`Tell ${bank} whether you waive the discrepancies. Whether it then takes up the documents is its decision.`, `أبلغوا ${bank} إن كنتم تتنازلون عن أوجه عدم المطابقة. وقبوله المستندات بعد ذلك قراره.`)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setWaive(true)} className={btn.primary}>{tx("Waive the discrepancies", "تنازل عن أوجه عدم المطابقة")}</button>
        <button onClick={() => setWaive(false)} className={btn.secondary}>{tx("Don't waive", "لا تتنازل")}</button>
      </div>
      <SignDrawer open={waive !== null} onClose={() => setWaive(null)} tone="company" signer={signer(me)} act={{ name: "answerWaiver", subject: s.id }}
        title={waive ? tx(`Waive the discrepancies on set ${set.id}`, `التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`) : tx(`Don't waive the discrepancies on set ${set.id}`, `عدم التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Bank", "البنك"), value: bank },
          // what the applicant waives: the discrepancies as the bank's notice states them, and its reference
          { label: tx("Discrepancies", "أوجه عدم المطابقة"), value: set.acts?.[set.acts.length - 1]?.note ?? "" },
          ...(set.acts?.[set.acts.length - 1]?.ref ? [{ label: tx("Bank's reference", "مرجع البنك"), value: set.acts[set.acts.length - 1].ref!, mono: true }] : []),
          { label: tx("Your answer", "إجابتكم"), value: waive ? tx("Waive the discrepancies", "التنازل عن أوجه عدم المطابقة") : tx("Don't waive", "عدم التنازل") },
        ]}
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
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
      <button onClick={() => setOpen(true)} className={cx(btn.primary, "shrink-0 px-3 py-1.5 text-[12.5px]")}><Send className="size-4" />{tx(`Present to ${bank}`, `قدّموها إلى ${bank}`)}</button>
      <Modal open={open && !signing} onClose={() => setOpen(false)} title={tx(`Present ${set.id} to ${bank}`, `قدّموا ${set.id} إلى ${bank}`)}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجعوا ووقّعوا")}</button>
        </>}>
        <div className="space-y-3 text-[13px]">
          <p className="text-muted">{s.payment === "lc" ? tx(`${bank} examines the documents against the credit and records its decision here, with its reference.`, `يفحص ${bank} المستندات مقابل الاعتماد ويسجّل قراره هنا بمرجعه.`) : s.collection === "da" ? tx(`${bank} presents the documents to the buyer and releases them against its acceptance of the bill of exchange, recording each step here with its reference.`, `يقدّم ${bank} المستندات إلى المشتري ويفرج عنها مقابل قبوله الكمبيالة، ويسجّل كل خطوة هنا بمرجعها.`) : tx(`${bank} presents the documents to the buyer and releases them against payment, recording each step here with its reference.`, `يقدّم ${bank} المستندات إلى المشتري ويفرج عنها مقابل السداد، ويسجّل كل خطوة هنا بمرجعها.`)}</p>
          {last && <p className="font-medium">{tx(`Present by ${fmtDate(last, "en")}.`, `قدّموها حتى ${fmtDate(last, "ar")}.`)}</p>}
          {/* the bank it gave when it made the set isn't asked again */}
          {s.sellerBank ? <p>{tx(`Through ${L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" })}.`, `عبر ${L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" })}.`)}</p>
            : set.bank ? <p>{tx(`Through ${set.bank}.`, `عبر ${set.bank}.`)}</p>
            : <div><label className={label} htmlFor="ps-through">{tx("Through your bank (optional)", "عبر بنككم (اختياري)")}</label><input id="ps-through" value={through} onChange={(e) => setThrough(e.target.value)} className={field} /></div>}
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
        confirmLabel={tx("Sign and present", "وقّعوا وقدّموا")}
        onSigned={() => { presentBankSet(me.actor, s.id, set.id, through); setSigning(false); setOpen(false); }} />
    </>
  );
}

/** The bank records what it did with the set: its decision, its own reference, and (refused) the discrepancies. `bare`:
 * inside a step of its own, which names it. */
function RecordAct({ s, me, set, acts, bare, initial }: { s: Shipment; me: Me; set: BankSet; acts: BankActKind[]; bare?: boolean; initial?: { kind: BankActKind; note?: string } }) {
  const { L, lang } = useT();
  const tx = useTx();
  // after a refusal the bank honours or returns, and after a collection goes unpaid it acts on the seller's instruction:
  // nothing is chosen for it
  const choose = acts.length > 1 && !!set.acts?.some((x) => x.kind === "discrepant" || x.kind === "unpaid" || x.kind === "dishonoured");
  const [kind, setKind] = useState<BankActKind | undefined>(initial && acts.includes(initial.kind) ? initial.kind : choose ? undefined : acts[0]);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState(initial?.note ?? "");
  const [back, setBack] = useState<string[]>([]);
  const [signing, setSigning] = useState(false);
  const [maturity, setMaturity] = useState("");
  const [disposal, setDisposal] = useState<Disposal | null>(null);
  const chosen = kind && acts.includes(kind) ? kind : choose ? undefined : acts[0], pick = chosen ?? acts[0];
  const ins = unpaidInstruction(set);
  // (a collection's documents returned where the seller called for the draft to be protested: the bank signs to both)
  const nameOf = (k: BankActKind) => actName(s, k, set.acts, k === "returned" && protestOnReturn(s, set));
  const ok = !!chosen && (pick !== "discrepant" || (!!note.trim() && !!disposal)) && (pick !== "accepted" || !!maturity);
  const said = note.trim();
  // the last day to examine the presentation (UCP 600 Art. 14 b): before the bank's first decision on it
  const by = (pick === "complying" || pick === "discrepant") && !set.acts?.length ? examineBy(set) : undefined;
  // a refusal can send the documents the discrepancies are on back to whoever sent them: those still the file's latest
  const st = me.st;
  const returnable = set.docs.filter((id) => s.checklist.some((i) => i.doc === id));
  const sent = pick === "discrepant" ? back.filter((id) => returnable.includes(id)) : [];
  // nothing the bank may record here now (unpaid on an eBL file, it releases or returns by the eBL itself)
  if (!acts.length) return null;
  return (
    <div className={bare ? "" : "border-t border-line px-5 py-4"}>
      {!bare && <h3 className="text-[13.5px] font-semibold">{tx("Record what you did", "سجّلوا ما قمتم به")}</h3>}
      {/* (under eUCP with paper sent beside the presentation, the five days run from the paper's receipt: eUCP Art. e7) */}
      {by && <p className="mt-0.5 text-[12.5px] text-muted">{set.originalsSent?.beside ? tx(`Examine by ${fmtDate(by, "en")}, the fifth banking day after the paper originals arrived.`, `الفحص حتى ${fmtDate(by, "ar")}، اليوم المصرفي الخامس بعد وصول الأصول الورقية.`) : tx(`Examine by ${fmtDate(by, "en")}, the fifth banking day after the presentation.`, `الفحص حتى ${fmtDate(by, "ar")}، اليوم المصرفي الخامس بعد التقديم.`)}</p>}
      <div className={cx(bare ? "" : "mt-2", "space-y-1.5", bare && acts.length < 2 && "hidden")}>
        {acts.map((k) => (
          <label key={k} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
            <input type="radio" name={`act-${set.id}`} checked={chosen === k} onChange={() => setKind(k)} className="size-4 accent-sea-500" />{L(nameOf(k))}
          </label>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><label className={label} htmlFor={`ref-${set.id}`}>{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id={`ref-${set.id}`} value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
        {pick === "accepted" && <div><label className={label} htmlFor={`mat-${set.id}`}>{tx("Maturity date of the accepted draft", "تاريخ استحقاق الكمبيالة المقبولة")}</label><input id={`mat-${set.id}`} type="date" value={maturity} onChange={(e) => setMaturity(e.target.value)} className={cx(field, "ltr")} /></div>}
        {(pick === "delivered" || (pick === "presented" && ins?.kind === "amend")) && ins && <p className="text-[12.5px] text-muted sm:col-span-2">{tx(`${owns(L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" }))} instruction`, `تعليمات ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`)}: {L(instructionWhat(st, s, set, ins))}.</p>}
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
                <span>{L(docAs(s, st.docs[id]) ?? { en: id, ar: id })}</span>
                <span className="text-[12px] text-muted">{L(st.orgs[st.docs[id]?.submittedBy ?? ""]?.short ?? { en: "", ar: "" })}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button disabled={!ok} onClick={() => setSigning(true)} className={cx(btn.primary, "mt-3")}>{tx("Review and sign", "راجعوا ووقّعوا")}</button>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "recordBankAct", subject: s.id }}
        title={tx(`${L(nameOf(pick))}: set ${set.id}`, `${L(nameOf(pick))}: المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
          { label: tx("Recorded", "المسجّل"), value: L(nameOf(pick)) },
          ...(ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
          ...(said ? [{ label: pick === "discrepant" ? tx("Discrepancies", "أوجه عدم المطابقة") : tx("Note", "ملاحظة"), value: said }] : []),
          ...(pick === "discrepant" && disposal ? [{ label: tx("The documents", "المستندات"), value: L(DISPOSAL[disposal]) }] : []),
          ...(pick === "accepted" && maturity ? [{ label: tx("Matures on", "تستحق في"), value: fmtDate(maturity, lang) }] : []),
          ...(sent.length ? [{ label: tx("Returned for correction", "تُعاد للتصحيح"), value: sent.map((id) => L(docAs(s, st.docs[id]) ?? { en: id, ar: id })).join(tx(", ", "، ")) }] : []),
        ]}
        confirmLabel={tx("Sign and record", "وقّعوا وسجّلوا")}
        onSigned={() => { recordBankAct(me.actor, s.id, set.id, pick, ref, said, sent, { ...(pick === "discrepant" && disposal ? { disposal } : {}), ...(pick === "accepted" && maturity ? { maturity: new Date(`${maturity}T12:00:00Z`).toISOString() } : {}) }); setSigning(false); setRef(""); setNote(""); setBack([]); setMaturity(""); setDisposal(null); }} />
    </div>
  );
}

/** On the bank's link: the sets presented to it, the one thing it does here; or, the seller's bank, those that went through it. */
export function PresentedToYou({ s, me, token }: { s: Shipment; me: Me; token?: string }) {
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
          const todo = x.to === me.org.id && bankOpen(s, x, me.st.bankSets);
          // the examination's deadline while the decision is to make; after it, the set to open (what to do next is the
          // bank's banner's: an act's name is its record, "documents released", never an order to act)
          const next = todo ? nextActs(s, x, me.st.bankSets) : [], deciding = next.includes("complying") || next.includes("discrepant");
          return (
            <li key={x.id}>
              <Link href={bankSetHref(me, s, x.id, token)} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                <FileStack className="size-4 shrink-0 text-faint" />
                <span className="min-w-0 flex-1">
                  <span className="ltr block truncate text-start font-mono text-[12.5px] font-medium">{x.id}</span>
                  <span className="block truncate text-[12px] text-muted">{tx(`${x.docs.length} documents`, `${arDocs(x.docs.length)}`)} · {setStanding(me, s, x, lang)}</span>
                </span>
                {todo && <span className={cx("shrink-0 text-[12.5px] font-medium", !next.length && awaitingOriginals(x) ? "text-muted" : "text-accent-text")}>{s.payment === "lc" && deciding && examineBy(x) ? tx(`Decide by ${fmtDate(examineBy(x), "en")}`, `قرّروا بحلول ${fmtDate(examineBy(x), "ar")}`) : !deciding && next.length ? tx("Open", "افتحوا") : awaitingOriginals(x) ? (x.docs.some((id) => !!me.st.docs[id]?.ebl) ? tx("Waiting for the eBL", "بانتظار سند الشحن الإلكتروني") : tx("Waiting for the originals", "بانتظار الأصول")) : tx("Record your decision", "سجّلوا قراركم")}</span>}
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
  const [other, setOther] = useState("");
  const [elsewhere, setElsewhere] = useState(false);
  const hold = s.bankHold;
  // with an eBL, the bank releases the goods by endorsing it to the importer (its own card): nothing to do here till then
  if (!hold || hold.bank !== me.org.id || (!hold.released && eblActive(me.st, s))) return null;
  // the collection ended unpaid with the documents back: the goods are released where the seller instructs, to the
  // importer if it pays after all, or to another party (URC 522 Art. 10)
  const ended = unpaidEnded(me.st, s, me.org.id);
  const imp0 = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  const imp = elsewhere && ended ? other.trim() : imp0;
  const can = canReleaseGoods(me.st, s, me.actor);
  // a bill of lading to order is endorsed; a waybill or a road or air consignment note takes the bank's release
  const tr = docOf(me.st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const endorse = s.mode === "sea" && (!tr || orderBill(tr, s));
  // the goods taken first against this bank's shipping guarantee: the delivery order is out, the guarantee comes back
  // once an original bill is handed in
  const guar = s.guarantee?.bank === me.org.id && !s.guarantee.back ? s.guarantee : undefined;
  const agentName = me.st.orgs[s.agent ?? ""]?.short ?? { en: "the shipping agent", ar: "الوكيل الملاحي" };
  return (
    <Card id="goods" className="mt-6">
      <CardHeader title={tx("Goods consigned to you", "بضاعة مرسلة إليكم")}
        sub={hold.released ? undefined : tx("The transport document names you as consignee.", "يذكركم مستند النقل مرسلاً إليه.")}
        action={hold.released ? <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge> : undefined} />
      {hold.released ? (
        <p className="flex items-start gap-3 px-5 py-3.5 text-[13px] text-muted"><PackageCheck className="mt-0.5 size-4 shrink-0 text-faint" /><span className="min-w-0">{tx(`Released to ${hold.released.to ?? imp0}`, `أُفرج عنها إلى ${hold.released.to ?? imp0}`)} · {hold.released.ref && <><span className="ltr whitespace-nowrap font-mono">{hold.released.ref}</span> · </>}{fmtDate(hold.released.at, lang)}</span></p>
      ) : !saleBeforeRelease(s) && !ended ? (
        // (under Murabaha the goods are the bank's until it sells them: released once sold)
        <p className="px-5 py-3.5 text-[13px] text-muted">{tx(`They go to ${imp0} once you have sold them to it under your Murabaha: record the sale, then release them.`, `تذهب إلى ${imp0} بعد بيعكم إياها لها مرابحةً: سجّلوا البيع ثم أفرجوا عنها.`)}</p>
      ) : billNotHeld(me.st, s, me.org.id) ? (
        // (a paper bill is endorsed by the bank that holds it: once the originals presented to it are in)
        // (the goods in first and taken against the bank's own guarantee: said as it stands, with its reference)
        <p className="px-5 py-3.5 text-[13px] text-muted">{s.guarantee?.bank === me.org.id
          ? tx(`The original bills of lading aren't with you yet: you endorse the bill to ${imp0} once you have recorded them received. The goods arrived first, and ${imp0} took delivery against your shipping guarantee ${s.guarantee.ref} of ${fmtDate(s.guarantee.on, "en")}. ${upperFirst(agentName.en)} returns it to you once an original bill is handed in.`,
            `أصول سندات الشحن ليست لديكم بعد: تظهّرون السند إلى ${imp0} بعد تسجيل استلامها. وقد وصلت البضاعة قبلها فاستلمتها ${imp0} مقابل ضمانكم الملاحي ${s.guarantee.ref} المؤرخ ${fmtDate(s.guarantee.on, "ar")}، ويعيده إليكم ${agentName.ar} بعد تسليمه أصلاً من السند.`)
          : tx(`The original bills of lading aren't with you yet: you endorse the bill to ${imp0} once you have recorded them received. If the goods arrive first, ${imp0} takes delivery against your shipping guarantee.`, `أصول سندات الشحن ليست لديكم بعد: تظهّرون السند إلى ${imp0} بعد تسجيل استلامها. وإن وصلت البضاعة قبلها تستلمها ${imp0} مقابل خطاب الضمان الملاحي منكم.`)}</p>
      ) : can ? (
        <div className="space-y-3 px-5 py-4 text-[13px]">
          <p className="text-muted">{ended ? tx(`The collection ended unpaid and the goods are at your disposal. Release them where ${L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" })} instructs you: to ${imp0} if it pays after all, or to another party it names. ${endorse ? "You endorse the bill of lading" : "You give the carrier your release"}. ${s.mode === "land" ? "The carrier delivers on it" : "The carrier's agent issues the delivery order on it"}.`, `انتهى التحصيل دون سداد والبضاعة تحت تصرّفكم. أفرجوا عنها وفق تعليمات ${L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}: إلى ${imp0} إن سدّدت لاحقاً، أو إلى طرف آخر تسمّيه. ${endorse ? "تظهّرون سند الشحن" : "تعطون الناقل إفراجكم"}، ${s.mode === "land" ? "ويسلّم الناقل بناءً عليه" : "ويصدر وكيل الناقل إذن التسليم بناءً عليه"}.`)
            // (under the credit or the collection, releasing the documents releases the goods in the same act: until then the
            // release is the bank's to give early if it chooses, never the screen's lead)
            // (when is the bank's call: usually once the importer has settled, earlier against a trust receipt, say; the
            // owner, 31 October: Sila makes no judgement for the parties)
            : tx(`They go to ${imp} with the documents, usually once it has ${s.payment === "lc" ? (s.financing?.answer?.granted && s.financing.kind === "trust_receipt" ? "signed your trust receipt" : s.financing?.answer?.granted && s.financing.kind === "murabaha" ? "agreed your Murabaha sale" : "settled under the credit") : s.collection === "da" ? "accepted the draft" : "paid"}. When is your call. ${endorse ? "You endorse the bill of lading to it" : "You give the carrier your release"}, and ${guar ? `it hands an original to ${agentName.en}, which issued the delivery order against your shipping guarantee ${guar.ref} and returns the guarantee to you` : s.mode === "land" ? "the carrier delivers on it" : "the carrier's agent issues the delivery order on it"}.`,
              `تذهب إلى ${imp} مع المستندات، عادةً بعد ${s.payment === "lc" ? (s.financing?.answer?.granted && s.financing.kind === "trust_receipt" ? "توقيعها إيصال الأمانة لديكم" : s.financing?.answer?.granted && s.financing.kind === "murabaha" ? "موافقتها على بيع المرابحة" : "تسويتها بموجب الاعتماد") : s.collection === "da" ? "قبولها الكمبيالة" : "سدادها"}، والتوقيت قراركم. ${endorse ? "تظهّرون سند الشحن إليها" : "تعطون الناقل إفراجكم"}، ${guar ? `فتسلّم أصلاً منه إلى ${agentName.ar} الذي أصدر إذن التسليم مقابل ضمانكم الملاحي ${guar.ref} ويعيد الضمان إليكم` : s.mode === "land" ? "ويسلّم الناقل بناءً عليه" : "ويصدر وكيل الناقل إذن التسليم بناءً عليه"}.`)}</p>
          {ended && <div className="space-y-1.5">
            <label className="flex cursor-pointer items-center gap-2.5"><input type="radio" name="gr-to" checked={!elsewhere} onChange={() => setElsewhere(false)} className="size-4 accent-sea-500" />{tx(`To ${imp0}`, `إلى ${imp0}`)}</label>
            <label className="flex cursor-pointer items-center gap-2.5"><input type="radio" name="gr-to" checked={elsewhere} onChange={() => setElsewhere(true)} className="size-4 accent-sea-500" />{tx("To another party, on the seller's instruction", "إلى طرف آخر، بتعليمات البائع")}</label>
            {elsewhere && <div className="max-w-sm"><label className={label} htmlFor="gr-other">{tx("Released to (name, and where)", "الإفراج إلى (الاسم والعنوان)")}</label><input id="gr-other" value={other} maxLength={200} onChange={(e) => setOther(e.target.value)} className={field} /></div>}
          </div>}
          <div className="max-w-xs"><label className={label} htmlFor="gr-ref">{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id="gr-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <button disabled={elsewhere && !other.trim()} onClick={() => setSigning(true)} className={ended ? btn.primary : btn.secondary}><PackageCheck className="size-4" />{endorse ? tx(`Endorse the bill to ${imp}`, `ظهّروا سند الشحن إلى ${imp}`) : tx(`Give your release for ${imp}`, `أعطوا إفراجكم لصالح ${imp}`)}</button>
          <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "releaseGoods", subject: s.id }}
            title={endorse ? tx(`Endorse the bill of lading on ${s.id} to ${imp}`, `تظهير سند الشحن في ${s.id} إلى ${imp}`) : tx(`Your release on ${s.id} for ${imp}`, `إفراجكم في ${s.id} لصالح ${imp}`)}
            fields={[
              { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
              { label: tx("Released to", "أُفرج عنها إلى"), value: imp },
              ...(ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
            ]}
            confirmLabel={tx("Sign and release", "وقّعوا وأفرجوا")}
            onSigned={() => { releaseGoods(me.actor, s.id, ref.trim(), elsewhere && ended ? other.trim() : undefined); setSigning(false); setRef(""); }} />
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
  const { L, lang } = useT();
  const tx = useTx();
  const [accept, setAccept] = useState<boolean | null>(null);
  const st = me.st;
  const d = s.docs.map((id) => st.docs[id]).find((x) => x?.type === "LC" && x.amendment?.state === "pending" && canAnswerAmendment(st, s, me.actor, x.id));
  if (!d) return null;
  const bank = L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" });
  // what the amendment changes, against the credit in force (an amendment states its changes, MT707): an amendment the
  // beneficiary rejected never changed it (UCP 600, Art. 10)
  let was = d.supersedes ? st.docs[d.supersedes] : undefined;
  while (was?.amendment && was.amendment.state !== "accepted") was = was.supersedes ? st.docs[was.supersedes] : undefined;
  const changed = was ? creditChanges(was, d, L, lang) : [];
  return (
    <Card id="amendment" className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`Amendment ${d.amendment!.no} to letter of credit ${d.number}`, `التعديل ${d.amendment!.no} على الاعتماد ${d.number}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx(`From ${bank}. Accept it and your documents follow the amended credit. Reject it and the credit stands as it was.`, `من ${bank}. إن قبلتموه تتبع مستنداتكم الاعتماد المعدّل، وإن رفضتموه يبقى الاعتماد كما كان.`)}</p>
      {changed.length > 0 && <ul className="mt-2 space-y-0.5 text-[13px]">{changed.map((c) => <li key={c.label}><span className="text-muted">{c.label}:</span> {c.was} → <span className="font-medium">{c.now}</span></li>)}</ul>}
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
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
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
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Decline the amendment", "اعتذروا عن التعديل")}</button>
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
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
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
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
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
export function CollectionSteps({ s, me, token }: { s: Shipment; me: Me; token?: string }) {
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
  const ended = act("returned") ?? act("dishonoured") ?? (act("delivered") && !set?.instruction?.against ? act("delivered") : undefined);
  // the documents the collection lists: each as it stands on the file, or as it came in the set
  const calls = bankCalls(st, s);
  const listed = s.checklist.filter((i) => calls.some((t) => answersCall(t, i.type)) && !i.askedBy);
  // (and a document its sender added unasked that goes with them: a bill of exchange under D/P)
  const added = calls.filter((t) => !listed.some((i) => answersCall(t, i.type))).map((t) => s.docs.map((id) => st.docs[id]).find((d) => !!d && answersCall(t, d.type))).filter((d): d is Doc => !!d);
  const listedNames = [...listed.map((i) => L(i.label)), ...added.map((d) => L(docAs(s, d)))];
  const inCount = listed.filter((i) => !isOpen(i)).length;
  const named = (id: string) => L(docAs(s, st.docs[id]));
  // a waybill (or a bill made out straight to the importer) gives the bank no hold on the goods: the carrier delivers to the consignee
  const tr = set ? set.docs.map((id) => st.docs[id]).find((d) => !!d && ["BL", "EBL", "SWB", "AWB", "CMR"].includes(d.type)) : docOf(st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const noHold = !!tr && !orderBill(tr, s) && (!tr.consignee || tr.consignee === s.importer) && s.bankHold?.bank !== bank;
  const toPay = da ? tx("for acceptance of the draft", "لقبول الكمبيالة") : tx("for payment", "للسداد");
  // the importer's record of what it did at the bank (it pays there, or signs the draft there; never in Sila), or its
  // refusal with its reasons; and the seller's instruction once it went unpaid
  const said = set?.drawee, ins = set ? unpaidInstruction(set) : undefined;
  const take = da ? "accepted" as const : "released" as const;
  // with an eBL on the file, endorsing it to the importer is the release (and records the acceptance): never apart from it
  const viaEbl = eblActive(st, s);
  const theirs = said?.ref ? tx(`, its reference ${said.ref}`, `، مرجعها ${said.ref}`) : "";
  const answer2 = said && <p className="text-fg">{said.pay && viaEbl ? da ? tx(`${imp} marked the draft accepted on ${fmtDate(said.on ?? said.at, "en")}. Endorse the eBL to it below with the draft's maturity: that records the acceptance and releases the documents and the goods.`, `علّم المستورد ${imp} الكمبيالة مقبولة في ${fmtDate(said.on ?? said.at, "ar")}. ظهّروا سند الشحن الإلكتروني إليه أدناه مع تاريخ استحقاق الكمبيالة: بذلك يُسجَّل القبول وتُفرج المستندات والبضاعة.`)
      : tx(`${imp} marked your request as paid on ${fmtDate(said.on ?? said.at, "en")}${theirs}. Once the funds are with you, endorse the eBL to it below: that releases the documents and the goods.`, `علّم المستورد ${imp} طلبكم مسدّداً في ${fmtDate(said.on ?? said.at, "ar")}${theirs}. بعد وصول المبلغ إليكم ظهّروا سند الشحن الإلكتروني إليه أدناه: بذلك تُفرج المستندات والبضاعة.`)
    : said.pay ? da ? tx(`${imp} marked the draft accepted on ${fmtDate(said.on ?? said.at, "en")}. Record the acceptance with its maturity date.`, `علّم المستورد ${imp} الكمبيالة مقبولة في ${fmtDate(said.on ?? said.at, "ar")}. سجّلوا القبول مع تاريخ استحقاقها.`)
      : tx(`${imp} marked your request as paid on ${fmtDate(said.on ?? said.at, "en")}${theirs}. Once the funds are with you, record the payment.`, `علّم المستورد ${imp} طلبكم مسدّداً في ${fmtDate(said.on ?? said.at, "ar")}${theirs}. بعد وصول المبلغ إليكم سجّلوا السداد.`)
    : tx(`${imp} refuses ${da ? "to accept the draft" : "the documents"}: ${said.reason ?? ""}`, `يرفض المستورد ${imp} ${da ? "قبول الكمبيالة" : "المستندات"}: ${said.reason ?? ""}`)}</p>;
  const instructed = ins && <p className="text-fg">{tx(`${owns(sel)} instruction, ${fmtDate(ins.at, "en")}: ${L(instructionWhat(st, s, set!, ins))}${ins.note ? `. ${ins.note}` : ""}.`, `تعليمات ${sel}، ${fmtDate(ins.at, "ar")}: ${L(instructionWhat(st, s, set!, ins))}${ins.note ? `. ${ins.note}` : ""}.`)}</p>;
  // the importer answers the bank's request: nothing to record before it is sent (a presentation recorded before the
  // request was uploaded shows the upload first)
  const answering = !!set && (!!set.advice || !!said || !!act("unpaid"));
  const pointed = said && !(said.pay && viaEbl) ? { kind: said.pay ? take : "unpaid" as const, note: said.pay ? "" : said.reason ?? "" } : undefined;
  const answerActs = next.filter((k) => k !== "presented" && !(viaEbl && (k === "accepted" || k === "released")));
  // (a bank already acting on documents presented before banks answered a collection took it on by acting)
  const tookOn = answer?.answer === "accepted" || acts.length > 0;
  // financed by the bank: its Murabaha sale, or the importer's trust receipt, in place of the payment
  const fin = financedBy(s);
  const setInfo = set && <div className="space-y-1.5">
    <ul className="flex flex-wrap gap-x-3 gap-y-1">{set.docs.map((id) => <li key={id}><button onClick={() => setView(id)} className="font-medium text-accent-text hover:underline">{named(id)}</button></li>)}</ul>
    <div>{presentedBySila(s, set) ? tx(`Sila sent them for ${sel} on ${fmtDate(set.presentedAt, "en")}, when the last listed document came in. ${sel} signed each.`, `أرسلتها صلة باسم ${sel} في ${fmtDate(set.presentedAt, "ar")} عند ورود آخر مستند مذكور، وقد وقّع المورد ${sel} كلاً منها.`)
      : tx(`${sel} sent them on ${fmtDate(set.presentedAt, "en")}${set.through ? `, through ${set.through}` : ""}.`, `أرسلها المورد ${sel} في ${fmtDate(set.presentedAt, "ar")}${set.through ? `، عبر ${set.through}` : ""}.`)}{" "}
      <Link href={bankSetHref(me, s, set.id, token)} className="inline-flex items-center gap-1 font-medium text-accent-text"><Printer className="size-3.5" />{tx(`Print set ${set.id}`, `اطبعوا المجموعة ${set.id}`)}</Link></div>
    {noHold && <div className="text-fg">{tx(`The ${lowerFirst(L(docOn(s, tr!.type)))} names ${imp} as consignee: the carrier delivers the goods to it without these documents, so they give you no hold on the goods.`, `تذكر ${L(docOn(s, tr!.type))} ${imp} مرسلاً إليه: يسلّم الناقل البضاعة إليها دون هذه المستندات، فلا تمنحكم سيطرة على البضاعة.`)}</div>}
  </div>;
  const steps: Step[] = [
    { name: tx("Agree to handle the collection", "قبول التحصيل"), done: tx("You agreed to handle the collection", "قبلتم التحصيل"),
      state: tookOn ? "done" : "current", meta: answer ? <>{answer.ref && <><span className="ltr font-mono">{answer.ref}</span> · </>}{fmtDate(answer.at, lang)}</> : undefined,
      body: <AnswerCollection s={s} me={me} /> },
    { name: tx(`${owns(sel)} documents, with its collection instruction`, `مستندات ${sel} مع تعليمات التحصيل`), done: tx(`${owns(sel)} documents received`, `وصلت مستندات ${sel}`),
      state: set && !awaitingOriginals(set) ? "done" : tookOn ? "current" : "later",
      hint: tx(`They come to you here with the last of them, under ${owns(sel)} collection instruction: ${listedNames.map(lowerFirst).join(", ")}.`, `تصلكم هنا مع آخرها، بموجب تعليمات التحصيل من ${sel}: ${listedNames.join("، ")}.`),
      meta: setInfo,
      // (while the originals are awaited, what the set holds shows with the form, to check them against)
      body: set ? <>{setInfo}{canReceiveOriginals(st, s, me.actor, set) ? <div className="mt-3"><ReceiveOriginalsForm s={s} me={me} set={set} /></div> : undefined}</>
        : <>
          <p className="text-fg">{inCount === listed.length
            ? s.collectionTerms ? tx(`All ${listed.length} documents are in. They reach you as ${sel} presents them.`, `وصلت المستندات كلها (${arDocs(listed.length)}). وتصلكم حين يقدّمها المورد ${sel}.`)
              : tx(`All ${listed.length} documents are in. They reach you with ${owns(sel)} collection instruction (the amount, the account it is paid to, who bears the charges, what you do if ${imp} doesn't ${da ? "accept" : "pay"}), which ${sel} gives on its file next. Nothing is yours to do until then: you're told when they arrive.`,
                `وصلت المستندات كلها (${arDocs(listed.length)}). وتصلكم مع تعليمات التحصيل من ${sel} (المبلغ والحساب الذي يُحوَّل إليه ومن يتحمّل الرسوم وما تفعلونه إن لم ${da ? "يقبل" : "يسدّد"} المستورد ${imp})، ويعطيها المورد ${sel} في ملفه تالياً. لا شيء عليكم حتى ذلك الحين: ويصلكم إشعار عند وصولها.`)
            : tx(`${inCount} of ${listed.length} documents are in. They reach you with the last of them${s.collectionTerms ? "" : `, and ${owns(sel)} collection instruction`}: you're told when they arrive.`, `وصل ${inCount} من ${listed.length}. وتصلكم مع آخرها${s.collectionTerms ? "" : ` ومع تعليمات التحصيل من ${sel}`}: ويصلكم إشعار عند وصولها.`)}</p>
          <ul className="space-y-1">{listed.map((i) => <li key={i.key} className="flex items-center gap-2">{isOpen(i) ? <Circle className="size-3.5 text-faint" /> : <Check className="size-3.5 text-ok" />}<span className={isOpen(i) ? "text-muted" : "text-fg"}>{L(i.label)}</span>{isOpen(i) && i.owner !== s.exporter && <span className="text-faint">{tx(`from ${nm(i.owner)}`, `من ${nm(i.owner)}`)}</span>}</li>)}</ul>
        </> },
    { name: tx(`Present them to ${imp} ${lowerFirst(toPay)}`, `قدّموها إلى ${imp} ${toPay}`), done: tx(`Presented to ${imp}`, `قُدّمت إلى ${imp}`),
      state: act("presented") ? "done" : tookOn && next.includes("presented") ? "current" : ended ? "skipped" : "later", meta: line(act("presented")),
      hint: tx(`You upload your ${requestName(s).en}, as your system issues it: it presents them to ${imp}.`, `ترفعون ${requestName(s).ar} كما يصدره نظامكم: فهو تقديمها إلى ${imp}.`),
      body: set && <><p className="text-muted">{fin === "murabaha" ? tx(`${imp} gets the ${set.docs.length} documents with your Murabaha contract. It agrees the sale with you and marks it in Sila. You record the sale and release the documents.`, `تصل المستندات (${arDocs(set.docs.length)}) إلى المستورد ${imp} مع عقد المرابحة. فيوافق على البيع لديكم ويعلّم ذلك في صلة، فتسجّلون البيع وتفرجون عن المستندات.`)
        : fin === "trust_receipt" ? tx(`${imp} gets the ${set.docs.length} documents with your trust receipt. It signs it with you and marks it in Sila. You release the documents against it.`, `تصل المستندات (${arDocs(set.docs.length)}) إلى المستورد ${imp} مع إيصال الأمانة. فيوقّعه لديكم ويعلّم ذلك في صلة، فتفرجون عن المستندات مقابله.`)
        : tx(`${imp} gets the ${set.docs.length} documents with your request. It ${da ? "signs the draft at your bank" : "pays through your bank, as your request says,"} and marks it in Sila. You confirm it and release the documents. Or it refuses them with its reasons.`, `تصل المستندات (${arDocs(set.docs.length)}) إلى المستورد ${imp} مع طلبكم. ${da ? "فيوقّع الكمبيالة لدى بنككم" : "فيسدّد عبر بنككم كما يذكر طلبكم"} ويعلّم ذلك في صلة، فتؤكّدونه وتفرجون عن المستندات. أو يرفضها مع أسبابه.`)}</p>{canSendAdvice(st, s, me.actor, set) && !act("presented") && <SendAdvice s={s} me={me} set={set} bare />}</> },
    da ? { name: tx(`${owns(imp)} acceptance of the draft`, `قبول ${imp} للكمبيالة`), done: tx("Draft accepted, documents released", "قُبلت الكمبيالة وأُفرج عن المستندات"),
      state: act("accepted") ? "done" : tookOn && next.includes("accepted") ? "current" : ended ? "skipped" : "later",
      meta: line(act("accepted") ?? ended), hint: tx("You release the documents against the importer's acceptance of the draft, with its maturity date.", "تفرجون عن المستندات مقابل قبول المستورد للكمبيالة، مع تاريخ استحقاقها."),
      body: set && <>{act("unpaid") && <p className="text-muted">{tx("Recorded not accepted", "سُجّلت غير مقبولة")} · {line(act("unpaid"))}</p>}{act("presented") && canSendAdvice(st, s, me.actor, set) && <SendAdvice s={s} me={me} set={set} bare />}{instructed}{answering && <>{/* (waiting on it: the step at the top of the page says so) */}{!act("unpaid") && answer2}<RecordAnswer key={`${said?.at ?? "-"}${ins?.at ?? ""}`} s={s} me={me} set={set} acts={answerActs} initial={act("unpaid") ? undefined : pointed} answered={!!said || !!act("unpaid")} label={viaEbl ? tx(`Record ${owns(imp)} refusal`, `سجّلوا رفض ${imp}`) : tx(`Record ${owns(imp)} acceptance or refusal`, `سجّلوا قبول ${imp} أو رفضها`)} /></>}</> }
      // (financed by the bank: its sale under Murabaha, or the importer's trust receipt, in place of the payment)
      : { name: fin === "murabaha" ? tx(`Your Murabaha sale to ${imp}, and the documents released`, `بيع المرابحة إلى ${imp} والإفراج عن المستندات`) : fin === "trust_receipt" ? tx(`${owns(imp)} trust receipt, and the documents released`, `إيصال أمانة ${imp} والإفراج عن المستندات`) : tx(`${owns(imp)} payment, and the documents released`, `سداد ${imp} والإفراج عن المستندات`),
      done: fin === "murabaha" ? tx(`Sold, documents released to ${imp}`, `بِيعت وأُفرج عن المستندات إلى ${imp}`) : fin === "trust_receipt" ? tx(`Released to ${imp} against its trust receipt`, `أُفرج عنها إلى ${imp} مقابل إيصال الأمانة`) : tx(`Paid, documents released to ${imp}`, `سُدّدت وأُفرج عن المستندات إلى ${imp}`),
      state: act("released") ? "done" : tookOn && next.includes("released") ? "current" : ended ? "skipped" : "later",
      meta: line(act("released") ?? ended), hint: fin === "murabaha" ? tx("You release the documents once you have sold the goods to the importer.", "تفرجون عن المستندات بعد بيعكم البضاعة إلى المستورد.") : fin === "trust_receipt" ? tx("You release the documents against the importer's signed trust receipt.", "تفرجون عن المستندات مقابل إيصال الأمانة الذي وقّعه المستورد.") : tx("You hand over the documents once the importer pays.", "تسلّمون المستندات عند سداد المستورد."),
      body: set && <>{act("unpaid") && <p className="text-muted">{tx("Recorded unpaid", "سُجّلت غير مسددة")} · {line(act("unpaid"))}</p>}{act("presented") && canSendAdvice(st, s, me.actor, set) && <SendAdvice s={s} me={me} set={set} bare />}{instructed}{answering && <>{!act("unpaid") && answer2}<RecordAnswer key={`${said?.at ?? "-"}${ins?.at ?? ""}`} s={s} me={me} set={set} acts={answerActs} initial={act("unpaid") ? undefined : pointed} answered={!!said || !!act("unpaid")} label={viaEbl ? tx(`Record ${owns(imp)} refusal`, `سجّلوا رفض ${imp}`) : tx(`Record ${owns(imp)} payment or refusal`, `سجّلوا سداد ${imp} أو رفضها`)} /></>}</> },
    ...(da ? [{ name: tx("Payment of the draft", "سداد الكمبيالة"), done: tx("Draft paid", "سُدّدت الكمبيالة"),
      state: act("paid") ? "done" as const : tookOn && next.includes("paid") ? "current" as const : ended ? "skipped" as const : "later" as const, meta: line(act("paid") ?? act("dishonoured")),
      body: set && <>{act("dishonoured") ? <p className="text-muted">{tx("Recorded dishonoured", "سُجّلت غير مسدّدة")} · {line(act("dishonoured"))}</p> : set.atMaturity ? <p className="text-fg">{set.atMaturity.pay ? tx(`${imp} marked it paid on ${fmtDate(set.atMaturity.on ?? set.atMaturity.at, "en")}${set.atMaturity.ref ? `, its reference ${set.atMaturity.ref}` : ""}. Once the funds are with you, record the payment.`, `علّمها المستورد ${imp} مسدّدة في ${fmtDate(set.atMaturity.on ?? set.atMaturity.at, "ar")}${set.atMaturity.ref ? `، مرجعها ${set.atMaturity.ref}` : ""}. بعد وصول المبلغ إليكم سجّلوا السداد.`) : tx(`${imp} won't pay it: ${set.atMaturity.reason ?? ""}`, `لن يسدّدها المستورد ${imp}: ${set.atMaturity.reason ?? ""}`)}</p>
        : maturityOf(set) ? <p className="text-muted">{tx(`It falls due on ${fmtDate(maturityOf(set), "en")}.`, `تستحق في ${fmtDate(maturityOf(set), "ar")}.`)}</p> : null}
        <RecordAct key={`${set.atMaturity?.at ?? "-"}${act("dishonoured")?.at ?? ""}`} s={s} me={me} set={set} acts={next} bare initial={set.atMaturity && !act("dishonoured") ? { kind: set.atMaturity.pay ? "paid" : "dishonoured", note: set.atMaturity.pay ? "" : set.atMaturity.reason ?? "" } : undefined} /></> }] : []),
    { name: tx(`Remit the proceeds to ${sel}`, `حوّلوا الحصيلة إلى ${sel}`), done: tx(`Proceeds remitted to ${sel}`, `حُوّلت الحصيلة إلى ${sel}`),
      state: act("remitted") ? "done" : tookOn && next.includes("remitted") ? "current" : ended ? "skipped" : "later", meta: line(act("remitted")),
      hint: fin ? tx("From your financing, without delay, less your charges.", "من تمويلكم ودون تأخير، بعد خصم رسومكم.") : tx("Once paid, without delay, less your charges.", "فور السداد ودون تأخير، بعد خصم رسومكم."),
      body: set && <RecordAct s={s} me={me} set={set} acts={["remitted"]} bare /> },
  ];
  // (where it stands is the bank's step, leading its page: the list is the order it runs in)
  return (
    <>
      <StepList className="mt-6" title={<>{da ? tx("Documents against acceptance", "المستندات مقابل القبول") : tx("Documents against payment", "المستندات مقابل الدفع")}<TermHelp term="collection" className="ms-1" /></>} status={null} steps={steps} />
      <DocModal docId={view} st={st} me={me} onClose={() => setView(null)} />
    </>
  );
}

/**
 * What the importer did at the bank, recorded by the bank with its reference: open once the importer has answered in
 * Sila; before that behind a link, the bank seeing the money (or the refusal) in its own system first.
 */
function RecordAnswer({ s, me, set, acts, initial, answered, label }: { s: Shipment; me: Me; set: BankSet; acts: BankActKind[]; initial?: Parameters<typeof RecordAct>[0]["initial"]; answered: boolean; label: string }) {
  const [open, setOpen] = useState(answered);
  if (!acts.length) return null;
  if (!open) return <button onClick={() => setOpen(true)} className="mt-2 text-[13px] font-medium text-accent-text hover:underline">{label}</button>;
  return <RecordAct s={s} me={me} set={set} acts={acts} bare initial={initial} />;
}

/** The bank named for a collection takes it on, under its reference, or declines it with its reason. */
function AnswerCollection({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const { L } = useT();
  const [why, setWhy] = useState("");
  const [ref, setRef] = useState("");
  const [declining, setDeclining] = useState(false);
  if (!canAnswerCollection(me.st, s, me.actor)) return null;
  const imp = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" }), sel = L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" });
  return (
    <div className="space-y-3">
      <p className="text-muted">{tx(`${sel} sends its documents through you to ${imp}, ${s.collection === "da" ? "against acceptance of a draft" : "against payment"}.`, `يرسل المورد ${sel} مستنداته عبركم إلى المستورد ${imp}، ${s.collection === "da" ? "مقابل قبول كمبيالة" : "مقابل الدفع"}.`)}</p>
      {s.bankHold?.bank === me.org.id && <p className="text-fg">{tx("The goods are consigned to you. The transport document names you as consignee, so the carrier delivers them only on your release. By handling the collection, you agree to that. If you decline, they stay consigned to you without your agreement.", "البضاعة مرسلة إليكم. يذكركم مستند النقل مرسلاً إليه، فلا يسلّمها الناقل إلا بإفراجكم. وبقبولكم التحصيل توافقون على ذلك. وإن اعتذرتم تبقى مرسلة إليكم دون موافقتكم.")}</p>}
      {/* its own reference for the collection, as its system numbers it: the parties quote it to it */}
      {!declining && <div className="max-w-xs"><label className={label} htmlFor="col-ref">{tx("Your reference for the collection", "مرجعكم للتحصيل")}</label><input id="col-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>}
      {declining && <div><label className={label} htmlFor="col-why">{tx(`Why you decline it (${imp} reads this)`, `سبب الاعتذار (يقرؤه المستورد ${imp})`)}</label><textarea id="col-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>}
      <div className="flex flex-wrap gap-2">
        {!declining ? <>
          <button onClick={() => answerCollection(me.actor, s.id, true, ref.trim())} className={btn.primary}>{tx("Handle the collection", "اقبلوا التحصيل")}</button>
          <button onClick={() => setDeclining(true)} className={btn.secondary}>{tx("Decline it", "اعتذروا عنه")}</button>
        </> : <>
          <button disabled={!why.trim()} onClick={() => answerCollection(me.actor, s.id, false, "", why.trim())} className={btn.danger}>{tx("Decline the collection", "اعتذروا عن التحصيل")}</button>
          <button onClick={() => { setDeclining(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </>}
      </div>
    </div>
  );
}

/** What an amended credit changes against the credit as it stood, field by field as the documents state them. */
/** Who a credit asks the transport document to be made out to (field 46A), in words. */
const CONSIGNEE_ASKED = { order_issuing_bank: { en: "To the order of the issuing bank", ar: "لأمر البنك المصدر" }, issuing_bank: { en: "The issuing bank", ar: "البنك المصدر" }, applicant: { en: "The applicant", ar: "طالب فتح الاعتماد" } } as const;
function creditChanges(was: Doc, now: Doc, L: (b: { en: string; ar: string }) => string, lang: "en" | "ar") {
  const ar = lang === "ar";
  const amount = (x: Doc) => (x.total === undefined ? "" : `${x.currency ?? ""} ${x.total.toLocaleString("en", { minimumFractionDigits: 2 })}`.trim());
  const calls = (x: Doc) => (x.calls ?? []).map((t) => L(docOn(null, t))).join(", ");
  const rows: [string, (x: Doc) => string][] = [
    [ar ? "المبلغ" : "Amount", amount],
    [ar ? "القواعد" : "Rules", (x) => x.rules ?? ""],
    [ar ? "آخر موعد للشحن" : "Latest shipment", (x) => (x.latestShipment ? fmtDate(x.latestShipment, lang) : "")],
    [ar ? "الانتهاء" : "Expiry", (x) => (x.validUntil ? fmtDate(x.validUntil, lang) : "")],
    [ar ? "متاح لدى" : "Available with", (x) => x.availableWith ?? ""],
    [ar ? "المستندات المطلوبة" : "Documents called for", calls],
    [ar ? "التغطية التأمينية" : "Insurance cover", (x) => (x.cover ? `${x.cover}%` : "")],
    [ar ? "أيام التقديم" : "Days to present", (x) => (x.presentationDays ? String(x.presentationDays) : "")],
    [ar ? "المرسل إليه المطلوب" : "Consignee asked for", (x) => (x.consigneeAsked ? (ar ? CONSIGNEE_ASKED[x.consigneeAsked].ar : CONSIGNEE_ASKED[x.consigneeAsked].en) : "")],
  ];
  // the documents called for are a set: the same ones in another order change nothing
  const same = (f: (x: Doc) => string) => (f === calls ? [...(was.calls ?? [])].sort().join() === [...(now.calls ?? [])].sort().join() : f(was) === f(now));
  return rows.filter(([, f]) => !same(f)).map(([label, f]) => ({ label, was: f(was) || "—", now: f(now) || "—" }));
}

