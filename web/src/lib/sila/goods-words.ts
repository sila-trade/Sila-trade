import { type Bi, arDocs, isolate, lowerFirst, owns, upperFirst, listIn } from "../i18n";
import { fmtDate, fmtFils, fmtNum } from "../format";
import { partAr } from "./parties";
import type { BlKind, Financing, Mode, Payment, Shipment, State } from "./types";
import { buyerCarries } from "./incoterms";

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
  const who = o.name ? `, ${o.name}${o.email ? ` (${o.email})` : ""},` : "";
  const whoAr = o.name ? ` ${isolate(o.name)}${o.email ? ` (${isolate(o.email)})` : ""}` : "";
  const others = o.docs - 1;
  if (o.payment === "lc" && o.credit) return b(
    `Your supplier${who} is sent the order now. Once it accepts, it is asked for the ${o.docs} document${o.docs === 1 ? "" : "s"} it ships and presents under letter of credit ${o.credit}.`,
    `يُرسل الطلب إلى مورّدكم${whoAr} الآن، وبعد قبوله تُطلب منه المستندات التي يشحن بها ويقدّمها بموجب الاعتماد ${isolate(o.credit)} (${arDocs(o.docs)}).`);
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

/**
 * What the deal chosen in the new-file wizard means for the file (new-shipment.tsx), a line each: who books the main
 * transport (Incoterms 2020: the buyer under E and F rules), the payment's course and any bank's part, a bank's
 * financing, how the bill reaches the importer, and bulk or multimodal carriage. `supplier`: its name once chosen.
 */
