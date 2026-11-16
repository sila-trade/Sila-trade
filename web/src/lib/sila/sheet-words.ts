import { type Bi, arFem, listIn, owns, upperFirst } from "../i18n";
import { fmtDate, kwDay } from "../format";
import { APPROVED_BODIES } from "./agency";
import { eblBill, originGroup } from "./catalog";
import { appointStage } from "./checklist-words";
import { agentOf, availableFrom, deliveredAgainst, isAsk, isDeclared, isLater, isOpen, isOverdue, reusedHere, waitsFor } from "./engine";
import { laterWords, notYet } from "./item-words";
import { type Actor, canAskForOrder } from "./policy";
import { agencyOf, isApproval } from "./process";
import type { ChecklistItem, Shipment, State } from "./types";
import { modeTerms } from "./mode-words";
import { fragment, msg, renderBi } from "./msg";
import { partyNamed } from "./parties";

// A document's requirement sheet (sheet.tsx): how whoever owes it gets it, who uses it next and for what, where it stands
// now for the reader, and the broker's appointment at its stage, as functions of the file and of who reads it (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out). The walks call it for every
// document at every step (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
export type SheetStepState = "done" | "now" | "next" | "problem";

/**
 * What the carrier's agent issues the delivery order against, said to the agent from the file: by air or road, with the
 * goods consigned to a bank, the release that bank recorded (its date and reference); else what the transport document
 * calls for (engine.ts deliveredAgainst). The agent's step said "once the air waybill is presented" on an air waybill
 * consigned to the collecting bank, whose release was on the file (the review of 10 November).
 */
export function issueDeliveryWords(st: Pick<State, "orgs" | "docs">, s: Shipment): Bi {
  const hold = s.bankHold, r = hold?.released, bank = hold ? st.orgs[hold.bank]?.short : undefined;
  if (s.mode !== "sea" && hold && r && bank) {
    // (to the importer the step's title names: "the importer" here, never its name again; manual runs M1-M11)
    const to = r.to ? partyNamed(st, r.to) : b("the importer", "المستورد"), ref = r.ref ? ` (${r.ref})` : "";
    return b(`${bank.en}, the consignee, released the goods to ${to.en} on ${fmtDate(r.at, "en")}${ref}. You issue it on that release, once your charges are paid.`,
      `أفرج ${bank.ar}، المرسل إليه، عن البضاعة لصالح ${to.ar} في ${fmtDate(r.at, "ar")}${ref}. تصدرونه بناءً على هذا الإفراج بعد دفع رسومكم.`);
  }
  const against = deliveredAgainst(s, st, true);
  return b(`You issue it against ${against.en}, once your charges are paid.`, `تصدرونه مقابل ${against.ar} بعد دفع رسومكم.`);
}

