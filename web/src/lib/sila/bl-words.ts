import { countOf } from "./msg";
import type { Bi } from "../i18n";
import { fmtDate } from "../format";
import { billOn } from "./catalog";
import { eblReady } from "./kyb";
import type { BlKind, Shipment, State } from "./types";

// What the carrier's screen for the bill prepared in Sila says (bl-screen.tsx): where the draft stands with the shipper,
// how it is issued, and what the eBL needs first, as functions of the file and of the issuer reading it (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** A bill's form by name: an eBL to order, or a straight one made out to its consignee (passed on by hand-over, never by
 * endorsement), a sea waybill, or a paper bill. */
export const blKindName = (k: BlKind, toOrder = true): Bi => (k === "ebl" ? (toOrder ? b("eBL to order", "سند شحن إلكتروني لأمر") : b("Straight eBL", "سند شحن إلكتروني اسمي"))
  : k === "swb" ? b("Sea waybill", "مستند الشحن البحري غير القابل للتداول") : b("Paper bill of lading", "سند شحن ورقي"));

const PAID: Record<string, Bi> = {
  advance: b("paid in advance", "مدفوعة مقدماً"), open: b("paid on open account", "تُدفع بحساب مفتوح"), cad: b("paid on a documentary collection", "تُدفع بتحصيل مستندي"),
  lc: b("paid by letter of credit", "تُدفع باعتماد مستندي"), ncv: b("of no commercial value", "بدون قيمة تجارية"),
};

/** The issuer's screen for the bill before its form is started (no bill on the file yet): its title. */
export function blStartWords(st: Pick<State, "orgs">, s: Shipment): Bi {
  const seller = short(st, s.exporter);
  return b(`Issue the ${billOn(s).en} for ${seller.en}`, `أصدروا ${billOn(s).ar} لـ${seller.ar}`);
}

/** The issuer's screen for the bill once its form is started: where the draft stands, and its acts. */
export function blIssueWords(st: Pick<State, "orgs" | "docs">, s: Shipment & { bl: NonNullable<Shipment["bl"]> }, org: string) {
  const bl = s.bl, shipper = short(st, bl.shipper);
  // (its first holder: the shipper it is issued to, a straight eBL's too)
  const holder = bl.shipper;
  const amending = !!bl.doc && bl.state === "draft";
  // (who asked for the amendment: the eBL's holder now, by name)
  const asker = bl.doc ? st.orgs[st.docs[bl.doc]?.ebl?.holder ?? ""]?.short : undefined;
  const lastNote = bl.notes[bl.notes.length - 1], issued = bl.doc ? st.docs[bl.doc] : undefined;
  const holderNow = issued?.ebl ? short(st, issued.ebl.holder) : undefined;
  const issuedAs = { ebl: bl.toOrder ? "as an eBL to order" : "as a straight eBL", swb: "as a sea waybill", paper: "on paper" }[bl.kind ?? "ebl"];
  return {
    // the eBL passes only between verified companies: its issuer, and the shipper it is issued to
    eblBlocked: !eblReady(st, org) ? b("Sila is still verifying your company", "ما زالت صلة تتحقق من شركتكم")
      : holder && !eblReady(st, holder) ? b(`${short(st, holder).en} isn't verified on Sila yet`, `${short(st, holder).ar} غير موثّقة في صلة بعد`) : undefined,
    status: bl.state === "checking" ? b(`With ${shipper.en} to check. You'll get an e-mail when it answers.`, `لدى ${shipper.ar} للمراجعة، ويصلكم بريد عند ردّه.`)
      : bl.state === "changes" ? b(`${shipper.en} asked for a change${lastNote ? `: "${lastNote.text}"` : ""}. Edit and send it again.`, `طلب ${shipper.ar} تعديلاً${lastNote ? `: «${lastNote.text}»` : ""}. عدّلوها وأرسلوها مجدداً.`)
      : bl.state === "approved" ? b(`${shipper.en} approved the draft. Choose how to issue it.`, `اعتمد ${shipper.ar} المسودة. اختاروا طريقة الإصدار.`)
      : bl.state === "issued" ? b(`Issued ${issuedAs} on ${fmtDate(issued?.at ?? "", "en")}.${holderNow ? (issued!.ebl!.state === "surrendered" ? ` Surrendered to ${holderNow.en} for delivery.` : ` Held by ${holderNow.en}.`) : ""}`,
        `صدر ${blKindName(bl.kind ?? "ebl", bl.toOrder).ar} في ${fmtDate(issued?.at ?? "", "ar")}.${holderNow ? (issued!.ebl!.state === "surrendered" ? ` وسُلّم إلى ${holderNow.ar} لاستلام البضاعة.` : ` وهو لدى ${holderNow.ar}.`) : ""}`)
      : amending ? b(`${asker?.en ?? "The holder"} asked for this change${bl.amend ? `: "${bl.amend.text.replace(/[.\s]+$/, "")}."` : "."} Make it below and reissue the eBL as version ${bl.version + 1}, or decline it and say why.`, `طلب ${asker?.ar ?? "الحامل"} هذا التعديل${bl.amend ? `: «${bl.amend.text.replace(/[.\s]+$/, "")}».` : "."} أجروه أدناه وأعيدوا إصدار السند بالإصدار ${bl.version + 1}، أو اعتذروا عنه مع ذكر السبب.`)
      : b(`Draft${bl.source === "pdf" ? ", read from your PDF" : ""}. Check it, add the vessel, containers and seals, then send it to ${shipper.en} to check.`, `مسودة${bl.source === "pdf" ? " مقروءة من ملفكم" : ""}. راجعوها وأضيفوا السفينة والحاويات والأختام ثم أرسلوها إلى ${shipper.ar} للمراجعة.`),
    amendTitle: b(`Amend the ${billOn(s).en}`, `عدّلوا ${billOn(s).ar}`),
    early: b(`Issue without waiting for ${shipper.en}`, `أصدروه دون انتظار ${shipper.ar}`),
    // the form the deal suggests, when the file doesn't record one agreed
    suggested: (pay: string | undefined, kind: BlKind) => (pay && PAID[pay] ? b(`Suggested for goods ${PAID[pay].en}: ${blKindName(kind, bl.toOrder).en}.`, `المقترح لبضاعة ${PAID[pay].ar}: ${blKindName(kind, bl.toOrder).ar}.`) : undefined),
    // the day the goods actually went on board: the bill is issued once they are (UCP 600 Art. 20(a)(ii))
    onBoard: (day: string) => b(`The goods go on board on ${fmtDate(day, "en")}. The bill is issued once they are.`, `تُشحن البضاعة في ${fmtDate(day, "ar")}. ويصدر سند الشحن بعد شحنها.`),
    reissue: b(`Reissue as version ${bl.version + 1}`, `أعيدوا إصدارها (الإصدار ${bl.version + 1})`),
    send: b(`Send to ${shipper.en} to check`, `أرسلوها إلى ${shipper.ar} للمراجعة`),
    signTitle: (kind: BlKind) => (amending ? b(`Reissue ${bl.number} as version ${bl.version + 1}`, `إعادة إصدار ${bl.number} (الإصدار ${bl.version + 1})`) : b(`Issue ${bl.number}: ${blKindName(kind, bl.toOrder).en}`, `إصدار ${bl.number}: ${blKindName(kind, bl.toOrder).ar}`)),
    notApproved: b(`Not approved by ${shipper.en}`, `لم يعتمدها ${shipper.ar}`),
  };
}

