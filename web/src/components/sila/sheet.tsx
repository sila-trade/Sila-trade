"use client";
import { useState } from "react";
import { BellRing, Check, ChevronDown, Eye, FileUp, Handshake, MessagesSquare, Send, Wrench } from "lucide-react";
import { fmtDate, homeAt, kwDay } from "@/lib/format";
import { AGENT_NAME, originGroup } from "@/lib/sila/catalog";
import { availableFrom, deliveredAgainst, heldModelDocs, isDeclared, MODEL_DOCS, isDueSoon, isLater, isOpen, isOverdue, waitsFor } from "@/lib/sila/engine";
import { clock } from "@/lib/sila/env";
import { agencyOf, isApproval } from "@/lib/sila/process";
import { askForOrder, giveHeld, passOn, trackApproval } from "@/lib/sila/store";
import { canAskForOrder, canGiveHeld, canPassOn } from "@/lib/sila/policy";
import type { NewParty } from "@/lib/sila/actions";
import { AgentPicker, partyOk } from "./sailing";
import { sheetTo } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label, Modal } from "../ui";
import { ItemBadge, laterText, notYet, OrgLine, submitOpen, submitWhy, useNow, useTx } from "./bits";
import { AgencyNote } from "./agency";
import { APPROVED_BODIES, sidesFor } from "@/lib/sila/agency";
import { AppointButton, appointStage } from "./appoint";
import { owns } from "@/lib/i18n";

type StepState = "done" | "now" | "next" | "problem";

/**
 * One document on this file, for whoever opens it: what happens now and whether it is theirs to do (with the action
 * that moves it on), the steps from whoever provides it to whoever uses it, and, for the one who submits it, what it
 * must show. What the document is and where it comes from fold away underneath.
 */
