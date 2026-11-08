import { type Bi, arDocs, lowerFirst } from "../i18n";
import { fmtDate, fmtFils, fmtNum } from "../format";
import { partAr } from "./parties";
import type { Shipment, State } from "./types";

// What the goods and duty card says (goods.tsx): the invoice it waits for, each line's code and duty, the duty-free claim,
// the customs system's figure against the estimate, and the codes confirmed, as functions of the file (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi): Bi => (id && st.orgs[id]?.short) || or;

/** Before the invoice's lines are on the file: with the importer until it sends it on, or still to come from its sender. */
export function goodsWaitingWords(st: Pick<State, "orgs">, s: Shipment) {
  const it = s.checklist.find((i) => i.type === "INV");
  // in, but with the importer until it releases it (docs/adr/0014)
  if (it?.held && it.state !== "needs_correction") {
    const imp = short(st, s.importer, b("the importer", "المستورد"));
    return { title: b(`The invoice is with ${imp.en}`, `الفاتورة لدى ${imp.ar}`), sub: b(`Each line's code, duty and approvals show here once ${imp.en} sends it to you.`, `يظهر هنا رمز كل بند ورسومه وموافقاته بعد أن يرسلها المستورد ${imp.ar} إليكم.`) };
  }
  const by = it?.owner ?? s.exporter, who = short(st, by, b("the supplier", "المورد"));
  return { title: b("Waiting for the supplier's invoice", "بانتظار فاتورة المورد"),
    // (its due day once the dates set it: before then, none is said)
    sub: b(`Each line's code, duty and approvals show here once ${who.en} sends it${it?.dueAt ? `, due ${fmtDate(it.dueAt, "en")}` : ""}.`, `يظهر هنا رمز كل بند ورسومه وموافقاته بعد أن يرسلها ${partAr(s, by, st.orgs[by]?.kind)} ${who.ar}${it?.dueAt ? `، والموعد ${fmtDate(it.dueAt, "ar")}` : ""}.`) };
}

/** A part of the customs value the delivery terms already include. */
export const inPriceWords = (rule: string): Bi => b(`in the ${rule} price`, `ضمن سعر ${rule}`);
/** The invoice form's field for a D-term price's costs after import, shown apart on the invoice (value.ts afterImport). */
export const afterImportField: Bi = b("Duty and delivery after import included in the price, if the invoice shows them apart", "الرسوم والتوصيل بعد الاستيراد المشمولة في السعر، إن فصلتها الفاتورة");
/** A D-term price's costs after import, shown apart on the invoice and taken off the customs value (value.ts afterImport). */
export const afterImportWords = (a: { amount: number; currency: string }): { line: Bi; note: Bi } => ({
  line: b(`Duty and delivery after import, taken off · ${a.currency} ${fmtNum(a.amount, "en")}`, `الرسوم والتوصيل بعد الاستيراد، تُطرح · ${a.currency} ${fmtNum(a.amount, "ar")}`),
  note: b("The duty and the delivery after import that the invoice shows apart are taken off the value. ", "وتُطرح من القيمة الرسوم والتوصيل بعد الاستيراد كما تبيّنها الفاتورة. "),
});
/** A line's code that isn't Kuwait's twelve digits, and a specific duty estimated at 5%. */
export const shortCodeWords = (hs: string): Bi => b(`Needs all 12 digits (has ${hs.length})`, `يحتاج 12 رقماً (فيه ${hs.length})`);
export const specificDutyWords = (note: string): Bi => b(`Specific duty: ${note}. Estimated at 5%.`, `رسوم نوعية: ${note}. التقدير على 5%.`);

/** The duty a duty-free claim leaves at stake: not met (with why), or none once the certificate of origin backs it. */
export const claimWords = (unbacked: number, problems?: Bi[]): Bi => problems
  ? b(`The duty-free claim isn't met (${problems.map((x) => x.en).join("; ")}): about ${fmtFils(unbacked, "en")} at the tariff's rates.`, `لم يثبت الإعفاء (${problems.map((x) => x.ar).join("؛ ")}): نحو ${fmtFils(unbacked, "ar")} بأسعار التعرفة.`)
  : b(`None once the certificate of origin backs the duty-free claim. About ${fmtFils(unbacked, "en")} otherwise.`, `لا رسوم بعد أن تثبت شهادة المنشأ الإعفاء، ونحو ${fmtFils(unbacked, "ar")} دونها.`);

