import { type Bi, arFem, listIn } from "../i18n";
import { fmtDate } from "../format";
import { APPROVED_BODIES } from "./agency";
import { eblBill, originGroup } from "./catalog";
import { appointStage } from "./checklist-words";
import { importerSeat, agentIs, agentOf, agentPartOf, availableFrom, deliveredAgainst, deliveredAgainstSaid, dueOf, shippedByWords, isAsk, isDeclared, isLater, isOpen, isOverdue, reusedHere, waitsFor } from "./engine";
import { laterWords, notYet } from "./item-words";
import { type Actor, canAskForOrder } from "./policy";
import { agencyOf, isApproval } from "./process";
import type { ChecklistItem, Shipment, State } from "./types";
import { modeTerms } from "./mode-words";
import { fragment, msg, renderBi, type Msg } from "./msg";
import { partyRef } from "./parties";
import { holdingBank, holdReleased } from "./money";
import { telexRelease } from "./bills";
import { docIn, rowChecked, rowDoc, sentBack, awaitsConfirm } from "./rows";
import { brokerAwaited } from "./stage";
import { departurePassed } from "./arrival";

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
 * consigned to the collecting bank, whose release was on the file (the review of 10 November); and once this was written
 * for it, nothing on the agent's page called it (run C16: Qibla Bank's release QB-REL-27-0471 named nowhere). The
 * agent's step says it (workflow/act-words.ts ROW_BODY).
 */
export function issueDeliveryMsg(st: Pick<State, "orgs" | "docs">, s: Shipment): Msg {
  const r = holdReleased(s), bank = holdingBank(s);
  if (s.mode !== "sea" && bank && r && st.orgs[bank])
    // (to the importer the step's title names: "the importer" here, never its name again; manual runs M1-M11)
    return msg("sheetWords.issueDeliveryWords.1", { bank: { org: bank }, to: r.to && r.to !== s.importer ? partyRef(st, r.to) : { org: "", or: msg("part.importer") },
      at: { date: r.at }, ref: { code: r.ref || "none" } });
  return msg("sheetWords.issueDeliveryWords.2", { against: { msg: deliveredAgainstSaid(s, st, true) } });
}
export const issueDeliveryWords = (st: Pick<State, "orgs" | "docs">, s: Shipment): Bi => renderBi(issueDeliveryMsg(st, s), { st });

