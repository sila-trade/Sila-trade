// The demo account's manual run, packs 53 to 57, on Test with the demo account (demo / demo): one company for each role,
// Jebel Ali Distribution FZE selling to Gulf Horizon Trading, cleared by Al-Mirqab, carried by Pearl Gulf Line and
// Al-Wafra, delivered by Gulf Maritime Agencies and Al-Sahraa Air Cargo, collected by Qibla Bank, PAFN and PAI at their
// desks. The same five configurations as the owner's packs 12 to 16, on new goods models, numbers and days. Each shipment
// carries one planted defect that a fixed rule in Sila checks, and its corrected document:
//  53, Wi-Fi routers and access points by air from Shenzhen, open account: CITRA's type approval names one model of two;
//  54, frozen chicken by sea from Santos, paid in advance on the buyer's word: the health certificate names a batch that
//      isn't on the packing list;
//  55, split air conditioners by sea from Ningbo, documents against payment through Qibla Bank: the G-mark certificate ran
//      out before the goods arrive;
//  56, Chinese household plastics by road from the Jebel Ali free zone to Nuwaiseeb, open account, Al-Wafra's truck; the
//      importer asks an inspection company of its own for its report by e-mail: the consignment note counts 30 cartons
//      short;
//  57, stainless steel cookware by sea from Mersin, paid in advance: the transfer went to an account the proforma doesn't
//      name.
// Everything is made up. Every day is counted from the run's day (the second argument, else PACK_DAY, else 17 December
// 2026): Sila takes no document dated after tomorrow, and the papers that follow an advance payment are dated that day.
// server/test/packs-53-57.test.ts replays every document through Sila's rules.
//   node scripts/packs/demo-53-57.cjs <out dir> [yyyy-mm-dd]   (writes <out dir> and <out dir>.zip)
const path = require("path");
const { C, num, iban, spaced, container, awb, sum, party, day, writePack } = require("./kit.cjs");

// ------------------------------------------------------------------ the run's day

