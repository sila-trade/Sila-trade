import { type Bi, arFiles, arN, owns, listIn } from "../i18n";
import { fmtDate } from "../format";
import { regimeOf } from "./agency";
import { POSTS } from "./catalog";
import { PARTY, roleOf } from "./parties";
import type { Me } from "./types";
import { CONTACT } from "./home";

// What registering, joining and running a team say (register, accept, join, join-link, team, close-account,
// finish-registering, admin/organisations, customs/officers): invitations, links, people and their access, as functions
// of who reads them (the owner, 5 November: every sentence a screen shows from data is a function in the core, the
// screens lay it out). Names come in as the reader's language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });
const day = (iso: string) => b(fmtDate(iso, "en"), fmtDate(iso, "ar"));
const list = (xs: string[]) => b(listIn(xs, "en", { and: false }), listIn(xs, "ar", { and: false }));

// registering
/** The password still too short, as typed. */
export const passwordShortWords = (n: number): Bi => b(`a password of at least 12 characters (${n} so far)`, `كلمة مرور من 12 حرفاً على الأقل (${n} حتى الآن)`);
/** A broker invited an importer, to be appointed by it. */
export const invitedToAppointWords = (broker: string): Bi => b(`${broker} invited you to Sila, to appoint it as your customs broker. Register here, then sign the appointment.`, `دعاكم ${broker} إلى صلة لتفوّضوه مخلّصاً جمركياً لكم. سجّلوا هنا، ثم وقّعوا التفويض.`);
/** An importer invited a brokerage it names (the demo's invitation). */
export const invitedBrokerageWords = (importer: string, brokerage: string, importerShort: string): Bi => b(`${importer} invited ${brokerage} to Sila as its customs broker. Register your brokerage here. ${importerShort} then signs your appointment.`, `دعا المستورد ${importer} ${brokerage} إلى صلة مخلّصاً جمركياً له. سجّلوا مكتبكم هنا، ثم يوقّع المستورد تفويضكم.`);
/** An importer appointed a brokerage already: the appointment waits for its answer. */
export const appointedYouWords = (importer: string): Bi => b(`${importer} has appointed you as its customs broker. Register your brokerage here: the appointment waits for your answer in Sila.`, `فوّضتكم ${importer} مخلّصاً جمركياً لها. سجّلوا مكتبكم هنا، وينتظر التفويض ردّكم في صلة.`);
/** An importer invited a brokerage: it signs the appointment once the brokerage registers. */
export const invitedYouAsBrokerWords = (importer: string): Bi => b(`${importer} invited you to Sila as its customs broker. Register your brokerage here. ${importer} then signs your appointment.`, `دعتكم ${importer} إلى صلة مخلّصاً جمركياً لها. سجّلوا مكتبكم هنا، ثم توقّع ${importer} تفويضكم.`);
/** The confirmation link sent on registering, and the papers that follow it. */
export const confirmLinkSentWords = (email: string): Bi => b(`Sila sent a link to ${email}. Open it to confirm the address and sign in. Then you add these papers, which finish registering:`, `أرسلت صلة رابطاً إلى ${email}. افتحوه لتأكيد العنوان وتسجيل الدخول، ثم أضيفوا هذه الأوراق لإكمال التسجيل:`);
export const passwordForWords = (email?: string): Bi => b(`For signing in as ${email || "the person above"}. At least 12 characters.`, `للدخول باسم ${email || "الشخص أعلاه"}. 12 حرفاً على الأقل.`);
export const stillNeededWords = (items: string[]): Bi => b(`Still needed: ${list(items).en}.`, `ما زال مطلوباً: ${list(items).ar}.`);
/** The company's papers, given once, and what they open: verification for an eBL, the clients' files, every shipment. */
export const papersOnceWords = (kind: string, org: string): Bi => kind === "bank" || kind === "carrier"
  ? b(`${owns(org)} papers, given once. Sila verifies your company from them: an eBL passes only between verified companies.`, `أوراق ${org}، تُقدَّم مرة واحدة. توثّق صلة شركتكم منها: لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة.`)
  : kind === "broker" ? b(`${owns(org)} papers, given once. Your clients' appointments and files reach you once they are in.`, `أوراق ${org}، تُقدَّم مرة واحدة. تصلكم تفويضات عملائكم وملفاتهم بعد إضافتها.`)
  : b(`${owns(org)} papers, given once. Every shipment, your broker and customs use them from your account.`, `أوراق ${org}، تُقدَّم مرة واحدة. تستخدمها كل شحنة ومخلّصكم والجمارك من حسابكم.`);