// The bill as the carrier drafts and shows it (bill.tsx): its version, totals, originals and the clause it carries.
const COUNT = { en: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"], ar: ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"] };
/** A bill's version, past the first. */
export const billVersionWords = (v: number): Bi => b(`Version ${v}`, `الإصدار ${v}`);
/** The packages the bill covers, in total (the figure as the bill prints it). */
export const packagesWords = (n: number): Bi => countOf("package", n);
/** The originals of a paper bill, in words and figures as bills state them ("Three (3)"). */
export const originalsWords = (n: number): Bi => b(`${COUNT.en[n - 1] ?? n} (${n})`, `${COUNT.ar[n - 1] ?? n} (${n})`);
/** The clause an eBL carries: issued in Sila under its rulebook, not valid on paper unless the carrier switches it. */
export const eblClauseWords = (version: string): Bi => b(`Issued electronically in Sila under Sila's eBL Rulebook, version ${version}. Not valid on paper unless switched to paper by the carrier.`, `صدر إلكترونياً في صلة وفق قواعد صلة لسند الشحن الإلكتروني، الإصدار ${version}، ولا يصح ورقياً ما لم يحوّله الناقل.`);
/** A bill made out to the shipper's order (its short name). */
export const shipperOrderWords = (shipper: Bi): Bi => b(`To the shipper's order (${shipper.en})`, `لأمر الشاحن (${shipper.ar})`);
/** Freight as the terms set it: prepaid where the seller pays the carriage, else as the terms say. */
export const freightByTermsWords = (incoterm: string, sellerPays: boolean): Bi => sellerPays
  ? b(`Under ${incoterm} the seller pays the carriage: freight prepaid`, `بموجب ${incoterm} يدفع البائع أجرة النقل: الأجرة مدفوعة مسبقاً`)
  : b(`From the terms: ${incoterm}`, `من شرط التسليم: ${incoterm}`);