export function sheetWords(st: State, s: Shipment, it: ChecklistItem, a: Actor, now: number) {
  const org = a.org, mine = it.owner === org, isImporter = org === s.importer, brokerIsMe = s.broker === org;
  const ownerName = mine ? b("You", "أنتم") : st.orgs[it.owner]?.short ?? b("", "");
  const later = notYet(st, s, it, now), open = isOpen(it), from = availableFrom(it, s);
  // made from another document that isn't in yet (the KUCAS certificate from the inspection report), or an agency's
  // release that follows the declaration
  const after = later && (waitsFor(it, s) || !from || !isLater(it, s, now)) ? laterWords(it, s, st, true) : undefined;
  const doc = it.doc ? st.docs[it.doc] : undefined;
  const day = (iso: string | undefined) => b(fmtDate(iso, "en"), fmtDate(iso, "ar"));
  const brokerName = st.orgs[s.broker ?? ""]?.short ?? b("the broker", "المخلّص");
  const sup = st.orgs[s.exporter]?.short ?? b("the supplier", "المورد"), impName0 = st.orgs[s.importer]?.short ?? b("the importer", "المستورد");

  // how whoever owes it gets it, before it reaches the file: as "you" (the reader owes it) and as a third person
  const group = originGroup(s.origin.country);
  const v = (youEn: string, youAr: string, theyEn: string, theyAr: string) => ({ you: b(youEn, youAr), they: b(theyEn, theyAr) });
  const against = deliveredAgainst(s, st), againstYou = deliveredAgainst(s, st, true);
  const agentName = agentOf(st, s);
  const issuer = it.owner === s.agent;
  // the goods on board a day or more ago (the file's ship date): what follows their loading is no longer to come
  const loaded = !!s.etd && kwDay(new Date(now).toISOString()) > kwDay(s.etd);
  const bodies = { en: listIn(APPROVED_BODIES, "en", { or: true }), ar: listIn(APPROVED_BODIES, "ar", { or: true }) };
  const GETS: Partial<Record<string, { you: Bi; they: Bi }>> = {
    INV: v("issue and sign it", "أصدروها ووقّعوها", "issues and signs it", "يصدرها ويوقّعها"),
    PL: v("issue and stamp it", "أصدروها واختموها", "issues and stamps it", "يصدرها ويختمها"),
    COO: group === "gcc" ? v("get the GCC certificate from the chamber", "احصلوا على الشهادة الخليجية من الغرفة", "gets the GCC certificate from the chamber", "يحصل على الشهادة الخليجية من الغرفة")
      : group === "arab" ? v("get the Arab certificate from the chamber", "احصلوا على الشهادة العربية من الغرفة", "gets the Arab certificate from the chamber", "يحصل على الشهادة العربية من الغرفة")
        // (PAAF's veterinary quarantine asks it attested by Kuwait's embassy, for animals and their products)
        : it.rule === "G-COO-VET" ? v("get it from the chamber, attested by Kuwait's embassy", "احصلوا عليها من الغرفة معتمدة من سفارة الكويت", "gets it from the chamber, attested by Kuwait's embassy", "يحصل عليها من الغرفة معتمدة من سفارة الكويت")
          : v("get it from the chamber", "احصلوا عليها من الغرفة", "gets it from the chamber", "يحصل عليها من الغرفة"),
    // (the line that carries the goods issues it; anyone else gets it from the line; once loaded, no more "once")
    // (in bulk on a chartered vessel, the vessel's owners or their agent for the master, as its help says: guide.ts,
    // CHARTER_BILL_ISSUER; manual run 7, M112)
    BL: s.bulk && s.mode === "sea" && it.owner !== s.line
      ? v("get it from the vessel's owners or their agent", "احصلوا عليه من ملاك السفينة أو وكيلهم", "gets it from the vessel's owners or their agent", "يحصل عليه من ملاك السفينة أو وكيلهم")
      : it.owner === s.line
      ? loaded ? v("issue it", "أصدروها", "issues it", "يصدرها") : v("issue it once the goods are loaded", "أصدروها بعد تحميل البضاعة", "issues it once the goods are loaded", "يصدرها بعد تحميل البضاعة")
      : loaded ? v("get it from the shipping line", "احصلوا عليها من الخط الملاحي", "gets it from the shipping line", "يحصل عليها من الخط الملاحي")
      : v("get it from the shipping line once the goods are loaded", "احصلوا عليها من الخط الملاحي بعد تحميل البضاعة", "gets it from the shipping line once the goods are loaded", "يحصل عليها من الخط الملاحي بعد تحميل البضاعة"),
    EBL: v("pass the eBL on in Sila", "انقلوا سند الشحن الإلكتروني في صلة", "passes the eBL on in Sila", "ينقل سند الشحن الإلكتروني في صلة"),
    AWB: v("get it from the airline when the goods fly", "احصلوا عليها من شركة الطيران عند الإقلاع", "gets it from the airline when the goods fly", "يحصل عليها من شركة الطيران عند الإقلاع"),
    CMR: v("fill it in with the road carrier as the truck leaves", "عبّئوه مع الناقل البري عند انطلاق الشاحنة", "fills it in with the road carrier as the truck leaves", "يعبّئه مع الناقل البري عند انطلاق الشاحنة"),
    // against what the file's transport document calls for: the bill surrendered, a waybill's named consignee, the
    // origin office's telex release, the air waybill's consignee, or the bank's release; the agent issues it, and the
    // broker or the importer, with no agent asked for it, collects it from the agent
    DO: issuer ? v(`issue it against ${againstYou.en}, once the charges are paid`, `أصدروه مقابل ${againstYou.ar} بعد دفع الرسوم`, `issues it against ${against.en}, once the charges are paid`, `يصدره مقابل ${against.ar} بعد دفع الرسوم`)
      : v(`collect it from ${agentName.en}, which issues it against ${against.en} once the charges are paid,`, `استلموه من ${agentName.ar} الذي يصدره مقابل ${against.ar} بعد دفع الرسوم،`,
        `collects it from ${agentName.en}, which issues it against ${against.en} once the charges are paid,`, `يستلمه من ${agentName.ar} الذي يصدره مقابل ${against.ar} بعد دفع الرسوم،`),
    // the freight invoice from whoever carries the goods, or books their carriage (manual run 7, M112: "get it")
    FREIGHT: it.owner === s.forwarder ? v("issue it", "أصدروها", "issues it", "يصدرها")
      : s.bulk && s.mode === "sea" ? v("get it from the vessel's owners", "احصلوا عليها من ملاك السفينة", "gets it from the vessel's owners", "يحصل عليها من ملاك السفينة")
      : s.forwarder ? v("get it from your forwarder", "احصلوا عليها من وكيل الشحن", "gets it from its forwarder", "يحصل عليها من وكيل الشحن")
      : s.mode === "air" ? v("get it from the airline", "احصلوا عليها من شركة الطيران", "gets it from the airline", "يحصل عليها من شركة الطيران")
      : s.mode === "land" ? v("get it from the road carrier", "احصلوا عليها من الناقل البري", "gets it from the road carrier", "يحصل عليها من الناقل البري")
      : v("get it from the shipping line", "احصلوا عليها من الخط الملاحي", "gets it from the shipping line", "يحصل عليها من الخط الملاحي"),
    // (one list with "and submit it here" after it: "insures the goods, gets the certificate and submits it here", never
    // "… and sends the certificate and submits it here"; manual run 13, M147)
    INSCERT: v("insure the goods, get the certificate", "أمّنوا البضاعة واحصلوا على الشهادة", "insures the goods, gets the certificate", "يؤمّن البضاعة ويحصل على الشهادة"),
    KTIR: v(`book the inspection with a PAI-approved body (${bodies.en})`, `احجزوا الفحص لدى جهة معتمدة من الهيئة (${bodies.ar})`, `books the inspection with a PAI-approved body (${bodies.en})`, `يحجز الفحص لدى جهة معتمدة من الهيئة (${bodies.ar})`),
    COC: v("apply to the Public Authority for Industry with the exporter's inspection report", "تقدّموا إلى الهيئة العامة للصناعة بتقرير الفحص من المصدّر", "applies to the Public Authority for Industry with the exporter's inspection report", "يتقدّم إلى الهيئة العامة للصناعة بتقرير الفحص من المصدّر"),
    PRE: v("file the pre-clearance in the customs system", "قدّموا التخليص المسبق في النظام الجمركي", "files the pre-clearance in the customs system", "يقدّم التخليص المسبق في النظام الجمركي"),
    LC: v("have your bank issue it (the bank can upload it through its own link)", "اطلبوا من بنككم إصداره (ويمكن للبنك رفعه عبر رابطه الخاص)", "has its bank issue it", "يطلب من بنكه إصداره"),
  };
  // an approval is the agency's to issue: the file takes the one issued, nothing about the application
  const agency = agencyOf(it) ?? b("the agency", "الجهة");
  // an eBL file's bill: issued here by the line, never fetched and uploaded (the supplier names the line, where it holds
  // the item); its holder surrenders it for the delivery order
  const eblHere = eblBill(s, it.type);
  if (eblHere) GETS.BL = it.owner === s.line
    ? v("issue the eBL here once the goods are on board", "أصدروا سند الشحن الإلكتروني هنا بعد شحن البضاعة على متن السفينة", "issues the eBL here once the goods are on board", "يصدر سند الشحن الإلكتروني هنا بعد شحن البضاعة على متن السفينة")
    : v("name the shipping line, which issues the eBL here once the goods are on board", "سمّوا الخط الملاحي الذي يصدر سند الشحن الإلكتروني هنا بعد شحن البضاعة على متن السفينة", "names the shipping line, which issues the eBL here once the goods are on board", "يسمّي الخط الملاحي الذي يصدر سند الشحن الإلكتروني هنا بعد شحن البضاعة على متن السفينة");
  // (what follows getting it: submitting it here, except an eBL, issued here)
  const submit = eblHere ? { you: "", youAr: "", they: "", theyAr: "" } : { you: " and submit it here", youAr: " ثم قدّموا المستند هنا", they: " and submits it here", theyAr: " ثم يقدّم المستند هنا" };
  const how = GETS[it.type] ?? (isApproval(it.type) ? v(`get it from ${agency.en}`, `احصلوا عليه من ${agency.ar}`, `gets it from ${agency.en}`, `يحصل عليه من ${agency.ar}`) : v("get it", "احصلوا عليه", "provides it", "يقدّمه"));
  // who uses it next, and for what
  const declares = brokerIsMe ? b("You declare with it in the customs system", "تقدّمون البيان بموجبه في النظام الجمركي") : b(`${brokerName.en} declares with it in the customs system`, `يقدّم ${brokerName.ar} البيان بموجبه في النظام الجمركي`);
  const agentIs = (s.agent && st.orgs[s.agent]?.short) || agentOf(st, s);
  const uses: Partial<Record<string, Bi>> = {
    // a sea waybill or a bill surrendered at origin is never handed in: the agent releases on the consignee's identity or
    // the origin office's word
    // (to the agent the file names, or the one its bill makes it: the forwarder's at the port under its house bill, run I)
    BL: eblHere ? b(`Surrendered to ${agentIs.en} for the delivery order`, `تُسلَّم إلى ${agentIs.ar} مقابل إذن التسليم`)
      : s.billKind === "swb" || s.originals?.how === "telex" ? b(`${upperFirst(agentIs.en)} gives the delivery order against ${against.en}`, `يصدر ${agentIs.ar} إذن التسليم مقابل ${against.ar}`)
      : brokerIsMe ? b(`You present it to ${agentIs.en} for the delivery order`, `تقدّمونها إلى ${agentIs.ar} مقابل إذن التسليم`) : b(`${brokerName.en} presents it to ${agentIs.en} for the delivery order`, `يقدّمها ${brokerName.ar} إلى ${agentIs.ar} مقابل إذن التسليم`),
    EBL: b(`Surrendered to ${agentIs.en} for the delivery order`, `تُسلَّم إلى ${agentIs.ar} مقابل إذن التسليم`),
    DO: b(`${declares.en}. The goods are collected from ${modeTerms(s.mode).arrivalAt.en} with it`, `${declares.ar}، وتُستلم البضاعة من ${modeTerms(s.mode).arrivalAt.ar} بموجبه`),
    CMR: b("Presented at the border post when the truck arrives", "يُقدَّم في المنفذ البري عند وصول الشاحنة"),
    PRE: b("The truck clears the border without waiting", "تعبر الشاحنة المنفذ دون انتظار"),
    LC: b("The bank examines the supplier's documents against it before paying", "يفحص البنك مستندات المورد مقابله قبل الدفع"),
    // (payment records are the sale's, not the declaration's: B4, 8 November, an MT103 read "the broker declares with it")
    SETTLE: org === s.exporter ? b("You trace the payment with it, and ship once the money is in", "تتتبّعون الدفعة بموجبه، وتشحنون بعد وصول المبلغ")
      : b(`${sup.en} traces the payment with it, and ships once the money is in`, `يتتبّع ${sup.ar} الدفعة بموجبه، ويشحن بعد وصول المبلغ`),
    PROFORMA: s.payment === "lc" ? b("The bank issues the credit against it", "يصدر البنك الاعتماد بموجبها")
      : s.payment === "advance" ? b(`${isImporter ? "You pay" : `${impName0.en} pays`} against it before the goods ship`, `${isImporter ? "تدفعون" : `يدفع ${impName0.ar}`} بموجبها قبل الشحن`)
      : b("The commercial invoice follows it when the goods ship", "تتبعها الفاتورة التجارية عند الشحن"),
    KTIR: b(`${declares.en}. PAI's certificate of conformity is applied for with it in KUCAS`, `${declares.ar}، ويُطلب به شهادة المطابقة من هيئة الصناعة في KUCAS`),
  };
  const use = uses[it.type] ?? declares;

  // the broker's appointment is never uploaded: the importer signs it in Sila once per broker, and it covers every
  // shipment the importer gives that broker, who accepts each (the owner, 7 November)
  const appoint = it.type === "MANDATE" ? appointStage(st, s) : undefined;
  const named = s.broker ?? s.awaitingBroker;
  const bName = st.orgs[named ?? ""]?.short ?? b("the broker", "المخلّص");
  const impName = st.orgs[s.importer]?.short ?? b("the importer", "المستورد");
  const mandate = named ? st.mandates.find((m) => m.importer === s.importer && m.broker === named && m.state !== "ended") : undefined;
  // signed: the copy on the file is dated as the appointment was; one asked and not answered yet, as it was signed
  const signedOn = doc?.date ?? (mandate?.state === "active" || mandate?.state === "requested" ? mandate.signed?.at ?? mandate.from : undefined);
  const appointSteps: { text: Bi; when?: Bi; state: SheetStepState }[] = [
    { text: isImporter ? b("You appoint the broker in Sila, once: it covers every shipment you give it", "تفوّضون المخلّص في صلة مرة واحدة، ويغطّي التفويض كل شحنة تسلّمونها له") : b(`${impName.en} appoints the broker in Sila, once for all its shipments`, `تفوّض ${impName.ar} المخلّص في صلة مرة واحدة لكل شحناتها`),
      when: signedOn ? day(signedOn) : undefined, state: signedOn ? "done" : appoint === "invited" ? "next" : "now" },
    // the broker accepts each shipment
    ...(appoint === "in" ? [] : [{ text: named ? b(`${bName.en} accepts this shipment`, `يقبل ${bName.ar} هذه الشحنة`) : b("The broker accepts this shipment", "يقبل المخلّص هذه الشحنة"), state: appoint === "asked" ? "now" as const : "next" as const }]),
    { text: named ? (brokerIsMe ? b("You declare with it in the customs system", "تقدّمون البيان بموجبه في النظام الجمركي") : b(`${bName.en} declares with it in the customs system`, `يقدّم ${bName.ar} البيان بموجبه في النظام الجمركي`)) : b("The broker declares with it in the customs system", "يقدّم المخلّص البيان بموجبه في النظام الجمركي"), state: isDeclared(s) ? "done" : "next" },
  ];
  const appointNow = appoint === "in" ? b(`Signed ${day(signedOn).en}. It covers every shipment given to ${bName.en}. Nothing to do.`, `وُقّع ${day(signedOn).ar}، ويغطّي كل شحنة تُسلَّم إلى ${bName.ar}. لا شيء مطلوب.`)
    : appoint === "asked" ? mandate?.state === "requested"
      ? b(`Signed ${day(signedOn).en}. Waiting for ${bName.en} to accept it${isImporter ? ". You're told when it answers" : ""}.`, `وُقّع ${day(signedOn).ar}، وبانتظار قبول ${bName.ar}${isImporter ? "، ويصلكم ردّه" : ""}.`)
      : b(`Waiting for ${bName.en} to accept this shipment${isImporter ? ". You're told when it answers" : ""}.`, `بانتظار قبول ${bName.ar} لهذه الشحنة${isImporter ? "، ويصلكم ردّه" : ""}.`)
    : appoint === "sign" ? isImporter ? b(`Your step: sign ${owns(bName.en)} appointment. It accepts or declines this shipment in Sila.`, `خطوتكم: وقّعوا تفويض ${bName.ar}، ويقبل هذه الشحنة أو يعتذر عنها في صلة.`)
      : b(`Waiting for ${impName.en} to sign ${owns(bName.en)} appointment.`, `بانتظار توقيع ${impName.ar} لتفويض ${bName.ar}.`)
    : appoint === "invited" ? b(`Waiting for ${bName.en} to register on Sila.${isImporter ? " You sign its appointment once it has." : ""}`, `بانتظار تسجيل ${bName.ar} في صلة.${isImporter ? " توقّع تفويضه بعد تسجيله." : ""}`)
    : isImporter ? b("Your step: choose your broker. One you appointed takes it without a new signature; one new to you, you appoint in Sila as you choose it. There is nothing to upload.", "خطوتكم: اختاروا مخلّصكم. يتسلّمها مخلّص فوّضتموه دون توقيع جديد، ومخلّص جديد عليكم تفوّضونه في صلة عند اختياره، دون رفع أي مستند.")
      : b(`Waiting for ${impName.en} to choose the broker.`, `بانتظار أن تختار ${impName.ar} المخلّص.`);

  // a document asked beyond the checklist is neither checked against the file nor declared with: Sila can't tell what it
  // is for (the owner, 9 November). It reaches whoever asked for it, who shares it where it is needed
  const asker = isAsk(it) ? (it.asker === org ? undefined : st.orgs[it.asker ?? ""]?.short ?? b("", "")) : null;
  const askedUse: Bi = asker ? b(`${asker.en} receives it and shares it where it is needed`, `يتسلّمه ${asker.ar} ويشاركه حيث يلزم`)
    : b("You receive it and share it where it is needed", "تتسلّمونه وتشاركونه حيث يلزم");
  const steps: { text: Bi; when?: Bi; state: SheetStepState }[] = appoint ? appointSteps : [
    {
      text: it.fromPapers ? b("Attached from company papers", "أُرفقت من أوراق الشركة") : mine ? b(`You ${how.you.en}${submit.you}`, `${how.you.ar}${submit.youAr}`) : b(`${ownerName.en} ${how.they.en}${submit.they}`, `${ownerName.ar} ${how.they.ar}${submit.theyAr}`),
      when: doc ? day(doc.at) : later && after ? after : later && from ? b(`from ${day(from).en}`, `من ${day(from).ar}`)
        : it.dueAt && isOverdue(it, now) ? fragment(msg("sheet.wasDue", { dueAt: { date: it.dueAt } })) : it.dueAt ? b(`by ${day(it.dueAt).en}`, `بحلول ${day(it.dueAt).ar}`) : undefined,
      state: doc ? "done" : later ? "next" : "now",
    },
    {
      text: it.state === "needs_correction" ? b(`Returned to ${mine ? "you" : ownerName.en} for correction`, `أُعيد ${mine ? "إليكم" : `إلى ${ownerName.ar}`} للتصحيح`) : asker !== null ? askedUse : b("Checked against the rest of the file", "يُفحص مقابل بقية الملف"),
      state: it.state === "checked" ? "done" : it.state === "in_review" ? "now" : it.state === "needs_correction" ? "problem" : "next",
    },
    ...(asker !== null ? [] : [{ text: use, state: (isDeclared(s) ? "done" : "next") as SheetStepState }]),
  ];

  // the deadline, once the file's dates give it one
  const by = it.dueAt ? { en: ` by ${day(it.dueAt).en}`, ar: ` بحلول ${day(it.dueAt).ar}` } : { en: "", ar: "" };
  const youDo = { en: `${how.you.en}${submit.you.replace(" here", "")}`, ar: `${how.you.ar}${submit.youAr.replace(" هنا", "")}` };
  // what happens now, for the person reading; closed, only when it came (or what's left to confirm)
  const fem = arFem(it.label.ar), sent = fem ? "أُرسلت" : "أُرسل";
  const nowText: Bi | undefined = appoint ? appointNow : !open
    // (the verb agrees with the document's Arabic name: «الفاتورة التجارية · أُرسلت»)
    ? (it.state === "in_review" ? b(`Sent${doc ? ` ${day(doc.at).en}` : ""}. A field to confirm by the sender.`, `${sent}${doc ? ` ${day(doc.at).ar}` : ""}، وبانتظار تأكيد المرسل لحقل فيه.`) : doc ? (doc.version > 1 ? b(`Corrected ${day(doc.at).en}.`, `${fem ? "صُحّحت" : "صُحّح"} ${day(doc.at).ar}.`) : b(`Sent ${day(doc.at).en}.`, `${sent} ${day(doc.at).ar}.`)) : undefined)
    : mine
      ? it.state === "needs_correction" ? reusedHere(s, it) ? b("Returned to you: it is on another file. Send the one issued for this shipment.", "أُعيد إليكم لأنه في ملف آخر. أرسلوا المستند الصادر لهذه الشحنة.") : b("Returned to you. Send a corrected version.", "أُعيد إليكم. أرسلوا نسخة مصحّحة.")
        : later && after ? b(`Your step, ${after.en}: ${youDo.en}${by.en}.`, `خطوتكم، ${after.ar}: ${youDo.ar}${by.ar}.`)
        : later ? b(`Your step, from ${from ? day(from).en : day(it.dueAt).en}: ${youDo.en}.`, `خطوتكم، من ${from ? day(from).ar : day(it.dueAt).ar}: ${youDo.ar}.`)
          : it.dueAt && isOverdue(it, now) ? renderBi(msg("sheet.yourStepDue", { act: { text: youDo }, dueAt: { date: it.dueAt } }))
          : b(`Your step: ${youDo.en}${by.en}.`, `خطوتكم: ${youDo.ar}${by.ar}.`)
      : it.state === "needs_correction" ? b(`Returned to ${ownerName.en} for correction. There is nothing for you to do until it is corrected.`, `أُعيد إلى ${ownerName.ar} للتصحيح. لا شيء مطلوب منكم حتى تصحيحه.`)
        : later ? b(`${ownerName.en} submits it ${after?.en ?? (from ? `from ${day(from).en}` : by.en.trim() || "once the dates are known")}. There is nothing for you to do until then.`, `يقدّم ${ownerName.ar} المستند ${after?.ar ?? (from ? `من ${day(from).ar}` : by.ar.trim() || "عند تحديد المواعيد")}. لا شيء مطلوب منكم حتى ذلك الحين.`)
          : isOverdue(it, now) ? b(`It was due from ${ownerName.en} on ${day(it.dueAt).en}. Send a reminder.`, `كان موعده من ${ownerName.ar} في ${day(it.dueAt).ar}. أرسلوا تذكيراً.`)
            : b(`Waiting for ${ownerName.en}${it.dueAt ? `, due by ${day(it.dueAt).en}` : ""}. There is nothing for you to do until then.`, `بانتظار ${ownerName.ar}${it.dueAt ? `، وموعده ${day(it.dueAt).ar}` : ""}. لا شيء مطلوب منكم حتى ذلك الحين.`);
  // the appointment's line to the importer: signed once it is, waiting on the broker's acceptance as much as after it
  // (a first-time run read "Yours to sign" over "Signed 7 Nov 2026. Waiting for … to accept it", 7 November)
  const appointLine = appoint ? (open && appoint === "choose" ? b("Yours: choose the broker", "عليكم اختيار المخلّص") : open && appoint !== "asked" ? b("Yours to sign", "عليكم توقيعه") : b("Signed by you", "وقّعتموه")) : undefined;
  return {
    appoint, appointLine, later, steps, now: nowText,
    remind: b(`Remind ${ownerName.en}`, `ذكّروا ${ownerName.ar}`),
    // the delivery order still to come, to the importer or its broker: they ask the agent at arrival for it, or another
    // in place of the one asked (the line abroad, by default, until its agent at the port is named: the broker had no
    // way to name it, 9 November)
    askAgent: it.type === "DO" && open && !it.doc && canAskForOrder(s, a)
      ? it.owner === s.agent ? b("Ask another agent for it", "اطلبوه من وكيل آخر") : b(`Ask ${agentName.en} for it`, `اطلبوه من ${agentName.ar}`)
      : undefined,
  };
}