// invitations and links to join
/** An invitation to a company: join it, add it to an existing account, or set a password. */
export const joinOrgWords = (org: string): Bi => b(`Join ${org} on Sila`, `انضمّوا إلى ${org} في صلة`);
export const existingAccountWords = (email: string): Bi => b(`${email} already has a Sila account: accept to add this company to it.`, `لدى ${email} حساب في صلة: اقبلوا لإضافة هذه الجهة إليه.`);
export const setPasswordForWords = (email: string): Bi => b(`Set a password for ${email}.`, `عيّنوا كلمة مرور لـ${email}.`);
/** Asking to join from a colleague's link: the link sent to confirm, the addresses it takes, until when it works. */
export const askToJoinWords = (org: string): Bi => b(`Ask to join ${org} on Sila`, `اطلبوا الانضمام إلى ${org} في صلة`);
export const openWithinWords = (email: string): Bi => b(`Open the link Sila sent to ${email} within 24 hours to send your ask.`, `افتحوا الرابط الذي أرسلته صلة إلى ${email} خلال 24 ساعة لإرسال طلبكم.`);
export const addressesAtWords = (domain: string): Bi => b(`Addresses at ${domain} only.`, `العناوين في ${domain} فقط.`);
export const linkWorksUntilWords = (until: string): Bi => b(`The link works until ${day(until).en}.`, `الرابط صالح حتى ${day(until).ar}.`);
/** A link to join, as its makers see it: open until a day (for one domain), or none yet. */
export const joinLinkWords = (where: string, link?: { until: string; domain?: string }): Bi => link
  ? b(`Colleagues who open it can request to join ${where}, and a head approves each one. Open until ${day(link.until).en}${link.domain ? `, for addresses at ${link.domain} only` : ""}.`,
    `من يفتحه من الزملاء يطلب الانضمام إلى ${where}، ويوافق رئيس على كل طلب. يعمل حتى ${day(link.until).ar}${link.domain ? `، للعناوين في ${link.domain} فقط` : ""}.`)
  : b(`Invite colleagues to ${where} with a link. Nobody joins without a head's approval.`, `ادعوا زملاءكم إلى ${where} برابط. لا ينضم أحد دون موافقة رئيس.`);
export const joinShareWords = (where: string, url: string) => ({ title: b(`Join ${where} on Sila`, `الانضمام إلى ${where} في صلة`), chat: b(`Ask to join ${where} on Sila: ${url}`, `اطلبوا الانضمام إلى ${where} في صلة: ${url}`) });
/** Someone who asked to join: when, and from whose link. */
export const askedJoinWords = (at: string, from?: "you" | string): Bi => {
  const by = from === "you" ? b(" · from your link", " · من رابطكم") : from ? b(` · from ${from}'s link`, ` · من رابط ${from}`) : b("", "");
  return b(`asked ${day(at).en}${by.en}`, `طلب في ${day(at).ar}${by.ar}`);
};
export const sentToWords = (to: string[]): Bi => b(`Sent to ${list(to).en}.`, `أُرسل إلى ${list(to).ar}.`);
export const invitationSentWords = (to: string): Bi => b(`Invitation sent to ${to}.`, `أُرسلت الدعوة إلى ${to}.`);

// people and access
/** A post's officers, as its head sees them; heads are the customs administration's to appoint. */
export const officersAtWords = (post?: string, unplaced = false): Bi => b(`The officers at ${post ?? "your post"}${unplaced ? ", and those at no post" : ""}. Give or remove their access here. Heads of post are appointed by the customs administration.`,
  `موظفو ${post ?? "مركزكم"}${unplaced ? "، ومن ليسوا في مركز" : ""}. امنحوا صلاحياتهم أو ألغوها من هنا، وتعيّن إدارة الجمارك رؤساء المراكز.`);
