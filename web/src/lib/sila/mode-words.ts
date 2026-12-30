import { type Bi, upperFirst } from "../i18n";
import type { Mode } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * What a file's journey is called by how the goods travel: one vocabulary, so no screen or rule names a port on an air
 * file or a flight on a sea one (the review of 10 November found "the agent at the arrival port" on an air waybill's form,
 * and "the port of loading" on the new-shipment page whatever the mode). Every text that names where the goods leave
 * or arrive, the journey, its date or the carrier's agent takes it from here; the screens' guard (check-wording.mjs) and
 * the walks' check of every screen (journeys.test.ts) hold the rest to it.
 */
export type ModeTerms = {
  /** the journey as a heading: "The sailing" */
  journey: Bi;
  /** the day it leaves: "the sailing date" */
  departureDate: Bi;
  /** where the goods are loaded: "the port of loading" */
  loadedAt: Bi;
  /** where the goods are brought in, as a transport document's field names it: "port of discharge" */
  discharged: Bi;
  /** where they arrive: "the arrival port" */
  arrivalAt: Bi;
  /** the carrier's agent where they arrive, who issues the delivery order, as a label: "Shipping agent" */
  agent: Bi;
  /** the same in a sentence, before it is named: "the shipping agent" */
  theAgent: Bi;
  /** the agent's field on a form */
  agentField: Bi;
  /** what the seller needs of the booking to hand the goods over, in a sentence: "the vessel" (Incoterms 2020 B4, B10) */
  booked: Bi;
  /** where the goods wait on arrival until they are let out, in a sentence: "the port" */
  terminal: Bi;
  /** the arrival and the declaration steps explained where the carriage goes otherwise than by sea (process.ts
   * stepDetail): the airline's agent after the flight lands, the land post with the declaration filed before the truck */
  arrivalStep?: Bi;
  declarationStep?: Bi;
  /** the carriage contracted for the goods, in a sentence: "the booking" with a carrier, "the charter" of a vessel */
  booking: Bi;
  /** who carries the goods and issues the transport document, in a sentence: "the line" by sea, "the shipowner" of a
   * chartered vessel (its charter party bill, UCP 600 Art. 22), "the airline", "the carrier" by road (run C18 and the full
   * walks of 15 December: "surrendered to the line" and "Name the line that issues the eBL" on a chartered vessel) */
  carrier: Bi;
  /** the craft the buyer contracts under the F rules (FAS, FOB), in a sentence to the buyer: "the ship you book", "the
   * vessel you charter" for goods in bulk (Incoterms 2020 FAS and FOB A4, B4; run C18) */
  youBook: Bi;
  /** the same, said of the client its broker opens the file for */
  clientBooks: Bi;
  /** the mode as a value on a form or a list: "Sea" */
  name: Bi;
  /** how the goods go, after a verb: "by sea" */
  way: Bi;
  /** the main carriage as a cost the seller pays (Incoterms 2020 CFR, CPT): "sea freight" */
  freight: Bi;
  /** the transport a rule suits: "air transport" ("FCA fits air transport") */
  transport: Bi;
  /** where shipped goods are on the way: "At sea" */
  underway: Bi;
  /** to whom the seller hands the goods under FCA, after "hands the goods to" (the Arabic with its preposition) */
  handedTo: Bi;
  /** the same, said of the client its broker opens the file for */
  clientHandedTo: Bi;
  /** the carrier as the subject of an Arabic sentence, a masculine noun the verb agrees with (parties.ts partAr;
   * ARABIC-TERMS, Agreement): "الناقل الجوي", never "شركة الطيران" */
  carrierPart: Bi;
};

/**
 * How the goods are carried, the key every journey word is taken by: the mode, and by sea whether on a liner's booking in
 * containers or on a vessel chartered for the cargo (bulk). The two sea trades have their own words: a chartered vessel
 * has no line, no booking, no cut-off and no containers; it has owners, a master, a laycan and the ship's agent the owners
 * appoint at the port (runs C18 and C19: the importer was asked for "the booking: the sailing, the cut-off" and told of
 * "the shipping line's agent" on a chartered vessel; each was mended in its message, and the next message said it again).
 */
