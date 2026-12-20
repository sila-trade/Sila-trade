// The demo account's pack 58, on Test with the demo account (demo / demo): the one flow packs 53 to 57 leave out, a
// letter of credit. Jebel Ali Distribution FZE sells Indian basmati rice to Gulf Horizon Trading, shipped straight from
// Mundra by Pearl Gulf Line, CFR Shuwaikh Port, under Qibla Bank's irrevocable credit payable at sight (UCP 600). Rice
// is food and a plant product: the supplier sends India's health certificate (PAFN) and phytosanitary certificate
// (PAAF), Gulf Horizon PAAF's import permit. Cleared by Al-Mirqab, delivered by Gulf Maritime Agencies once the bank has
// released the documents. One planted defect that a fixed rule checks, and its corrected document:
//  58, the bill of lading made out to the shipper's order, where the credit calls for one to the order of Qibla Bank
//      (UCP 600 Art. 14(a): the bank examines the documents against the credit's terms).
// Everything is made up. Every day is counted from the run's day (the second argument, else PACK_DAY, else 20 December
// 2026): Sila takes no document dated after tomorrow. server/test/packs-58.test.ts replays every document through
// Sila's rules.
//   node scripts/packs/demo-58.cjs <out dir> [yyyy-mm-dd]   (writes <out dir> and <out dir>.zip)
const path = require("path");
const { C, num, container, sum, party, day, writePack } = require("./kit.cjs");
const { SUPPLIER, SUPPLIER_PICK, IMPORTER, BANK, SELLER_BANK } = require("./demo-53-57.cjs");

// ------------------------------------------------------------------ the run's day