/** The customs system's figure against Sila's estimate. `gap`: the share it differs by. */
export const dutyGapWords = (gap: number): Bi => { const pct = Math.round(Math.abs(gap) * 100); return b(`${pct}% ${gap > 0 ? "above" : "below"} the estimate: worth checking the codes, the origin and the value before paying.`, `${gap > 0 ? "أعلى" : "أقل"} من التقدير بنسبة ${pct}%: يُستحسن مراجعة الرموز والمنشأ والقيمة قبل الدفع.`); };

/** The codes the broker confirmed, by whom and when. */
export function codesConfirmedWords(st: Pick<State, "people">, s: Shipment): Bi | undefined {
  if (!s.codes) return undefined;
  const by = st.people[s.codes.by]?.name ?? b("the broker", "المخلّص");
  return b(`Codes confirmed by ${by.en}, ${fmtDate(s.codes.at, "en")}`, `أكّد الرموز ${by.ar}، ${fmtDate(s.codes.at, "ar")}`);
}
/** The exchange rates the estimate uses: the Central Bank of Kuwait's of a day. */
export const ratesWords = (date: string): Bi => b(`At the Central Bank of Kuwait's rates of ${fmtDate(date, "en")}.`, `بأسعار صرف بنك الكويت المركزي في ${fmtDate(date, "ar")}.`);

/** The file's checks, counted (checks.tsx): what failed, what to note, what passed, what waits for documents. */
export function checksCountWords({ fails, warns, passed, waiting }: { fails: number; warns: number; passed: number; waiting: number }): Bi {
  const head = fails ? b(`${fails} failed`, `${fails} لم تجتز`) : warns ? b(`${warns} to note`, `${warns} للملاحظة`) : waiting ? b(`${passed} passed`, `${passed} اجتازت`) : b("All passed", "اجتازت كلها");
  const parts = [head, fails > 0 && warns > 0 ? b(`${warns} to note`, `${warns} للملاحظة`) : undefined, waiting > 0 ? b(`${waiting} waiting for documents`, `${waiting} بانتظار المستندات`) : undefined].filter((x): x is Bi => !!x);
  return b(parts.map((x) => x.en).join(" · "), parts.map((x) => x.ar).join(" · "));
}
/** The checks folded away: the others, with how many. */
export const moreChecksWords = (rest: number, issues: boolean): Bi => (issues ? b(`Show the other ${rest}`, `اعرضوا الفحوصات الأخرى (${rest})`) : b(`Show the ${rest} checks`, `اعرضوا الفحوصات (${rest})`));
/** Customs asks for a corrected copy of a document. */
export const askCorrectedWords = (doc: Bi): Bi => b(`Ask for a corrected ${lowerFirst(doc.en)}`, `اطلبوا نسخة مصحّحة من ${doc.ar}`);

/** How many of an importer's suppliers show before it searches: the most recent (engine.ts supplierChoices). */
export const SUPPLIERS_SHOWN = 6;
/**
 * Picking the supplier (new-shipment.tsx, name-supplier.tsx): "A new supplier" first, then the most recent ones, and a
 * search once there are more than SUPPLIERS_SHOWN (the owner, 6 November).
 */
export function supplierPickWords(total: number) {
  return {
    search: b("Search your suppliers", "ابحثوا في مورّديكم"),
    placeholder: b("Name, e-mail or country", "الاسم أو البريد أو الدولة"),
    recent: total > SUPPLIERS_SHOWN ? b(`Your ${SUPPLIERS_SHOWN} most recent of ${total}. Search to find the others.`, `أحدث ${SUPPLIERS_SHOWN} من أصل ${total}. ابحثوا للعثور على البقية.`) : undefined,
    none: b("None of your suppliers matches. Check the spelling, or add it as a new supplier.", "لا يطابق البحثَ أيٌّ من مورّديكم. تحقّقوا من الكتابة، أو أضيفوه مورداً جديداً."),
  };
}

/**
 * The opening form's further suppliers (new-shipment.tsx): goods bought from more than one supplier and loaded together,
 * each supplier with its goods picked in Kuwait's tariff, as the first's (the owner, 6 November). Under a credit or a
 * collection the shipment has one supplier: one beneficiary, one drawer.
 */
