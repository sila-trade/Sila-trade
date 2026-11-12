import type { Bi } from "../i18n";
import { advanceWords } from "./acts-words";
import { creditOf } from "./bank";
import { collectionTermsWords } from "./bank-words";
import { shipped, verifyAsk } from "./engine";
import { KYB_NAME, KYB_STATUS, kybKeysOf, kybStatus, verifyOfferWords } from "./kyb";
import { eblRegisterWords } from "./link-words";
import { givenOnWords } from "./screening-words";
import { advanceCard } from "./own-cards";
import { type Actor, canConfirmPayment, canSetCollectionTerms, messageable, verifiedAsSupplier } from "./policy";
import type { Org, Shipment, State } from "./types";

// A party's page cards (party-screen.tsx and its parts) that say where the file stands, as one reader sees them. The
// screens lay them out with their forms and decide nothing; the walks read the same with the page (file-page.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Paid in advance (advance-payment.tsx): the importer's "I have paid", or the seller's confirm that the money arrived,
 * where the step leading the page isn't already the payment (`inStep`). */
export function partyAdvanceCard(st: State, s: Shipment, a: Actor, inStep: boolean): { title?: Bi; line: Bi; ask?: Bi } | undefined {
  if (s.payment !== "advance") return undefined;
  if (a.org === s.importer) return advanceCard(st, s, a, inStep);
  if (a.org !== s.exporter) return undefined;
  const w = advanceWords(st, s);
  // (once confirmed, one line)
  if (s.advanceReceived) return { line: w.confirmed! };
  if (!canConfirmPayment(st, s, a) || inStep) return undefined;
  const sent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc);
  // (the importer pays against the proforma: until it is in, that is what the seller sends first)
  if (!sent && s.checklist.some((i) => i.rule === "P-PROFORMA" && !i.doc)) return undefined;
  return { title: w.title, line: w.where, ask: w.askReceived };
}
export type PartyAdvanceCard = NonNullable<ReturnType<typeof partyAdvanceCard>>;

/** How the goods travel, the supplier's to change before they ship (party-screen.tsx CarriageLine): in containers or in
 * bulk on a chartered vessel by sea, by road or under one multimodal bill from origin. */