const DAY = (require.main === module && process.argv[3]) || process.env.PACK_DAY || "2026-12-17";
if (!/^\d{4}-\d{2}-\d{2}$/.test(DAY)) throw new Error(`the run's day is yyyy-mm-dd, not ${DAY}`);
/** The day `n` days from the run's day (yyyy-mm-dd). */
const at = (n) => new Date(Date.parse(`${DAY}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** The same day `y` years on, less a day (a certificate's last day). */
const yearsOn = (d, y) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCFullYear(x.getUTCFullYear() + y); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };

// ------------------------------------------------------------------ the parties (the demo account's, one for each role)

const SUPPLIER = {
  name: "Jebel Ali Distribution FZE", short: "Jebel Ali Distribution", email: "shipping@jadist.example.com", country: "AE", contact: "Rashid Khan", role: "Shipping manager", color: "#6b3a12",
  addr: ["Jebel Ali Free Zone, South Zone, Plot S30412", "Dubai, United Arab Emirates"], reg: "JAFZA licence 184402", // (as Sila has it registered: seed.ts, the company papers)
  bank: { name: "Emirates Gulf Bank, Jebel Ali Branch", bic: "EGBKAEAD", account: spaced(iban("AE", "0340001029384756102")) },
};
// (the importer's list holds the suppliers of its earlier shipments, not every exporter on Sila: the first time, the
// supplier is added by its e-mail, which Sila matches to the company registered with it; run on Test, 20 December)
const SUPPLIER_PICK = `${SUPPLIER.name}: in your list once it has shipped to you; the first time, "A new supplier" with its e-mail from its proforma, ${SUPPLIER.email}, United Arab Emirates, and Sila shows it "On Sila"`;
const IMPORTER = { name: "Gulf Horizon Trading Co. W.L.L.", nameAr: "شركة الأفق الخليجي للتجارة ذ.م.م", addr: ["Shuwaikh Industrial Area, Block 1, Street 15", "Kuwait"], cr: "CR 412086", licence: "IL-2026-118834" };
const BROKER = "Al-Mirqab Customs Brokerage";
const BANK = { name: "Qibla Bank K.S.C.P.", short: "Qibla Bank", addr: ["Trade Finance Department", "Kuwait City, Kuwait"], color: "#1d3557", mark: "QB", bic: "QIBLKWKW" };
const SELLER_BANK = { name: SUPPLIER.bank.name, addr: ["Jebel Ali Free Zone, Gate 4", "Dubai, United Arab Emirates"], bic: SUPPLIER.bank.bic };
// the line on Sila, and the agents at arrival on Sila: they issue what the papers say they issue
const LINE = { name: "Pearl Gulf Line", addr: ["Jebel Ali Port, Gate 5", "Dubai, United Arab Emirates"], color: "#0b4f6c", mark: "PG" };
const AIR_AGENT = { name: "Al-Sahraa Air Cargo Services Co.", addr: ["Kuwait International Airport, Cargo City, Building 7", "Farwaniya, Kuwait"], color: "#5b2a86" };
const SEA_AGENT = { name: "Gulf Maritime Agencies Co.", addr: ["Shuwaikh Port, Gate 1", "Shuwaikh, Kuwait"], color: "#0f4c5c" };
// the forwarder on Sila, as the haulier the seller books by road
const HAULIER = { name: "Al-Wafra Logistics & Freight", addr: ["Shuwaikh Industrial Area, Street 54", "Kuwait"], color: "#4a5a1c", mark: "AW" };
// the account a forged e-mail gave the buyer (pack 57)
const OTHER_ACCOUNT = { name: "Crescent Trade Bank, Sharjah", bic: "CTBKAESH", account: spaced(iban("AE", "0710002203947761503")) };

// ------------------------------------------------------------------ the shipments

const S53 = {
  key: "53-routers-air-open-account", goods: "Wi-Fi routers and access points", supplier: SUPPLIER, importer: IMPORTER,
  pol: "Shenzhen Bao'an International Airport (CNSZX)", polCity: "Shenzhen", pod: "Kuwait International Airport (KWKWI)", place: "Dubai", incoterm: "CPT Kuwait International Airport", currency: "USD",
  awb: awb("877", 4126631), flight: "GF 3622", carrier: { name: "Gulf Falcon Air Cargo", addr: ["Cargo Terminal 2, Shenzhen Bao'an International Airport", "Shenzhen, China"], color: "#7a2e0e", mark: "GF" },
  invoiceNo: "JAD-INV-26-2053", marks: "GULF HORIZON / KUWAIT / JAD-2053 / 1-180",
  maker: ["Shenzhen Jiada Networks Co., Ltd.", "Nanshan District, Shenzhen, China"],
  lines: [
    { desc: "Wi-Fi 6 router, tri band", hs: "851762200004", unit: "pcs", qty: 1200, price: 38.4, origin: "CN", model: "JD-AX5400", packages: 120, net: 960, gross: 1150 },
    { desc: "Wireless access point, ceiling mount", hs: "851762200005", unit: "pcs", qty: 600, price: 29.75, origin: "CN", model: "JD-AP3000", packages: 60, net: 330, gross: 410 },
  ],
  citra: { number: "CITRA-TA-26-05218", date: at(-95), until: yearsOn(at(-95), 3) },
  moi: { number: "MOI-ENG-26-3407", date: at(-10) },
  dates: { pi: at(-16), inv: at(-4), awb: at(-2), do: at(-1), eta: at(-1) },
};
const S54 = {
  key: "54-frozen-chicken-sea-advance", goods: "Frozen chicken breasts and thighs", supplier: SUPPLIER, importer: IMPORTER,
  pol: "Santos, Brazil (BRSSZ)", pod: "Shuwaikh Port, Kuwait (KWSWK)", place: "Dubai", incoterm: "CFR Shuwaikh Port", currency: "USD",
  vessel: "PEARL FALCON", voyage: "2649E", container: container("PGLU", "612448"), seal: "PG2649301", bl: "PGL26SSZ05521", booking: "PGL-BK-26-05521",
  carrier: LINE,
  producer: { name: "Frigorifico Serra Azul S.A.", addr: ["Rodovia SC-283, km 18", "Chapeco, SC, Brazil"], sif: "SIF 4021" },
  invoiceNo: "JAD-INV-26-2054", marks: "GULF HORIZON / KUWAIT / JAD-2054",
  lines: [
    { desc: "Frozen chicken breasts, boneless, skinless", hs: "020714000015", unit: "kg", qty: 14000, price: 2.9, origin: "BR", packages: 1400, net: 14000, gross: 14840, batch: "SA-2611-B", produced: at(-38), expires: yearsOn(at(-38), 1) },
    { desc: "Frozen chicken thighs, bone-in", hs: "020714000016", unit: "kg", qty: 10000, price: 2.15, origin: "BR", packages: 1000, net: 10000, gross: 10600, batch: "SA-2611-T", produced: at(-36), expires: yearsOn(at(-36), 1) },
  ],
  health: { number: "BR-CSI-26-1102318", date: at(0), verify: "BR-EC-9H2P-41LM", fixed: { number: "BR-CSI-26-1102356", verify: "BR-EC-9H2R-58QT" } },
  halal: { number: "BHCC-26-81144", date: at(0), body: "Brazil Halal Certification Centre" },
  coo: { number: "FIESC-CO-26-338417", date: at(0), chamber: "Federation of Industries of the State of Santa Catarina (FIESC)" },
  dates: { pi: at(-21), inv: at(0), bl: at(0), temp: at(0), eta: at(18) }, tempNo: "PGL-RF-26-05521",
};
const S55 = {
  key: "55-air-conditioners-sea-collection", goods: "Split air conditioners", supplier: SUPPLIER, importer: IMPORTER,
  pol: "Ningbo, China (CNNGB)", pod: "Shuwaikh Port, Kuwait (KWSWK)", place: "Dubai", incoterm: "CFR Shuwaikh Port", currency: "USD",
  vessel: "PEARL HORIZON", voyage: "2647W", container: container("PGLU", "264733"), seal: "PG2647118", bl: "PGL26NGB04473", booking: "PGL-BK-26-04473",
  carrier: LINE,
  invoiceNo: "JAD-INV-26-2055", marks: "GULF HORIZON / KUWAIT / JAD-2055 / 1-1300",
  lines: [
    { desc: "Split air conditioner, 18,000 BTU, R410A", hs: "841510100001", unit: "sets", qty: 350, price: 248, origin: "CN", model: "JD-18K-T3", packages: 700, net: 14350, gross: 16800 },
    { desc: "Split air conditioner, 24,000 BTU, R410A", hs: "841510100001", unit: "sets", qty: 300, price: 315, origin: "CN", model: "JD-24K-T3", packages: 600, net: 15300, gross: 17700 },
  ],
  gmark: { number: "GSO-NB-0017-23-6114", gcts: "GCTS-0017-23-6114", body: "Gulf Conformity Assessment Services (notified body 0017)", date: yearsOn(at(-63), -3), lapsed: at(-64),
    renewed: { number: "GSO-NB-0017-26-7025", gcts: "GCTS-0017-26-7025", date: at(-62), until: yearsOn(at(-62), 3) } },
  epa: { number: "EPA-OZ-26-1316", date: at(-20) },
  collection: { ref: "QB-IC-26-0522", request: "QB-RP-26-0522", release: "QB-REL-26-0522", date: at(0) },
  dates: { pi: at(-30), inv: at(-15), bl: at(-14), do: at(0), eta: at(14) },
};
const S56 = {
  key: "56-household-plastics-road-open-account", goods: "Plastic food containers and waste baskets", supplier: SUPPLIER, importer: IMPORTER,
  pol: "Jebel Ali Free Zone, Dubai, United Arab Emirates", polCity: "Jebel Ali", pod: "Nuwaiseeb border, Kuwait", place: "Dubai", incoterm: "DAP Nuwaiseeb border", currency: "USD",
  truck: "Truck 47-81253, trailer 47-81254 (Kuwait)", cmr: "AWL-CMR-26-03318", route: "Jebel Ali, Al Ghuwaifat, Al Batha, Al Khafji, Nuwaiseeb", driver: "Saleh Al-Enezi, driver",
  invoiceNo: "JAD-INV-26-2056", marks: "GULF HORIZON / KUWAIT / JAD-2056 / 1-750",
  haulier: HAULIER,
  lines: [
    { desc: "Plastic food storage containers, set of 3", hs: "392410100002", unit: "sets", qty: 20000, price: 0.66, origin: "CN", packages: 500, net: 3200, gross: 3560 },
    { desc: "Plastic waste baskets, 12 litre", hs: "392490900005", unit: "pcs", qty: 5000, price: 1.42, origin: "CN", packages: 250, net: 2250, gross: 2500 },
  ],
  short: 30,
  transit: { number: "ZATCA-BTH-TRN-2026-4471906", office: "Al Batha customs, Saudi Arabia", date: at(-2) },
  inspector: { name: "Emirates Quality Surveyors LLC", city: "Dubai, United Arab Emirates", at: "Jebel Ali Distribution FZE's warehouse, Jebel Ali Free Zone,", report: "EQS-PSI-26-4416", date: at(-5) },
  dates: { pi: at(-12), inv: at(-5), cmr: at(-3), eta: at(1) },
};
const S57 = {
  key: "57-cookware-sea-advance", goods: "Stainless steel cookware", supplier: SUPPLIER, importer: IMPORTER,
  pol: "Mersin, Turkey (TRMER)", pod: "Shuwaikh Port, Kuwait (KWSWK)", place: "Dubai", incoterm: "CFR Shuwaikh Port", currency: "USD",
  vessel: "PEARL MERIDIAN", voyage: "2650S", container: container("PGLU", "265029"), seal: "PG2650764", bl: "PGL26MER02294", booking: "PGL-BK-26-02294",
  carrier: LINE,
  invoiceNo: "JAD-INV-26-2057", marks: "GULF HORIZON / KUWAIT / JAD-2057 / 1-540",
  lines: [
    { desc: "Stainless steel cookware set, 10 pieces", hs: "732393000000", unit: "sets", qty: 2000, price: 19.2, origin: "TR", packages: 400, net: 8000, gross: 8800 },
    { desc: "Stainless steel frying pan, 28 cm", hs: "732393000000", unit: "pcs", qty: 2800, price: 8.1, origin: "TR", packages: 140, net: 3080, gross: 3480 },
  ],
  transfer: { ref: "QB-OUT-26-61207", fixed: "QB-OUT-26-61244", date: at(0) },
  dates: { pi: at(-18), inv: at(0), bl: at(0), eta: at(12) },
};
for (const s of [S53, S54, S55, S56, S57]) { s.total = C.total(s.lines); s.packages = sum(s.lines, "packages"); s.net = sum(s.lines, "net"); s.gross = sum(s.lines, "gross"); }
const OPEN = (days, from) => `Open account: by bank transfer within ${days} days of the ${from} date`;
const ADVANCE = "In advance by bank transfer: 100% before shipment";
const COUNTRY = { CN: "China", BR: "Brazil", TR: "Turkey", AE: "United Arab Emirates" };

// ------------------------------------------------------------------ documents

function proforma(f, { number, date, payment, validUntil }) {
  const spec = C.invoice(f, { number, date, payment });
  return { ...spec, title: "Proforma invoice", meta: [["Proforma no.", number], ["Date", date], ["Terms", f.incoterm], ["Valid until", validUntil]],
    meta2: spec.meta2.slice(0, 3), cert: "This proforma invoice is our offer for the goods below. The commercial invoice follows on shipment.",
    stamp: { text: `${f.supplier.name.toUpperCase()} · OFFER` } };
}
/** The commercial invoice, each line with its origin, packages and weights (and model, or batch), and the marks. */
function invoice(f, { number, date, payment }) {
  const s = f.supplier, models = f.lines.some((l) => l.model), batches = f.lines.some((l) => l.batch);
  return {
    issuer: { name: s.name, lines: [...s.addr, `${s.email} · ${s.reg}`], color: s.color },
    title: "Commercial invoice", meta: [["Invoice no.", number], ["Date", date], ["Terms", f.incoterm], ["Currency", f.currency]],
    meta2: [["Payment", payment], ["Shipped from", f.pol], ["Destination", f.pod], ["Shipping marks", f.marks]],
    parties: [{ label: "Seller / exporter", lines: party(s) }, { label: "Buyer / consignee", lines: [...party(f.importer), `${f.importer.cr} · Import licence ${f.importer.licence}`] },
      { label: "Bank details", lines: [s.bank.name, `SWIFT ${s.bank.bic}`, `IBAN ${s.bank.account}`] }],
    table: { cols: [["Description", "l"], ["HS code", "l"], ["Origin", "l"], ...(models ? [["Model", "l"]] : []), ...(batches ? [["Batch", "l"]] : []), ["Quantity", "r"], [`Unit price (${f.currency})`, "r"], [`Amount (${f.currency})`, "r"], ["Packages", "r"], ["Net kg", "r"], ["Gross kg", "r"]],
      rows: f.lines.map((l) => [l.desc, l.hs, COUNTRY[l.origin], ...(models ? [l.model] : []), ...(batches ? [l.batch] : []), `${num(l.qty, 0)} ${l.unit}`, num(l.price), num(l.qty * l.price), `${num(l.packages, 0)} cartons`, num(l.net, 0), num(l.gross, 0)]),
      foot: [{ text: `Total ${f.incoterm}`, span: 5 + (models ? 1 : 0) + (batches ? 1 : 0) }, num(f.total), `${num(f.packages, 0)} cartons`, num(f.net, 0), num(f.gross, 0)] },
    cert: `We certify that this invoice is true and correct, that the goods are of the origin shown on each line, and that the prices are the actual prices agreed with the buyer.`,
    signer: { name: s.contact, role: s.role }, stamp: { text: `${s.name.toUpperCase()} · AUTHORISED SIGNATORY` }, place: f.place, date,
  };
}
function transfer(f, { ref, date, amount, what, to = f.supplier.bank, toBank = SELLER_BANK }) {
  return {
    issuer: { name: BANK.name, lines: BANK.addr, color: BANK.color, mark: BANK.mark },
    title: "Customer credit transfer (MT103)", subtitle: "Copy for the ordering customer", meta: [["Reference (20)", ref], ["Value date (32A)", date], ["Amount (32A)", `USD ${num(amount)}`], ["Charges (71A)", "OUR"]],
    parties: [{ label: "Ordering customer (50K)", lines: party(f.importer) }, { label: "Beneficiary's bank (57A)", lines: [toBank.name, ...(toBank.addr ?? []), `SWIFT ${toBank.bic}`] }, { label: "Beneficiary (59)", lines: [f.supplier.name, `IBAN ${to.account}`] }],
    blocks: [{ heading: "Remittance information (70)", text: what }],
    cert: "We confirm that the transfer above was sent by SWIFT on the value date shown, debiting the ordering customer's account.",
    signer: { name: "Payments operations", role: BANK.name }, stamp: { text: `${BANK.name.toUpperCase()} · PAYMENTS`, color: BANK.color }, place: "Kuwait City", date,
  };
}
function billOfLading(f, { consignee, notify, reefer } = {}) {
  const c = f.carrier;
  return {
    issuer: { name: c.name, lines: c.addr, color: c.color, mark: c.mark },
    title: "Bill of lading", subtitle: `Port to port shipment · ORIGINAL${reefer ? ` · reefer, carried at ${reefer}` : ""}`, meta: [["B/L no.", f.bl], ["Booking", f.booking], ["Shipped on board", f.dates.bl], ["Freight", "Prepaid"]],
    meta2: [["Vessel / voyage", `${f.vessel} ${f.voyage}`], ["Port of loading", f.pol], ["Port of discharge", f.pod], ["Originals issued", "3 (three)"]],
    parties: [{ label: "Shipper", lines: party(f.supplier) }, { label: "Consignee", lines: consignee ?? party(f.importer) }, { label: "Notify party", lines: notify ?? party(f.importer) }],
    table: { cols: [["Container / seal", "l"], ["Marks", "l"], ["Packages", "r"], ["Description of goods", "l"], ["Gross kg", "r"]],
      rows: [[`${f.container} / ${f.seal}`, f.marks, `${num(f.packages, 0)} cartons`, `1 x 40' said to contain: ${f.goods}`, num(f.gross, 0)]] },
    cert: "Shipped on board in apparent good order and condition, unless otherwise noted, the goods described above for carriage to the port of discharge. One original bill of lading, duly endorsed, must be surrendered in exchange for the goods or a delivery order.",
    signer: { name: "Documentation desk", role: `As agent for the carrier, ${c.name}` }, stamp: { text: `${c.name.toUpperCase()} · SHIPPED ON BOARD`, color: c.color }, place: f.pol.split(",")[0], date: f.dates.bl,
  };
}
function airWaybill(f) {
  const c = f.carrier;
  return {
    issuer: { name: c.name, lines: c.addr, color: c.color, mark: c.mark },
    title: "Air waybill", subtitle: "Not negotiable · original 3, for the shipper", meta: [["Air waybill no.", f.awb], ["Flight / date", `${f.flight} / ${f.dates.awb}`], ["Airport of departure", f.pol], ["Airport of destination", f.pod]],
    parties: [{ label: "Shipper", lines: party(f.supplier) }, { label: "Consignee", lines: party(f.importer) }, { label: "Issuing carrier's agent", lines: [c.name, ...c.addr] }],
    table: { cols: [["Pieces", "r"], ["Gross kg", "r"], ["Chargeable kg", "r"], ["Nature and quantity of goods", "l"]],
      rows: [[num(f.packages, 0), num(f.gross, 0), num(f.gross, 0), `${f.goods} · ${f.lines.map((l) => `${num(l.qty, 0)} ${l.unit} model ${l.model}`).join("; ")} · marks ${f.marks}`]] },
    cert: "Freight prepaid. Goods accepted in apparent good order and condition for carriage subject to the conditions of contract on the reverse.",
    signer: { name: "Export acceptance", role: c.name }, stamp: { text: `${c.name.toUpperCase()} · ACCEPTED`, color: c.color }, place: f.polCity, date: f.dates.awb,
  };
}
function consignmentNote(f, packages = f.packages) {
  const h = f.haulier;
  return {
    issuer: { name: h.name, lines: [...h.addr, "International road transport"], color: h.color, mark: h.mark },
    title: "International consignment note (CMR)", subtitle: "Convention on the Contract for the International Carriage of Goods by Road · copy 2, for the consignee",
    meta: [["CMR no.", f.cmr], ["Taken over", `${f.pol}, ${f.dates.cmr}`], ["Place of delivery", f.pod], ["Vehicle", f.truck]],
    meta2: [["Route", f.route], ["Documents attached", "Invoice"], ["Carriage charges", "Paid by the sender"], ["Expected at the border", f.dates.eta]],
    parties: [{ label: "Sender (1)", lines: party(f.supplier) }, { label: "Consignee (2)", lines: party(f.importer) }, { label: "Carrier (16)", lines: [h.name, ...h.addr] }],
    table: { cols: [["Marks", "l"], ["Packages", "r"], ["Description of goods", "l"], ["HS code", "l"], ["Gross kg", "r"]],
      rows: f.lines.map((l) => [f.marks, `${num(l.packages, 0)} cartons`, l.desc, l.hs.slice(0, 6), num(l.gross, 0)]), foot: [{ text: "Total" }, `${num(packages, 0)} cartons`, "", "", num(f.gross, 0)] },
    cert: "Goods received in apparent good order and condition for carriage under this consignment note, subject to the CMR Convention.",
    signer: { name: f.driver, role: `For the carrier, ${h.name}` }, stamp: { text: `${h.name.toUpperCase()} · LOADED`, color: h.color }, place: f.polCity, date: f.dates.cmr,
  };
}
function deliveryOrder(f, { number, agent, date, ref, against }) {
  return {
    issuer: { name: agent.name, lines: agent.addr, color: agent.color },
    title: "Delivery order", titleAr: "إذن تسليم", meta: [["Delivery order no.", number], ["Date", date], [f.awb ? "Air waybill" : "Bill of lading", ref], [f.awb ? "Flight" : "Vessel / voyage", f.awb ? f.flight : `${f.vessel} ${f.voyage}`]],
    parties: [{ label: "Deliver to", lines: party(f.importer) }, { label: f.awb ? "Pieces" : "Container / seal", lines: f.awb ? [`${num(f.packages, 0)} pieces`, `${num(f.gross, 0)} kg`] : [f.container, `Seal ${f.seal}`] }],
    table: { cols: [["Marks", "l"], ["Packages", "r"], ["Description", "l"], ["Gross kg", "r"]], rows: [[f.marks, num(f.packages, 0), f.goods, num(f.gross, 0)]] },
    // (what it is issued against, as an agent's order says it: the agent records it on the form; run on Test, 21 December)
    cert: `${against ?? (f.awb ? "Released to the consignee the air waybill names, on its identification." : "Original bill of lading surrendered, signed by the consignee.")} Please deliver the goods above to the party named, against customs release. Freight and local charges settled.`,
    signer: { name: "Operations desk", role: agent.name }, stamp: { text: `${agent.name.toUpperCase()} · RELEASED`, color: agent.color }, place: "Kuwait", date,
  };
}