const DAY = (require.main === module && process.argv[3]) || process.env.PACK_DAY || "2026-12-20";
if (!/^\d{4}-\d{2}-\d{2}$/.test(DAY)) throw new Error(`the run's day is yyyy-mm-dd, not ${DAY}`);
/** The day `n` days from the run's day (yyyy-mm-dd). */
const at = (n) => new Date(Date.parse(`${DAY}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** The same day `y` years on, less a day. */
const yearsOn = (d, y) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCFullYear(x.getUTCFullYear() + y); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };

// ------------------------------------------------------------------ the parties (the demo account's)

const BROKER = "Al-Mirqab Customs Brokerage";
const LINE = { name: "Pearl Gulf Line", addr: ["Jebel Ali Port, Gate 5", "Dubai, United Arab Emirates"], color: "#0b4f6c", mark: "PG" };
const SEA_AGENT = { name: "Gulf Maritime Agencies Co.", addr: ["Shuwaikh Port, Gate 1", "Shuwaikh, Kuwait"], color: "#0f4c5c" };
const QIBLA_ORDER = ["To the order of Qibla Bank K.S.C.P.", "Kuwait City, Kuwait"];
const SHIPPER_ORDER = ["To order of the shipper", "(endorsed in blank)"];

// ------------------------------------------------------------------ the shipment

const S58 = {
  key: "58-basmati-rice-sea-letter-of-credit", goods: "Basmati rice", supplier: SUPPLIER, importer: IMPORTER,
  pol: "Mundra, India (INMUN)", polCity: "Mundra", pod: "Shuwaikh Port, Kuwait (KWSWK)", place: "Dubai", incoterm: "CFR Shuwaikh Port", currency: "USD",
  vessel: "PEARL CORAL", voyage: "2651W", container: container("PGLU", "658041"), seal: "PG2651407", bl: "PGL26MUN05818", booking: "PGL-BK-26-05818",
  carrier: LINE,
  miller: { name: "Kesar Grain Mills Pvt. Ltd.", addr: ["G.T. Road, Taraori", "Karnal, Haryana, India"], fssai: "FSSAI 10821005000417" },
  invoiceNo: "JAD-INV-26-2058", proformaNo: "PI-JAD-26-0758", plNo: "JAD-PL-26-2058", marks: "GULF HORIZON / KUWAIT / JAD-2058 / 1-1840",
  lines: [
    { desc: "Basmati rice 1121, steamed, 5 kg bags in 20 kg cartons", hs: "100630000000", unit: "kg", qty: 16000, price: 1.42, origin: "IN", packages: 800, net: 16000, gross: 16480, batch: "KGM-2611-S5", produced: at(-41), expires: yearsOn(at(-41), 2), packSize: "4 x 5 kg bags" },
    { desc: "Basmati rice 1121, golden sella, 20 kg PP bags", hs: "100630000000", unit: "kg", qty: 20800, price: 1.31, origin: "IN", packages: 1040, net: 20800, gross: 21008, batch: "KGM-2611-G20", produced: at(-38), expires: yearsOn(at(-38), 2), packSize: "20 kg bag" },
  ],
  credit: { number: "QB-ILC-26-0958", days: 21, latest: at(-4), expiry: at(16), date: at(-23) },
  permit: { number: "PAAF-FIP-26-07731", date: at(-27), until: at(63) },
  health: { number: "EIC-KOC-26-HC-118204", verify: "EIC-V-7QK3-58TD", date: at(-15), body: "Export Inspection Council of India, Kochi" },
  phyto: { number: "PPQS-MUN-26-61937", date: at(-14), body: "Directorate of Plant Protection, Quarantine and Storage, Mundra" },
  coo: { number: "FIEO-CO-26-0412886", date: at(-15), chamber: "Federation of Indian Export Organisations (FIEO)" },
  release: "QB-REL-26-0958", received: "QB-DOC-26-0958", honoured: "QB-PAY-26-0958", request: "QB-RFP-26-0958",
  dates: { pi: at(-31), inv: at(-15), bl: at(-13), do: at(0), eta: at(0) },
};
S58.total = Math.round(C.total(S58.lines) * 100) / 100; S58.packages = sum(S58.lines, "packages"); S58.net = sum(S58.lines, "net"); S58.gross = sum(S58.lines, "gross");
const COUNTRY = { IN: "India" };
const LC_TERMS = `Irrevocable documentary credit ${S58.credit.number}, Qibla Bank K.S.C.P., available by payment at sight (UCP 600)`;

// ------------------------------------------------------------------ documents

function invoice(f, { number, date, payment, proforma = false, validUntil }) {
  const s = f.supplier;
  return {
    issuer: { name: s.name, lines: [...s.addr, `${s.email} · ${s.reg}`], color: s.color },
    title: proforma ? "Proforma invoice" : "Commercial invoice",
    meta: proforma ? [["Proforma no.", number], ["Date", date], ["Terms", f.incoterm], ["Valid until", validUntil]] : [["Invoice no.", number], ["Date", date], ["Terms", f.incoterm], ["Currency", f.currency]],
    meta2: [["Payment", payment], ["Shipped from", f.pol], ["Destination", f.pod], ...(proforma ? [] : [["Shipping marks", f.marks], ["Documentary credit", f.credit.number]])],
    parties: [{ label: "Seller / exporter", lines: party(s) }, { label: "Buyer / applicant", lines: [...party(f.importer), `${f.importer.cr} · Import licence ${f.importer.licence}`] },
      { label: "Bank details", lines: [s.bank.name, `SWIFT ${s.bank.bic}`, `IBAN ${s.bank.account}`] }],
    table: { cols: [["Description", "l"], ["HS code", "l"], ["Origin", "l"], ["Batch", "l"], ["Quantity", "r"], [`Unit price (${f.currency}/kg)`, "r"], [`Amount (${f.currency})`, "r"], ["Packages", "r"], ["Net kg", "r"], ["Gross kg", "r"]],
      rows: f.lines.map((l) => [l.desc, l.hs, COUNTRY[l.origin], l.batch, `${num(l.qty, 0)} ${l.unit}`, num(l.price), num(l.qty * l.price), `${num(l.packages, 0)} ${l.packSize === "20 kg bag" ? "bags" : "cartons"}`, num(l.net, 0), num(l.gross, 0)]),
      foot: [{ text: `Total ${f.incoterm}`, span: 6 }, num(f.total), num(f.packages, 0), num(f.net, 0), num(f.gross, 0)] },
    cert: proforma ? "This proforma invoice is our offer for the goods below, payable under the buyer's bank's irrevocable letter of credit at sight. The commercial invoice follows on shipment."
      : `We certify that this invoice is true and correct, that the goods are of Indian origin, milled and packed by ${f.miller.name} (${f.miller.fssai}), and that they are shipped under documentary credit ${f.credit.number}.`,
    signer: { name: s.contact, role: s.role }, stamp: { text: `${s.name.toUpperCase()} · ${proforma ? "OFFER" : "AUTHORISED SIGNATORY"}` }, place: f.place, date,
  };
}
/** The credit as Qibla Bank prints its MT700 (UCP 600). */
function letterOfCredit(f) {
  const c = f.credit;
  return {
    issuer: { name: BANK.name, lines: [...BANK.addr, `SWIFT ${BANK.bic}`], color: BANK.color, mark: BANK.mark },
    title: "Documentary credit", subtitle: "MT700 · issue of a documentary credit",
    meta: [["Credit no. (20)", c.number], ["Date of issue (31C)", c.date], ["Expiry (31D)", `${c.expiry}, Dubai`], ["Amount (32B)", `USD ${num(f.total)}`]],
    meta2: [["Form (40A)", "Irrevocable"], ["Rules (40E)", "UCP latest version"], ["Available (41A)", "With any bank, by payment"], ["Drafts (42C)", "At sight"]],
    parties: [{ label: "Applicant (50)", lines: party(f.importer) }, { label: "Beneficiary (59)", lines: [...party(f.supplier), `IBAN ${f.supplier.bank.account}`] }, { label: "Advising bank (57A)", lines: [SELLER_BANK.name, ...SELLER_BANK.addr, `SWIFT ${SELLER_BANK.bic}`] }],
    blocks: [
      // (each field under its own tag, as a credit prints them, so each is read as the field it is)
      { heading: "Port of loading (44E)", text: f.pol }, { heading: "Port of discharge (44F)", text: f.pod },
      { heading: "Latest date of shipment (44C)", text: c.latest },
      { heading: "Partial shipments (43P)", text: "Not allowed" }, { heading: "Transhipment (43T)", text: "Allowed" },
      { heading: "Goods (45A)", text: `${num(f.lines.reduce((a, l) => a + l.qty, 0), 0)} kg Indian basmati rice 1121 (steamed, 16,000 kg; golden sella, 20,800 kg), ${f.incoterm} (Incoterms 2020), as per proforma invoice ${f.proformaNo}.` },
      { heading: "Documents required (46A)", html: [
        "1. Signed commercial invoice in 3 originals, showing the credit number.",
        "2. Packing list showing each batch with its production and best-before dates.",
        "3. Full set of clean on board ocean bills of lading made out to the order of Qibla Bank K.S.C.P., marked freight prepaid, notify the applicant.",
        "4. Certificate of origin issued by a chamber or a trade body in India.",
        "5. Health certificate issued by the Export Inspection Council of India, naming each batch.",
        "6. Phytosanitary certificate issued by India's plant protection organisation.",
      ].map((x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;")).join("<br>").replace(/^/, "<p>").replace(/$/, "</p>") },
      { heading: "Additional conditions (47A)", text: "Insurance is covered by the applicant." },
      { heading: "Period for presentation (48)", text: "21 days after the date of shipment, within the validity of the credit." },
    ],
    cert: "We hereby issue this irrevocable documentary credit in your favour. It is subject to the Uniform Customs and Practice for Documentary Credits, 2007 revision, ICC Publication No. 600.",
    signer: { name: "Trade finance operations", role: BANK.name }, stamp: { text: `${BANK.name.toUpperCase()} · TRADE FINANCE`, color: BANK.color }, place: "Kuwait City", date: c.date,
  };
}
/** Qibla Bank's request to Gulf Horizon to settle the credit it honoured, as its system issues one (UCP 600 Art. 7). */
function requestForPayment(f) {
  return {
    issuer: { name: BANK.name, lines: [...BANK.addr, `SWIFT ${BANK.bic}`], color: BANK.color, mark: BANK.mark },
    title: "Request for payment · import documentary credit", subtitle: "Complying presentation honoured (UCP 600)",
    meta: [["Our reference", f.request], ["Credit no.", f.credit.number], ["Date", DAY], ["Amount", `USD ${num(f.total)}`]],
    parties: [{ label: "Applicant", lines: party(f.importer) }, { label: "Beneficiary", lines: party(f.supplier) }],
    table: { cols: [["Document", "l"], ["Number", "l"], ["Originals", "r"]], rows: [["Commercial invoice", f.invoiceNo, "3"], ["Packing list", f.plNo, "1"], ["Bill of lading", f.bl, "3/3"],
      ["Certificate of origin", f.coo.number, "1"], ["Health certificate", f.health.number, "1"], ["Phytosanitary certificate", f.phyto.number, "1"]] },
    cert: `We have honoured the complying presentation above under our credit ${f.credit.number} (our reference ${f.honoured}). Please settle the amount shown, with our charges, and we release the documents to you.`,
    signer: { name: "Trade finance operations", role: BANK.name }, stamp: { text: `${BANK.name.toUpperCase()} · TRADE FINANCE`, color: BANK.color }, place: "Kuwait City", date: DAY,
  };
}
function billOfLading(f, consignee) {
  const c = f.carrier;
  return {
    issuer: { name: c.name, lines: c.addr, color: c.color, mark: c.mark },
    title: "Bill of lading", subtitle: "Port to port shipment · ORIGINAL", meta: [["B/L no.", f.bl], ["Booking", f.booking], ["Shipped on board", f.dates.bl], ["Freight", "Prepaid"]],
    meta2: [["Vessel / voyage", `${f.vessel} ${f.voyage}`], ["Port of loading", f.pol], ["Port of discharge", f.pod], ["Originals issued", "3 (three)"]],
    // (the agent at the port of discharge, as a line's bill names it: the importer and the bank know where the delivery
    // order comes from; run on Test, 20 December)
    parties: [{ label: "Shipper", lines: party(f.supplier) }, { label: "Consignee", lines: consignee }, { label: "Notify party", lines: party(f.importer) },
      { label: "For delivery, apply to", lines: [SEA_AGENT.name, ...SEA_AGENT.addr] }],
    table: { cols: [["Container / seal", "l"], ["Marks", "l"], ["Packages", "r"], ["Description of goods", "l"], ["Gross kg", "r"]],
      rows: [[`${f.container} / ${f.seal}`, f.marks, num(f.packages, 0), `1 x 40' said to contain: ${f.goods}, ${num(f.net, 0)} kg net. Documentary credit ${f.credit.number}`, num(f.gross, 0)]] },
    cert: "Shipped on board in apparent good order and condition, unless otherwise noted, the goods described above for carriage to the port of discharge. One original bill of lading, duly endorsed, must be surrendered in exchange for the goods or a delivery order.",
    signer: { name: "Documentation desk", role: `As agent for the carrier, ${c.name}` }, stamp: { text: `${c.name.toUpperCase()} · SHIPPED ON BOARD`, color: c.color }, place: f.polCity, date: f.dates.bl,
  };
}
function healthCertificate(f) {
  return C.certificate(f, {
    title: "Health certificate for food of non-animal origin", number: f.health.number, date: f.health.date, place: "Kochi",
    issuer: f.health.body, issuerColor: "#1d5c2e", lines: ["Ministry of Commerce and Industry, Government of India", `Packer: ${f.miller.name}, ${f.miller.fssai}`],
    extra: [["Batches", f.lines.map((l) => l.batch).join(", ")], ["Verification code", f.health.verify]],
    table: { cols: [["Product", "l"], ["Batch", "l"], ["Produced", "l"], ["Best before", "l"], ["Net kg", "r"]], rows: f.lines.map((l) => [l.desc, l.batch, l.produced, l.expires, num(l.net, 0)]) },
    text: "The undersigned certifies that the rice described above was sampled and examined, that it is sound, wholesome and fit for human consumption, and that it meets the limits for aflatoxins, pesticide residues and heavy metals of the importing country.",
  });
}
function phytosanitary(f) {
  return C.certificate(f, {
    title: "Phytosanitary certificate", number: f.phyto.number, date: f.phyto.date, place: "Mundra",
    issuer: f.phyto.body, issuerColor: "#3f6212", lines: ["Plant Protection Organization of India", "To: the Plant Protection Organization of Kuwait"],
    extra: [["Place of origin", "Haryana, India"], ["Means of conveyance", `${f.vessel} ${f.voyage}`], ["Point of entry", "Shuwaikh Port"]],
    table: { cols: [["Commodity", "l"], ["Botanical name", "l"], ["Packages", "r"], ["Net kg", "r"]], rows: f.lines.map((l) => [l.desc, "Oryza sativa L.", num(l.packages, 0), num(l.net, 0)]) },
    text: "This is to certify that the plants or plant products described herein have been inspected according to appropriate official procedures and are considered to be free from the quarantine pests specified by the importing contracting party, and to conform with its current phytosanitary requirements (IPPC).",
  });
}
function importPermit(f) {
  return C.kuwaitPaper({ name: f.importer.name, nameAr: f.importer.nameAr, cr: f.importer.cr, person: "Fatima Al-Mutawa", role: "General manager" }, {
    title: "Import permit for plant products", titleAr: "إذن استيراد منتجات نباتية", number: f.permit.number, date: f.permit.date, validUntil: f.permit.until,
    issuer: "Public Authority for Agriculture Affairs and Fish Resources (PAAF), Plant Quarantine", issuerAr: "الهيئة العامة لشؤون الزراعة والثروة السمكية، الحجر الزراعي",
    text: `Permit to import ${num(f.net, 0)} kg of milled rice (Oryza sativa, HS 1006.30) from India through Shuwaikh Port, with India's phytosanitary certificate.`,
    textAr: "إذن باستيراد الأرز المذكور من الهند عبر ميناء الشويخ مع شهادة الصحة النباتية الهندية." });
}
function deliveryOrder(f, { number, date }) {
  return {
    issuer: { name: SEA_AGENT.name, lines: SEA_AGENT.addr, color: SEA_AGENT.color },
    title: "Delivery order", titleAr: "إذن تسليم", meta: [["Delivery order no.", number], ["Date", date], ["Bill of lading", f.bl], ["Vessel / voyage", `${f.vessel} ${f.voyage}`]],
    parties: [{ label: "Deliver to", lines: party(f.importer) }, { label: "Container / seal", lines: [f.container, `Seal ${f.seal}`] }],
    table: { cols: [["Marks", "l"], ["Packages", "r"], ["Description", "l"], ["Gross kg", "r"]], rows: [[f.marks, num(f.packages, 0), f.goods, num(f.gross, 0)]] },
    cert: `Original bill of lading surrendered, endorsed by Qibla Bank K.S.C.P. (release ${f.release}). Please deliver the goods above to the party named, against customs release. Freight and local charges settled.`,
    signer: { name: "Operations desk", role: SEA_AGENT.name }, stamp: { text: `${SEA_AGENT.name.toUpperCase()} · RELEASED`, color: SEA_AGENT.color }, place: "Kuwait", date,
  };
}