export type Carriage = Mode | "bulk";
export type CarriedBy = { mode?: Mode; bulk?: boolean };
/** A file, or its mode alone where no file is open yet: what every journey word is said by. */
export type Carried = Mode | CarriedBy | undefined;
const modeOf = (x: Carried): Mode | undefined => (typeof x === "string" ? x : x?.mode);
export const carriageOf = (s: Mode | CarriedBy | undefined): Carriage | undefined => {
  const c: CarriedBy | undefined = typeof s === "string" ? { mode: s } : s;
  return c?.mode === "sea" && c.bulk ? "bulk" : c?.mode;
};

const TERMS: Record<Carriage, ModeTerms> = {
  sea: { discharged: b("port of discharge", "ميناء التفريغ"), journey: b("The sailing", "الإبحار"), departureDate: b("the sailing date", "تاريخ الإبحار"), loadedAt: b("the port of loading", "ميناء الشحن"), arrivalAt: b("the arrival port", "ميناء الوصول"),
    agent: b("Shipping agent", "الوكيل الملاحي"), theAgent: b("the shipping agent", "الوكيل الملاحي"), agentField: b("The shipping agent at the arrival port (issues the delivery order)", "الوكيل الملاحي في ميناء الوصول (يصدر إذن التسليم)") , booked: b("the vessel", "السفينة") , terminal: b("the port", "الميناء"), booking: b("the booking", "الحجز"), carrier: b("the line", "الخط الملاحي"), youBook: b("the ship you book", "السفينة التي تحجزونها"), clientBooks: b("the ship your client books", "السفينة التي يحجزها عميلكم"), carrierPart: b("the line", "الخط الملاحي"), name: b("Sea", "بحري"), way: b("by sea", "بحراً"), freight: b("sea freight", "الشحن البحري"), transport: b("sea transport", "النقل البحري"), underway: b("At sea", "في البحر"), handedTo: b("your forwarder in its country", "لوكيل شحنكم في بلده"), clientHandedTo: b("your client's forwarder in its country", "لوكيل شحن عميلكم في بلده") },
  air: { discharged: b("airport of arrival", "مطار الوصول"), journey: b("The flight", "الرحلة الجوية"), departureDate: b("the flight date", "تاريخ الرحلة"), loadedAt: b("the airport of departure", "مطار المغادرة"), arrivalAt: b("the arrival airport", "مطار الوصول"),
    agent: b("Airline's cargo agent", "وكيل الشحن لشركة الطيران"), theAgent: b("the airline's cargo agent", "وكيل الشحن لشركة الطيران"), agentField: b("The airline's cargo agent at the arrival airport (issues the delivery order)", "وكيل الشحن لشركة الطيران في مطار الوصول (يصدر إذن التسليم)") , booked: b("the flight", "الرحلة"), terminal: b("the airport's cargo terminal", "مبنى الشحن في المطار"), booking: b("the booking", "الحجز"), carrier: b("the airline", "شركة الطيران"), youBook: b("the flight you book", "الرحلة التي تحجزونها"), clientBooks: b("the flight your client books", "الرحلة التي يحجزها عميلكم"), carrierPart: b("the airline", "الناقل الجوي"), name: b("Air", "جوي"), way: b("by air", "جواً"), freight: b("air freight", "الشحن الجوي"), transport: b("air transport", "النقل الجوي"), underway: b("In the air", "في الجو"), handedTo: b("your forwarder or airline", "لوكيل شحنكم أو شركة الطيران"), clientHandedTo: b("your client's forwarder or airline", "لوكيل شحن عميلكم أو شركة الطيران"), arrivalStep: b("When the flight lands, the airline's cargo agent issues the delivery order once its charges are paid and the air waybill is presented.", "عند هبوط الرحلة يصدر وكيل الشحن الجوي لشركة الطيران إذن التسليم بعد دفع رسومه وتقديم وثيقة الشحن الجوي."), declarationStep: b("The broker prepares the declaration from the checked documents as soon as they are in, before the goods arrive. The customs system takes it only after the flight lands, against the delivery order the airline's cargo agent issues: the licensed broker approves it and it is filed in the customs system then.", "يُعدّ المخلّص البيان من المستندات المفحوصة فور اكتمالها، قبل وصول البضاعة. ولا يقبله النظام الجمركي إلا بعد هبوط الرحلة، مقابل إذن التسليم الذي يصدره وكيل الشحن الجوي لشركة الطيران: فيعتمده المخلّص المرخّص ويُقدَّم في النظام الجمركي عندها.") },
  bulk: { discharged: b("port of discharge", "ميناء التفريغ"), journey: b("The voyage", "الرحلة البحرية"), departureDate: b("the sailing date", "تاريخ الإبحار"), loadedAt: b("the port of loading", "ميناء الشحن"), arrivalAt: b("the port of discharge", "ميناء التفريغ"),
    agent: b("Ship's agent", "وكيل السفينة"), theAgent: b("the ship's agent", "وكيل السفينة"), agentField: b("The ship's agent at the port of discharge (issues the delivery order)", "وكيل السفينة في ميناء التفريغ (يصدر إذن التسليم)"), booked: b("the vessel", "السفينة"), terminal: b("the port", "الميناء"), booking: b("the charter", "استئجار السفينة"), carrier: b("the shipowner", "مالك السفينة"), youBook: b("the vessel you charter", "السفينة التي تستأجرونها"), clientBooks: b("the vessel your client charters", "السفينة التي يستأجرها عميلكم"), carrierPart: b("the shipowner", "مالك السفينة"), name: b("Sea", "بحري"), way: b("by sea", "بحراً"), freight: b("sea freight", "الشحن البحري"), transport: b("sea transport", "النقل البحري"), underway: b("At sea", "في البحر"), handedTo: b("your forwarder in its country", "لوكيل شحنكم في بلده"), clientHandedTo: b("your client's forwarder in its country", "لوكيل شحن عميلكم في بلده") },
  land: { discharged: b("place of delivery", "مكان التسليم"), journey: b("The journey", "الرحلة البرية"), departureDate: b("the departure date", "تاريخ المغادرة"), loadedAt: b("the place of loading", "مكان التحميل"), arrivalAt: b("the border post", "منفذ الوصول"),
    agent: b("Carrier's agent", "وكيل الناقل"), theAgent: b("the carrier's agent", "وكيل الناقل"), agentField: b("The carrier's agent at the border post (issues the delivery order)", "وكيل الناقل في منفذ الوصول (يصدر إذن التسليم)") , booked: b("the truck and pick-up date", "الشاحنة وموعد الاستلام"), terminal: b("the border post", "منفذ الوصول"), booking: b("the booking", "الحجز"), carrier: b("the carrier", "الناقل"), youBook: b("the transport you book", "النقل الذي تحجزونه"), clientBooks: b("the transport your client books", "النقل الذي يحجزه عميلكم"), carrierPart: b("the carrier", "الناقل"), name: b("Land", "بري"), way: b("by road", "براً"), freight: b("trucking", "النقل البري"), transport: b("road transport", "النقل البري"), underway: b("On the road", "على الطريق"), handedTo: b("your trucking company", "لشركة النقل التي تختارونها"), clientHandedTo: b("your client's trucking company", "لشركة النقل التي يختارها عميلكم"), arrivalStep: b("The truck reaches the land post with its documents. The declaration was filed before it arrived (pre-clearance), so customs and the agencies check the goods there and release them.", "تصل الشاحنة إلى المنفذ البري بمستنداتها. وقد قُدّم البيان قبل وصولها (التخليص المسبق)، فتفحص الجمارك والجهات البضاعة هناك وتفرج عنها."), declarationStep: b("The broker prepares the declaration from the checked documents, the licensed broker approves it, and it is filed in the customs system before the truck reaches the border, so it isn't held at the land post (Customs Instruction 24/2026). Its number is the pre-clearance reference.", "يُعدّ المخلّص البيان من المستندات المفحوصة، ويعتمده المخلّص المرخّص، ويُقدَّم في النظام الجمركي قبل وصول الشاحنة إلى الحدود حتى لا تُحتجز في المنفذ البري (التعليمات الجمركية 24/2026)، ورقمه هو رقم التخليص المسبق.") },
};