// 12: CITRA's type approval, held by the importer; the Ministry of Information's approval before shipping
function typeApproval(f, models) {
  return {
    issuer: { name: "Communication and Information Technology Regulatory Authority (CITRA)", nameAr: "هيئة الاتصالات وتقنية المعلومات", lines: ["Equipment Type Approval Department", "State of Kuwait"], linesAr: ["إدارة اعتماد الأجهزة", "دولة الكويت"], color: "#0d4f8b", mark: "CT" },
    title: "Type approval certificate", titleAr: "شهادة اعتماد نوع", meta: [["Certificate no.", f.citra.number], ["Issued", f.citra.date], ["Valid until", f.citra.until], ["Holder", f.importer.name]],
    parties: [{ label: "Holder", lines: [...party(f.importer), `${f.importer.cr}`] }, { label: "Manufacturer", lines: f.maker }],
    table: { cols: [["Model", "l"], ["Equipment", "l"], ["Frequency bands", "l"], ["Max. output (EIRP)", "l"]],
      rows: models.map((m) => { const l = f.lines.find((x) => x.model === m); return [m, l.desc, "2.4 GHz, 5 GHz", "20 dBm / 23 dBm"]; }) },
    cert: "The radio equipment of the models listed above is approved for import, sale and use in the State of Kuwait under CITRA Decision 153/2021. Every unit of an approved model is covered; a model not listed is not.",
    signer: { name: "Head of Equipment Type Approval", role: "CITRA" }, stamp: { text: "CITRA · TYPE APPROVED", color: "#0d4f8b" }, place: "Kuwait City", date: f.citra.date, qr: `Verify ${f.citra.number}`,
  };
}
function moiApproval(f) {
  return C.kuwaitPaper({ name: f.importer.name, nameAr: f.importer.nameAr, cr: f.importer.cr, person: "Fatima Al-Mutawa", role: "General manager" }, {
    title: "Import approval for wireless equipment", titleAr: "موافقة استيراد أجهزة لاسلكية", number: f.moi.number, date: f.moi.date, validUntil: "2027-04-26",
    issuer: "Ministry of Information, Engineering Affairs Sector", issuerAr: "وزارة الإعلام، قطاع الشؤون الهندسية",
    text: `Approval to import ${num(f.lines[0].qty, 0)} Wi-Fi routers (model ${f.lines[0].model}) and ${num(f.lines[1].qty, 0)} wireless access points (model ${f.lines[1].model}) by air through Kuwait International Airport, invoice ${f.invoiceNo}.`,
    textAr: "موافقة على استيراد أجهزة الموجهات اللاسلكية ونقاط الوصول المذكورة جواً عبر مطار الكويت الدولي." });
}
// 13: the Brazilian veterinary certificate, the halal certificate, the line's reefer record
function healthCertificate(f, batches) {
  return C.certificate(f, {
    title: "International veterinary certificate for poultry meat", number: f.health.number, date: f.health.date,
    issuer: "Ministry of Agriculture and Livestock (MAPA), Federal Inspection Service", issuerColor: "#1d5c2e", lines: ["Brasilia, Brazil", `Establishment ${f.producer.sif}, ${f.producer.name}`],
    extra: [["Batches", batches.join(", ")], ["Verification code", f.health.verify]],
    table: { cols: [["Product", "l"], ["Batch", "l"], ["Produced", "l"], ["Net kg", "r"]], rows: f.lines.map((l, i) => [l.desc, batches[i], l.produced, num(l.net, 0)]) },
    text: `The official veterinarian certifies that the poultry meat described above comes from birds slaughtered at establishment ${f.producer.sif}, approved for export, inspected ante and post mortem and found fit for human consumption; that it was frozen to -18 °C or below and kept so; and that the batches named are those loaded in container ${f.container}.`,
    // (signed by the official veterinarian where the establishment is, never in the reseller's town: run on Test, 21 December)
    place: "Chapeco",
  });
}
function halalCertificate(f) {
  return C.certificate(f, {
    title: "Halal certificate", titleAr: "شهادة حلال", number: f.halal.number, date: f.halal.date, issuer: f.halal.body, issuerColor: "#14532d",
    lines: ["Sao Paulo, Brazil", "Accredited by the GCC Accreditation Center"], extra: [["Producer", f.producer.name]],
    text: `We certify that the poultry was slaughtered according to Islamic rites at ${f.producer.name} (${f.producer.sif}) under our supervision, and that the products above are halal.`,
    place: "Sao Paulo",
  });
}
function reeferRecord(f) {
  const days = [f.dates.temp];
  return {
    issuer: { name: f.carrier.name, lines: [...f.carrier.addr, "Reefer monitoring"], color: f.carrier.color, mark: f.carrier.mark },
    title: "Reefer temperature record", subtitle: `Container ${f.container} · set point -18.0 °C · from loading`,
    // (the line's own report number: every document goes into the file under the number printed on it, run on Test, 21 December)
    meta: [["Report no.", f.tempNo], ["Container", f.container], ["Bill of lading", f.bl], ["Vessel / voyage", `${f.vessel} ${f.voyage}`]],
    table: { cols: [["Day", "l"], ["Supply air min.", "r"], ["Supply air max.", "r"], ["Alarms", "l"]], rows: days.slice(0, 1).map((d) => [d, "-19.1 °C", "-18.2 °C", "None"]) },
    cert: "The container's controller held the set point from loading; the record continues to discharge and is sent again on arrival.",
    signer: { name: "Reefer desk", role: f.carrier.name }, stamp: { text: `${f.carrier.name.toUpperCase()} · REEFER`, color: f.carrier.color }, place: "Santos", date: f.dates.temp,
  };
}
// 54: the certificate of origin a Brazilian federation of industries issues for an export
function brazilOrigin(f) {
  return C.origin(f, { number: f.coo.number, date: f.coo.date, chamber: f.coo.chamber, chamberColor: "#2e5d1f", issuedIn: "Brazil", place: "Florianopolis" });
}
// 56: Saudi customs' declaration for the goods crossing in transit from the UAE to Kuwait: the duty suspended, Kuwait
// collects it (GCC Common Customs Law, transit); and the inspection company's report
function transitDeclaration(f) {
  const t = f.transit;
  return {
    issuer: { name: "Zakat, Tax and Customs Authority (ZATCA)", lines: [t.office, "Kingdom of Saudi Arabia"], color: "#1b5e20", mark: "ZT" },
    title: "Customs declaration at the first point of entry", titleAr: "البيان الجمركي في منفذ الدخول الأول", subtitle: "Transit to Kuwait through Al Khafji · duty suspended",
    meta: [["Declaration no.", t.number], ["Date", t.date], ["Office", t.office], ["Procedure", "Transit to Kuwait"]],
    meta2: [["Carrier", f.haulier.name], ["Vehicle", f.truck], ["Origin of the goods", "China"], ["Customs duty", "Suspended: collected in the country of destination (Kuwait)"]],
    parties: [{ label: "Declarant", lines: [f.haulier.name, ...f.haulier.addr] }, { label: "Consignee", lines: party(f.importer) }],
    table: { cols: [["Description", "l"], ["HS code", "l"], ["Origin", "l"], ["Quantity", "r"], ["Packages", "r"]], rows: f.lines.map((l) => [l.desc, l.hs.slice(0, 6), "China", `${num(l.qty, 0)} ${l.unit}`, `${num(l.packages, 0)} cartons`]) },
    cert: "The goods above cross Saudi territory under customs control to Kuwait, the duty not collected at the first point of entry.",
    signer: { name: "Customs officer", role: t.office }, stamp: { text: "ZATCA CUSTOMS · TRANSIT", color: "#1b5e20" }, place: "Al Batha", date: t.date, qr: `Verify ${t.number}`,
  };
}
// 56: the inspection company's report
function inspectionReport(f) {
  return C.certificate(f, {
    title: "Pre-shipment inspection report", number: f.inspector.report, date: f.inspector.date, issuer: f.inspector.name, issuerColor: "#5c3d0b", lines: [f.inspector.city],
    extra: [["Inspected at", f.inspector.at], ["Invoice", f.invoiceNo]],
    table: { cols: [["Product", "l"], ["Quantity", "r"], ["Cartons", "r"], ["Result", "l"]], rows: f.lines.map((l) => [l.desc, `${num(l.qty, 0)} ${l.unit}`, num(l.packages, 0), "Conforms"]) },
    text: `We inspected the goods above at ${f.inspector.at} on ${day(f.inspector.date)}, drawing samples under ISO 2859-1 (level II, AQL 2.5): quantity, marking, packing and workmanship conform to the order.`,
  });
}
// 15: the G-mark certificate, the EPA's approval, the bank's request for payment
function gmark(f, { number, date, until, gcts }) {
  return C.certificate(null, {
    title: "Gulf type-examination certificate (G-mark)", titleAr: "شهادة فحص النوع الخليجية", number, date, issuer: f.gmark.body, issuerColor: "#004d40", lines: ["GCC Technical Regulation for Low Voltage Electrical Equipment (BD-142004-01)", "Notified by the GCC Standardization Organization"],
    extra: [["Valid until", until], ["GCTS number", gcts]],
    table: { cols: [["Model", "l"], ["Product", "l"], ["Rated voltage", "l"], ["Standard", "l"]], rows: f.lines.map((l) => [l.model, l.desc, "220-240 V, 50 Hz", "IEC 60335-2-40"]) },
    text: `The models above conform to the essential requirements of the GCC technical regulation and may carry the G-mark. The certificate is valid until ${day(until)}; units placed on the market after that need a renewed certificate.`,
  });
}
function epaApproval(f) {
  return C.kuwaitPaper({ name: f.importer.name, nameAr: f.importer.nameAr, cr: f.importer.cr, person: "Fatima Al-Mutawa", role: "General manager" }, {
    title: "Import approval for equipment containing controlled refrigerants", titleAr: "موافقة استيراد معدات تحتوي على غازات تبريد خاضعة للرقابة", number: f.epa.number, date: f.epa.date, validUntil: "2027-04-26",
    issuer: "Environment Public Authority, Ozone Unit", issuerAr: "الهيئة العامة للبيئة، وحدة الأوزون",
    text: `Approval to import ${num(f.lines[0].qty + f.lines[1].qty, 0)} split air conditioners pre-charged with R410A (an HFC), models ${f.lines.map((l) => l.model).join(" and ")}, invoice ${f.invoiceNo}.`,
    textAr: "موافقة على استيراد أجهزة التكييف المذكورة المعبأة بغاز R410A." });
}
function requestForPayment(f) {
  return {
    issuer: { name: BANK.name, lines: BANK.addr, color: BANK.color, mark: BANK.mark },
    title: "Request for payment · documentary collection", subtitle: "Documents against payment (URC 522)",
    meta: [["Our reference", f.collection.request], ["Collection no.", f.collection.ref], ["Date", f.collection.date], ["Amount", `USD ${num(f.total)}`]],
    parties: [{ label: "Drawee", lines: party(f.importer) }, { label: "Drawer", lines: party(f.supplier) }, { label: "Remitting bank", lines: [SELLER_BANK.name, `SWIFT ${SELLER_BANK.bic}`] }],
    // (the documents the collection instruction lists, as Sila's set has them: the G-mark is verified on GCTS for customs,
    // never an original through the banks; run on Test, 21 December)
    table: { cols: [["Document", "l"], ["Number", "l"], ["Originals", "r"]], rows: [["Commercial invoice", f.invoiceNo, "3"], ["Bill of lading", f.bl, "3/3"]] },
    cert: "We hold the documents above for collection against payment. On payment of the amount shown we release them to you; we act under URC 522 and examine nothing beyond the documents received.",
    signer: { name: "Trade finance operations", role: BANK.name }, stamp: { text: `${BANK.name.toUpperCase()} · COLLECTIONS`, color: BANK.color }, place: "Kuwait City", date: f.collection.date,
  };
}