export const isAdminWords = (person: string): Bi => b(`${person} is an admin`, `${person} مسؤول`);
export const isLicensedWords = (person: string): Bi => b(`${person} is a licensed broker`, `${person} مخلّص مرخّص`);
/** Questions before acting on someone or a company. */
export const removeWho = (who: string): Bi => b(`Remove ${who}?`, `إزالة ${who}؟`);
export const refuseWho = (who: string): Bi => b(`Refuse ${who}?`, `رفض ${who}؟`);
export const editWho = (who: string): Bi => b(`Edit ${who}`, `تعديل ${who}`);
export const suspendWho = (who: string): Bi => b(`Suspend ${who}?`, `تعليق ${who}؟`);
export const addPersonAtWords = (org: string): Bi => b(`Add a person at ${org}`, `أضيفوا شخصاً في ${org}`);
export const removeFromSilaWords = (org: string): Bi => b(`Remove ${org} from Sila?`, `إزالة ${org} من صلة؟`);
export const whyDeletedWords = (person: string): Bi => b(`Why ${person}'s account is deleted`, `سبب حذف حساب ${person}`);
/** A company in the admin's list: the files it is on and its people. */
export const orgCountsWords = (files?: number, people?: number): Bi => b(`${files !== undefined ? ` · ${files} ${files === 1 ? "file" : "files"}` : ""}${people !== undefined ? ` · ${people} people` : ""}`,
  `${files !== undefined ? ` · ${arFiles(files)}` : ""}${people !== undefined ? ` · ${arN(people, ["شخص واحد", "شخصان", "أشخاص", "شخصاً"])}` : ""}`);
/** Closing a company's account: everyone loses access; its declared and cancelled files stay. */
export const closeAccountWords = (org: string): Bi => b(`Everyone at ${org} loses access, and the company comes off Sila. Its declared and cancelled files stay, as the record the law keeps.`, `يفقد كل من في ${org} صلاحيته وتخرج الشركة من صلة. تبقى ملفاتها المقدَّم بيانها والملغاة سجلاً كما يقتضي القانون.`);
export const closeTitleWords = (org: string): Bi => b(`Close ${org}'s account on Sila`, `إغلاق حساب ${org} في صلة`);
/** A post's log of every file sent and view; an officer's counts. */
export const postLogWords = (post: string): Bi => b(`${post} · every file sent to customs, every view logged`, `${post} · كل ملف مرسل إلى الجمارك، وكل اطلاع مسجّل`);
export const officerCountsWords = (views: number, reviews: number, questions: number): Bi[] => [
  b(`${views} view${views === 1 ? "" : "s"}`, arN(views, ["اطلاع واحد", "اطلاعان", "اطلاعات", "اطلاعاً"])),
  b(`${reviews} review${reviews === 1 ? "" : "s"}`, arN(reviews, ["مراجعة واحدة", "مراجعتان", "مراجعات", "مراجعة"])),
  b(`${questions} question${questions === 1 ? "" : "s"}`, arN(questions, ["سؤال واحد", "سؤالان", "أسئلة", "سؤالاً"])),
];