/** A mode's words; before the mode is chosen, words that hold for any ("where the goods leave from"). */
/** A word of the carriage's own, as a message's value: said by the file's carriage when the message is (msg.ts "term"). */
export type TermKey = NonNullable<{ [K in keyof ModeTerms]-?: ModeTerms[K] extends Bi ? K : never }[keyof ModeTerms]>;
export const termOf = (m: Carried, term: TermKey) => ({ term, of: (typeof m === "object" && m ? { mode: m.mode, bulk: m.bulk } : m) as Carried });
export const modeTerms = (m?: Carried): ModeTerms => { const c = carriageOf(m); return c ? TERMS[c] : ANY; };
/** The buyer's carrier collects the goods from the seller's premises, with no terminal or cut-off to deliver them to: a
 * truck, loaded by the seller under FCA there (Incoterms 2020 FCA A2; run C23: "the cut-off and where to deliver the
 * goods" to a seller loading the buyer's truck at its factory). A fact of the carriage, beside its words. */
export const collectsAtPremises = (m?: Carried): boolean => carriageOf(m) === "land";
const ANY: ModeTerms = {
  discharged: b("port of discharge", "ميناء التفريغ"),
  journey: b("The journey", "الرحلة"), departureDate: b("the departure date", "تاريخ المغادرة"), loadedAt: b("where the goods leave from", "مكان شحن البضاعة"), arrivalAt: b("where the goods arrive", "مكان وصول البضاعة"),
  agent: b("Carrier's agent", "وكيل الناقل"), theAgent: b("the carrier's agent", "وكيل الناقل"), agentField: b("The carrier's agent where the goods arrive (issues the delivery order)", "وكيل الناقل في مكان الوصول (يصدر إذن التسليم)"),
  booked: b("the booking", "تفاصيل الحجز"), terminal: b("the place of arrival", "مكان الوصول"), booking: b("the booking", "الحجز"), carrier: b("the carrier", "الناقل"), youBook: b("the transport you book", "النقل الذي تحجزونه"), clientBooks: b("the transport your client books", "النقل الذي يحجزه عميلكم"), carrierPart: b("the carrier", "الناقل"), name: b("Any transport", "أي وسيلة نقل"), way: b("by any transport", "بأي وسيلة نقل"), freight: b("carriage", "النقل"), transport: b("any transport", "أي وسيلة نقل"), underway: b("On the way", "في الطريق"), handedTo: b("your forwarder", "لوكيل شحنكم"), clientHandedTo: b("your client's forwarder", "لوكيل شحن عميلكم"),
};