// ------------------------------------------------------------------ the select sheets

const deal = (f, { pay, how, doc, at: arriving, from, more = [] }) => [
  ["Supplier", "Who is your supplier?", SUPPLIER_PICK],
  ["Supplier", "Goods made in", `${COUNTRY[f.lines[0].origin]} (${SUPPLIER.short} resells them)`],
  ["Supplier", "Where do the goods ship from?", from ?? COUNTRY[f.lines[0].origin]],
  ...f.lines.map((l, i) => ["Goods", i ? "Add more goods" : "Find the goods", `${l.hs} (${l.desc.split(",")[0]})`]).filter((r, i, a) => a.findIndex((x) => x[2].slice(0, 12) === r[2].slice(0, 12)) === i),
  ["Goods", "Approximate value, if you know it", `USD ${num(f.total, 0)}`],
  ["Deal", "How do the goods travel?", how],
  ["Deal", "Delivery terms", `${f.incoterm.split(" ")[0]} (The supplier books the transport)`],
  ["Deal", `How do you pay ${SUPPLIER.short}?`, pay],
  ...(doc ? [["Deal", "Which transport document?", doc]] : []),
  ...more,
  ["Transport", "Arriving at", arriving],
  ["Broker", "Who arranges the customs clearance?", BROKER],
  ["Broker", "When documents come in", "Send them on automatically"],
];
const linesRows = (f, extra) => f.lines.map((l) => [`Invoice line: ${l.desc}`, `${l.hs}, ${COUNTRY[l.origin]}, ${num(l.qty, 0)} ${l.unit} at ${f.currency} ${num(l.price)}, ${num(l.packages, 0)} cartons, ${num(l.net, 0)} kg net, ${num(l.gross, 0)} kg gross${extra ? `, ${extra(l)}` : ""}`]);
const sellerBank = ["Invoice: the seller's bank, SWIFT code, account", `${SUPPLIER.bank.name}, ${SUPPLIER.bank.bic}, ${SUPPLIER.bank.account}`];
const seaBill = (f, consignee) => [`Bill of lading (${LINE.name})`, `${f.bl}, container ${f.container} (its check digit holds), ${f.vessel} ${f.voyage}, shipped ${day(f.dates.bl)}; consignee ${consignee}; agent at arrival ${SEA_AGENT.name}; arriving ${day(f.dates.eta)}`];
const arrived = ["Before the delivery order", "It comes once the goods have arrived: on the file, Change dates, arrival today"];