export function sheetWords(st: State, s: Shipment, it: ChecklistItem, a: Actor, now: number) {
  const org = a.org, mine = it.owner === org, isImporter = importerSeat(s, org), brokerIsMe = s.broker === org;
  const ownerName = mine ? b("You", "أنتم") : st.orgs[it.owner]?.short ?? b("", "");
  const later = notYet(st, s, it, now), open = isOpen(it), from = availableFrom(it, s);
  // made from another document that isn't in yet (the KUCAS certificate from the inspection report), or an agency's
  // release that follows the declaration
  const after = later && (waitsFor(it, s) || !from || !isLater(it, s, now)) ? laterWords(it, s, st, org, true) : undefined;
  const doc = rowDoc(st, it);
  const day = (iso: string | undefined) => b(fmtDate(iso, "en"), fmtDate(iso, "ar"));

  // how whoever owes it gets it, before it reaches the file: as "you" (the reader owes it) and as a third person
  const group = originGroup(s.origin.country);
  const v = (youEn: string, youAr: string, theyEn: string, theyAr: string) => ({ you: b(youEn, youAr), they: b(theyEn, theyAr) });
  const against = deliveredAgainst(s, st), againstYou = deliveredAgainst(s, st, true);
  const agentName = agentOf(st, s);
  const issuer = it.owner === s.agent;
  // the goods on board a day or more ago (the file's ship date): what follows their loading is no longer to come
  const loaded = departurePassed(s.etd, now);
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
    // (one list with "and submit it" after it: "insures the goods, gets the certificate and submits it", never
    // "… and sends the certificate and submits it"; manual run 13, M147)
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
    ? v("issue the eBL in Sila once the goods are on board", "أصدروا سند الشحن الإلكتروني في صلة بعد شحن البضاعة على متن السفينة", "issues the eBL in Sila once the goods are on board", "يصدر سند الشحن الإلكتروني في صلة بعد شحن البضاعة على متن السفينة")
    // (who carries by the file's carriage, mode-words.ts carrier: a chartered vessel's shipowner, never a line)
    : { you: renderBi(msg("sheet.nameCarrierEbl", { you: { key: "yes" }, carrier: { text: modeTerms(s).carrier } })), they: renderBi(msg("sheet.nameCarrierEbl", { you: { key: "no" }, carrier: { text: modeTerms(s).carrier } })) };
  // (what follows getting it: submitting it, except an eBL, issued in Sila)
  const submit = { key: eblHere ? "no" : "yes" };
  const how = GETS[it.type] ?? (isApproval(it.type) ? v(`get it from ${agency.en}`, `احصلوا عليه من ${agency.ar}`, `gets it from ${agency.en}`, `يحصل عليه من ${agency.ar}`) : v("get it", "احصلوا عليه", "provides it", "يقدّمه"));
  // what the reader does, getting it and then submitting it (an eBL is issued in Sila: nothing to submit)
  const youDo = fragment(msg("sheet.youDo", { act: { text: how.you }, submit }));
  // who uses it next, and for what
  const declares = { msg: msg("sheetWords.sheetWords.1", { you: { key: brokerIsMe ? "yes" : "no" }, brokerName: { org: s.broker ?? "", or: msg("part.broker") } }) };
  const agentV = agentIs(st, s);
  const uses: Partial<Record<string, Bi>> = {
    // a sea waybill or a bill surrendered at origin is never handed in: the agent releases on the consignee's identity or
    // the origin office's word
    // (to the agent the file names, or the one its bill makes it: the forwarder's at the port under its house bill, run I)
    BL: eblHere ? renderBi(msg("sheetWords.sheetWords.2", { doc: { docType: "DO" }, agentIs: agentV }), { st })
      : s.billKind === "swb" || telexRelease(s) ? renderBi(msg("sheetWords.sheetWords.3", { doc: { docType: "DO" }, agentIs: agentV, against: { msg: deliveredAgainstSaid(s, st) } }), { st, s })
      : brokerIsMe ? renderBi(msg("sheetWords.sheetWords.4", { doc: { docType: "DO" }, agentIs: agentV }), { st }) : fragment(msg("sheetWords.sheetWords.5", { doc: { docType: "DO" }, brokerName: { org: s.broker ?? "", or: msg("part.broker") }, agentIs: agentV }), { st }),
    EBL: renderBi(msg("sheetWords.sheetWords.2", { doc: { docType: "DO" }, agentIs: agentV }), { st }),
    DO: fragment(msg("sheetWords.sheetWords.7", { declares, arrivalAt: { text: modeTerms(s).arrivalAt } }), { st }),
    CMR: b("Presented at the border post when the truck arrives", "يُقدَّم في المنفذ البري عند وصول الشاحنة"),
    PRE: b("The truck clears the border without waiting", "تعبر الشاحنة المنفذ دون انتظار"),
    LC: b("The bank examines the supplier's documents against it before paying", "يفحص البنك مستندات المورد مقابله قبل الدفع"),
    // (payment records are the sale's, not the declaration's: B4, 8 November, an MT103 read "the broker declares with it")
    SETTLE: org === s.exporter ? b("You trace the payment with it, and ship once the money is in", "تتتبّعون الدفعة بموجبه، وتشحنون بعد وصول المبلغ")
      : fragment(msg("sheetWords.sheetWords.8", { sup: { org: s.exporter, or: msg("part.supplier") } }), { st }),
    PROFORMA: s.payment === "lc" ? b("The bank issues the credit against it", "يصدر البنك الاعتماد بموجبها")
      : s.payment === "advance" ? fragment(msg("sheetWords.sheetWords.29", { isImporter: { key: isImporter ? "yes" : "no" }, impName0: { org: s.importer, or: msg("part.importer") } }), { st })
      : b("The commercial invoice follows it when the goods ship", "تتبعها الفاتورة التجارية عند الشحن"),
    KTIR: fragment(msg("sheetWords.sheetWords.9", { declares }), { st }),
  };
  const use = uses[it.type] ?? renderBi(declares.msg, { st });

  // the broker's appointment is never uploaded: the importer signs it in Sila once per broker, and it covers every
  // shipment the importer gives that broker, who accepts each (the owner, 7 November)
  const appoint = it.type === "MANDATE" ? appointStage(st, s) : undefined;
  const named = s.broker ?? brokerAwaited(s);
  const mandate = named ? st.mandates.find((m) => m.importer === s.importer && m.broker === named && m.state !== "ended") : undefined;
  // signed: the copy on the file is dated as the appointment was; one asked and not answered yet, as it was signed
  const signedOn = doc?.date ?? (mandate?.state === "active" || mandate?.state === "requested" ? mandate.signed?.at ?? mandate.from : undefined);
  const appointSteps: { text: Bi; when?: Bi; state: SheetStepState }[] = [
    { text: isImporter ? b("You appoint the broker in Sila, once: it covers every shipment you give it", "تفوّضون المخلّص في صلة مرة واحدة، ويغطّي التفويض كل شحنة تسلّمونها له") : fragment(msg("sheetWords.sheetWords.10", { impName: { org: s.importer, or: msg("part.importer") } }), { st }),
      when: signedOn ? day(signedOn) : undefined, state: signedOn ? "done" : appoint === "invited" ? "next" : "now" },
    // the broker accepts each shipment
    ...(appoint === "in" ? [] : [{ text: named ? fragment(msg("sheetWords.sheetWords.11", { bName: { org: named ?? "", or: msg("part.broker") } }), { st }) : b("The broker accepts this shipment", "يقبل المخلّص هذه الشحنة"), state: appoint === "asked" ? "now" as const : "next" as const }]),
    { text: named ? fragment(msg("sheetWords.sheetWords.1", { you: { key: brokerIsMe ? "yes" : "no" }, brokerName: { org: named ?? "", or: msg("part.broker") } }), { st }) : b("The broker declares with it in the customs system", "يقدّم المخلّص البيان بموجبه في النظام الجمركي"), state: isDeclared(s) ? "done" : "next" },
  ];
  const appointNow = appoint === "in" ? renderBi(msg("sheetWords.sheetWords.13", { signedOn: { date: signedOn }, bName: { org: named ?? "", or: msg("part.broker") } }), { st })
    : appoint === "asked" ? mandate?.state === "requested"
      ? renderBi(msg("sheet.appoint.signedWaiting", { on: { date: signedOn }, broker: { org: named ?? "", or: msg("part.broker") }, told: { key: isImporter ? "yes" : "no" } }), { st })
      : renderBi(msg("sheet.appoint.waiting", { broker: { org: named ?? "", or: msg("part.broker") }, told: { key: isImporter ? "yes" : "no" } }), { st })
    : appoint === "sign" ? isImporter ? renderBi(msg("sheetWords.sheetWords.14", { bName: { org: named ?? "", or: msg("part.broker"), owns: true } }), { st })
      : renderBi(msg("sheetWords.sheetWords.15", { impName: { org: s.importer, or: msg("part.importer") }, bName: { org: named ?? "", or: msg("part.broker"), owns: true } }), { st })
    : appoint === "invited" ? renderBi(msg("sheetWords.sheetWords.26", { isImporter: { key: isImporter ? "yes" : "no" }, bName: { org: named ?? "", or: msg("part.broker") } }), { st })
    : isImporter ? b("Your step: choose your broker. One you appointed takes it without a new signature; one new to you, you appoint in Sila as you choose it. There is nothing to upload.", "خطوتكم: اختاروا مخلّصكم. يتسلّمها مخلّص فوّضتموه دون توقيع جديد، ومخلّص جديد عليكم تفوّضونه في صلة عند اختياره، دون رفع أي مستند.")
      : renderBi(msg("sheetWords.sheetWords.16", { impName: { org: s.importer, or: msg("part.importer") } }), { st });

  // a document asked beyond the checklist is neither checked against the file nor declared with: Sila can't tell what it
  // is for (the owner, 9 November). It reaches whoever asked for it, who shares it where it is needed
  const asker = isAsk(it) ? (it.asker === org ? undefined : st.orgs[it.asker ?? ""]?.short ?? b("", "")) : null;
  const askedUse: Bi = asker ? fragment(msg("sheetWords.sheetWords.17", { asker: { org: it.asker ?? "" } }), { st })
    : b("You receive it and share it where it is needed", "تتسلّمونه وتشاركونه حيث يلزم");
  const steps: { text: Bi; when?: Bi; state: SheetStepState }[] = appoint ? appointSteps : [
    {
      text: it.fromPapers ? b("Attached from company papers", "أُرفقت من أوراق الشركة") : mine ? renderBi(msg("sheet.step.you", { youDo: { text: youDo } })) : renderBi(msg("sheet.step.they", { owner: { text: ownerName }, act: { text: how.they }, submit })),
      when: doc ? day(doc.at) : later && after ? after : later && from ? fragment(msg("regulation.triggerText.2", { from: { date: from } }))
        : shippedByWords(it, dueOf(it), isOverdue(it, now)) ? fragment(shippedByWords(it, dueOf(it), isOverdue(it, now))!)
        : dueOf(it) && isOverdue(it, now) ? fragment(msg("sheet.wasDue", { dueAt: { date: dueOf(it) } })) : dueOf(it) ? fragment(msg("lead.planOf.785", { dueAt: { date: dueOf(it) } })) : undefined,
      state: doc ? "done" : later ? "next" : "now",
    },
    {
      text: sentBack(it) ? renderBi(msg("sheet.step.returned", { mine: { key: mine ? "yes" : "no" }, owner: { text: ownerName } })) : asker !== null ? askedUse : b("Checked against the rest of the file", "يُفحص مقابل بقية الملف"),
      state: rowChecked(it) ? "done" : awaitsConfirm(it) ? "now" : sentBack(it) ? "problem" : "next",
    },
    ...(asker !== null ? [] : [{ text: use, state: (isDeclared(s) ? "done" : "next") as SheetStepState }]),
  ];

  // the deadline, once the file's dates give it one
  const due = { date: dueOf(it) };
  // what happens now, for the person reading; closed, only when it came (or what's left to confirm)
  const fem = arFem(it.label.ar);
  const nowText: Bi | undefined = appoint ? appointNow : !open
    // (the verb agrees with the document's Arabic name: «الفاتورة التجارية · أُرسلت»)
    ? (awaitsConfirm(it) ? renderBi(msg("sheet.sent", { fem: { key: fem ? "yes" : "no" }, on: { date: doc?.at }, confirm: { key: "yes" } })) : doc ? (doc.version > 1 ? renderBi(msg("sheetWords.sheetWords.27", { fem: { key: fem ? "yes" : "no" }, at: { date: doc.at } })) : renderBi(msg("sheet.sent", { fem: { key: fem ? "yes" : "no" }, on: { date: doc.at }, confirm: { key: "no" } }))) : undefined)
    : mine
      ? sentBack(it) ? reusedHere(s, it) ? b("Returned to you: it is on another file. Send the one issued for this shipment.", "أُعيد إليكم لأنه في ملف آخر. أرسلوا المستند الصادر لهذه الشحنة.") : b("Returned to you. Send a corrected version.", "أُعيد إليكم. أرسلوا نسخة مصحّحة.")
        : later && after ? renderBi(msg("sheetWords.sheetWords.20", { after: { text: after }, youDo: { text: youDo }, due }))
        : later ? renderBi(msg("sheet.yourStepFrom", { from: { date: from ?? dueOf(it) }, youDo: { text: youDo } }))
          : dueOf(it) && isOverdue(it, now) ? renderBi(msg("sheet.yourStepDue", { act: { text: youDo }, dueAt: { date: dueOf(it) } }))
          : renderBi(msg("sheetWords.sheetWords.21", { youDo: { text: youDo }, due }))
      : sentBack(it) ? renderBi(msg("sheetWords.sheetWords.22", { ownerName: { org: it.owner } }), { st })
        : later ? renderBi(msg("sheet.theySubmitLater", { owner: { text: ownerName }, when: { key: after ? "after" : from ? "from" : dueOf(it) ? "by" : "none" }, after: { text: after ?? b("", "") }, from: { date: from }, due }))
          : isOverdue(it, now) ? renderBi(msg("sheetWords.sheetWords.23", { ownerName: { org: it.owner }, dueAt: { date: dueOf(it) ?? "" } }), { st })
            : renderBi(msg("sheetWords.sheetWords.28", { ownerName: { org: it.owner }, dueAt: { date: dueOf(it) ?? "" }, dueAt2: { key: dueOf(it) ? "yes" : "no" } }), { st });
  // the appointment's line to the importer: signed once it is, waiting on the broker's acceptance as much as after it
  // (a first-time run read "Yours to sign" over "Signed 7 Nov 2026. Waiting for … to accept it", 7 November)
  const appointLine = appoint ? (open && appoint === "choose" ? b("Yours: choose the broker", "عليكم اختيار المخلّص") : open && appoint !== "asked" ? b("Yours to sign", "عليكم توقيعه") : b("Signed by you", "وقّعتموه")) : undefined;
  return {
    appoint, appointLine, later, steps, now: nowText,
    remind: renderBi(msg("sheetWords.sheetWords.24", { ownerName: { org: it.owner } }), { st }),
    // the delivery order still to come, to the importer or its broker: they ask the agent at arrival for it, or another
    // in place of the one asked (the line abroad, by default, until its agent at the port is named: the broker had no
    // way to name it, 9 November)
    askAgent: it.type === "DO" && open && !docIn(it) && canAskForOrder(s, a)
      ? it.owner === s.agent ? b("Ask another agent for it", "اطلبوه من وكيل آخر") : renderBi(msg("sheetWords.sheetWords.25", { agentName: { org: "", or: agentPartOf(st, s) } }), { st })
      : undefined,
  };
}
