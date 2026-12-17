import { edged, msg, renderBi, fragment } from "./msg";
import { type Bi, isolate, lowerFirst, listBi } from "../i18n";
import { WIZARD_UI } from "./wizard-ui";
import type { BlKind, Financing, Mode, Payment, Shipment, State } from "./types";
import { financeable, throughBanks } from "./types";
import { buyerCarries } from "./incoterms";
import { BULK_CARGO, modeTerms } from "./mode-words";
import { billForm } from "./catalog";
import { dueOf } from "./engine";
import { codesConfirmed, keptByImporter, sentBack } from "./rows";

// What the goods and duty card says (goods.tsx): the invoice it waits for, each line's code and duty, the duty-free claim,
// the customs system's figure against the estimate, and the codes confirmed, as functions of the file (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Before the invoice's lines are on the file: with the importer until it sends it on, or still to come from its sender. */
export function goodsWaitingWords(st: Pick<State, "orgs">, s: Shipment) {
  const it = s.checklist.find((i) => i.type === "INV");
  // in, but with the importer until it releases it (docs/adr/0014)
  if (keptByImporter(it) && !sentBack(it)) {
    return { title: renderBi(msg("goods.goodsWaitingWords.1", { imp: { org: s.importer, or: msg("part.importer") } }), { st }), sub: renderBi(msg("goods.goodsWaitingWords.2", { imp: { org: s.importer, or: msg("part.importer") } }), { st }) };
  }
  const by = it?.owner ?? s.exporter;
  return { title: b("Waiting for the supplier's invoice", "بانتظار فاتورة المورد"),
    // (its due day once the dates set it: before then, none is said)
    sub: renderBi(msg("goods.waiting.sub", { who: { org: by, role: true }, due: { date: dueOf(it) } }), { st: st as never, s }) };
}

/** A part of the customs value the delivery terms already include. */
export const inPriceWords = (rule: string): Bi => fragment(msg("goods.goodsWaitingWords.3", { rule: { code: `${rule}` } }));
/** The invoice form's field for a D-term price's costs after import, shown apart on the invoice (value.ts afterImport). */
export const afterImportField: Bi = b("Duty and delivery after import included in the price, if the invoice shows them apart", "الرسوم والتوصيل بعد الاستيراد المشمولة في السعر، إن فصلتها الفاتورة");
/** A D-term price's costs after import, shown apart on the invoice and taken off the customs value (value.ts afterImport). */
export const afterImportWords = (a: { amount: number; currency: string }): { line: Bi; note: Bi } => ({
  line: renderBi(msg("goods.afterImportOff", { amount: { money: a.amount, currency: a.currency } })),
  note: b("The duty and the delivery after import that the invoice shows apart are taken off the value. ", "وتُطرح من القيمة الرسوم والتوصيل بعد الاستيراد كما تبيّنها الفاتورة. ") });
/** A line's code that isn't Kuwait's twelve digits, and a specific duty estimated at 5%. */
/** A line customs' own HS search splits into others: the broker picks the subdivision. */
export const unlistedCodeWords = (): Bi => renderBi(msg("goods.unlistedCode"));
export const shortCodeWords = (hs: string): Bi => renderBi(msg("goods.goodsWaitingWords.4", { length: { n: hs.length } }));
export const specificDutyWords = (note: string): Bi => renderBi(msg("goods.goodsWaitingWords.5", { note: { code: `${note}` } }));

/** The duty a duty-free claim leaves at stake: not met (with why), or none once the certificate of origin backs it. */
export const claimWords = (unbacked: number, problems?: Bi[]): Bi => problems
  ? renderBi(msg("goods.claimNotMet", { problems: { list: problems.map((x) => ({ text: x })), join: "semi" }, amount: { money: unbacked, fils: true } }))
  : edged(renderBi(msg("filing.duty.claim", { met: { key: "unshown" }, duty: { money: unbacked, fils: true }, coo: { docType: "COO" } })), "", ".");

/** The customs system's figure against Sila's estimate. `gap`: the share it differs by. */
export const dutyGapWords = (gap: number): Bi => { const pct = Math.round(Math.abs(gap) * 100); return fragment(msg("goods.dutyGapWords.1", { gap: { key: (gap > 0) ? "yes" : "no" }, pct: { code: `${pct}` } })); };