const SELECT53 = {
  title: "53. Wi-Fi routers by air, open account",
  sub: `${SUPPLIER.name} sells to Gulf Horizon Trading, CPT Kuwait International Airport, USD ${num(S53.total)}, paid 45 days after the air waybill. Routers and access points are radio equipment: Sila asks Gulf Horizon for CITRA's type approval and the Ministry of Information's approval, and checks every model on the invoice against the type approval. Al-Sahraa Air Cargo, the airline's agent at the airport, issues the delivery order.`,
  sections: [
    { heading: "New shipment, as Gulf Horizon Trading", rows: deal(S53, { pay: "Open account", how: "Air", at: "Kuwait International Airport" }) },
    { heading: "When Sila asks later", rows: [
      ["Proforma: number, date, the lines, currency, delivery terms", `PI-JAD-26-0753, ${day(S53.dates.pi)}, as printed`],
      sellerBank,
      ...linesRows(S53, (l) => `model ${l.model}`),
      ["Invoice: shipping marks", S53.marks],
      ["Air waybill", `${S53.awb} (its check digit holds), flight ${S53.flight}, ${day(S53.dates.awb)}, ${num(S53.packages, 0)} pieces, ${num(S53.gross, 0)} kg; consignee Gulf Horizon Trading; agent at arrival ${AIR_AGENT.name}; arriving ${day(S53.dates.eta)}`],
      ["Type approval (CITRA): number, valid until, the models", `${S53.citra.number}, ${day(S53.citra.until)}; v1: JD-AX5400 only; corrected: JD-AX5400 and JD-AP3000`],
      ["Ministry of Information approval", `${S53.moi.number}, ${day(S53.moi.date)}`],
    ] },
    { heading: "Who uploads which file", rows: [
      [SUPPLIER.name, "01 proforma, 02 invoice, 03 air waybill"],
      ["Gulf Horizon Trading", "04 Ministry of Information approval, 05 → 05 corrected type approval (CITRA)"],
      [AIR_AGENT.name, "06 delivery order"],
    ] },
    { heading: "What Sila should catch", rows: [
      ["05 type approval v1", `Type approval for the models: JD-AP3000 isn't on CITRA's type approval ${S53.citra.number}`],
      ["Packing list, certificate of origin", "Never asked: the invoice gives each line's origin, packages and weights, and the marks (Customs Instruction 43/2024)"],
    ] },
  ],
};
const SELECT54 = {
  title: "54. Frozen chicken by sea, paid in advance on your word",
  sub: `${SUPPLIER.name} sells Brazilian chicken to Gulf Horizon Trading, CFR Shuwaikh Port, USD ${num(S54.total)}, paid in full before shipment. You pay at your bank outside Sila and press "I have paid": no transfer copy is uploaded. ${SUPPLIER.short} confirms the money arrived; only then is it asked for its shipping documents. Pearl Gulf Line carries the reefer; PAFN's desk sees the file.`,
  sections: [
    { heading: "New shipment, as Gulf Horizon Trading", rows: deal(S54, { pay: "Advance payment", how: "Sea", doc: "Paper bill of lading", more: [["Deal", "The originals", "Originals by courier"]], at: "Shuwaikh Port" }) },
    { heading: "When Sila asks later", rows: [
      ["Proforma: number, date, the lines, currency, delivery terms", `PI-JAD-26-0754, ${day(S54.dates.pi)}, as printed`],
      ["Proforma: the seller's bank, SWIFT code, account", `${SUPPLIER.bank.name}, ${SUPPLIER.bank.bic}, ${SUPPLIER.bank.account}`],
      ["Gulf Horizon: Your payment, I have paid", `Paid on: ${day(DAY)}, the day you open the file (no document)`],
      [`${SUPPLIER.short}: Confirm the payment arrived`, "The same day: Confirm"],
      ...linesRows(S54, (l) => `batch ${l.batch}, made ${day(l.produced)}, best before ${day(l.expires)}`),
      ["Health certificate: number, reference to verify it, latest production, batches", `v1 ${S54.health.number}, ${S54.health.verify}, ${day(S54.health.date)}, SA-2611-B and SA-2601-T; corrected ${S54.health.fixed.number}, ${S54.health.fixed.verify}, the same date, SA-2611-B and SA-2611-T`],
      ["Certificate of origin", `${S54.coo.number}, ${S54.coo.chamber}, Brazil`],
      ["Halal certificate", `${S54.halal.number}, ${S54.halal.body}`],
      seaBill(S54, "Gulf Horizon Trading"),
      [`${SUPPLIER.short}: the originals`, "By courier: Aramex, tracking AMX 6620 4417 054; then, as Gulf Horizon, Record them received"],
      ["Before 08 and 09", "The reefer record and the delivery order come once the goods have arrived: on the file, Change dates, arrival today"],
    ] },
    { heading: "Who uploads which file", rows: [
      [SUPPLIER.name, "01 proforma, then (after you pay and it confirms) 02 invoice, 03 packing list, 04 → 04 corrected health certificate, 05 certificate of origin, 06 halal certificate, 07 bill of lading"],
      [SEA_AGENT.name, "08 reefer temperature record (the line's, through its agent), 09 delivery order"],
    ] },
    { heading: "What Sila should catch", rows: [
      ["04 health certificate v1", "Health certificate is for these goods: it names batch SA-2601-T, not on the packing list, and leaves out SA-2611-T"],
      ["Payment", "The importer's word is enough: no transfer confirmation is needed for the supplier to confirm"],
    ] },
  ],
};
const SELECT55 = {
  title: "55. Air conditioners by sea, documents against payment",
  sub: `${SUPPLIER.name} sells Chinese split air conditioners to Gulf Horizon Trading, CFR Shuwaikh Port, USD ${num(S55.total)}, documents against payment through Qibla Bank (URC 522). The bank takes the collection on, records the originals, asks Gulf Horizon for payment, and releases the documents once paid. PAI's desk sees the file.`,
  sections: [
    { heading: "New shipment, as Gulf Horizon Trading", rows: deal(S55, { pay: "Documentary collection, then Documents against payment (D/P)", how: "Sea", doc: "Paper bill of lading", at: "Shuwaikh Port" }) },
    { heading: "When Sila asks later", rows: [
      ["Proforma: number, date, the lines, currency, delivery terms", `PI-JAD-26-0755, ${day(S55.dates.pi)}, as printed`],
      sellerBank,
      ...linesRows(S55, (l) => `model ${l.model}`),
      ["G-mark certificate: number, valid until, the models", `v1 ${S55.gmark.number}, ${day(S55.gmark.lapsed)} (lapsed); corrected ${S55.gmark.renewed.number}, ${day(S55.gmark.renewed.until)}; JD-18K-T3 and JD-24K-T3`],
      ["EPA approval (refrigerant)", `${S55.epa.number}, ${day(S55.epa.date)}`],
      ["The collecting bank", "On the file, name Qibla Bank as your bank"],
      seaBill(S55, "to the order of Qibla Bank"),
      [`As Qibla Bank`, `Handle the collection; once ${SUPPLIER.short} gives the instruction with its IBAN, Record them received (collection ${S55.collection.ref}) and Upload the request (06, ${S55.collection.request})`],
      ["As Gulf Horizon, then Qibla Bank", `Mark it paid; the bank releases under ${S55.collection.release}`],
      arrived,
    ] },
    { heading: "Who uploads which file", rows: [
      [SUPPLIER.name, "01 proforma, 02 invoice, 03 → 03 corrected G-mark certificate, 05 bill of lading"],
      ["Gulf Horizon Trading", "04 EPA approval"],
      ["Qibla Bank", "06 request for payment"],
      [SEA_AGENT.name, "07 delivery order, once the bank has released the documents"],
    ] },
    { heading: "What Sila should catch", rows: [
      ["03 G-mark certificate v1", `Type-examination certificate for the models, in force on arrival: it ran out on ${day(S55.gmark.lapsed)}`],
      ["Bill of lading", "Consigned to the order of Qibla Bank: the bill's consignee is the file's collecting bank"],
    ] },
  ],
};
const SELECT56 = {
  title: "56. Household plastics by road from the Jebel Ali free zone, open account",
  sub: `${SUPPLIER.name} sells Chinese-made plastic goods from its free-zone stock to Gulf Horizon Trading, DAP Nuwaiseeb border, USD ${num(S56.total)}, paid 30 days after the consignment note. Al-Wafra's truck carries them through Saudi Arabia. Goods from a free zone were never imported into the GCC: Kuwait collects the duty at Nuwaiseeb. Gulf Horizon also asks an inspection company it hired for its report, by e-mail, from the file.`,
  sections: [
    { heading: "New shipment, as Gulf Horizon Trading", rows: deal(S56, { pay: "Open account", how: "Land", doc: "Road consignment note (CMR)", at: "Nuwaiseeb border", from: "United Arab Emirates (Sila notes the seller's Jebel Ali free zone: nothing to choose)" }) },
    { heading: "When Sila asks later", rows: [
      ["Proforma: number, date, the lines, currency, delivery terms", `PI-JAD-26-0756, ${day(S56.dates.pi)}, as printed`],
      sellerBank,
      ...linesRows(S56),
      ["Consignment note", `${S56.cmr}, ${S56.truck}, ${HAULIER.name}; v1 ${num(S56.packages - S56.short, 0)} cartons; corrected ${num(S56.packages, 0)} cartons; consignee Gulf Horizon Trading; arriving ${day(S56.dates.eta)}`],
      ["Transit declaration (Saudi customs)", `${S56.transit.number}, ${S56.transit.office}, ${day(S56.transit.date)}: duty suspended, collected in Kuwait`],
      ["Gulf Horizon: Request a document → another company by e-mail", `${S56.inspector.name}, an e-mail address you can open (e.g. yours with +inspect), United Arab Emirates, "Pre-shipment inspection report"`],
    ] },
    { heading: "Who uploads which file", rows: [
      [SUPPLIER.name, "01 proforma, 02 invoice, 03 → 03 corrected consignment note, 04 transit declaration (from its haulier)"],
      [S56.inspector.name, "05 pre-shipment inspection report, from the e-mail Sila sends it"],
    ] },
    { heading: "What Sila should catch", rows: [
      ["03 consignment note v1", `Weights and packages agree: the consignment note counts ${num(S56.packages - S56.short, 0)} cartons, the invoice ${num(S56.packages, 0)}`],
      ["05 inspection report", "The inspection company sees only Gulf Horizon on the file. Gulf Horizon's file says it came in, with \"Open it\", until opened"],
    ] },
  ],
};
const SELECT57 = {
  title: "57. Cookware by sea, paid in advance",
  sub: `${SUPPLIER.name} sells Turkish stainless steel cookware to Gulf Horizon Trading, CFR Shuwaikh Port, USD ${num(S57.total)}, paid in full before shipment. A forged e-mail gave Gulf Horizon another account: the transfer confirmation shows it, and Sila flags it against the proforma's account.`,
  sections: [
    { heading: "New shipment, as Gulf Horizon Trading", rows: deal(S57, { pay: "Advance payment", how: "Sea", doc: "Paper bill of lading", more: [["Deal", "The originals", "Originals by courier"]], at: "Shuwaikh Port" }) },
    { heading: "When Sila asks later", rows: [
      ["Proforma: number, date, the lines, currency, delivery terms", `PI-JAD-26-0757, ${day(S57.dates.pi)}, as printed`],
      ["Proforma: the seller's bank, SWIFT code, account", `${SUPPLIER.bank.name}, ${SUPPLIER.bank.bic}, ${SUPPLIER.bank.account}`],
      ["Gulf Horizon: Your payment, with the transfer confirmation", `v1 ${S57.transfer.ref}, ${day(S57.transfer.date)}, USD ${num(S57.total)}, to ${OTHER_ACCOUNT.account}; corrected ${S57.transfer.fixed}, the same day, to ${SUPPLIER.bank.account}`],
      [`${SUPPLIER.short}: Confirm the payment arrived`, "Once the corrected confirmation is in"],
      ...linesRows(S57),
      seaBill(S57, "Gulf Horizon Trading"),
      [`${SUPPLIER.short}: the originals`, "By courier: Aramex, tracking AMX 6620 4417 093; then, as Gulf Horizon, Record them received"],
      arrived,
    ] },
    { heading: "Who uploads which file", rows: [
      [SUPPLIER.name, "01 proforma, then 03 invoice, 04 bill of lading"],
      ["Gulf Horizon Trading", "02 → 02 corrected transfer confirmation"],
      [SEA_AGENT.name, "05 delivery order"],
    ] },
    { heading: "What Sila should catch", rows: [
      ["02 transfer confirmation v1", `Transfer went to the proforma's account: paid into ${OTHER_ACCOUNT.account} at ${OTHER_ACCOUNT.name}, not the proforma's ${SUPPLIER.bank.account}`],
    ] },
  ],
};

