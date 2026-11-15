import { type Bi, arDocs, arN } from "../i18n";
import { fmtDate } from "../format";
import { agenciesOn } from "./env";
import type { Org } from "./types";

// What Sila's own admin pages say (app/admin): what waits for the reviewer, how documents were read, demo resets and
// suggestions, as functions of the counts (the owner, 5 November: every sentence a screen shows from data is a
// function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const verifyQueueWords = (n: number): Bi => b(`${n} ${n === 1 ? "company waits" : "companies wait"} for verification`, `${n === 1 ? "شركة واحدة تنتظر" : `${n} شركات تنتظر`} التوثيق`);
export const waitingSinceWords = (at: string): Bi => b(`waiting since ${fmtDate(at, "en")}`, `بالانتظار منذ ${fmtDate(at, "ar")}`);
export const screeningToDecideWords = (n: number): Bi => b(`${n} screening ${n === 1 ? "result" : "results"} to decide: a possible sanctions match or a due diligence finding`, `${n === 1 ? "نتيجة فحص واحدة" : `${n} نتائج فحص`} للبت: تطابق محتمل مع قوائم العقوبات أو نتيجة من العناية الواجبة`);
export const sourceChangesWords = (n: number): Bi => b(`${n} ${n === 1 ? "change" : "changes"} at a government source the document rules rest on`, `${n === 1 ? "تغيير واحد" : `${n} تغييرات`} في مصدر حكومي تستند إليه قواعد المستندات`);
export const jobsBehindWords = (n: number): Bi => b(`${n} of Sila's own jobs ${n === 1 ? "is" : "are"} behind`, `${n === 1 ? "مهمة واحدة" : `${n} مهام`} من مهام صلة متأخرة`);
export const sentToCustomsWords = (n: number): Bi => b(`${n} sent to customs`, `${n} مرسلة إلى الجمارك`);
export const clearAllFilesWords = (n: number): Bi => b(`Clear all ${n} files?`, `مسح كل الملفات (${n})؟`);
/** How the documents of a type were read: how many fields their senders kept as Sila read them. */
export const readAgreedWords = (docs: number, agreed: number, total: number): Bi => b(`${docs} ${docs === 1 ? "document" : "documents"} · ${agreed} of ${total} fields as senders stated them`, `${arDocs(docs)} · ${agreed} من ${arN(total, ["حقل واحد", "حقلين", "حقول", "حقلاً"])} كما ذكرها المرسلون`);
export const handledByWords = (by?: string): Bi => b(`handled by ${by ?? "Sila"}`, `عالجها ${by ?? "صلة"}`);

/** The organisations Sila's staff see listed and counted: none removed, and the agencies only while they work in Sila
 * (the overview counted them when they were off, 9 against the list's 7: audit 15 November, N13). */
export const listedOrgs = (orgs: Record<string, Org>): Org[] => Object.values(orgs).filter((o) => !o.removed && (o.kind !== "agency" || agenciesOn()));