export function dealMeansWords(d: { incoterm: string; payment?: Payment | ""; collection?: "dp" | "da"; drawing?: { ref: string }; financing?: Financing;
  mode?: Mode | ""; bill?: BlKind | ""; telex?: boolean; multimodal?: boolean; bulk?: boolean }, supplier?: Bi): Bi[] {
  const sup = supplier?.en.trim() ? supplier : b("the supplier", "المورد");
  const out: Bi[] = [];
  if (d.incoterm) out.push(buyerCarries(d.incoterm)
    ? b("You book and pay the main transport. Name your forwarder on the next step if you have one.", "تحجزون أنتم النقل الرئيسي وتدفعونه. اذكروا وكيل شحنكم في الخطوة التالية إن وُجد.")
    : d.incoterm === "DDP" ? b(`${upperFirst(sup.en)} books and pays the transport to Kuwait, the duty and the clearance. Your broker still files the declaration, in your name.`, "يحجز المورد النقل حتى الكويت ويدفعه، ويدفع الرسوم والتخليص، ويقدّم مخلّصكم البيان باسمكم.")
    : b(`${upperFirst(sup.en)} books and pays the transport to Kuwait${d.incoterm === "CIF" || d.incoterm === "CIP" ? " and insures the goods" : ""}.`, `يحجز المورد النقل حتى الكويت ويدفعه${d.incoterm === "CIF" || d.incoterm === "CIP" ? " ويؤمّن البضاعة" : ""}.`));
  if (d.payment === "lc" && d.drawing) out.push(b(`A further shipment under letter of credit ${d.drawing.ref}: no proforma invoice. ${upperFirst(sup.en)} is asked at once for the documents it ships and presents under the credit, and what your other files drew on it comes off what it has left.`,
    `شحنة أخرى بموجب الاعتماد ${d.drawing.ref}: لا فاتورة مبدئية. ويُطلب من ${sup.ar} فوراً ما يشحن به ويقدّمه بموجب الاعتماد، ويُخصم مما تبقّى منه ما سُحب عليه في ملفاتكم الأخرى.`));
  else if (d.payment === "lc") out.push(b("The supplier accepts the order and sends its proforma invoice. Your bank issues the credit with it. The banks examine the supplier's documents against the credit before paying.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ويصدر بنككم الاعتماد بموجبها. وتفحص البنوك مستندات المورد مقابل الاعتماد قبل الدفع."));
  // the deal first under every payment: the supplier's proforma states it, and its shipping documents follow
  else if (d.payment === "cad" && d.collection === "da") out.push(b("The supplier accepts the order and sends its proforma invoice. Its documents then go through the banks with its collection instruction: your bank presents them to you, and hands them over when you accept the draft.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنككم إليكم ويسلّمها عند قبولكم الكمبيالة."));
  else if (d.payment === "cad") out.push(b("The supplier accepts the order and sends its proforma invoice. Its documents then go through the banks with its collection instruction: your bank presents them to you, and hands them over when you pay.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنككم إليكم ويسلّمها عند الدفع."));
  else if (d.payment === "advance") out.push(b("The supplier accepts the order and sends its proforma invoice: you pay against it, and the supplier ships once the money is in. No bank handles the documents: the supplier sends them to you.", "يقبل المورد الطلب ويرسل فاتورته المبدئية: تدفعون بموجبها، ويشحن المورد بعد وصول المبلغ. ولا يتولى أي بنك المستندات: يرسلها المورد إليكم."));
  // (nothing sold: no deal comes first; the supplier sends its proforma invoice for customs with its shipping documents)
  else if (d.payment === "ncv") out.push(b("Nothing is paid: the supplier sends its proforma invoice, stating the goods' value for customs, with its shipping documents. Customs charges duty on that value.", "لا يُدفع شيء: يرسل المورد فاتورته المبدئية التي تذكر قيمة البضاعة للجمارك مع مستندات الشحن، وتُحتسب الرسوم الجمركية على تلك القيمة."));
  else if (d.payment) out.push(b("The supplier accepts the order and sends its proforma invoice, then its shipping documents. No bank handles the documents: the supplier sends them to you.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم مستندات الشحن. ولا يتولى أي بنك المستندات: يرسلها المورد إليكم."));
  // financed by the bank, as chosen with the file: what it means in practice, the bank deciding it
  const financed = d.financing && (d.payment === "lc" || (d.payment === "cad" && d.collection !== "da")) ? d.financing : undefined;
  if (financed === "murabaha") out.push(b("With Murabaha, the supplier accepts the order subject to your bank's financing. Your bank decides it, then buys the goods and sells them to you, payable later.", "وفي المرابحة يقبل المورد الطلب رهناً بتمويل بنككم. يقرّر البنك التمويل، ثم يشتري البضاعة ويبيعها لكم بثمن مؤجل."));
  else if (financed === "trust_receipt") out.push(b("With the import loan, your bank decides it, then pays for the documents and releases them to you against your trust receipt. You repay the loan later.", "وفي قرض الاستيراد يقرّر بنككم التمويل، ثم يدفع قيمة المستندات ويفرج عنها إليكم مقابل إيصال الأمانة. وتسدّدون القرض لاحقاً."));
  // by sea, how the bill reaches the importer follows the form agreed
  const banks = d.payment === "lc" || d.payment === "cad";
  if (d.payment && d.mode === "sea" && d.bill) out.push(d.bill === "ebl"
    ? banks ? b("The eBL passes through the banks in Sila, with nothing to courier.", "يمر سند الشحن الإلكتروني عبر البنوك في صلة دون بريد.")
      : b("The eBL passes to you in Sila, with nothing to courier.", "ينتقل سند الشحن الإلكتروني إليكم في صلة دون بريد.")
    : d.bill === "paper"
      ? banks ? b("The paper originals travel through the banks.", "تمر الأصول الورقية عبر البنوك.")
        : d.telex ? b("The supplier surrenders the originals at origin (telex release): the shipping agent releases the goods to you without one.", "يسلّم المورد الأصول في بلد الشحن (إفراج برقي): يسلّم الوكيل الملاحي البضاعة إليكم دون أصل.")
        : b("The paper originals come to you by courier.", "تصلكم الأصول الورقية بالبريد السريع.")
      : b("No originals: the goods are released to you as named consignee.", "لا أصول: تُسلَّم إليكم البضاعة بصفتكم المرسل إليه المسمّى."));
  if (d.mode === "land" && d.multimodal) out.push(b("One multimodal bill of lading from origin covers the sea leg to the GCC port and the road leg to the border. Its originals come by courier or through the banks, not with the truck.",
    "يغطي سند شحن متعدد الوسائط واحد من بلد المنشأ الرحلة البحرية إلى الميناء الخليجي والرحلة البرية حتى المنفذ، وتصل أصوله بالبريد السريع أو عبر البنوك لا مع الشاحنة."));
  if (d.bulk) out.push(b(`In bulk on a chartered vessel: the transport document is a charter party bill of lading, and ${sup.en} sends a weight certificate in place of a packing list.`,
    `سائبة على سفينة مستأجرة: مستند النقل سند شحن بموجب مشارطة إيجار، ويرسل ${sup.ar} شهادة وزن بدل قائمة التعبئة.`));
  return out;
}