// ------------------------------------------------------------------ the select sheet

const linesRows = (f) => f.lines.map((l) => [`Invoice line: ${l.desc}`, `${l.hs}, India, ${num(l.qty, 0)} kg at ${f.currency} ${num(l.price)}, ${num(l.packages, 0)} packages, ${num(l.net, 0)} kg net, ${num(l.gross, 0)} kg gross; batch ${l.batch}, made ${day(l.produced)}, best before ${day(l.expires)}`]);
const SELECT58 = {
  title: "58. Basmati rice by sea, letter of credit",
  sub: `${SUPPLIER.name} sells Indian basmati rice to Gulf Horizon Trading, ${S58.incoterm}, USD ${num(S58.total)}, under Qibla Bank's irrevocable letter of credit at sight (UCP 600). The supplier ships from Mundra; Qibla Bank issues the credit from its desk, examines the documents against it and releases them once Gulf Horizon pays.`,
  sections: [
    { heading: "New shipment, as Gulf Horizon Trading", rows: [
      ["Supplier", "Who is your supplier?", SUPPLIER_PICK],
      ["Supplier", "Goods made in", `India (${SUPPLIER.short} resells them)`],
      ["Supplier", "Where do the goods ship from?", "India"],
      ["Goods", "Find the goods", "100630000000 (Basmati rice)"],
      ["Goods", "Approximate value, if you know it", `USD ${num(S58.total, 0)}`],
      ["Deal", "How do the goods travel?", "Sea"],
      ["Deal", "Delivery terms", "CFR (The supplier books the transport)"],
      ["Deal", `How do you pay ${SUPPLIER.short}?`, "Letter of credit"],
      ["Deal", "Does your bank finance it?", "Not financed"],
      ["Deal", "Which transport document?", "Paper bill of lading"],
      ["Transport", "Arriving at", "Shuwaikh Port"],
      ["Broker", "Who arranges the customs clearance?", BROKER],
      ["Broker", "When documents come in", "Send them on automatically"],
    ] },
    { heading: "When Sila asks later", rows: [
      ["Proforma: number, date, the lines, currency, delivery terms", `${S58.proformaNo}, ${day(S58.dates.pi)}, as printed`],
      ["The credit's bank", "On the file, name Qibla Bank as your bank and send it the proforma, asking for the credit"],
      ["As Qibla Bank: the credit", `${S58.credit.number}, issued ${day(S58.credit.date)}, USD ${num(S58.total)}, latest shipment ${day(S58.credit.latest)}, expiry ${day(S58.credit.expiry)}, available with any bank, presentation within ${S58.credit.days} days; it calls for the invoice, packing list, bill of lading, certificate of origin, health certificate and phytosanitary certificate; the bill to the order of the issuing bank`],
      ["Invoice: the seller's bank, SWIFT code, account; the credit's number", `${SUPPLIER.bank.name}, ${SUPPLIER.bank.bic}, ${SUPPLIER.bank.account}; ${S58.credit.number}`],
      ...linesRows(S58),
      ["Health certificate: number, reference to verify it, batches", `${S58.health.number}, ${S58.health.verify}, ${S58.lines.map((l) => l.batch).join(" and ")}`],
      ["Phytosanitary certificate", `${S58.phyto.number}, ${day(S58.phyto.date)}`],
      ["Certificate of origin", `${S58.coo.number}, ${S58.coo.chamber}, India`],
      ["PAAF import permit (Gulf Horizon's)", `${S58.permit.number}, ${day(S58.permit.date)}, valid until ${day(S58.permit.until)}`],
      [`Bill of lading (${LINE.name})`, `${S58.bl}, container ${S58.container} (its check digit holds), ${S58.vessel} ${S58.voyage}, shipped ${day(S58.dates.bl)}, ${num(S58.packages, 0)} packages, ${num(S58.gross, 0)} kg; v1 consignee: to order of the shipper; corrected: to the order of Qibla Bank; agent at arrival ${SEA_AGENT.name} (as the bill prints it, "For delivery, apply to"); expected arrival, from the line's schedule: ${day(S58.dates.eta)}`],
      ["As Jebel Ali Distribution, once the set is presented", "Send the paper originals to Qibla Bank: DHL Express, tracking 4417 2958 6610"],
      ["As Qibla Bank, once the set is presented", `Record the originals received (your reference ${S58.received}), examine the set against the credit and honour it (${S58.honoured}), upload \`10 Request for payment\` (${S58.request}) asking Gulf Horizon to settle, then release the documents (${S58.release})`],
      ["Before the delivery order", "It comes once the bank has released the documents and the goods have arrived: on the file, Change dates, arrival today"],
    ] },
    { heading: "Who uploads which file", rows: [
      [SUPPLIER.name, "01 proforma, 04 invoice, 05 packing list, 06 health certificate, 07 phytosanitary certificate, 08 certificate of origin, 09 → 09 corrected bill of lading"],
      ["Gulf Horizon Trading", "02 PAAF import permit"],
      ["Qibla Bank", "03 letter of credit, 10 request for payment, once it has honoured the set"],
      [SEA_AGENT.name, "11 delivery order, once the bank has released the documents"],
    ] },
    { heading: "What Sila should catch", rows: [
      ["09 bill of lading v1", "Against the credit's terms, Consignee the credit asks for: the bill is made out to the shipper's order, the credit calls for the order of Qibla Bank"],
      ["The rest", "Every document the credit calls for, in its time: shipped before the latest day, presented within 21 days and before expiry, the invoice naming the credit"],
    ] },
  ],
};

