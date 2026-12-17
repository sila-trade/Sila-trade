import { msg, renderBi } from "./msg";
import type { Bi } from "../i18n";
import type { Shipment } from "./types";
import { VESSEL_VOYAGE } from "./mode-words";
import { DOC } from "./catalog";
import { CONTACT } from "./home";
import { LIVE_UI } from "./live-ui";
import { billIssuedOnce, billStage, draftBill } from "./bills";
import { declinedLinkWords, linkDoneWords, takenBackWords, withdrawnWords } from "./link-words";

// The fixed words of a party's page on a file (party-screen.tsx and its forms), said here once: the screen holds none of
// its own (the owner's consolidation plan, step 2). What depends on the file is a function of it.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const PARTY_UI = {
  // a link that opens no file: why, and what follows
  fail: {
    suspended: b("Your company's account is suspended", "حساب شركتكم معلّق"),
    suspendedSub: renderBi(msg("partyWords.PARTY_UI.1", { cONTACT: { code: `${CONTACT}` } })),
    cancelled: b("This shipment was cancelled", "أُلغيت هذه الشحنة"),
    cancelledSub: b("Nothing more is needed from you for it.", "لا شيء مطلوب منكم بعد الآن لهذه الشحنة."),
    closed: b("This link no longer works", "لم يعد هذا الرابط يعمل"),
    closedSub: b("You are no longer on this shipment, or its exchange space has closed.", "لم تعودوا طرفاً في هذه الشحنة، أو أُغلقت مساحة التبادل."),
    invalid: b("This link is not valid", "هذا الرابط غير صالح"),
    invalidSub: b("It may have expired or already been used.", "ربما انتهت صلاحيته أو استُخدم."),
  },
  // working from an account instead of a link
  account: {
    checkEmail: b("Check your e-mail", "تحققوا من بريدكم"),
    sentAgain: b("Sent again.", "أُرسل مرة أخرى."),
    sendAgain: b("Send the e-mail again", "أرسلوا البريد مرة أخرى"),
    setUp: b("Your Sila account is set up", "حسابكم في صلة جاهز"),
    create: b("Create my account", "إنشاء حسابي"),
    register: b("Register", "سجّلوا"),
  },
  newVersion: b("New version", "إصدار جديد"),
  dates: {
    shipped: b("Shipped", "الشحن"), ships: b("Ships", "الشحن"), newShip: b("New ship date", "موعد الشحن الجديد"),
    arrived: b("Arrived", "الوصول"), arrives: b("Arrives", "الوصول"), newArrival: b("New arrival date", "موعد الوصول الجديد"),
  },
  originals: {
    courier: b("Courier", "شركة البريد"), tracking: b("Tracking number", "رقم التتبع"), truck: b("Truck or consignment note (optional)", "الشاحنة أو إشعار الشحن (اختياري)"),
    record: b("Record sending them", "سجّلوا الإرسال"), recordTelex: b("Record the telex release", "سجّلوا الإفراج البرقي"), telex: b("Released by telex", "إفراج برقي"),
  },
  draft: {
    whatChange: b("What should change", "ما الذي يجب تعديله"), send: b("Send to the issuer", "أرسلوا إلى المُصدِر"),
    approve: b("Approve the draft", "اعتمدوا المسودة"), ask: b("Ask for a change", "اطلبوا تعديلاً"),
  },
  whoSends: {
    who: b("Who sends it?", "من يرسله؟"), forwarder: b("Your forwarder", "وكيل شحنكم"), yourselves: b("Or upload it yourselves.", "أو ارفعوه بأنفسكم."),
    fwdName: b("Forwarder's company name", "اسم شركة وكيل الشحن"),
  },
  ebl: {
    view: b("View the eBL", "اعرضوا سند الشحن الإلكتروني"), number: DOC.EBL.short, vessel: VESSEL_VOYAGE, containers: b("Containers", "الحاويات"),
    packages: b("Packages · gross weight", "الطرود · الوزن القائم"), consignee: b("Consignee", "المرسل إليه"), deliverTo: b("Deliver to", "التسليم إلى"),
  },
  sheet: { mustShow: b("It must show", "يجب أن يتضمن"), whoIssues: b("Who issues it", "من يصدره"), where: b("Where", "أين") },
} as const;

/** The issuer's way into the eBL, and where it stands: started, with the shipper, approved, or being amended. */
export function blActionWords(s: Pick<Shipment, "bl">): { checking?: Bi; label: Bi } {
  const state = billStage(s);
  if (state === "checking") return { checking: b("With the shipper to check", "لدى الشاحن للمراجعة"), label: b("", "") };
  return {
    // (the draft comes first, checked by the shipper: the lead's own words, "Draft the eBL in Sila")
    label: !draftBill(s) ? b("Draft the eBL in Sila", "أعدّوا سند الشحن الإلكتروني في صلة")
      : billIssuedOnce(s) ? (state === "changes" ? b("Make the change", "أجروا التعديل") : b("Amend it", "عدّلوها"))
      : state === "approved" ? b("Issue it", "أصدروها") : state === "changes" ? b("Make the change", "أجروا التعديل") : b("Continue", "تابعوا"),
  };
}

export const HAND_OVER_UI = {
  allOfThemAndAny: b("All of them, and any asked of you later", "كلها، وما يُطلب منكم لاحقاً"),
  anotherForwarderOrAgent: b("Another forwarder or agent", "وكيل شحن أو وكيل آخر"),
  companyName: b("Company name", "اسم الشركة"),
  handThemOver: b("Hand them over", "سلّموها"),
  itSendsThemForYou: b("It sends them for you, as you give them to it. They stay your documents. You can take them back.", "ترسلها عنكم كما تسلّمونها إليها، وتبقى مستنداتكم. ويمكنكم استعادتها."),
  letItSendThem: b("Let it send them", "دعوها ترسلها"),
  onlySome: b("Only some", "بعضها فقط"),
  tickSome: b("Tick the documents it sends.", "حدّدوا المستندات التي ترسلها."),
  takeThemBack: b("Take them back", "استعيدوها"),
  to: b("To", "إلى"),
  toWhichCompany: b("To which company", "إلى أي شركة"),
} as const;

/** Why a link opened nothing, as every link page says it (the request page, the bank-set page: audit CR3-017): a
 * suspended company, a cancelled shipment with who cancelled it and why, a link done, withdrawn, declined, taken back
 * or closed; nothing for a failure that is none of these. */
export function linkFailedWords(failed: string | false | undefined, why?: Bi): { title: Bi; sub: Bi } | null {
  switch (failed) {
    case "company_suspended": return { title: PARTY_UI.fail.suspended, sub: PARTY_UI.fail.suspendedSub };
    case "file_cancelled": return { title: PARTY_UI.fail.cancelled, sub: why ?? PARTY_UI.fail.cancelledSub };
    case "link_done": return linkDoneWords();
    case "link_withdrawn": return withdrawnWords();
    case "link_declined": return declinedLinkWords();
    case "link_taken_back": return takenBackWords();
    case "link_closed": return { title: PARTY_UI.fail.closed, sub: PARTY_UI.fail.closedSub };
    case "link_incomplete": return { title: PARTY_UI.fail.invalid, sub: LIVE_UI.linkIncomplete };
    // (any other failure the link met: said too, never a page left loading)
    default: return failed ? { title: PARTY_UI.fail.invalid, sub: PARTY_UI.fail.invalidSub } : null;
  }
}