export function otherSuppliersWords(first: string) {
  return {
    title: b("Goods from another supplier", "بضاعة من مورد آخر"),
    hint: b("Goods bought from more than one supplier and loaded together: each supplier sends its own invoice for its goods. Paid on open account, in advance or of no commercial value; under a letter of credit or a documentary collection, one supplier.",
      "بضاعة اشتُريت من أكثر من مورد وشُحنت معاً: يرسل كل مورد فاتورته عن بضاعته. بالدفع بالحساب المفتوح أو مقدماً أو دون قيمة تجارية؛ وفي الاعتماد المستندي أو التحصيل المستندي مورد واحد."),
    add: b("Add another supplier", "أضيفوا مورداً آخر"),
    which: b("Which supplier", "أي مورد"),
    newOne: b("A new supplier", "مورد جديد"),
    remove: b("Remove this supplier", "احذفوا هذا المورد"),
    // (the first supplier's goods, once another's are on the form too)
    firstGoods: b(`From ${first}`, `من ${first}`),
    goods: b("Find its goods", "ابحثوا عن بضاعته"),
    // (its own country unless that is a GCC or Arab one: that origin is a duty-free claim, stated, never assumed)
    madeIn: b("Where its goods are made", "أين تُصنع بضاعته"),
    madeInOwn: b("Its own country", "بلده"),
    moreGoods: b("Add more of its goods", "أضيفوا بضاعة أخرى له"),
    // (the form's preview: each further supplier owes its own invoice, asked as the file opens, on its own link; D248)
    owner: (name: string) => b(name || "Your other supplier", name || "المورد الآخر"),
    asked: (name: string) => (name ? b(`${name} is asked for its commercial invoice now, on its own link.`, `تُطلب من ${name} فاتورته التجارية الآن، عبر رابطه الخاص.`)
      : b("Your other supplier is asked for its commercial invoice now, on its own link.", "تُطلب من المورد الآخر فاتورته التجارية الآن، عبر رابطه الخاص.")),
  };
}

/**
 * The opening form's "Send them on automatically" (new-shipment.tsx): to whom each document goes is listed after it, and
 * before a broker or forwarder is named there is nobody to list, so the sentence ends there.
 */
export const autoSendWords = (listed: number) => (listed
  ? b("Each goes to the parties that use it as soon as it comes in:", "يذهب كل مستند فور وصوله إلى الأطراف التي تستخدمه:")
  : b("Each goes to the parties that use it as soon as it comes in.", "يذهب كل مستند فور وصوله إلى الأطراف التي تستخدمه."));

/**
 * The opening form's first line of "What happens when you open the file" (new-shipment.tsx): the order goes to the
 * supplier now, and what it is asked for once it accepts. In Arabic the supplier's name, its e-mail and the credit's
 * reference are set apart from the sentence's direction (a phone in Arabic showed "(sila.team.kw+sup-) … (w1@gmail.com"
 * scrambled around the name, 7 November).
 */
export function orderGoesWords(o: { name: string; email?: string; payment: string; credit?: string; docs: number }): Bi {
  const iso = (x: string) => `\u2068${x}\u2069`;
  const who = o.name ? `, ${o.name}${o.email ? ` (${o.email})` : ""},` : "";
  const whoAr = o.name ? ` ${iso(o.name)}${o.email ? ` (${iso(o.email)})` : ""}` : "";
  const others = o.docs - 1;
  if (o.payment === "lc" && o.credit) return b(
    `Your supplier${who} is sent the order now. Once it accepts, it is asked for the ${o.docs} document${o.docs === 1 ? "" : "s"} it ships and presents under letter of credit ${o.credit}.`,
    `يُرسل الطلب إلى مورّدكم${whoAr} الآن، وبعد قبوله تُطلب منه المستندات التي يشحن بها ويقدّمها بموجب الاعتماد ${iso(o.credit)} (${arDocs(o.docs)}).`);
  if (o.payment === "lc") return b(
    `Your supplier${who} is sent the order now. Once it accepts, it is asked for its proforma invoice, and for its ${others} other documents once the letter of credit is in.`,
    `يُرسل الطلب إلى مورّدكم${whoAr} الآن، وبعد قبوله تُطلب منه فاتورته المبدئية، ومستنداته الأخرى (${arDocs(others)}) بعد ورود الاعتماد المستندي.`);
  if (o.payment === "advance") return b(
    `Your supplier${who} is sent the order now. Once it accepts, it is asked for its proforma invoice, and for its shipping documents once your payment reaches it.`,
    `يُرسل الطلب إلى مورّدكم${whoAr} الآن، وبعد قبوله تُطلب منه فاتورته المبدئية، ومستندات الشحن بعد وصول دفعتكم إليه.`);
  return b(
    `Your supplier${who} is sent the order now. Once it accepts, it is asked for its proforma invoice, and for its ${others} other document${others === 1 ? "" : "s"}${o.payment === "cad" ? " and its collection instruction" : ""} once that is in.`,
    `يُرسل الطلب إلى مورّدكم${whoAr} الآن، وبعد قبوله تُطلب منه فاتورته المبدئية، ومستنداته الأخرى (${arDocs(others)})${o.payment === "cad" ? " وتعليمات التحصيل" : ""} بعد ورودها.`);
}