const README = `# Sila demo run: packs 53 to 57

Site: https://sila-iyj8.onrender.com (Test). Sign in as **demo** / **demo**: the account holds one seat for each role, and you switch seats from the account menu.

| Role | Company | Seat |
|---|---|---|
| Importer | Gulf Horizon Trading Co. W.L.L. | Fatima Al-Mutawa |
| Supplier | ${SUPPLIER.name} | Rashid Khan |
| Customs broker | ${BROKER} | Khalid Al-Mirqab |
| Shipping line | Pearl Gulf Line | Anita Rao |
| Shipping agent | Gulf Maritime Agencies Co. | Yaqoub Al-Saleh |
| Air cargo agent | Al-Sahraa Air Cargo Services Co. | Hessa Al-Enezi |
| Forwarder | Al-Wafra Logistics & Freight | Bader Al-Azmi |
| Bank | Qibla Bank K.S.C.P. | Dalal Al-Ajmi |
| Customs | Pre-arrival desk, all posts | Noura Al-Mutairi |
| Food authority | PAFN | Dana Al-Shatti |
| Industry authority | PAI | Sara Al-Qattan |
| Sila | Sila Operations | Mariam Al-Ali |

None of the numbers repeat earlier packs. Each folder has \`00 What to select\`: the answers for the new shipment, what Sila asks later, who uploads which file, and what Sila should catch.

Dates: the papers are dated for a run on ${day(DAY)}. Sila takes no document dated after tomorrow, and no payment dated before the file was opened: the papers of the two packs paid in advance (54, 57) that follow the payment are dated ${day(DAY)}, so open those files and mark them paid that day. Don't add shipping dates when you open a file: the transport document gives them. A delivery order (and pack 54's reefer record) comes once the goods have arrived: when you get to it, Change dates on the file and set the arrival to today. For another day, the pack is made again for it.

Checked: every shipment was replayed through Sila's rules with these answers and documents. Each planted defect fails the check named below, its corrected copy clears it, and nothing else fails.

## The supplier

${SUPPLIER.name}, ${SUPPLIER.addr.join(", ")}. Contact ${SUPPLIER.contact}, ${SUPPLIER.role}. Bank: ${SUPPLIER.bank.name}, SWIFT ${SUPPLIER.bank.bic}, IBAN ${SUPPLIER.bank.account}. It resells goods made elsewhere, shipped straight from where they were made (53, 54, 55, 57) or from its stock in the Jebel Ali free zone (56).

## ${SELECT53.title}

- **Goods:** 1,200 Wi-Fi 6 routers, model JD-AX5400 (851762200004), and 600 wireless access points, model JD-AP3000 (851762200005). USD ${num(S53.total)}, CPT Kuwait International Airport.
- **Shipment:** ${num(S53.packages, 0)} pieces, ${num(S53.gross, 0)} kg; air waybill ${S53.awb}, flight ${S53.flight}, Shenzhen to Kuwait.
- **Your documents:** CITRA's type approval and the Ministry of Information's approval are the importer's: upload them as Gulf Horizon.
- **Defect:** the type approval lists JD-AX5400 only. Sila's "Type approval for the models" fails on JD-AP3000. Send \`05 Type approval (corrected)\`.
- **Delivery order:** Al-Sahraa Air Cargo, named on the air waybill as the agent at arrival.

## ${SELECT54.title}

- **Goods:** 14,000 kg frozen chicken breasts (020714000015) and 10,000 kg thighs (020714000016) from ${S54.producer.name} (${S54.producer.sif}). USD ${num(S54.total)}, CFR Shuwaikh Port.
- **Shipment:** ${num(S54.packages, 0)} cartons, ${num(S54.gross, 0)} kg, one 40' reefer ${S54.container}; Pearl Gulf Line's B/L ${S54.bl}.
- **Payment:** in full before shipment. Press **I have paid** with the day; upload nothing. As ${SUPPLIER.short}, press **Confirm the payment arrived** and **Confirm**; it is then asked for its shipping documents.
- **Defect:** the health certificate names batch SA-2601-T; the packing list's batches are SA-2611-B and SA-2611-T. "Health certificate is for these goods" fails. Send \`04 Health certificate (corrected)\`.
- **Certificate of origin:** FIESC's, from the supplier (\`05\`).
- **The line's agent's:** the reefer temperature record and the delivery order (Sila asks Gulf Maritime Agencies for both, as the bill names it the agent at arrival).

## ${SELECT55.title}

- **Goods:** 350 split air conditioners of 18,000 BTU (model JD-18K-T3) and 300 of 24,000 BTU (JD-24K-T3), both 841510100001. USD ${num(S55.total)}, CFR Shuwaikh Port.
- **Shipment:** ${num(S55.packages, 0)} cartons, ${num(S55.gross, 0)} kg; Pearl Gulf Line's B/L ${S55.bl} to the order of Qibla Bank.
- **The collection:** as Gulf Horizon, name Qibla Bank on the file; as Qibla Bank, Handle the collection; as ${SUPPLIER.short}, Give the instruction with its IBAN; as the bank, Record them received (collection ${S55.collection.ref}) and Upload the request (\`06\`, ${S55.collection.request}); as Gulf Horizon, Mark it paid; as the bank, release under ${S55.collection.release}.
- **Importer's:** the EPA's approval for the refrigerant (R410A). **Delivery order:** Gulf Maritime Agencies, after the release.
- **Defect:** the G-mark certificate ran out on ${day(S55.gmark.lapsed)}. "Type-examination certificate for the models, in force on arrival" fails. Send \`03 G-mark certificate (corrected)\`.

## ${SELECT56.title}

- **Goods:** 20,000 sets of food storage containers (392410100002) and 5,000 waste baskets (392490900005), made in China, from ${SUPPLIER.short}'s free-zone stock. USD ${num(S56.total)}, DAP Nuwaiseeb border.
- **Shipment:** ${num(S56.packages, 0)} cartons, ${num(S56.gross, 0)} kg; Al-Wafra's CMR ${S56.cmr}.
- **Duty:** at Kuwait's rate on the invoice value: goods from a free zone were never imported into the GCC.
- **Defect:** the consignment note counts ${num(S56.packages - S56.short, 0)} cartons, the invoice ${num(S56.packages, 0)}. "Weights and packages agree" fails. Send \`03 Consignment note (corrected)\`.
- **Transit:** Saudi customs' transit declaration at Al Batha (\`04\`), the duty suspended there and collected at Nuwaiseeb.
- **The inspection report:** on the file, Request a document, then another company by e-mail: ${S56.inspector.name}, at an address you can open. From Sila's e-mail to it, upload \`05\`. It sees only Gulf Horizon on the file; the file then shows that it came in, with Open it.

## ${SELECT57.title}

- **Goods:** 2,000 cookware sets and 2,800 frying pans, stainless steel (732393000000), made in Turkey. USD ${num(S57.total)}, CFR Shuwaikh Port.
- **Shipment:** ${num(S57.packages, 0)} cartons, ${num(S57.gross, 0)} kg; Pearl Gulf Line's B/L ${S57.bl}, Mersin to Shuwaikh.
- **Defect:** the transfer confirmation shows USD ${num(S57.total)} paid into ${OTHER_ACCOUNT.account} at ${OTHER_ACCOUNT.name}, an account from a forged e-mail. "Transfer went to the proforma's account" flags it. Send \`02 Transfer confirmation (corrected)\`, to the proforma's account. **Delivery order:** Gulf Maritime Agencies.

All papers are invented. Container numbers, the air waybill number and the IBANs carry valid check digits.
`;