export function RequirementSheet({ s, me, itemKey, onClose, onSubmit, onRemind, onMessage, onView, onBroker }: {
  s: Shipment; me: Me; itemKey: string | null; onClose: () => void;
  onSubmit: (key: string) => void; onRemind: (owner: string, keys: string[]) => void; onMessage: (org: string) => void; onView: (doc: string) => void;
  /** the importer chooses the file's broker, or signs the appointment of the one it waits for */
  onBroker?: () => void;
}) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [about, setAbout] = useState(false);
  // asking the agent at arrival for the delivery order: the line on the file, by default
  const [asking, setAsking] = useState(false);
  const [agent, setAgent] = useState<string | NewParty | undefined>(s.line ?? s.agent);
  const it = itemKey ? s.checklist.find((i) => i.key === itemKey) : undefined;
  if (!it) return null;
  const mine = it.owner === me.org.id;
  // (who issues it, said to its sender in the second person)
  const g = sheetTo(me.st, s, it.type, mine ? me.org.id : undefined);
  const rule = me.st.rules.find((r) => r.id === it.rule);
  const owner = me.st.orgs[it.owner];
  const ownerName = mine ? tx("You", "أنت") : L(owner?.short ?? { en: "", ar: "" });
  const later = notYet(me.st, s, it, now);
  // what refuses sending it, and what is still open before it, which the sender may go past (procedure.ts)
  const why = submitWhy(me.st, s, me.actor, it);
  const still = submitOpen(me.st, s, me.actor, it)[0];
  const open = isOpen(it);
  const from = availableFrom(it, s);
  // made from another document that isn't in yet (the KUCAS certificate from the inspection report), or an agency's
  // release that follows the declaration
  const after = later && (waitsFor(it, s) || !from || !isLater(it, s, now)) ? laterText(it, s, me.st, lang, true) : undefined;
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  const canChase = !mine && open && !later && (me.ws === "broker" || me.org.id === s.importer);
  const day = (iso: string | undefined) => fmtDate(iso, lang);
  const broker = me.st.orgs[s.broker ?? ""];
  const brokerName = L(broker?.short ?? { en: "the broker", ar: "المخلّص" });

  // how whoever owes it gets it, before it reaches the file: as "you" (the reader owes it) and as a third person
  const group = originGroup(s.origin.country);
  const v = (youEn: string, youAr: string, theyEn: string, theyAr: string) => ({ you: tx(youEn, youAr), they: tx(theyEn, theyAr) });
  const against = deliveredAgainst(s, me.st);
  const agentName = AGENT_NAME[s.mode === "air" ? "air" : "sea"];
  const issuer = it.owner === s.agent;
  // the delivery order with the broker or the importer: they can ask the agent at arrival for it instead (the line on the
  // file by default, or another agent by its company and e-mail)
  const askable = it.type === "DO" && open && !issuer && canAskForOrder(s, me.actor);
  const bodies = { en: `${APPROVED_BODIES.slice(0, -1).join(", ")} or ${APPROVED_BODIES.at(-1)}`, ar: `${APPROVED_BODIES.slice(0, -1).join(" أو ")} أو ${APPROVED_BODIES.at(-1)}` };
  const GETS: Partial<Record<string, { you: string; they: string }>> = {
    INV: v("issue and sign it", "أصدرها ووقّعها", "issues and signs it", "يصدرها ويوقّعها"),
    PL: v("issue and stamp it", "أصدرها واختمها", "issues and stamps it", "يصدرها ويختمها"),
    COO: group === "gcc" ? v("get the GCC certificate from the chamber", "احصل على الشهادة الخليجية من الغرفة", "gets the GCC certificate from the chamber", "يحصل على الشهادة الخليجية من الغرفة")
      : group === "arab" ? v("get the Arab certificate from the chamber", "احصل على الشهادة العربية من الغرفة", "gets the Arab certificate from the chamber", "يحصل على الشهادة العربية من الغرفة")
        : v("get it from the chamber, legalised by Kuwait's embassy where it requires it", "احصل عليها من الغرفة مصدّقة من سفارة الكويت حيث تطلب ذلك", "gets it from the chamber, legalised by Kuwait's embassy where it requires it", "يحصل عليها من الغرفة مصدّقة من سفارة الكويت حيث تطلب ذلك"),
    BL: v("get it from the shipping line once the goods are loaded", "احصل عليها من الخط الملاحي بعد تحميل البضاعة", "gets it from the shipping line once the goods are loaded", "يحصل عليها من الخط الملاحي بعد تحميل البضاعة"),
    EBL: v("pass the eBL on in Sila", "انقل البوليصة الإلكترونية في صلة", "passes the eBL on in Sila", "ينقل البوليصة الإلكترونية في صلة"),
    AWB: v("get it from the airline when the goods fly", "احصل عليها من شركة الطيران عند الإقلاع", "gets it from the airline when the goods fly", "يحصل عليها من شركة الطيران عند الإقلاع"),
    CMR: v("fill it in with the road carrier as the truck leaves", "عبّئه مع الناقل البري عند انطلاق الشاحنة", "fills it in with the road carrier as the truck leaves", "يعبّئه مع الناقل البري عند انطلاق الشاحنة"),
    // against what the file's transport document calls for: the bill surrendered, a waybill's named consignee, the
    // origin office's telex release, the air waybill's consignee, or the bank's release
    // the agent issues it; the broker or the importer, with no agent asked for it, collects it from the agent
    DO: issuer ? v(`issue it against ${against.en}, once the charges are paid`, `أصدره مقابل ${against.ar} بعد دفع الرسوم`, `issues it against ${against.en}, once the charges are paid`, `يصدره مقابل ${against.ar} بعد دفع الرسوم`)
      : v(`collect it from ${agentName.en}, which issues it against ${against.en} once the charges are paid,`, `استلمه من ${agentName.ar} الذي يصدره مقابل ${against.ar} بعد دفع الرسوم،`,
        `collects it from ${agentName.en}, which issues it against ${against.en} once the charges are paid,`, `يستلمه من ${agentName.ar} الذي يصدره مقابل ${against.ar} بعد دفع الرسوم،`),
    INSCERT: v("insure the goods and get the certificate", "أمّن البضاعة واحصل على الشهادة", "insures the goods and sends the certificate", "يؤمّن البضاعة ويرسل الشهادة"),
    KTIR: v(`book the inspection with a PAI-approved body (${bodies.en})`, `احجز الفحص لدى جهة معتمدة من الهيئة (${bodies.ar})`, `books the inspection with a PAI-approved body (${bodies.en})`, `يحجز الفحص لدى جهة معتمدة من الهيئة (${bodies.ar})`),
    TYPE: v("apply to CITRA with the declaration of conformity (a model it has already approved needs no new application: submit that certificate)", "تقدّم إلى هيئة الاتصالات بإعلان المطابقة (والطراز الذي اعتمدته من قبل لا يحتاج طلباً جديداً: قدّم تلك الشهادة)", "applies to CITRA with the declaration of conformity (a model it has already approved needs no new application: it submits that certificate)", "يتقدّم إلى هيئة الاتصالات بإعلان المطابقة (والطراز الذي اعتمدته من قبل لا يحتاج طلباً جديداً: يقدّم تلك الشهادة)"),
    DOCONF: v("get the manufacturer's declaration of conformity, with the CE declaration, the test reports or the certificate behind it", "احصل على إعلان المطابقة من المصنّع، مع إعلان CE أو تقارير الفحص أو الشهادة التي يستند إليها", "gets the manufacturer's declaration of conformity, with the CE declaration, the test reports or the certificate behind it", "يحصل على إعلان المطابقة من المصنّع، مع إعلان CE أو تقارير الفحص أو الشهادة التي يستند إليها"),
    COC: v("apply to the Public Authority for Industry with the exporter's inspection report", "تقدّم إلى الهيئة العامة للصناعة بتقرير الفحص من المصدّر", "applies to the Public Authority for Industry with the exporter's inspection report", "يتقدّم إلى الهيئة العامة للصناعة بتقرير الفحص من المصدّر"),
    PRE: v("file the pre-clearance in MicroClear", "قدّم التخليص المسبق في مايكروكلير", "files the pre-clearance in MicroClear", "يقدّم التخليص المسبق في مايكروكلير"),
    LC: v("have your bank issue it (the bank can upload it through its own link)", "اطلب من بنكك إصداره (ويمكن للبنك رفعه عبر رابطه الخاص)", "has its bank issue it", "يطلب من بنكه إصداره"),
  };
  const how = GETS[it.type] ?? (isApproval(it.type) ? v(`apply to ${L(agencyOf(it) ?? { en: "the agency", ar: "الجهة" })}`, `تقدّم إلى ${L(agencyOf(it) ?? { en: "the agency", ar: "الجهة" })}`, `applies to ${L(agencyOf(it) ?? { en: "the agency", ar: "الجهة" })}`, `يتقدّم إلى ${L(agencyOf(it) ?? { en: "the agency", ar: "الجهة" })}`) : v("get it", "احصل عليه", "provides it", "يقدّمه"));
  // who uses it next, and for what
  const brokerIsMe = s.broker === me.org.id;
  const uses: Partial<Record<string, string>> = {
    // a sea waybill or a bill surrendered at origin is never handed in: the agent releases on the consignee's identity or
    // the origin office's word
    BL: s.billKind === "swb" || s.originals?.how === "telex" ? tx(`The shipping agent gives the delivery order against ${against.en}`, `يصدر الوكيل الملاحي إذن التسليم مقابل ${against.ar}`)
      : brokerIsMe ? tx("You present it to the shipping agent for the delivery order", "تقدّمها للوكيل الملاحي مقابل إذن التسليم") : tx(`${brokerName} presents it to the shipping agent for the delivery order`, `يقدّمها ${brokerName} للوكيل الملاحي مقابل إذن التسليم`),
    EBL: tx("Surrendered to the shipping agent for the delivery order", "تُسلَّم للوكيل الملاحي مقابل إذن التسليم"),
    DO: brokerIsMe ? tx("You declare with it in MicroClear; the goods are collected from the port with it", "تقدّم البيان بموجبه في مايكروكلير، وتُستلم البضاعة من الميناء بموجبه") : tx(`${brokerName} declares with it in MicroClear; the goods are collected from the port with it`, `يقدّم ${brokerName} البيان بموجبه في مايكروكلير، وتُستلم البضاعة من الميناء بموجبه`),
    CMR: tx("Presented at the border post when the truck arrives", "يُقدَّم في المنفذ البري عند وصول الشاحنة"),
    PRE: tx("The truck clears the border without waiting", "تعبر الشاحنة المنفذ دون انتظار"),
    LC: tx("The bank examines the supplier's documents against it before paying", "يفحص البنك مستندات المورد مقابله قبل الدفع"),
    DOCONF: me.org.id === s.importer ? tx("You apply to CITRA for the type approval with it", "تتقدّم به إلى هيئة الاتصالات بطلب اعتماد النوع")
      : tx(`${L(me.st.orgs[s.importer]?.short ?? { en: "The importer", ar: "المستورد" })} applies to CITRA for the type approval with it`, `يتقدّم به ${L(me.st.orgs[s.importer]?.short ?? { en: "The importer", ar: "المستورد" })} إلى هيئة الاتصالات بطلب اعتماد النوع`),
    KTIR: brokerIsMe ? tx("You declare with it in MicroClear; PAI's certificate of conformity is applied for with it in KUCAS", "تقدّم البيان بموجبه في مايكروكلير، ويُطلب به شهادة المطابقة من هيئة الصناعة في KUCAS") : tx(`${brokerName} declares with it in MicroClear; PAI's certificate of conformity is applied for with it in KUCAS`, `يقدّم ${brokerName} البيان بموجبه في مايكروكلير، ويُطلب به شهادة المطابقة من هيئة الصناعة في KUCAS`),
  };
  const use = uses[it.type] ?? (brokerIsMe ? tx("You declare with it in MicroClear", "تقدّم البيان بموجبه في مايكروكلير") : tx(`${brokerName} declares with it in MicroClear`, `يقدّم ${brokerName} البيان بموجبه في مايكروكلير`));

  // the broker's appointment is never uploaded: the importer chooses the broker and signs it in Sila, and the broker
  // accepts the shipment
  const appoint = it.type === "MANDATE" ? appointStage(me.st, s) : undefined;
  const isImporter = me.org.id === s.importer;
  const named = s.broker ?? s.awaitingBroker;
  const bName = L(me.st.orgs[named ?? ""]?.short ?? { en: "the broker", ar: "المخلّص" });
  const impName = L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
  const mandate = named ? me.st.mandates.find((m) => m.importer === s.importer && m.broker === named) : undefined;
  const signedOn = doc?.at ?? (appoint === "asked" ? s.brokerAskedAt ?? mandate?.from : undefined);
  const appointing = isImporter && !!onBroker && (appoint === "choose" || appoint === "sign");
  const appointSteps: { text: string; when?: string; state: StepState }[] = [
    { text: isImporter ? tx("You choose your broker and sign their appointment for this shipment in Sila", "تختار مخلّصك وتوقّع تفويضه لهذه الشحنة في صلة") : tx(`${impName} chooses the broker and signs the appointment for this shipment in Sila`, `تختار ${impName} المخلّص وتوقّع التفويض لهذه الشحنة في صلة`),
      when: signedOn ? day(signedOn) : undefined, state: signedOn ? "done" : appoint === "invited" ? "next" : "now" },
    // the broker accepts each shipment (one it opened itself is its own)
    ...(appoint === "file" || appoint === "in" ? [] : [{ text: named ? tx(`${bName} accepts it`, `يقبله ${bName}`) : tx("The broker accepts it", "يقبله المخلّص"), state: appoint === "asked" ? "now" as const : "next" as const }]),
    { text: named ? (brokerIsMe ? tx("You declare with it in MicroClear", "تقدّم البيان بموجبه في مايكروكلير") : tx(`${bName} declares with it in MicroClear`, `يقدّم ${bName} البيان بموجبه في مايكروكلير`)) : tx("The broker declares with it in MicroClear", "يقدّم المخلّص البيان بموجبه في مايكروكلير"), state: isDeclared(s) ? "done" : "next" },
  ];
  const appointNow = appoint === "in" ? tx(`Signed for this shipment ${day(doc?.at)}. Nothing to do.`, `وُقّع لهذه الشحنة ${day(doc?.at)}. لا شيء مطلوب.`)
    : appoint === "file" ? isImporter ? tx(`Your step: sign ${owns(bName)} appointment for this shipment.`, `خطوتك: وقّع تفويض ${bName} لهذه الشحنة.`)
      : tx(`Waiting for ${impName} to sign ${owns(bName)} appointment for this shipment.`, `بانتظار توقيع ${impName} لتفويض ${bName} لهذه الشحنة.`)
    : appoint === "asked" ? tx(`Signed ${day(signedOn)}. Waiting for ${bName} to accept it${isImporter ? "; you're told when they answer" : ""}.`, `وُقّع ${day(signedOn)}، وبانتظار قبول ${bName}${isImporter ? "، ويصلك ردّهم" : ""}.`)
    : appoint === "sign" ? isImporter ? tx(`Your step: sign ${owns(bName)} appointment. They accept or decline this shipment in Sila.`, `خطوتك: وقّع تفويض ${bName}، ويقبلون هذه الشحنة أو يعتذرون عنها في صلة.`)
      : tx(`Waiting for ${impName} to sign ${owns(bName)} appointment.`, `بانتظار توقيع ${impName} لتفويض ${bName}.`)
    : appoint === "invited" ? tx(`Waiting for ${bName} to register on Sila.${isImporter ? " You sign their appointment once they have." : ""}`, `بانتظار تسجيل ${bName} في صلة.${isImporter ? " توقّع تفويضه بعد تسجيله." : ""}`)
    : isImporter ? tx("Your step: choose your broker. You sign their appointment in Sila as you do; there is nothing to upload.", "خطوتك: اختر مخلّصك، وتوقّع تفويضه في صلة عند اختياره، دون رفع أي مستند.")
      : tx(`Waiting for ${impName} to choose the broker.`, `بانتظار أن تختار ${impName} المخلّص.`);

  const steps: { text: string; when?: string; state: StepState }[] = appoint ? appointSteps : [
    {
      text: it.fromPapers ? tx("Attached from company papers", "أُرفقت من أوراق الشركة") : mine ? tx(`You ${how.you} and submit it here`, `${how.you} ثم قدّم المستند هنا`) : tx(`${ownerName} ${how.they} and submits it here`, `${ownerName} ${how.they} ثم يقدّم المستند هنا`),
      when: doc ? day(doc.at) : later && after ? after : later && from ? tx(`from ${day(from)}`, `من ${day(from)}`) : it.dueAt ? tx(`by ${day(it.dueAt)}`, `بحلول ${day(it.dueAt)}`) : undefined,
      state: doc ? "done" : later ? "next" : "now",
    },
    {
      text: it.state === "needs_correction" ? tx(`Returned to ${mine ? "you" : ownerName} for correction`, `أُعيد ${mine ? "إليك" : `إلى ${ownerName}`} للتصحيح`) : tx("Checked against the rest of the file", "يُفحص مقابل بقية الملف"),
      state: it.state === "checked" ? "done" : it.state === "in_review" ? "now" : it.state === "needs_correction" ? "problem" : "next",
    },
    { text: use, state: isDeclared(s) ? "done" : "next" },
  ];

  // the deadline, once the file's dates give it one
  const by = it.dueAt ? { en: ` by ${day(it.dueAt)}`, ar: ` بحلول ${day(it.dueAt)}` } : { en: "", ar: "" };
  // what happens now, for the person reading
  // an approval already applied for: with the agency now; its certificate is what's left to send
  const applied = isApproval(it.type) && open && it.progress && it.state !== "needs_correction" ? it.progress : undefined;
  const appliedNow = applied && (mine
    ? tx(`Applied on ${day(applied.appliedAt)}${applied.ref ? `, reference ${applied.ref}` : ""}. Submit it here once it's issued${by.en}.`, `قُدّم في ${day(applied.appliedAt)}${applied.ref ? `، المرجع ${applied.ref}` : ""}. قدّمه هنا بعد صدوره${by.ar}.`)
    : tx(`${ownerName} applied on ${day(applied.appliedAt)}. Waiting for the agency's decision. Nothing for you to do.`, `تقدّمت ${ownerName} في ${day(applied.appliedAt)}، وبانتظار قرار الجهة. لا شيء مطلوب منك.`));
  // closed: the badge says it's checked; the line says only when it came (or what's left to confirm)
  const nowText = appoint ? appointNow : applied ? appliedNow : !open
    ? (it.state === "in_review" ? tx(`Sent${doc ? ` ${day(doc.at)}` : ""}; a field to confirm by the sender.`, `أُرسل${doc ? ` ${day(doc.at)}` : ""}، وبانتظار تأكيد المرسل لحقل فيه.`) : doc ? tx(`Sent ${day(doc.at)}.`, `أُرسل ${day(doc.at)}.`) : "")
    : mine
      ? it.state === "needs_correction" ? tx("Returned to you. Send a corrected version.", "أُعيد إليك. أرسل نسخة مصحّحة.")
        : later && after ? tx(`Your step, ${after}: ${how.you} and submit it${by.en}.`, `خطوتك، ${after}: ${how.you} ثم قدّم المستند${by.ar}.`)
        : later ? tx(`Your step, from ${from ? day(from) : day(it.dueAt)}: ${how.you} and submit it.`, `خطوتك، من ${from ? day(from) : day(it.dueAt)}: ${how.you} ثم قدّم المستند.`)
          : tx(`Your step: ${how.you} and submit it${by.en}.`, `خطوتك: ${how.you} ثم قدّم المستند${by.ar}.`)
      : it.state === "needs_correction" ? tx(`Returned to ${ownerName} for correction. Nothing for you to do.`, `أُعيد إلى ${ownerName} للتصحيح. لا شيء مطلوب منك.`)
        : later ? tx(`Nothing for you to do yet. ${ownerName} submits it ${after ?? (from ? `from ${day(from)}` : by.en.trim() || "once the dates are known")}.`, `لا شيء مطلوب منك الآن. يقدّم ${ownerName} المستند ${after ?? (from ? `من ${day(from)}` : by.ar.trim() || "عند تحديد المواعيد")}.`)
          : isOverdue(it, now) ? tx(`Overdue from ${ownerName} since ${day(it.dueAt)}. Remind them.`, `متأخر من ${ownerName} منذ ${day(it.dueAt)}. ذكّرهم.`)
            : tx(`Waiting on ${ownerName}${it.dueAt ? `, due ${day(it.dueAt)}` : ""}. Nothing for you to do.`, `بانتظار ${ownerName}${it.dueAt ? `، الموعد ${day(it.dueAt)}` : ""}. لا شيء مطلوب منك.`);
  const tone = !open ? "border-ok/25 bg-ok-soft/60" : mine && !later && (!appoint || appointing || (isImporter && appoint === "file")) ? "border-sea-300 bg-ice-100" : it.state === "needs_correction" || isOverdue(it, now) ? "border-warn/30 bg-warn-soft/60" : "border-line bg-surface-2";

  return (
    <Modal open onClose={onClose} title={L(it.label)} footer={<button onClick={onClose} className={btn.ghost}>{tx("Close", "إغلاق")}</button>}>
      <div className="space-y-5">
        <div className={cx("rounded-xl border px-4 py-3.5", tone)}>
          <div className="flex flex-wrap items-center gap-2">{!(appoint && open) && <ItemBadge it={it} />}<span className="inline-flex items-center gap-1.5 text-[12.5px] text-muted">{appoint && isImporter ? tx("Yours to sign", "عليك توقيعه") : mine ? tx("Yours to provide", "عليك تقديمه") : <>{tx("From", "من")} <OrgLine org={owner} className="font-medium text-fg" /></>}</span></div>
          <p className="mt-2 text-[14px] font-medium leading-snug text-fg">{nowText}</p>
          {it.state === "needs_correction" && it.reason && <p className="mt-2 flex items-start gap-2 text-[13px] text-bad"><Wrench className="mt-0.5 size-4 shrink-0" />{L(it.reason)}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {!appoint && mine && open && (why ?? still?.reason) && <p className="w-full text-[12.5px] text-muted">{L((why ?? still?.reason)!)}</p>}
            {isImporter && appoint === "file" && s.broker && <AppointButton me={me} broker={s.broker} file={s.id} />}
            {appointing && <button onClick={() => { onClose(); onBroker!(); }} className={btn.primary}><Handshake className="size-4" />{appoint === "sign" ? tx("Sign the appointment", "وقّع التفويض") : tx("Choose the broker", "اختر المخلّص")}</button>}
            {canPassOn(s, me.actor, it) && <button onClick={() => { passOn(me.actor, s.id, [it.key]); onClose(); }} className={btn.primary}><Send className="size-4 rtl:-scale-x-100" />{tx(`Ask ${L(me.st.orgs[it.from!]?.short ?? { en: "the supplier", ar: "" })} for it`, `اطلبه من ${L(me.st.orgs[it.from!]?.short ?? { en: "", ar: "المورد" })}`)}</button>}
            {askable && !asking && <button onClick={() => setAsking(true)} className={btn.primary}><Send className="size-4 rtl:-scale-x-100" />{tx(`Ask ${agentName.en} for it`, `اطلبه من ${agentName.ar}`)}</button>}
            {!appoint && mine && open && !why && <button onClick={() => { onClose(); onSubmit(it.key); }} className={later || applied || canPassOn(s, me.actor, it) || askable ? btn.secondary : btn.primary}>{it.state === "needs_correction" ? <><Wrench className="size-4" />{tx("Send a correction", "أرسل التصحيح")}</> : <><FileUp className="size-4" />{tx("Submit", "قدّم")}</>}</button>}
            {canChase && isDueSoon(it, now) && <button onClick={() => { onRemind(it.owner, [it.key]); onClose(); }} className={btn.primary}><BellRing className="size-4" />{tx(`Remind ${ownerName}`, `ذكّر ${ownerName}`)}</button>}
            {canChase && owner?.member && <button onClick={() => { onClose(); onMessage(it.owner); }} className={btn.secondary}><MessagesSquare className="size-4" />{tx("Message", "راسل")}</button>}
            {doc && <button onClick={() => { onClose(); onView(doc.id); }} className={btn.secondary}><Eye className="size-4" />{tx("Open", "افتح")}</button>}
          </div>
          {askable && asking && (
            <div className="mt-3 space-y-3 border-t border-line pt-3">
              <AgentPicker id="ask-agent" value={agent} onChange={setAgent} st={me.st} title={s.mode === "air" ? tx("The airline's cargo agent at the arrival airport", "وكيل الشحن لشركة الطيران في مطار الوصول") : tx("The shipping agent at the port of discharge", "الوكيل الملاحي في ميناء التفريغ")} />
              <div className="flex flex-wrap gap-2">
                <button disabled={!agent || !partyOk(agent)} onClick={() => { askForOrder(me.actor, s.id, agent!); setAsking(false); onClose(); }} className={btn.primary}><Send className="size-4 rtl:-scale-x-100" />{tx("Ask for the delivery order", "اطلب إذن التسليم")}</button>
                <button onClick={() => setAsking(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
              </div>
            </div>
          )}
        </div>

        {isApproval(it.type) && open && <Progress s={s} me={me} itemKey={it.key} mine={mine} />}

        <div>
          <h3 className="text-[12.5px] font-semibold text-fg">{tx("Steps", "الخطوات")}</h3>
          <ol className="mt-2 space-y-2.5">
            {steps.map((x, i) => (
              <li key={i} className="flex items-start gap-3 text-[13px]">
                <span className={cx("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[12px] font-semibold",
                  x.state === "done" ? "bg-ok text-white" : x.state === "now" ? "bg-navy-800 text-white" : x.state === "problem" ? "bg-bad text-white" : "border border-line-strong text-faint")}>
                  {x.state === "done" ? <Check className="size-3" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1"><span className={cx(x.state === "next" ? "text-muted" : "font-medium text-fg")}>{x.text.charAt(0).toUpperCase() + x.text.slice(1)}</span>{x.when && <span className="text-muted"> · {x.when}</span>}</span>
              </li>
            ))}
          </ol>
        </div>

        {open && canGiveHeld(me.st, me.actor, s) && MODEL_DOCS.includes(it.type) && (() => {
          // a model's document is held once per model and given with every shipment of it (CITRA's type approval for three
          // years, Decision 153/2021 Art. 11; a Gulf type-examination certificate to its date): the ones the importer
          // holds from its other files, still valid, each given here in one step
          const held = heldModelDocs(me.st, s.importer, it.type, kwDay(new Date(clock()).toISOString()), s.id);
          return held.length > 0 && (
            <div>
              <h3 className="text-[12.5px] font-semibold text-fg">{s.importer === me.org.id ? tx("You hold", "لديكم") : tx(`${L(me.st.orgs[s.importer]?.short ?? { en: "The importer", ar: "" })} holds`, `لدى ${L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "المستورد" })}`)}</h3>
              <ul className="mt-1.5 divide-y divide-line rounded-lg border border-line">
                {held.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2">
                    <span className="min-w-0 flex-1 text-[13px]"><span className="font-medium text-fg">{d.number}</span><span className="text-muted">{[d.covers?.models?.join(", "), d.validUntil && `${tx("valid to", "سارية حتى")} ${fmtDate(d.validUntil, lang)}`, d.shipment && tx(`from ${d.shipment}`, `من ${d.shipment}`)].filter(Boolean).map((x) => ` · ${x}`).join("")}</span></span>
                    <button onClick={() => { giveHeld(me.actor, s.id, it.key, d.id); onClose(); }} className={btn.secondary}><Check className="size-4" />{tx("Give this one", "قدّم هذه")}</button>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-[13px] text-muted">{tx("Give the one that covers this shipment's models; no new application.", "قدّم ما يشمل طرازات هذه الشحنة، دون طلب جديد.")}</p>
            </div>
          );
        })()}

        {mine && open && g?.shows && (
          <div>
            <h3 className="text-[12.5px] font-semibold text-fg">{tx("Check before you submit", "تحقق قبل التقديم")}</h3>
            <ul className="mt-1.5 space-y-1 text-[13px] text-muted">{g.shows.map((x) => <li key={x.en} className="flex gap-2"><span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-faint" />{L(x)}</li>)}</ul>
          </div>
        )}

        {(g || rule) && (
          <div className="border-t border-line pt-3">
            <button onClick={() => setAbout(!about)} aria-expanded={about} className="flex w-full items-center justify-between text-[12.5px] font-semibold text-fg">
              {tx("About this document", "عن هذا المستند")}<ChevronDown className={cx("size-4 text-faint transition", about && "rotate-180")} />
            </button>
            {about && (
              <div className="mt-2 space-y-2 text-[13px] leading-relaxed text-muted">
                {g ? <><p>{L(g.what)}</p>{!(mine && open) && g.shows && <ul className="space-y-1">{g.shows.map((x) => <li key={x.en} className="flex gap-2"><span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-faint" />{L(x)}</li>)}</ul>}<p>{L(g.who)}</p>{g.tip && <p>{L(g.tip)}</p>}</> : rule && <p>{L(rule.note)}</p>}
                {rule && <p className="text-[12px] text-faint">{tx("Required by", "مطلوب بموجب")}: {L(rule.source)}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

/** Where an approval stands while the agency processes it: applied (with its reference), then an inspection date. */
function Progress({ s, me, itemKey, mine }: { s: Shipment; me: Me; itemKey: string; mine: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => i.key === itemKey)!;
  const [ref, setRef] = useState("");
  const [on, setOn] = useState("");
  const p = it.progress;
  const agency = agencyOf(it) ? L(agencyOf(it)!) : tx("the agency", "الجهة");
  return (
    <div className="rounded-xl border border-line px-3.5 py-3 text-[13px]">
      <h3 className="text-[12.5px] font-semibold text-fg">{tx("The application", "الطلب")}</h3>
      {p ? (
        <div className="mt-1 space-y-2 text-muted">
          <p>{tx(`Applied to ${agency} on ${fmtDate(p.appliedAt, "en")}${p.ref ? `, reference ${p.ref}` : ""}.`, `قُدّم إلى ${agency} في ${fmtDate(p.appliedAt, "ar")}${p.ref ? `، المرجع ${p.ref}` : ""}.`)}{p.inspectionOn ? tx(` Inspection or sample on ${fmtDate(p.inspectionOn, "en")}.`, ` المعاينة أو العينة في ${fmtDate(p.inspectionOn, "ar")}.`) : ""}</p>
          <AgencyNote s={s} st={me.st} it={it} className="mt-0" />
          {mine && !p.inspectionOn && !sidesFor(me.st, s, it).some((x) => x.side.booked) && (
            <div className="flex flex-wrap items-end gap-2">
              <div><label className={label}>{tx("Inspection or sample on, if booked", "موعد المعاينة أو العينة، إن حُدد")}</label><input type="date" value={on} onChange={(e) => setOn(e.target.value)} aria-label={tx("Inspection or sample date", "موعد المعاينة أو العينة")} className={field} /></div>
              <button disabled={!on} onClick={() => trackApproval(me.actor, s.id, it.key, { inspectionOn: homeAt(on, "09:00") })} className={btn.secondary}>{tx("Save", "احفظ")}</button>
            </div>
          )}
          <p>{mine ? tx("When it's issued, submit it here.", "عند صدوره قدّمه هنا.") : tx(`${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} submits the certificate once it's approved.`, `تقدّم ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} الشهادة بعد الموافقة.`)}</p>
        </div>
      ) : mine ? (
        <div className="mt-1 space-y-2">
          <p className="text-muted">{tx(`Applied to ${agency} already? Note it, so everyone on the file can see where it stands.`, `هل قدّمت الطلب إلى ${agency}؟ سجّله ليرى كل أطراف الملف أين وصل.`)}</p>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1"><label className={label}>{tx("Application reference", "مرجع الطلب")}</label><input value={ref} onChange={(e) => setRef(e.target.value)} aria-label={tx("Application reference", "مرجع الطلب")} className={cx(field, "ltr")} /></div>
            <button onClick={() => trackApproval(me.actor, s.id, it.key, { ref: ref.trim() })} className={btn.secondary}>{tx("Mark applied", "سجّل التقديم")}</button>
          </div>
        </div>
      ) : <><AgencyNote s={s} st={me.st} it={it} /><p className="mt-1 text-muted">{tx(`Not applied for yet. ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} applies to ${agency}.`, `لم يُقدَّم بعد. تتقدّم ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} إلى ${agency}.`)}</p></>}
    </div>
  );
}
