import type { Bi } from "../i18n";
import { fmtDate, fmtNum } from "../format";
import { readField } from "./catalog";
import type { Doc, State } from "./types";

// What a document says of itself on its page (paper.tsx): who signed it and where, how it reached the file, its version,
// what Sila waits for its sender to confirm, and its figures, as functions of the document (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A document's details beside it (paper.tsx DocModal), and its signature at the foot of the page. `elsewhere`: an eBL that
 * came from another platform, its issuer signed there. */
export function docDetailsWords(st: Pick<State, "orgs" | "docs" | "people">, doc: Doc, elsewhere = false) {
  const from = st.orgs[doc.submittedBy]?.short ?? b("", ""), issuer = (doc.addedFor && st.orgs[doc.addedFor]?.short) || b("its issuer", "مُصدره");
  const prev = doc.supersedes ? st.docs[doc.supersedes] : undefined, low = doc.lowConfidence, person = st.people[doc.person];
  // (a contact known only by its e-mail is named by the name it signs with: until then, its company)
  const signer = person && !person.unnamed ? person.name : st.orgs[doc.submittedBy]?.name ?? person?.name ?? b("—", "—");
  return {
    signedBy: doc.ebl ? b(`Its parties, on ${doc.ebl.platform.en}`, `أطرافها، على ${doc.ebl.platform.ar}`) : undefined,
    arrived: doc.addedFor ? b(`From ${issuer.en}, received outside Sila. Added by ${from.en}, not signed by ${issuer.en}`, `من ${issuer.ar}، استُلم خارج صلة، أضافه ${from.ar} دون توقيع ${issuer.ar}`)
      : doc.ebl ? (doc.ebl.steps[0]?.kind === "issued" ? b("Issued in Sila by the carrier, as an eBL", "أصدره الناقل في صلة سندَ شحن إلكترونياً") : b(`Transferred to Sila as an eBL from ${doc.ebl.platform.en}`, `نُقل إلى صلة سندَ شحن إلكترونياً من ${doc.ebl.platform.ar}`))
      : doc.source === "papers" ? b("From company papers", "من أوراق الشركة") : doc.source === "link" ? b("Request link (sender not yet a member)", "رابط طلب (المرسل ليس عضواً بعد)") : b("Inside Sila, from a verified account", "داخل صلة من حساب موثّق"),
    version: prev ? b(`v${doc.version}, replaces v${prev.version}`, `الإصدار ${doc.version}، يحل محل الإصدار ${prev.version}`) : b(`v${doc.version}`, `v${doc.version}`),
    // only the sender confirms or corrects what Sila read with low confidence (research/21_AI_SCOPE.md)
    waiting: low ? b(`Waiting for ${from.en} to confirm the ${readField(low.field).en} (read as "${low.read}", ${low.confidence}% sure).`, `بانتظار تأكيد ${from.ar} ${readField(low.field).ar} (قُرئ «${low.read}» بثقة ${low.confidence}%).`) : undefined,
    signature: elsewhere && doc.ebl ? b(`Issued on ${doc.ebl.platform.en}`, `صدرت على ${doc.ebl.platform.ar}`) : b(`Signed and sent by ${signer.en}`, `وقّعه وأرسله ${signer.ar}`),
  };
}

/** A packing list's figures, each kept whole on a line: packages, net and gross weight. */
export const weightsWords = (pk: number, net: number, gross: number): Bi[] => [
  b(`${fmtNum(pk, "en")} packages`, `الطرود ${fmtNum(pk, "ar")}`), b(`net ${fmtNum(net, "en")} kg`, `الصافي ${fmtNum(net, "ar")} كغ`), b(`gross ${fmtNum(gross, "en")} kg`, `القائم ${fmtNum(gross, "ar")} كغ`)];
/** What an appointment of a broker is for: one shipment, or every shipment until a day. */
export const mandateForWords = (doc: Pick<Doc, "shipment" | "validUntil">): Bi | undefined => (doc.shipment ? b(`Shipment ${doc.shipment}`, `الشحنة ${doc.shipment}`) : doc.validUntil ? b(`Until ${fmtDate(doc.validUntil, "en")}`, `حتى ${fmtDate(doc.validUntil, "ar")}`) : undefined);
/** A certificate of origin's line: the origin it certifies. */
export const originWords = (origin?: string): Bi => b(`Origin ${origin ?? ""}`, `المنشأ ${origin ?? ""}`);
/** Where a document is verified by its number. */
export const verifyAtWords = (host: string): Bi => b(`Verify at ${host}`, `تحققوا عبر ${host}`);

/** Where a credit's latest amendment stands with the beneficiary (`you`, when it is the one reading): until accepted, the
 * credit stands as it was (UCP 600, Art. 10). */
export function amendmentNote(d: Doc | undefined, you = false): Bi | undefined {
  const am = d?.type === "LC" ? d.amendment : undefined;
  if (!am) return undefined;
  if (am.state === "pending") return you ? { en: `Amendment ${am.no} waits for your answer`, ar: `التعديل ${am.no} بانتظار ردكم` } : { en: `Amendment ${am.no} with the beneficiary to accept or reject`, ar: `التعديل ${am.no} لدى المستفيد ليقبله أو يرفضه` };
  const on = am.at ? { en: ` on ${fmtDate(am.at, "en")}`, ar: ` في ${fmtDate(am.at, "ar")}` } : { en: "", ar: "" };
  if (am.state === "accepted") return you ? { en: `You accepted amendment ${am.no}${on.en}`, ar: `قبلتم التعديل ${am.no}${on.ar}` } : { en: `Amendment ${am.no} accepted by the beneficiary${on.en}`, ar: `قبل المستفيد التعديل ${am.no}${on.ar}` };
  return you ? { en: `You rejected amendment ${am.no}${on.en}; the credit stands as it was`, ar: `رفضتم التعديل ${am.no}${on.ar}، ويبقى الاعتماد كما كان` }
    : { en: `Amendment ${am.no} rejected by the beneficiary${on.en}; the credit stands as it was`, ar: `رفض المستفيد التعديل ${am.no}${on.ar}، ويبقى الاعتماد كما كان` };
}