const README = `# Sila demo run: pack 58

Site: https://sila-iyj8.onrender.com (Test). Sign in as **demo** / **demo**: the account holds one seat for each role, and you switch seats from the account menu (the seats are listed in pack 53 to 57's README).

The flow packs 53 to 57 leave out: a **letter of credit**. ${SUPPLIER.name} sells Indian basmati rice to Gulf Horizon Trading, ${S58.incoterm}, USD ${num(S58.total)}, under Qibla Bank's irrevocable credit ${S58.credit.number}, payable at sight (UCP 600). None of the numbers repeat earlier packs. The folder's \`00 What to select\` has the answers for the new shipment, what Sila asks later, who uploads which file, and what Sila should catch.

Dates: the papers are dated for a run on ${day(DAY)}. Sila takes no document dated after tomorrow; the credit was issued ${day(S58.credit.date)}, the goods shipped ${day(S58.dates.bl)}, before the credit's latest day, ${day(S58.credit.latest)}.

Checked: the shipment was replayed through Sila's rules with these answers and documents. The planted defect fails the check named below, its corrected copy clears it, and nothing else fails.

## ${SELECT58.title}

- **Goods:** 16,000 kg basmati rice 1121, steamed, in 5 kg bags (batch KGM-2611-S5), and 20,800 kg golden sella in 20 kg bags (batch KGM-2611-G20), both 100630000000, milled and packed by ${S58.miller.name}. USD ${num(S58.total)}, ${S58.incoterm}.
- **Shipment:** ${num(S58.packages, 0)} packages, ${num(S58.gross, 0)} kg, one 40' container ${S58.container}; Pearl Gulf Line's B/L ${S58.bl}, ${S58.vessel} ${S58.voyage}, Mundra to Shuwaikh.
- **The credit:** as Gulf Horizon, name Qibla Bank on the file and send it the proforma, asking for the credit. As Qibla Bank, upload \`03 Letter of credit\` with its terms. The supplier then sees what the credit calls for and when.
- **Agencies:** rice is food (PAFN: India's health certificate, \`06\`) and a plant product (PAAF: India's phytosanitary certificate, \`07\`, and PAAF's import permit, Gulf Horizon's, \`02\`).
- **Defect:** the bill of lading is made out to the shipper's order; the credit calls for one to the order of Qibla Bank. On the credit's terms, "Consignee the credit asks for" fails. Send \`09 Bill of lading (corrected)\`.
- **Payment and release:** as Qibla Bank, record the originals received, examine the presented set and honour it, upload \`10 Request for payment\` asking Gulf Horizon to settle, then release the documents (${S58.release}). **Delivery order:** Gulf Maritime Agencies, after the release.

All papers are invented. The container number and the IBAN carry valid check digits.
`;