/** Adding the first person at a company opens its account. */
export const opensAccountWords = (org: Bi): Bi => b(` This opens ${owns(org.en)} account on Sila.`, ` ويُفتح بذلك حساب ${org.ar} في صلة.`);
/** Signing a brokerage's appointment. */
export const signAppointmentWords = (broker: string): Bi => b(`Sign ${owns(broker)} appointment as your customs broker`, `وقّعوا تفويض ${broker} مخلّصاً جمركياً لكم`);
/** A broker the importer invited or appointed, until it registers; then, on Sila, its appointment to sign. */
export const invitedOnWords = (at: string): Bi => b(`Invited ${day(at).en}. Waiting for it to register.`, `دُعي في ${day(at).ar}. بانتظار تسجيله.`);
export const appointmentSignedOnWords = (at: string): Bi => b(`Appointment signed ${day(at).en}. It waits for the broker to register and accept it.`, `وُقّع التفويض في ${day(at).ar}. ينتظر تسجيل المخلّص وقبوله.`);
export const onSilaSignWords = (broker: string): Bi => b(`${broker} is on Sila: sign its appointment.`, `${broker} مسجّل في صلة: وقّعوا تفويضه.`);
export const invitationEmailedWords = (broker: string): Bi => b(`Sila e-mailed ${broker} the invitation. Once it registers, it can accept your signed appointment. You can also send it the link yourself:`, `أرسلت صلة الدعوة إلى ${broker} بالبريد. وبعد تسجيله يمكنه قبول تفويضكم الموقّع. ويمكنكم أيضاً إرسال الرابط إليه بأنفسكم:`);
/** A brokerage's conversation with a client, each message tied to its file. */
export const conversationWithWords = (org: string): Bi => b(`Your conversation with ${org}, each message tied to its file.`, `محادثتكم مع ${org}، وكل رسالة مرتبطة بملفها.`);
/** A company's e-mail, and a person's address moved or back. */
export const orgEmailWords = (org: string): Bi => b(`${owns(org)} e-mail`, `بريد ${org}`);
export const accountBackWords = (email: string): Bi => b(`Your account is back on ${email}`, `حسابكم عاد إلى ${email}`);
export const emailNowWords = (email: string): Bi => b(`Your e-mail is now ${email}`, `بريدكم الآن ${email}`);
/** A post's settings, and its morning e-mail. */
export const postSettingsWords = (post: string): Bi => b(`${post}: post settings`, `${post}: إعدادات المركز`);
export const morningMailWords = (post: string): Bi => b(`E-mail me each morning how many files arrive soon at ${post}`, `بريد كل صباح بعدد الملفات التي تصل قريباً إلى ${post}`);
/** Papers turned down with a note: the note, then what to do. */
export const papersTurnedWords = (note?: string): Bi => {
  const n = note ? `${note.replace(/[.\s]+$/, "")}. ` : "";
  return b(`${n}Correct your papers, or write to ${CONTACT}.`, `${n}صحّحوا أوراقكم، أو راسلونا على ${CONTACT}.`);
};
/** Errors the server explains in its own words. */
export const weakPasswordWords = (detail: string, ar?: string): Bi => b(`Choose a stronger password: ${detail}.`, `اختاروا كلمة مرور أقوى: ${ar ?? "لا تقبلها قواعد كلمات المرور"}.`);
export const domainOnlyWords = (detail: string): Bi => b(`${detail}.`, "لا يقبل هذا الرابط إلا عناوين نطاق الجهة.");
/** Naming the broker for a shipment: one appointed already takes it on accepting; one new is appointed first. */
/** A brokerage in the supplier's list that the importer appointed already (name-broker.tsx). */
export const appointedByWords = (importer: string): Bi => b(`appointed by ${importer}`, `مفوَّض من ${importer}`);
export const nameBrokerForWords = (id: string): Bi => b(`Name the customs broker for shipment ${id}`, `سمّوا المخلّص الجمركي للشحنة ${id}`);
export const brokerageTakesWords = (importer: string): Bi => b(`A brokerage ${importer} appointed already takes the shipment once it accepts; one new to ${importer} is appointed by it first.`, `يتسلّم الشحنة عند قبوله مكتبُ تخليص فوّضته ${importer} من قبل، ومكتب جديد عليها تفوّضه أولاً.`);

/** What a seat is, under its company's name in the workspace's header (components/shell.tsx): an importer and whether
 * it is verified, a brokerage by its licence, a customs officer by their post, an agency by its desk, any other trade
 * company by its role. */
export function seatWords(me: Pick<Me, "ws" | "org" | "person">): Bi {
  return me.ws === "trade" && me.org.profile === "importer" ? (me.org.verified === "verified" ? b("Importer · verified", "مستورد · موثّق") : PARTY.importer.name)
    : me.ws === "broker" ? b(me.org.ids.brokerLicence ? `Broker licence ${me.org.ids.brokerLicence}` : "Licensed brokerage", me.org.ids.brokerLicence ? `رخصة تخليص ${me.org.ids.brokerLicence}` : "مكتب تخليص مرخّص")
    : me.ws === "customs" ? (me.person.post ? b(`${POSTS[me.person.post].name.en} customs`, `جمارك ${POSTS[me.person.post].name.ar}`) : b("Pre-arrival desk · all posts", "مكتب ما قبل الوصول · كل المراكز"))
    : me.ws === "agency" ? (regimeOf(me.org)?.desk ?? me.org.short)
    // a supplier, a forwarder, a bank, a shipping line or a ship agent in the trade workspace: what it is, named as on its seat
    : me.ws === "trade" ? (() => { const r = roleOf(me.org); return r ? PARTY[r].name : b("", ""); })()
    : b("Platform operator", "مشغّل المنصة");
}