/** The codes the broker confirmed, by whom and when. */
export function codesConfirmedWords(st: Pick<State, "people" | "orgs">, s: Shipment): Bi | undefined {
  const c = codesConfirmed(s);
  if (!c) return undefined;
  return renderBi(msg("goods.codesConfirmedWords.1", { by: { person: c.by, or: msg("part.broker") }, at: { date: c.at } }), { st });
}
/** The exchange rates the estimate uses: the Central Bank of Kuwait's of a day. */
export const ratesWords = (date: string): Bi => renderBi(msg("goods.codesConfirmedWords.2", { date: { date: date } }));

/** The file's checks, counted (checks.tsx): what failed, what to note, what passed, what waits for documents. */
export function checksCountWords({ fails, warns, passed, waiting }: { fails: number; warns: number; passed: number; waiting: number }): Bi {
  const head = fails ? fragment(msg("goods.checksCountWords.1", { fails: { n: fails } })) : warns ? fragment(msg("goods.checksCountWords.2", { warns: { n: warns } })) : waiting ? fragment(msg("goods.checksCountWords.3", { passed: { n: passed } })) : b("All passed", "اجتازت كلها");
  const parts = [head, fails > 0 && warns > 0 ? fragment(msg("goods.checksCountWords.2", { warns: { n: warns } })) : undefined, waiting > 0 ? fragment(msg("goods.checksCountWords.5", { waiting: { n: waiting } })) : undefined].filter((x): x is Bi => !!x);
  return b(parts.map((x) => x.en).join(" · "), parts.map((x) => x.ar).join(" · "));
}
/** The checks folded away: the others, with how many. */
export const moreChecksWords = (rest: number, issues: boolean): Bi => (issues ? renderBi(msg("goods.checksCountWords.6", { rest: { n: rest } })) : renderBi(msg("goods.checksCountWords.7", { rest: { n: rest } })));
/** Customs asks for a corrected copy of a document. */
export const askCorrectedWords = (doc: Bi): Bi => renderBi(msg("goods.checksCountWords.8", { doc: { text: doc, noun: true } }));

/** How many of an importer's suppliers show before it searches: the most recent (engine.ts supplierChoices). */
export const SUPPLIERS_SHOWN = 6;
/**
 * Picking the supplier (new-shipment.tsx, name-supplier.tsx): "A new supplier" first, then the most recent ones, and a
 * search once there are more than SUPPLIERS_SHOWN (the owner, 6 November).
 */
export function supplierPickWords(total: number, forClient = false) {
  return {
    search: forClient ? b("Search your client's suppliers", "ابحثوا في مورّدي عميلكم") : b("Search your suppliers", "ابحثوا في مورّديكم"),
    placeholder: b("Name, e-mail or country", "الاسم أو البريد أو الدولة"),
    recent: total > SUPPLIERS_SHOWN ? renderBi(msg("goods.supplierPickWords.1", { sUPPLIERSSHOWN: { n: SUPPLIERS_SHOWN }, total: { n: total } })) : undefined,
    none: forClient ? b("None of your client's suppliers matches. Check the spelling, or add it as a new supplier.", "لا يطابق البحثَ أيٌّ من مورّدي عميلكم. تحقّقوا من الكتابة، أو أضيفوه مورّداً جديداً.")
      : b("None of your suppliers matches. Check the spelling, or add it as a new supplier.", "لا يطابق البحثَ أيٌّ من مورّديكم. تحقّقوا من الكتابة، أو أضيفوه مورداً جديداً.") };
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
    firstGoods: renderBi(msg("goods.firstSupplier", { name: { code: first } })),
    goods: b("Find its goods", "ابحثوا عن بضاعته"),
    // (its own country unless that is a GCC or Arab one: that origin is a duty-free claim, stated, never assumed)
    madeIn: b("Where its goods are made", "أين تُصنع بضاعته"),
    madeInOwn: b("Its own country", "بلده"),
    moreGoods: b("Add more of its goods", "أضيفوا بضاعة أخرى له"),
    // (the form's preview: each further supplier owes its own invoice, asked as the file opens, on its own link; D248)
    owner: (name: string) => b(name || "Your other supplier", name || "المورد الآخر"),
    asked: (name: string) => renderBi(msg("goods.supplier.asked", { name: { code: name }, inv: { docType: "INV" } })) };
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
export function orderGoesWords(o: { name: string; email?: string; payment: string; credit?: string; docs: number; client?: boolean }): Bi {
  const who = { name: { text: b(o.name, isolate(o.name)) }, email: { text: b(o.email ?? "", o.email ? isolate(o.email) : "") }, named: { key: o.name ? "yes" : "no" }, mailed: { key: o.email ? "yes" : "no" } };
  const how = o.payment === "lc" && o.credit ? "credit" : o.payment === "lc" || o.payment === "advance" || o.payment === "cad" ? o.payment : "other";
  return renderBi(msg("order.goes", { ...who, buyer: { key: o.client ? "client" : "you" }, how: { key: how }, docs: { n: o.docs }, others: { n: o.docs - 1 }, credit: { text: b(o.credit ?? "", o.credit ? isolate(o.credit) : "") }, proforma: { docType: "PROFORMA" }, lc: { docType: "LC" } }));
}