/** The new-file wizard's "what happens when you open it" and its transport step (new-shipment.tsx), as the core says it. */
export const openingWords = {
  /**
   * What the importer's forwarder is asked for when it books, as the file asks it (engine.ts forwarderAsks), by the
   * documents' names; and, where it owes one, its freight invoice once the goods are loaded (actions.ts askFreight).
   * Nothing to say where it owes nothing.
   */
  forwarderAsk: (docs: Bi[], freight: boolean): { first?: Bi; freight: boolean } | undefined =>
    docs.length || freight ? { first: docs.length ? b(listIn(docs.map((d) => `the ${lowerFirst(d.en)}`), "en"), listIn(docs.map((d) => d.ar), "ar")) : undefined, freight } : undefined,
  ownRequest: (ask: { first?: Bi; freight: boolean }): Bi => (!ask.first
    ? b("It gets its own request for its freight invoice once the goods are loaded.", "يصله طلب خاص بفاتورة الشحن بعد تحميل البضاعة.")
    : ask.freight ? b(`It gets its own request for ${ask.first.en}, and for its freight invoice once the goods are loaded.`, `يصله طلب خاص بـ${ask.first.ar}، وبفاتورة الشحن بعد تحميل البضاعة.`)
    : b(`It gets its own request for ${ask.first.en}.`, `يصله طلب خاص بـ${ask.first.ar}.`)),
  /** the importer's forwarder books once the deal stands: after the credit, the payment in advance, or the proforma */
  forwarderAsked: (name: string, ask: { first?: Bi; freight: boolean }, payment?: string): Bi => {
    const freight = b(ask.first ? ", and for its freight invoice once the goods are loaded" : "", ask.first ? "، وفاتورة الشحن بعد تحميل البضاعة" : "");
    if (!ask.first) return b(`The forwarder, ${name}, is asked for its freight invoice once the goods are loaded.`, `يُطلب من وكيل الشحن ${name} فاتورة الشحن بعد تحميل البضاعة.`);
    const what = ask.first, more = ask.freight ? freight : b("", "");
    return payment === "lc"
      ? b(`The forwarder, ${name}, is asked for ${what.en} once the letter of credit is in${more.en}.`, `يُطلب من وكيل الشحن ${name} ${what.ar} بعد ورود الاعتماد المستندي${more.ar}.`)
      : payment === "advance" ? b(`The forwarder, ${name}, is asked for ${what.en} once your payment reaches the supplier${more.en}.`, `يُطلب من وكيل الشحن ${name} ${what.ar} بعد وصول دفعتكم إلى المورد${more.ar}.`)
      : b(`The forwarder, ${name}, is asked for ${what.en} once the supplier's proforma invoice is in${more.en}.`, `يُطلب من وكيل الشحن ${name} ${what.ar} بعد ورود فاتورة المورد المبدئية${more.ar}.`);
  },
  /** the sailing dates come with the booking, from whoever books (the importer's forwarder, or the supplier's side) */
  bookingDates: (doc: Bi, youBook: boolean, supplier?: Bi): Bi => {
    const sup = supplier?.en.trim() ? supplier : b("the supplier", "المورد");
    return youBook ? b(`Dates and where the goods leave from come with the booking: your forwarder adds them to the file, and the ${doc.en} confirms them.`, `تأتي المواعيد ومكان المغادرة مع الحجز: يضيفها وكيل شحنكم إلى الملف، ويؤكدها ${doc.ar}.`)
      : b(`Dates and where the goods leave from come with the booking: ${sup.en} or its forwarder adds them to the file, and the ${doc.en} confirms them.`, `تأتي المواعيد ومكان المغادرة مع الحجز: يضيفها ${sup.ar} أو وكيل شحنه إلى الملف، ويؤكدها ${doc.ar}.`);
  },
  /** what the importer needn't send: its company papers, from its account, and the broker's appointment, signed before
   * or signed now as the file opens (never "already signed" before it is: run K, 10 November) */
  papers: (appointment?: "signed" | "signing"): Bi => b(`Your company papers come from your account${appointment === "signed" ? ", and the broker's appointment is the one you have already signed" : appointment === "signing" ? ", and the broker's appointment is the one you sign as you open it" : ""}. Nothing to send for them.`,
    `أوراق شركتكم من حسابكم${appointment === "signed" ? "، وتفويض المخلّص هو الذي وقّعتموه من قبل" : appointment === "signing" ? "، وتفويض المخلّص هو الذي توقّعونه عند فتح الملف" : ""}، ولا حاجة لإرسالها.`),
  signing: (broker: string): Bi => b(`You sign ${owns(broker)} appointment. Once it accepts, it gets your company papers and this file.`, `توقّعون تفويض ${broker}، وعند قبوله تصله أوراق شركتكم وهذا الملف.`),
  byEmail: (email: string): Bi => b(`You sign the appointment of the brokerage at ${email}. Sila e-mails it an invitation. Once it registers, the appointment waits for its answer, and this file goes to it when it accepts.`, `توقّعون تفويض مكتب التخليص صاحب البريد ${email}. ترسل صلة إليه دعوة، وعند تسجيله ينتظر التفويض ردّه، ويصله هذا الملف عند قبوله.`),
  /** the clearance left to another party: it names the broker (`who`: its name; the party's role where it has none yet) */
  /** the button that asks whoever arranges the clearance: named, never "them" (run H, D384) */
  askArrange: (as: "supplier" | "line" | "forwarder"): Bi => (as === "forwarder" ? b("Ask your forwarder to arrange it", "اطلبوا من وكيل شحنكم ترتيبه")
    : as === "line" ? b("Ask the shipping line to arrange it", "اطلبوا من الخط الملاحي ترتيبه") : b("Ask the supplier to arrange it", "اطلبوا من المورد ترتيبه")),
  arranging: (as: "supplier" | "line" | "forwarder", who?: string): Bi => {
    const w = who?.trim() ? b(who, who) : as === "supplier" ? b("the supplier", "المورد") : as === "line" ? b("the shipping line or its agent", "الخط الملاحي أو وكيله") : b("your forwarder", "وكيل شحنكم");
    return b(`${upperFirst(w.en)} is asked to name the customs broker. One you appointed gets the file once it accepts; one new to you, you appoint first.`, `يُطلب من ${w.ar} تسمية المخلّص الجمركي. يصل الملف إلى مخلّص فوّضتموه عند قبوله، ومخلّص جديد عليكم تفوّضونه أولاً.`);
  },
  awaited: (broker: string): Bi => b(`The file waits for ${broker}.`, `ينتظر الملف ${broker}.`),
  /** a further shipment under a credit already issued: the importer's copy of it goes on the file, with its bank */
  creditCopy: (ref: string, file: string): Bi => b(`Your copy of letter of credit ${ref} goes on the file from ${file}, with the bank that issued it. What that file drew on it comes off what it has left.`, `تُضاف نسختكم من الاعتماد ${ref} إلى الملف من ${file} مع البنك الذي أصدره، ويُخصم مما تبقّى منه ما سُحب عليه في ذلك الملف.`),
  /** the credit asked for with the proforma; the permits the goods need before they ship applied for first */
  creditAsked: (permits: Bi[]): Bi => permits.length
    ? b(`With the supplier's proforma invoice, apply for the ${permits.map((x) => lowerFirst(x.en)).join(" and ")}, then ask your bank for the letter of credit from the file: it uploads it through its own link.`, `بفاتورة المورد المبدئية اطلبوا ${listIn(permits.map((x) => x.ar), "ar")}، ثم اطلبوا من بنككم الاعتماد المستندي من الملف، فيرفعه عبر رابطه الخاص.`)
    : b("With the supplier's proforma invoice, ask your bank for the letter of credit from the file: it uploads it through its own link.", "بفاتورة المورد المبدئية اطلبوا من بنككم الاعتماد المستندي من الملف، فيرفعه عبر رابطه الخاص."),
  appointed: (broker: string): Bi => b(`Your appointment of ${broker} covers this shipment. Once it accepts, it gets the file and prepares the declaration from the checked documents.`, `يغطّي تفويضكم لـ${broker} هذه الشحنة، وعند قبوله يصله الملف ويُعدّ البيان من المستندات المفحوصة.`),
};