// ------------------------------------------------------------------ the pack

const shipments = [
  { key: S58.key, select: SELECT58, docs: [
    ["01 Proforma invoice.pdf", invoice(S58, { number: S58.proformaNo, date: S58.dates.pi, payment: "Irrevocable letter of credit at sight, issued by the buyer's bank, Qibla Bank (UCP 600)", proforma: true, validUntil: at(-10) })],
    ["02 Import permit (PAAF).pdf", importPermit(S58)],
    ["03 Letter of credit (Qibla Bank).pdf", letterOfCredit(S58)],
    ["04 Commercial invoice.pdf", invoice(S58, { number: S58.invoiceNo, date: S58.dates.inv, payment: LC_TERMS })],
    ["05 Packing list.pdf", C.packing({ ...S58, lines: S58.lines.map((l) => ({ ...l })) }, { number: S58.plNo, date: S58.dates.inv })],
    ["06 Health certificate.pdf", healthCertificate(S58)],
    ["07 Phytosanitary certificate.pdf", phytosanitary(S58)],
    ["08 Certificate of origin.pdf", C.origin(S58, { number: S58.coo.number, date: S58.coo.date, chamber: S58.coo.chamber, issuedIn: "India", place: "Mumbai" })],
    ["09 Bill of lading (DEFECT - to the shipper's order, not Qibla Bank's).pdf", billOfLading(S58, SHIPPER_ORDER)],
    ["09 Bill of lading (corrected).pdf", billOfLading(S58, QIBLA_ORDER)],
    ["10 Request for payment (Qibla Bank).pdf", requestForPayment(S58)],
    ["11 Delivery order (shipping agent).pdf", deliveryOrder(S58, { number: "GMA-DO-26-9258", date: S58.dates.do })],
  ] },
];

module.exports = { DAY, S58, SUPPLIER, IMPORTER };
if (require.main === module) {
  const OUT = path.resolve(process.argv[2] ?? "Sila-demo-pack-58");
  writePack({ out: OUT, readme: README, shipments }).then((zip) => console.log(zip)).catch((e) => { console.error(e.message ?? e); process.exit(1); });
}