/**
 * What the deal chosen in the new-file wizard means for the file (new-shipment.tsx), a line each: who books the main
 * transport (Incoterms 2020: the buyer under E and F rules), the payment's course and any bank's part, a bank's
 * financing, how the bill reaches the importer, and bulk or multimodal carriage. `supplier`: its name once chosen.
 */
export function dealMeansWords(d: { incoterm: string; payment?: Payment | ""; collection?: "dp" | "da"; drawing?: { ref: string }; financing?: Financing;
  mode?: Mode | ""; bill?: BlKind | ""; telex?: boolean; multimodal?: boolean; bulk?: boolean }, supplier?: Bi): Bi[] {
  const sup = supplier?.en.trim() ? supplier : b("the supplier", "المورد");
  // (the supplier by its name where the form has it, in both languages)
  const named = { named: { key: supplier?.en.trim() ? "yes" : "no" }, supplier: { text: sup } };
  const out: Bi[] = [];
  if (d.incoterm) out.push(buyerCarries(d.incoterm)
    ? b("You book and pay the main transport. Name your forwarder on the next step if you have one.", "تحجزون أنتم النقل الرئيسي وتدفعونه. اذكروا وكيل شحنكم في الخطوة التالية إن وُجد.")
    : renderBi(msg("goods.deal.sellerBooks", { ...named, terms: { key: d.incoterm === "DDP" ? "ddp" : d.incoterm === "CIF" || d.incoterm === "CIP" ? "insured" : "other" } })));
  if (d.payment === "lc" && d.drawing) out.push(renderBi(msg("goods.deal.furtherDrawing", { ...named, lc: { docType: "LC", short: true }, ref: { code: d.drawing.ref }, pro: { docType: "PROFORMA" } })));
  else if (d.payment === "lc") out.push(b("The supplier accepts the order and sends its proforma invoice. Your bank issues the credit with it. The banks examine the supplier's documents against the credit before paying.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ويصدر بنككم الاعتماد بموجبها. وتفحص البنوك مستندات المورد مقابل الاعتماد قبل الدفع."));
  // the deal first under every payment: the supplier's proforma states it, and its shipping documents follow
  else if (d.payment === "cad" && d.collection === "da") out.push(b("The supplier accepts the order and sends its proforma invoice. Its documents then go through the banks with its collection instruction: your bank presents them to you, and hands them over when you accept the draft.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنككم إليكم ويسلّمها عند قبولكم الكمبيالة."));
  else if (d.payment === "cad") out.push(b("The supplier accepts the order and sends its proforma invoice. Its documents then go through the banks with its collection instruction: your bank presents them to you, and hands them over when you pay.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنككم إليكم ويسلّمها عند الدفع."));
  else if (d.payment === "advance") out.push(b("The supplier accepts the order and sends its proforma invoice: you pay against it, and the supplier ships once the money is in. No bank handles the documents: the supplier sends them to you.", "يقبل المورد الطلب ويرسل فاتورته المبدئية: تدفعون بموجبها، ويشحن المورد بعد وصول المبلغ. ولا يتولى أي بنك المستندات: يرسلها المورد إليكم."));
  // (nothing sold: no deal comes first; the supplier sends its proforma invoice for customs with its shipping documents)
  else if (d.payment === "ncv") out.push(b("Nothing is paid: the supplier sends its proforma invoice, stating the goods' value for customs, with its shipping documents. Customs charges duty on that value.", "لا يُدفع شيء: يرسل المورد فاتورته المبدئية التي تذكر قيمة البضاعة للجمارك مع مستندات الشحن، وتُحتسب الرسوم الجمركية على تلك القيمة."));
  else if (d.payment) out.push(b("The supplier accepts the order and sends its proforma invoice, then its shipping documents. No bank handles the documents: the supplier sends them to you.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم مستندات الشحن. ولا يتولى أي بنك المستندات: يرسلها المورد إليكم."));
  // financed by the bank, as chosen with the file: what it means in practice, the bank deciding it
  const financed = d.financing && financeable(d) ? d.financing : undefined;
  if (financed === "murabaha") out.push(b("With Murabaha, the supplier accepts the order subject to your bank's financing. Your bank decides it, then buys the goods and sells them to you, payable later.", "وفي المرابحة يقبل المورد الطلب رهناً بتمويل بنككم. يقرّر البنك التمويل، ثم يشتري البضاعة ويبيعها لكم بثمن مؤجل."));
  else if (financed === "trust_receipt") out.push(b("With the import loan, your bank decides it, then pays for the documents and releases them to you against your trust receipt. You repay the loan later.", "وفي قرض الاستيراد يقرّر بنككم التمويل، ثم يدفع قيمة المستندات ويفرج عنها إليكم مقابل إيصال الأمانة. وتسدّدون القرض لاحقاً."));
  // by sea, how the bill reaches the importer follows the form agreed
  const banks = throughBanks(d);
  if (d.payment && d.mode === "sea" && d.bill) out.push(d.bill === "ebl"
    ? banks ? b("The eBL passes through the banks in Sila, with nothing to courier.", "يمر سند الشحن الإلكتروني عبر البنوك في صلة دون بريد.")
      : b("The eBL passes to you in Sila, with nothing to courier.", "ينتقل سند الشحن الإلكتروني إليكم في صلة دون بريد.")
    : d.bill === "paper"
      ? banks ? b("The paper originals travel through the banks.", "تمر الأصول الورقية عبر البنوك.")
        : d.telex ? b("The supplier surrenders the originals at origin (telex release): the shipping agent releases the goods to you without one.", "يسلّم المورد الأصول في بلد الشحن (إفراج برقي): يسلّم الوكيل الملاحي البضاعة إليكم دون أصل.")
        : b("The paper originals come to you by courier.", "تصلكم الأصول الورقية بالبريد السريع.")
      : b("No originals: the goods are released to you as named consignee.", "لا أصول: تُسلَّم إليكم البضاعة بصفتكم المرسل إليه المسمّى."));
  // (into a Kuwaiti port or the airport, the forwarder's agent there takes the goods from the last carrier and releases
  // them to the holder of this bill: engine.ts underHouseBill)
  if (d.multimodal && d.mode !== "land") out.push(b("One multimodal bill of lading from origin covers every leg to Kuwait. The forwarder's agent where the goods arrive releases them against it. Its originals come by courier or through the banks.",
    "يغطي سند شحن متعدد الوسائط واحد من بلد المنشأ كل مراحل النقل حتى الكويت، ويفرج وكيل الشحن حيث تصل البضاعة عنها مقابله. وتصل أصوله بالبريد السريع أو عبر البنوك."));
  if (d.mode === "land" && d.multimodal) out.push(b("One multimodal bill of lading from origin covers the sea leg to the GCC port and the road leg to the border. Its originals come by courier or through the banks, not with the truck.",
    "يغطي سند شحن متعدد الوسائط واحد من بلد المنشأ الرحلة البحرية إلى الميناء الخليجي والرحلة البرية حتى المنفذ، وتصل أصوله بالبريد السريع أو عبر البنوك لا مع الشاحنة."));
  // (in bulk, the bill the parties agreed: a charter party bill on paper, or the sea waybill or eBL, with no containers on it)
  if (d.bulk) out.push(d.bill === "swb" || d.bill === "ebl"
    ? renderBi(msg("goods.deal.bulkOn", { bulk: { text: BULK_CARGO }, doc: { docType: billForm({ mode: "sea", billKind: d.bill }, "BL") }, supplier: { text: sup }, weight: { docType: "WEIGHT" }, pl: { docType: "PL" } }))
    : renderBi(msg("goods.deal.bulk", { bulk: { text: BULK_CARGO }, supplier: { text: sup }, cp: { docType: "CHARTER" }, bl: { docType: "BL" }, weight: { docType: "WEIGHT" }, pl: { docType: "PL" } })));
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
    docs.length || freight ? { first: docs.length ? listBi(docs.map((d) => fragment(msg("plan.owed.docs", { docs: { list: [{ text: d, noun: true }] } })))) : undefined, freight } : undefined,
  ownRequest: (ask: { first?: Bi; freight: boolean }): Bi => (!ask.first
    ? b("It gets its own request for its freight invoice once the goods are loaded.", "يصله طلب خاص بفاتورة الشحن بعد تحميل البضاعة.")
    : ask.freight ? renderBi(msg("goods.dealMeansWords.2", { doc: { docType: "FREIGHT" }, first: { text: ask.first } }))
    : renderBi(msg("goods.dealMeansWords.3", { first: { text: ask.first } }))),
  /** the importer's forwarder books once the deal stands: after the credit, the payment in advance, or the proforma */
  forwarderAsked: (name: string, ask: { first?: Bi; freight: boolean }, payment?: string): Bi => {
    const freight = b(ask.first ? ", and for its freight invoice once the goods are loaded" : "", ask.first ? "، وفاتورة الشحن بعد تحميل البضاعة" : "");
    if (!ask.first) return renderBi(msg("goods.dealMeansWords.4", { doc: { docType: "FREIGHT" }, same: { code: `${name}` } }));
    const what = ask.first, more = ask.freight ? freight : b("", "");
    return payment === "lc"
      ? renderBi(msg("goods.dealMeansWords.5", { doc: { docType: "LC" }, same: { code: `${name}` }, what: { text: what }, more: { text: more } }))
      : payment === "advance" ? renderBi(msg("goods.dealMeansWords.6", { same: { code: `${name}` }, what: { text: what }, more: { text: more } }))
      : renderBi(msg("goods.forwarder.afterProforma", { same: { code: name }, what: { text: what }, more: { text: more }, pro: { docType: "PROFORMA" } }));
  },
  /** the sailing dates come with the booking, from whoever books: the importer's forwarder, the importer itself with
   * none (manual run 7, M101: "your forwarder adds them" with "None, or not yet" chosen), or the supplier's side */
  bookingDates: (doc: Bi, youBook: boolean, supplier?: Bi, forwarder = true, carried?: { mode?: Mode; bulk?: boolean }): Bi => {
    return renderBi(msg("wizard.bookingDates", { who: { key: !youBook ? "supplier" : forwarder ? "forwarder" : "you" }, named: { key: supplier?.en.trim() ? "yes" : "no" }, sup: { text: supplier ?? { en: "", ar: "" } }, doc: { text: doc }, booking: { text: modeTerms(carried).booking } }));
  },
  /** what the importer needn't send: its company papers, from its account, and the broker's appointment, signed before
   * or signed now as the file opens (never "already signed" before it is: run K, 10 November) */
  papers: (appointment?: "signed" | "signing"): Bi => renderBi(msg("goods.papers", { appointment: { key: appointment ?? "none" } })),
  signing: (broker: string): Bi => renderBi(msg("goods.signing", { broker: { text: { en: broker, ar: broker }, owns: true } })),
  byEmail: (email: string): Bi => renderBi(msg("goods.dealMeansWords.8", { email: { code: `${email}` } })),
  /** the clearance left to another party: it names the broker (`who`: its name; the party's role where it has none yet) */
  /** the button that asks whoever arranges the clearance: named, never "them" (run H, D384) */
  askArrange: (as: "supplier" | "line" | "forwarder"): Bi => (as === "forwarder" ? b("Ask your forwarder to arrange it", "اطلبوا من وكيل شحنكم ترتيبه")
    : as === "line" ? b("Ask the shipping line to arrange it", "اطلبوا من الخط الملاحي ترتيبه") : b("Ask the supplier to arrange it", "اطلبوا من المورد ترتيبه")),
  arranging: (as: "supplier" | "line" | "forwarder", who?: string): Bi => {
    // (the line by its part, as the opening form names it: its words are the carriage's, wizard-ui.ts)
    const named = who?.trim() ? b(who.trim(), who.trim()) : as === "line" ? b(lowerFirst(WIZARD_UI.theShippingLineOrIts.en), WIZARD_UI.theShippingLineOrIts.ar) : undefined;
    return renderBi(msg("goods.dealMeansWords.9", { named: { key: named ? "yes" : "no" }, who: { text: named ?? { en: "", ar: "" } }, as: { key: as } }));
  },
  awaited: (broker: string): Bi => renderBi(msg("goods.dealMeansWords.10", { broker: { code: `${broker}` } })),
  /** a further shipment under a credit already issued: the importer's copy of it goes on the file, with its bank */
  creditCopy: (ref: string, file: string): Bi => renderBi(msg("goods.dealMeansWords.11", { doc: { docType: "LC", short: true }, ref: { code: `${ref}` }, file: { code: `${file}` } })),
  /** the credit asked for with the proforma; the permits the goods need before they ship applied for first */
  creditAsked: (permits: Bi[]): Bi => renderBi(msg("goods.creditAsked", { pro: { docType: "PROFORMA" }, permits: { list: permits.map((x) => ({ text: x, noun: true })) }, has: { key: permits.length ? "yes" : "no" }, lc: { docType: "LC" } })),
  appointed: (broker: string): Bi => renderBi(msg("goods.dealMeansWords.12", { broker: { code: `${broker}` } })) };