export function carriageCard(st: State, s: Shipment) {
  const sea = s.mode === "sea" && (s.billKind ?? "paper") === "paper";
  if (shipped(s) || (s.payment === "lc" && creditOf(st, s)) || (!sea && s.mode !== "land")) return undefined;
  const [now, ask, then, next]: [Bi, Bi, Bi | undefined, { bulk?: boolean; multimodal?: boolean }] = sea
    ? s.bulk ? [b("In bulk on a chartered vessel, under a charter party bill of lading.", "سائبة على سفينة مستأجرة، بسند شحن صادر بموجب مشارطة إيجار."), b("In containers after all?", "في حاويات بدلاً من ذلك؟"), undefined, { bulk: false }]
      : [b("In containers.", "في حاويات."), b("In bulk, on a chartered vessel?", "سائبة، على سفينة مستأجرة؟"), b("The transport document becomes a charter party bill of lading, with a weight certificate in place of the packing list.", "يصبح مستند النقل سند شحن بموجب مشارطة إيجار، مع شهادة وزن بدلاً من قائمة التعبئة."), { bulk: true }]
    : s.multimodal ? [b("Under one multimodal bill of lading from origin.", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن."), b("The truck's consignment note instead?", "إشعار شحن الشاحنة بدلاً منها؟"), undefined, { multimodal: false }]
      : [b("By road, under the truck's consignment note.", "براً، بموجب إشعار شحن الشاحنة."), b("One multimodal bill of lading from origin?", "سند شحن واحد متعدد الوسائط من بلد الشحن؟"), b("By sea to a GCC port and on by truck, on one bill in place of the road consignment note.", "بحراً إلى ميناء خليجي ثم بالشاحنة، بسند شحن واحد بدلاً من إشعار الشحن البري."), { multimodal: true }];
  return { data: { next }, now, ask, then };
}
export type CarriageCard = NonNullable<ReturnType<typeof carriageCard>>;

/** The seller's collection instruction to its collecting bank (bank-acts.tsx CollectionTerms), as it reads before it is
 * opened for a change: where it stands, and the instruction once given. */
export function collectionInstructionCard(st: State, s: Shipment, a: Actor) {
  if (a.org !== s.exporter || s.payment !== "cad") return undefined;
  const can = canSetCollectionTerms(st, s, a), k = s.collectionTerms;
  if (!can && !k) return undefined;
  const w = collectionTermsWords(st, s, { can });
  return { data: { can }, title: b("Collection instruction", "تعليمات التحصيل"), sub: w.sub, line: k ? w.line : undefined };
}
export type CollectionInstructionCard = NonNullable<ReturnType<typeof collectionInstructionCard>>;

/** Its company verified (verify-company.tsx VerifyCompany): offered as one line where nothing asks it, else a card that
 * says where it stands (given and under review, or refused with the reasons) and what to do. `onLink`: a link's party,
 * addressed as a company. */
export function verifyCard(st: State, a: Actor, onLink = true) {
  const o = st.orgs[a.org], k = o?.kyb, ask = o ? verifyAsk(st, o) : undefined;
  if (!o || !verifiedAsSupplier(st, a) || !k || !ask) return undefined;
  const ta = (en: string, plural: string, one: string) => b(en, onLink ? plural : one);
  const given = k.given;
  // given again since the reviewer rejected it: under review again
  const again = !!k.refused && !!given && given.at > k.refused.at;
  const refused = !!k.refused && !again;
  // a check the rules couldn't make from what was given says what to give instead
  const asked = !!given && kybKeysOf(o).some((x) => k.checks[x].state === "missing");
  if (ask === "offered" && !given) return { data: { offer: true, refused, again, given: !!given }, line: verifyOfferWords, act: ta("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم") };
  return {
    data: { offer: false, refused, again, given: !!given },
    title: ta("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم"),
    sub: refused ? ta("Sila couldn't verify your company. Correct what is below and give it again.", "تعذّر على صلة توثيق شركتكم. صحّحوا ما يلي وقدّموه مجدداً.", "تعذّر على صلة توثيق شركتكم. صحّح ما يلي وقدّمه مجدداً.")
      : given ? givenOnWords(given.at)
        : b("An electronic bill of lading passes only between verified companies: your registry extract and who signs for the company.", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة: مستخرج سجلكم التجاري والمفوض بالتوقيع."),
    reasons: refused ? k.refused!.reasons : [],
    act: !given || refused || asked ? (given ? ta("Give it again", "قدّموه مجدداً", "قدّمه مجدداً") : ta("Give the details", "قدّموا البيانات", "قدّم البيانات")) : undefined,
  };
}
export type VerifyCard = NonNullable<ReturnType<typeof verifyCard>>;

/** Registering before the eBL reaches this party (party-screen.tsx AccountCard): a bank's account is opened by Sila's
 * team; any other company registers here. */
export function eblAccountCard(s: Shipment, o?: Org) {
  if (!o) return undefined;
  return o.kind === "bank"
    ? { data: { bank: true }, title: b("An account for the electronic bill of lading", "حساب لسند الشحن الإلكتروني"),
      line: b("This shipment's transport document is an electronic bill of lading (eBL): it is held and passed only between companies with an account on Sila. Sila's team opens a bank's account: get in touch at ", "سند شحن هذه الشحنة إلكتروني: لا يُحمل ولا ينتقل إلا بين شركات لها حساب في صلة. يفتح فريق صلة حسابات البنوك: تواصلوا معنا على "),
      after: b(". Send your documents here meanwhile.", ". وأرسلوا مستنداتكم هنا في الأثناء.") }
    : { data: { bank: false }, title: b("Register for the electronic bill of lading", "سجّلوا لسند الشحن الإلكتروني"), line: eblRegisterWords(s, o.id), after: undefined };
}
export type EblAccountCard = NonNullable<ReturnType<typeof eblAccountCard>>;

/** Working from an account instead of a link (party-screen.tsx AccountLine): optional; a bank's opened by Sila's team. */
export function accountLineCard(o?: Org) {
  if (!o) return undefined;
  return o.kind === "bank"
    ? { data: { bank: true }, title: b("Work from an account", "اعملوا من حساب"), line: b("Sila's team opens a bank's account. Get in touch: ", "يفتح فريق صلة حسابات البنوك. تواصلوا معنا: ") }
    : { data: { bank: false }, title: b("Work from an account (optional)", "اعملوا من حساب (اختياري)"), line: b("Every file you're named on, in one place, instead of a link for each.", "كل ملف سُمّيتم فيه في مكان واحد، بدل رابط لكل منها.") };
}
export type AccountLineCard = NonNullable<ReturnType<typeof accountLineCard>>;

/** How Sila knows a supplier's company, and the accounts it added since (kyb.tsx OwnChecks). */
export function ownChecksCard(st: State, org: string) {
  const o = st.orgs[org];
  if (!o?.kyb) return undefined;
  return {
    data: { status: kybStatus(o) },
    title: b("Your company on Sila", "شركتكم في صلة"),
    status: KYB_STATUS[kybStatus(o)],
    checks: kybKeysOf(o).map((k) => ({ data: { key: k }, name: KYB_NAME[k], source: o.kyb!.checks[k].source })),
    accounts: (o.kyb.accounts ?? []).map((x) => ({ data: { id: x.id }, source: x.check.source })),
  };
}
export type OwnChecksCard = NonNullable<ReturnType<typeof ownChecksCard>>;

/** The party's messages on the file (party-screen.tsx PartyMessages): whom it may write to, whoever asked it here first.
 * A bank talks with that customer alone; the others also with the buyer and its broker, and the seller with the
 * forwarder it booked the carriage through. */
export function messagesCard(st: State, s: Shipment, org: string, asker?: string) {
  const o = st.orgs[org];
  const mine = st.messages.filter((m) => m.shipment === s.id && (m.to === org || m.from === org));
  const wrote = [...mine].reverse().map((m) => (m.from === org ? m.to : m.from));
  const bank = o?.kind === "bank";
  const sellers = s.forwarder ? [s.exporter, s.forwarder].filter((x) => x !== org && [s.exporter, s.forwarder].includes(org)) : [];
  const first = asker && st.orgs[asker] ? asker : s.importer;
  // (only those Sila takes a message to, policy.ts messageable; and whoever wrote, whose conversation stays)
  const parties = [...new Set([...[first, ...(bank ? [] : [s.importer, ...(s.broker ? [s.broker] : []), ...sellers])].filter((id) => messageable(st, org, id, s)), ...wrote])].filter((id) => id !== org && st.orgs[id]);
  return { data: { parties, first }, title: b("Messages", "الرسائل") };
}
export type MessagesCard = ReturnType<typeof messagesCard>;