// ------------------------------------------------------------------ the pack

const shipments = [
  { key: S53.key, select: SELECT53, docs: [
    ["01 Proforma invoice.pdf", proforma(S53, { number: "PI-JAD-26-0753", date: S53.dates.pi, validUntil: at(14), payment: OPEN(45, "air waybill") })],
    ["02 Commercial invoice.pdf", invoice(S53, { number: S53.invoiceNo, date: S53.dates.inv, payment: OPEN(45, "air waybill") })],
    ["03 Air waybill.pdf", airWaybill(S53)],
    ["04 Ministry of Information approval.pdf", moiApproval(S53)],
    ["05 Type approval (DEFECT - lists JD-AX5400 only).pdf", typeApproval(S53, ["JD-AX5400"])],
    ["05 Type approval (corrected).pdf", typeApproval(S53, ["JD-AX5400", "JD-AP3000"])],
    ["06 Delivery order (air cargo agent).pdf", deliveryOrder(S53, { number: "SAC-DO-26-41207", agent: AIR_AGENT, date: S53.dates.do, ref: S53.awb })],
  ] },
  { key: S54.key, select: SELECT54, docs: [
    ["01 Proforma invoice.pdf", proforma(S54, { number: "PI-JAD-26-0754", date: S54.dates.pi, validUntil: at(9), payment: ADVANCE })],
    ["02 Commercial invoice.pdf", invoice(S54, { number: S54.invoiceNo, date: S54.dates.inv, payment: "Paid in advance in full" })],
    ["03 Packing list.pdf", C.packing({ ...S54, invoiceNo: S54.invoiceNo }, { number: "JAD-PL-26-2054", date: S54.dates.inv })],
    ["04 Health certificate (DEFECT - batch SA-2601-T, not on the packing list).pdf", healthCertificate(S54, ["SA-2611-B", "SA-2601-T"])],
    ["04 Health certificate (corrected).pdf", healthCertificate({ ...S54, health: { ...S54.health, ...S54.health.fixed } }, ["SA-2611-B", "SA-2611-T"])],
    ["05 Certificate of origin.pdf", brazilOrigin({ ...S54, invoiceNo: S54.invoiceNo })],
    ["06 Halal certificate.pdf", halalCertificate(S54)],
    ["07 Bill of lading.pdf", billOfLading(S54, { reefer: "-18 °C" })],
    ["08 Reefer temperature record.pdf", reeferRecord(S54)],
    ["09 Delivery order (shipping agent).pdf", deliveryOrder(S54, { number: "GMA-DO-26-9214", agent: SEA_AGENT, date: S54.dates.inv, ref: S54.bl })],
  ] },
  { key: S55.key, select: SELECT55, docs: [
    ["01 Proforma invoice.pdf", proforma(S55, { number: "PI-JAD-26-0755", date: S55.dates.pi, validUntil: at(-2), payment: "Documents against payment (D/P), through the buyer's bank, Qibla Bank" })],
    ["02 Commercial invoice.pdf", invoice(S55, { number: S55.invoiceNo, date: S55.dates.inv, payment: "Documents against payment (D/P) through Qibla Bank, Kuwait" })],
    [`03 G-mark certificate (DEFECT - expired ${day(S55.gmark.lapsed)}).pdf`, gmark(S55, { number: S55.gmark.number, date: S55.gmark.date, until: S55.gmark.lapsed, gcts: S55.gmark.gcts })],
    ["03 G-mark certificate (corrected).pdf", gmark(S55, S55.gmark.renewed)],
    ["04 EPA approval (refrigerant).pdf", epaApproval(S55)],
    ["05 Bill of lading.pdf", billOfLading(S55, { consignee: ["To the order of Qibla Bank K.S.C.P.", "Kuwait City, Kuwait"] })],
    ["06 Request for payment (Qibla Bank).pdf", requestForPayment(S55)],
    ["07 Delivery order (shipping agent).pdf", deliveryOrder(S55, { number: "GMA-DO-26-9231", agent: SEA_AGENT, date: S55.dates.do, ref: S55.bl, against: "Original bill of lading surrendered, endorsed by Qibla Bank K.S.C.P. (release QB-REL-26-0522)." })],
  ] },
  { key: S56.key, select: SELECT56, docs: [
    ["01 Proforma invoice.pdf", proforma(S56, { number: "PI-JAD-26-0756", date: S56.dates.pi, validUntil: at(18), payment: OPEN(30, "consignment note") })],
    ["02 Commercial invoice.pdf", invoice(S56, { number: S56.invoiceNo, date: S56.dates.inv, payment: OPEN(30, "consignment note") })],
    [`03 Consignment note (DEFECT - ${num(S56.packages - S56.short, 0)} cartons).pdf`, consignmentNote({ ...S56, lines: S56.lines.map((l, i) => (i === 1 ? { ...l, packages: l.packages - S56.short } : l)) }, S56.packages - S56.short)],
    ["03 Consignment note (corrected).pdf", consignmentNote(S56)],
    ["04 Transit declaration (Saudi customs).pdf", transitDeclaration(S56)],
    ["05 Pre-shipment inspection report (the inspection company).pdf", inspectionReport(S56)],
  ] },
  { key: S57.key, select: SELECT57, docs: [
    ["01 Proforma invoice.pdf", proforma(S57, { number: "PI-JAD-26-0757", date: S57.dates.pi, validUntil: at(12), payment: ADVANCE })],
    ["02 Transfer confirmation (DEFECT - paid into another account).pdf", transfer(S57, { ref: S57.transfer.ref, date: S57.transfer.date, amount: S57.total, what: "Proforma invoice PI-JAD-26-0757: payment in advance, 100%", to: OTHER_ACCOUNT, toBank: { name: OTHER_ACCOUNT.name, bic: OTHER_ACCOUNT.bic } })],
    ["02 Transfer confirmation (corrected).pdf", transfer(S57, { ref: S57.transfer.fixed, date: S57.transfer.date, amount: S57.total, what: "Proforma invoice PI-JAD-26-0757: payment in advance, 100%" })],
    ["03 Commercial invoice.pdf", invoice(S57, { number: S57.invoiceNo, date: S57.dates.inv, payment: "Paid in advance in full" })],
    ["04 Bill of lading.pdf", billOfLading(S57)],
    ["05 Delivery order (shipping agent).pdf", deliveryOrder(S57, { number: "GMA-DO-26-9248", agent: SEA_AGENT, date: S57.dates.bl, ref: S57.bl })],
  ] },
];

module.exports = { DAY, SUPPLIER, OTHER_ACCOUNT, S53, S54, S55, S56, S57, IMPORTER, BANK, SELLER_BANK, COUNTRY, SUPPLIER_PICK };
if (require.main === module) {
  const OUT = path.resolve(process.argv[2] ?? "Sila-demo-pack-53-57");
  writePack({ out: OUT, readme: README, shipments }).then((zip) => console.log(zip)).catch((e) => { console.error(e.message ?? e); process.exit(1); });
}
