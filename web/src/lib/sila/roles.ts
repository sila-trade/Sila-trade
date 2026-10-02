import type { Bi } from "../i18n";
import type { Person, State, Ws } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * The roles inside each kind of company, kept to two each. Sila is business to business: every account belongs to a
 * registered company (or, for customs, to a post), and the people in it hold one of these roles. The first role of
 * each set runs the team.
 */
export type Role = { key: string; name: Bi; can: Bi; manages?: boolean };

export const ROLES: Record<Ws, Role[]> = {
  trade: [
    { key: "signatory", name: b("Signatory", "مفوض بالتوقيع"), can: b("Everything, plus signing documents, appointing brokers and running the team. Sila checks a new signatory against the company's authorised signatories.", "كل شيء، إضافة إلى توقيع المستندات وتفويض المخلّصين وإدارة الفريق. تتحقق صلة من كل مفوض جديد مقابل المفوضين المعتمدين للشركة."), manages: true },
    { key: "preparer", name: b("Staff", "موظف"), can: b("Opens shipment files, requests and checks documents, uploads, pays and messages.", "يفتح ملفات الشحن ويطلب المستندات ويراجعها ويرفعها ويدفع ويراسل."), },
  ],
  broker: [
    { key: "licensed", name: b("Licensed broker", "مخلّص مرخّص"), can: b("Approves declarations, answers customs and runs the team. Needs their own customs broker licence.", "يعتمد البيانات ويجيب الجمارك ويدير الفريق، ويلزمه رخصة تخليص جمركي باسمه."), manages: true },
    { key: "clerk", name: b("Clerk", "معقّب"), can: b("Works client files, prepares declaration sheets, pays charges and hands in originals.", "يعمل على ملفات العملاء ويعدّ أوراق البيان ويدفع الرسوم ويسلّم الأصول."), },
  ],
  customs: [
    { key: "head", name: b("Head of post", "رئيس المركز"), can: b("The post's numbers and brief, and its officers' access. Appointed by the customs administration.", "أرقام المركز وتقريره وصلاحيات موظفيه، ويعيّنه قطاع الجمارك."), manages: true },
    { key: "officer", name: b("Officer", "موظف جمركي"), can: b("Looks up and verifies, reviews files shared for the post, asks brokers.", "يبحث ويتحقق ويراجع الملفات المشاركة للمركز ويسأل المخلّصين."), },
  ],
  admin: [
    { key: "reviewer", name: b("Reviewer", "مراجِع"), can: b("Verifies companies and reviews readings.", "يوثّق الشركات ويراجع القراءات.") },
    { key: "rules", name: b("Rules editor", "محرر القواعد"), can: b("Turns document rules on and off.", "يفعّل قواعد المستندات ويوقفها.") },
  ],
};

export const roleOf = (ws: Ws, key: string) => ROLES[ws].find((r) => r.key === key);
export const managesTeam = (ws: Ws, key: string) => !!roleOf(ws, key)?.manages;

/** Who works together: the company's people, or for customs the post's people (the pre-arrival desk has no post). */
export function teamOf(st: State, p: Pick<Person, "org" | "post">): Person[] {
  return Object.values(st.people).filter((x) => x.org === p.org && !x.left && x.post === p.post);
}

/** The roles someone may give: a head of post gives officer access only (heads are appointed by the administration). */
export const grantable = (ws: Ws) => (ws === "customs" ? ROLES.customs.filter((r) => !r.manages) : ROLES[ws]);