/** The new-file wizard's questions and choices that name the deal (new-shipment.tsx). */
export const wizardWords = {
  collection: (da: boolean): Bi => renderBi(msg("goods.wizardWords.1", { da: { key: da ? "yes" : "no" } })),
  madeIn: (country: Bi): Bi => renderBi(msg("goods.dealMeansWords.13", { country: { text: country } })),
  terms: (rule: string): Bi => fragment(msg("goods.dealMeansWords.14", { rule: { code: `${rule}` } })),
  fromZone: (zone: Bi): Bi => renderBi(msg("goods.dealMeansWords.15", { zone: { text: zone } })),
  /** goods leaving another GCC state: from its local market (duty paid there) or a free zone there */
  localMarket: (country: Bi): Bi => renderBi(msg("goods.dealMeansWords.16", { country: { text: country } })),
  freeZone: (country: Bi): Bi => renderBi(msg("goods.dealMeansWords.17", { country: { text: country } })),
  enteredGcc: (country: Bi): Bi => renderBi(msg("goods.gcc.entered", { country: { text: country }, decl: { docType: "DECL" } })),
  /** what the draft picked up already has, so the one meant is recognised: a list of names that hold commas of their
   * own ("Co., Ltd."; "Table, kitchen or other household articles"), so semicolons between them, the goods and the
   * payment in the sentence's own case (the run of 10 November) */
  carryingOn: (x: { supplier?: Bi; goods?: Bi; way?: Bi; terms?: string; payment?: Bi }): Bi => {
    const chosen = [x.supplier, x.goods && b(lowerFirst(x.goods.en), x.goods.ar), x.way, x.terms ? b(x.terms, x.terms) : undefined, x.payment && b(lowerFirst(x.payment.en), x.payment.ar)].filter((y): y is Bi => !!y?.en.trim());
    return chosen.length ? renderBi(msg("goods.carryingOn", { chosen: { list: chosen.map((y) => ({ text: y })), join: "semi" } })) : b("Carrying on with the shipment you started.", "متابعة الشحنة التي بدأتموها.");
  },
  howPay: (supplier?: Bi, client = false): Bi => renderBi(msg("goods.dealMeansWords.19", { named: { key: supplier?.en.trim() ? "yes" : "no" }, sup: { text: supplier ?? { en: "", ar: "" } }, buyer: { key: client ? "client" : "you" } })),
  underCredit: (ref: string): Bi => renderBi(msg("goods.dealMeansWords.20", { doc: { docType: "LC", short: true }, ref: { code: `${ref}` } })),
  creditDrawn: (file: string): Bi => renderBi(msg("goods.dealMeansWords.21", { file: { code: `${file}` } })),
  /** In containers, the line's own bill: the one agreed (a sea waybill or an eBL), else its bill of lading. */
  lineBill: (bill?: BlKind | ""): Bi => renderBi(msg("goods.lineBill", { carrier: { text: modeTerms("sea").carrier }, doc: { docType: billForm({ mode: "sea", billKind: bill || undefined }, "BL") } })),
  asAgreed: (supplier?: Bi): Bi => renderBi(msg("goods.dealMeansWords.22", { named: { key: supplier?.en.trim() ? "yes" : "no" }, sup: { text: supplier ?? { en: "", ar: "" } } })) };