/** Every Arabic word a party's role is said by on a file, whatever its carriage (partAr): the agent's and the carrier's. */
export const ROLE_WORDS_AR: string[] = [...new Set([...Object.values(TERMS), ANY].flatMap((t) => [t.agent.ar, t.carrierPart.ar]))];

/** How the goods travel, as a route says it: by sea to a GCC port and on by truck under one multimodal bill is "Sea and
 * land", never "Land" alone; the mode at the border, as the declaration states it, stays the file's (name). Manual run
 * 8, M119: the supplier's order read "Land from China to Salmi border". */
// (into a Kuwaiti port or the airport under one multimodal bill, the legs before the last are the forwarder's to choose:
// "Multimodal", the port or the airport named after it)
export const travelsBy = (s: { mode: Mode; multimodal?: boolean }): Bi => (!s.multimodal ? modeTerms(s.mode).name : s.mode === "land" ? b("Sea and land", "بحري وبري") : b("Multimodal", "متعدد الوسائط"));

/** The words that belong to one mode only: a screen of a file travelling another way never says them (the walks hold every
 * party's screens to it). Proper names ("Shuwaikh Port", "Kuwait International Airport") are capitalised and don't match. */
export const OTHER_MODES_WORDS: Record<Carriage, RegExp> = {
  sea: /\b(flight|airline|air waybill|airport of departure|arrival airport|border post|consignment note)\b/,
  // (a chartered vessel's trade: no line, no booking or cut-off, no containers; its owners, master and ship's agent)
  bulk: /\b(flight|airline|air waybill|airport of departure|arrival airport|border post|consignment note|containers?|containeri[sz]ed|shipping line|liner|the line\b|the line's|cut-off|booking|TEU|FCL|LCL)\b/i,
  // (into the airport under one multimodal bill from origin, the document keeps the name practice gives it: FIATA's
  // multimodal transport bill of lading)
  air: /\b(arrival port|port of (?:loading|discharge)|the port\b|at the port\b|vessel|sailing|shipping line|(?<![Mm]ultimodal )bill of lading|container|border post|truck)\b/,
  // (a truck collects the goods: no cut-off to deliver them by; run C23)
  land: /\b(arrival port|port of (?:loading|discharge)|the port\b|at the port\b|vessel|sailing|shipping line|flight|airline|air waybill|airport|cut-off)\b/,
};

/** The form's field for the agent who issues the delivery order: the carrier's, or under a forwarder's house bill the
 * forwarder's own agent there (run J) */
export const agentFieldFor = (c: Carried, house: boolean): Bi => { const m = carriageOf(c); return house && (m === "sea" || m === "air")
  ? (m === "air" ? b("The forwarder's agent at the arrival airport (issues the delivery order)", "وكيل الشحن في مطار الوصول (يصدر إذن التسليم)")
    : b("The forwarder's agent at the arrival port (issues the delivery order)", "وكيل الشحن في ميناء الوصول (يصدر إذن التسليم)"))
  : modeTerms(c).agentField; };

/** The delivery order form's "Issued by" field, in the file's mode's words: who issues one there, the forwarder's agent
 * under its house bill among them (run I: a sea file's form named the airline's handling agent) */
export const orderIssuerField = (c?: Carried): Bi => { const m = carriageOf(c); return m === "air"
  ? b("Issued by (the airline's handling agent or the cargo terminal, or the forwarder's agent under its house air waybill)", "الجهة المصدرة (وكيل المناولة لشركة الطيران أو محطة الشحن، أو وكيل الشحن بموجب وثيقة الشحن الجوي الفرعية)")
  : m === "sea" ? b("Issued by (the shipping agent, or the forwarder's agent under its house bill)", "الجهة المصدرة (الوكيل الملاحي، أو وكيل الشحن بموجب سند الشحن الفرعي)")
  : m === "bulk" ? b("Issued by (the ship's agent)", "الجهة المصدرة (وكيل السفينة)")
  : b("Issued by (the carrier's agent, or the forwarder's agent under its house bill)", "الجهة المصدرة (وكيل الناقل، أو وكيل الشحن بموجب سند الشحن الفرعي)"); };


/** A delivery order's reference to the transport document it releases the goods under (audit DCT-05). */
export const orderReleasesField = (c?: Carried): Bi => { const m = modeOf(c); return m === "air"
  ? b("Air waybill it releases the goods under (the house air waybill, under a forwarder's)", "وثيقة الشحن الجوي التي يُفرج بموجبها عن البضاعة (الوثيقة الفرعية، عند وكيل الشحن)")
  : b("Bill of lading it releases the goods under (the house bill, under a forwarder's)", "سند الشحن الذي يُفرج بموجبه عن البضاعة (السند الفرعي، عند وكيل الشحن)"); }

/** How the goods travel, the supplier's to change before they ship (party-cards.ts carriageCard): by sea in containers
 * or in bulk on a chartered vessel, by road under the truck's consignment note or under one multimodal bill from
 * origin. Each: how they go now, the change offered, and what the change means. */
export const carriageWords = (sea: boolean, bulk: boolean, multimodal: boolean): { now: Bi; ask: Bi; then?: Bi } => sea && multimodal
  ? { now: b("Under one multimodal bill of lading from origin, to the port.", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن حتى الميناء."), ask: b("The shipping line's bill of lading instead?", "سند شحن الخط الملاحي بدلاً منه؟") }
  : sea ? bulk ? { now: b("On a chartered vessel (in bulk or in bags), under a charter party bill of lading.", "على سفينة مستأجرة (سائبة أو في أكياس)، بسند شحن صادر بموجب مشارطة إيجار."), ask: b("In containers after all?", "في حاويات بدلاً من ذلك؟") }
    : { now: b("In containers.", "في حاويات."), ask: b("On a chartered vessel (in bulk or in bags)?", "على سفينة مستأجرة (سائبة أو في أكياس)؟"), then: b("The transport document becomes a charter party bill of lading, with a weight certificate in place of the packing list.", "يصبح مستند النقل سند شحن بموجب مشارطة إيجار، مع شهادة وزن بدلاً من قائمة التعبئة.") }
  : multimodal ? { now: b("Under one multimodal bill of lading from origin.", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن."), ask: b("The truck's consignment note instead?", "بوليصة الشحن البري للشاحنة بدلاً منه؟") }
    : { now: b("By road, under the truck's consignment note.", "براً، بموجب بوليصة الشحن البري للشاحنة."), ask: b("One multimodal bill of lading from origin?", "سند شحن واحد متعدد الوسائط من بلد الشحن؟"), then: b("By sea to a GCC port and on by truck, on one bill in place of the road consignment note.", "بحراً إلى ميناء خليجي ثم بالشاحنة، بسند شحن واحد بدلاً من بوليصة الشحن البري.") };

/** An eBL's vessel and voyage, as its card lays them out (an eBL is a sea document: party-words.ts PARTY_UI.ebl). */
/** What the importer's forwarder does when it arranges the clearance: by sea or air it collects the delivery order from
 * the carrier's agent too; by road there is none (manual run 27: a road file offered the forwarder "It collects the
 * delivery order"). */
export const forwarderArrangesWords = (c?: Carried): Bi => { const m = modeOf(c); return m === "land"
  ? b("It has the goods cleared and delivered: it names the broker", "يتولى تخليص البضاعة وتوصيلها: يسمّي المخلّص")
  : b("It collects the delivery order and has the goods cleared and delivered: it names the broker", "يستلم إذن التسليم ويتولى تخليص البضاعة وتوصيلها: يسمّي المخلّص"); }

/** The road consignment note's arrival field: the border post the truck enters Kuwait at. A CMR's "place of delivery"
 * (box 3) is the consignee's premises (manual run 27 read Al-Rai there and found it nowhere in the list). */
/** A documentary credit's fields for the ports it names (MT 700 fields 44E, 44F), by their names in the message */
export const CREDIT_PORT_FIELDS = { pol: b("Port of loading (field 44E)", "ميناء الشحن (الحقل 44E)"), pod: b("Port of discharge (field 44F)", "ميناء التفريغ (الحقل 44F)") };
export const BORDER_OF_ENTRY = b("Border post of entry", "منفذ الوصول");

export const VESSEL_VOYAGE = b("Vessel and voyage", "السفينة والرحلة");
/** An air waybill's date of shipment where it isn't its issue date: the flight notation's (UCP 600 Art. 23(a)(iii)). */
export const ACTUAL_FLIGHT_DATE = b("Actual flight date, if not the issue date", "تاريخ الرحلة الفعلي، إن لم يكن تاريخ الإصدار");

/** The declaration sheet's line for what carries the goods: the vessel and its voyage, the flight or the truck's plate. */
export const sheetCraftField = (c?: Carried): Bi => { const m = modeOf(c); return m === "sea" || !m ? b("Vessel · voyage", "السفينة · الرحلة") : craftField(m); }
/** Where the goods are unloaded, as a field: the port of discharge, the airport of arrival or the place of delivery. */
export const dischargedField = (c?: Carried): Bi => { const d = modeTerms(c ? { mode: modeOf(c) ?? "sea" } : undefined).discharged; return { en: upperFirst(d.en), ar: d.ar }; };
/** A transport document's field that names the journey or a place, as a corrected version's changes name it
 * (doc-words.ts versionChanges): held here with the other place words. */
export type PlaceField = "vessel" | "flight" | "truck" | "loaded" | "discharged" | "containers";
export const placeField = (f: PlaceField, c?: Carried): Bi => f === "discharged" ? modeTerms(c ? { mode: modeOf(c) ?? "sea" } : undefined).discharged
  : ({ vessel: b("vessel", "السفينة"), flight: b("flight", "الرحلة"), truck: b("truck", "الشاحنة"), loaded: b("loaded at", "مكان الشحن"), containers: b("containers", "الحاويات") } as const)[f];
/** The customs declaration's own labels for its boxes that name a place or a journey (declaration-form.ts): the form
 * prints them whatever the mode, and they are held here with the other place words (check-wording.mjs). */
export const FORM_PLACE_BOXES = { "14": b("Voyage / flight no.", "رقم الرحلة"), "18": b("Port of loading", "ميناء الشحن"), "20": b("Port of discharge", "ميناء التفريغ") } as const;
/** Where the goods are loaded, as a field: the port of loading, the airport of departure or the place of loading. */
export const loadedField = (c?: Carried): Bi => { const m = modeOf(c); return m === "air" ? b("Airport of departure", "مطار المغادرة") : m === "land" ? b("Place of loading", "مكان التحميل") : b("Port of loading", "ميناء الشحن"); }
/** The forwarder's own agent where the goods arrive, under its house bill, as the parties are listed (engine.ts agentRoleOf). */
export const houseAgentRole = (c: Carried): Bi => b("Forwarder's agent", modeOf(c) === "air" ? "وكيل الشحن في مطار الوصول" : "وكيل الشحن في ميناء الوصول");
/** The forwarder's own agent where the goods arrive, under its house bill, in a sentence; by road the carrier's agent
 * where the goods cross (catalog.ts agentName). */
export const houseAgentName = (c: Carried): Bi => { const m = modeOf(c); return m === "air" ? b("the forwarder's agent at the airport", "وكيل الشحن في المطار")
  : m === "land" ? modeTerms(m).theAgent : b("the forwarder's agent at the port", "وكيل الشحن في ميناء الوصول"); }
/** How the goods travel, in words: by sea in containers, in bulk on a chartered vessel, by air, by road under one
 * multimodal bill (the carriage changed, actions.ts setCarriage). */
export const carriageName = (s: { mode: Mode; bulk?: boolean; multimodal?: boolean }): Bi => s.multimodal && s.mode !== "land"
  ? b("Under one multimodal bill of lading from origin", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن")
  : s.mode === "sea"
  ? (s.bulk ? BULK_CARGO : b("By sea in containers", "بحراً في حاويات"))
  : s.mode === "air" ? b("By air", "جواً")
  : s.multimodal ? b("Under one multimodal bill of lading from origin", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن") : b("By road, under the truck's consignment note", "براً، بموجب بوليصة الشحن البري للشاحنة");

/** What carries the goods, as a paper document's field: the vessel, the flight or the truck's plate. */
export const craftField = (c?: Carried): Bi => { const m = modeOf(c); return m === "air" ? b("Flight", "الرحلة الجوية") : m === "land" ? b("Truck plate", "لوحة الشاحنة") : b("Vessel", "السفينة"); }

/** A bill of lading's own fields (sea only): the vessel, its voyage and the two ports. */
export const SEA_BILL_FIELDS = {
  vessel: b("Vessel", "السفينة"), voyage: b("Voyage", "الرحلة"), vesselAndVoyage: VESSEL_VOYAGE,
  portOfLoading: b("Port of loading", "ميناء الشحن"), portOfDischarge: b("Port of discharge", "ميناء التفريغ"),
} as const;

/** Sea cargo carried loose in a chartered ship's hold, as an option beside containers. */
// (bagged cargo on a charter, break bulk, travels the same way: the owner, OD-80)
export const BULK_CARGO = b("On a chartered vessel (in bulk or in bags)", "على سفينة مستأجرة (سائبة أو في أكياس)");
/** Bulk on a chartered vessel travels by sea (the refusal of another mode for it: actions.ts). */
export const BULK_SEA = b("Bulk on a chartered vessel goes by sea", "تُنقل البضاعة السائبة على سفينة مستأجرة بحراً");
/** The opening's bulk choice, by sea on any bill (wizard-ui.ts). */
export const BULK_CHOICE = b("Grain, cement, steel on a chartered vessel, with no containers.", "حبوب أو إسمنت أو حديد على سفينة مستأجرة، دون حاويات.");
/** who issues a charter party bill for bulk, on its help sheet: the vessel's owners, or their agent for the master (UCP 600
 * Art. 22; link-words.ts issuerWords; manual run M10, F105) */
export const CHARTER_BILL_ISSUER = b("The vessel's owners issue it, or their agent for the master.", "يصدره ملاك السفينة، أو وكيلهم عن الربّان.");

/** The day the goods left, as a form's field, by mode. */
export const departedField = (c?: Carried): Bi => { const m = modeOf(c); return m === "sea" ? b("Sailed on", "أبحرت في") : m === "air" ? b("Flight date", "تاريخ الرحلة") : b("Left on", "غادرت في"); }

/** The kinds of place a place list names beside each place. */
export const PLACE_KINDS = { seaport: b("seaport", "ميناء بحري"), airport: b("airport", "مطار"), roadTerminal: b("road terminal", "محطة برية") } as const;

/** The carrier's bill of lading screen (sea only): what it asks before issuing, and the agent it names. */
export const SEA_BILL_SCREEN = {
  preFilled: b("Pre-filled from the shipment file. Add the vessel, containers and seals, send it to the shipper to check, then issue it.", "مُعبأة مسبقاً من ملف الشحنة. أضيفوا السفينة والحاويات والأختام، وأرسلوها إلى الشاحن للمراجعة، ثم أصدروها."),
  dischargeAgent: b("Your agent at the port of discharge (issues the delivery order)", "وكيلكم في ميناء التفريغ (يصدر إذن التسليم)"),
} as const;

/** What each of Kuwait's sea ports takes, as Kuwait Ports Authority describes it (read 26 December 2026; catalog.ts POSTS). */
export const PORT_HANDLES = {
  doha: b("small vessels, dhows and general cargo", "السفن الصغيرة والسفن الخشبية والبضائع العامة"),
  shuaiba: b("an industrial port, with a container terminal and chemicals", "ميناء صناعي، فيه محطة حاويات ومواد كيميائية"),
};
/** A port that takes no containers, said of it beside what it takes (POSTS handles; audit 228 KDT-09). */
export const NO_CONTAINERS = b("not containers", "لا الحاويات");

/** What a sanctions list lists: a person, a company or body, a vessel or an aircraft (the lists' own kinds; audit 228
 * KRC-05, Kuwait's national list as Sila's reviewer enters it). */
export const LISTED_KIND = {
  person: b("A person", "شخص"),
  entity: b("A company or body", "شركة أو جهة"),
  vessel: b("A vessel", "سفينة"),
  aircraft: b("An aircraft", "طائرة"),
} as const;