/** The new-file wizard's questions and choices that name the deal (new-shipment.tsx). */
export const wizardWords = {
  collection: (da: boolean): Bi => b(`Documentary collection, documents against ${da ? "acceptance" : "payment"}`, `التحصيل المستندي، المستندات مقابل ${da ? "القبول" : "الدفع"}`),
  madeIn: (country: Bi): Bi => b(`Made in ${country.en}`, `صُنع في ${country.ar}`),
  terms: (rule: string): Bi => b(`${rule} terms`, `شرط التسليم ${rule}`),
  fromZone: (zone: Bi): Bi => b(`From the ${zone.en}.`, `من ${zone.ar}.`),
  /** goods leaving another GCC state: from its local market (duty paid there) or a free zone there */
  localMarket: (country: Bi): Bi => b(`Imported into ${country.en}, the duty paid there.`, `مستوردة إلى ${country.ar} وسُدّدت رسومها هناك.`),
  freeZone: (country: Bi): Bi => b(`Held in a free zone in ${country.en}, not imported there.`, `محفوظة في منطقة حرة في ${country.ar} دون استيرادها.`),
  enteredGcc: (country: Bi): Bi => b(`The goods entered the GCC in ${country.en}: its customs declaration is asked. Where it shows the duty paid there, Kuwait doesn't charge it again.`, `دخلت البضاعة دول المجلس في ${country.ar}: يُطلب بيانها الجمركي هناك. وإذا أثبت سداد الرسوم، لا تُحصّل مرة أخرى في الكويت.`),
  /** what the draft picked up already has, so the one meant is recognised: a list of names that hold commas of their
   * own ("Co., Ltd."; "Table, kitchen or other household articles"), so semicolons between them, the goods and the
   * payment in the sentence's own case (the run of 10 November) */
  carryingOn: (x: { supplier?: Bi; goods?: Bi; way?: Bi; terms?: string; payment?: Bi }): Bi => {
    const chosen = [x.supplier, x.goods && b(lowerFirst(x.goods.en), x.goods.ar), x.way, x.terms ? b(x.terms, x.terms) : undefined, x.payment && b(lowerFirst(x.payment.en), x.payment.ar)].filter((y): y is Bi => !!y?.en.trim());
    return chosen.length ? b(`Carrying on with the shipment you started: ${chosen.map((y) => y.en).join("; ")}.`, `متابعة الشحنة التي بدأتموها: ${chosen.map((y) => y.ar).join("؛ ")}.`) : b("Carrying on with the shipment you started.", "متابعة الشحنة التي بدأتموها.");
  },
  howPay: (supplier?: Bi): Bi => { const sup = supplier?.en.trim() ? supplier : b("the supplier", "المورد"); return b(`How do you pay ${sup.en}?`, `كيف تدفعون إلى ${sup.ar}؟`); },
  underCredit: (ref: string): Bi => b(`Under letter of credit ${ref}`, `بموجب الاعتماد ${ref}`),
  creditDrawn: (file: string): Bi => b(`Already issued, first drawn on ${file}: it allows partial shipments.`, `صادر بالفعل، وسُحب أولاً على ${file}: ويجيز الشحن الجزئي.`),
  asAgreed: (supplier?: Bi): Bi => { const sup = supplier?.en.trim() ? supplier : b("the supplier", "المورد"); return b(`As agreed with ${sup.en}, which asks its carrier for it.`, `كما اتُّفق مع ${sup.ar}، ويطلبه المورد من ناقله.`); },
};
