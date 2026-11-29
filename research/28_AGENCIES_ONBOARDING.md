# 28 · Agencies: who to onboard, what each does on Sila, and what brings it into a file

Written 29 November 2026. It builds on `20_AGENCIES_AND_EXPORTERS.md` (the first two desks), `25_REGULATORY_CORPUS.md`
(the corrected articles) and the requirements registry in code (`web/src/lib/sila/regulation/`). Where this document
says "built", the code does it today; where it says "to build", it is a proposal; where it says "to confirm", Sila has
no text behind it yet and the agency is to be asked.

The rule over all of it, from the north star: an agency decides in its own system. Sila shows it what is coming, checks
the documents against its own law, carries the trade's requests to it, and records each decision with the agency's
reference. Sila never shows itself, or anyone on it, granting an agency's approval.

## 1. Who is involved

Kuwait's tariff names, on every 12-digit line, the bodies whose approval the line needs (the customs agency numbers
1 to 19). Sila's registry holds 112 requirements across 36 bodies and sub-departments. By what they handle:

| Wave | Agency | Goods it approves | Its own law in Sila's corpus | On Sila today |
|---|---|---|---|---|
| 1 | Public Authority for Food and Nutrition (PAFN) | All imported food, food additives, food-contact items it lists | Ministerial Resolution 6/2023 | Desk built: document check, risk path, plan, samples and tests, measures, warehouse hold, outcomes, record of failures |
| 1 | Public Authority for Industry (PAI): KUCAS | Regulated consumer and industrial products (List 2 G-mark goods, tyres, vehicle parts, cement, steel, appliances) | KUCAS guidelines; GSO technical regulations | Desk built: route, inspection report and technical evaluation checks, class, plan, temporary clearance, outcomes |
| 1 | Public Authority for Agriculture Affairs and Fish Resources (PAAF): animal health | Live animals, meat and animal products, fish, bees, animal feed | GCC veterinary quarantine law; Decree 151/2015 | Desk built: import permit, veterinary health and halal certificates, quarantine, inspection |
| 1 | PAAF: plant resources | Plants, seeds, fruit and vegetables, soil, peat, fertilisers | GCC agricultural quarantine law | Desk built: import permit, phytosanitary and fumigation certificates, inspection |
| 1 | Ministry of Health (MOH): drug and medical products control | Medicines, health and cosmetic products, medical devices, nicotine products from 2027 | Resolution 340/2025 | Desk built: registration, import licence, release to the warehouse, permission to circulate |
| 1 | Environment Public Authority (EPA): chemical safety, ozone, waste | Chemicals, pesticides under the Rotterdam Convention, ozone-depleting substances, wastes, used goods and scrap | Law 42/2014; EPA's chemical release procedure | Desk built: licence, safety data sheet, samples, prohibitions |
| 1 | Communication and Information Technology Regulatory Authority (CITRA) | Radio and telecoms equipment | Decision 153/2021 | Desk built: type approval per model, samples |
| 2 | Ministry of Interior (MOI): weapons, security systems, forensic laboratories, counterfeiting, traffic | Weapons and ammunition, surveillance systems, controlled chemicals, printing and copying equipment, imported vehicles | Not yet in the corpus | Sees its files, asks for documents, records its decision (no desk of its own yet) |
| 2 | Directorate General of Civil Aviation (DGCA) | Aircraft, their parts, drones | Not yet in the corpus | As MOI |
| 2 | Kuwait Fire Force (KFF) | Fire-fighting and fire-safety equipment, fireworks | Not yet in the corpus | As MOI |
| 2 | MOH: radiation protection; rodent control | Radioactive sources and radiation devices; public-health pesticides | Not yet in the corpus | As MOI |
| 2 | Ministry of Information: artistic works; engineering | Printed matter, films and recordings; broadcast equipment | Not yet in the corpus | As MOI |
| 2 | Ministry of Commerce and Industry (MOCI): precious metals | Gold, jewellery, pearls and precious stones (hallmarking) | Not yet in the corpus | As MOI |
| 3 | Ministry of Defence, and its committee for the Chemical Weapons Convention | Goods with military use; scheduled chemicals | Not yet in the corpus | As MOI |
| 3 | Kuwait Petroleum Corporation (KPC) | Petroleum products the tariff names | Not yet in the corpus | As MOI |
| 3 | Central Bank of Kuwait (CBK) | Banknotes and coins | Not yet in the corpus | As MOI |
| 3 | National Council for Culture, Arts and Letters (NCCAL) | Antiquities and works of art | Not yet in the corpus | As MOI |
| 3 | Ministry of Communications | The communications goods the tariff still names it for | Not yet in the corpus | As MOI |

Partners that approve nothing at the border but take part in the flow: Kuwait Ports Authority (berths, inspection
yards, container positioning), the shipping agents (delivery order), MOCI (the importer's licence, certificates of
origin, anti-dumping measures with the GCC), and the accredited laboratories and inspection bodies (SGS, Bureau
Veritas, Intertek, TÜV) whose reports the agencies take.

Why this order. Wave 1 covers the agencies that touch most consignments and hold them longest: food, consumer and
industrial goods, animals and plants, medicines, chemicals, electronics. Their law is in the corpus and their desks run.
Wave 2 is fewer consignments but each one is held until a single approval comes: weapons, drones, fire equipment,
radiation, media. Wave 3 is rare and specialised.

## 2. What brings an agency into a file

A file reaches an agency by fixed rules, never by judgement (`21_AI_SCOPE.md`):

| Trigger | Read from | Example |
|---|---|---|
| The tariff line names the agency | The goods' 12-digit codes, or the goods type the importer chose until the codes are known | Frozen beef: PAFN and PAAF |
| The agency's law covers the goods | The registry's lists (`regulation/lists.ts`) | Halal meat lines; live animals; G-mark List 2 |
| Origin | The country and the origin group (GCC, Arab, other) on the file | GCC origin: no KUCAS report for goods with a GCC conformity certificate |
| Mode and post | Sea, air, road; Shuwaikh, Shuaiba, the airport, Nuwaiseeb, Abdali, Salmi | Live animals only through the veterinary posts |
| First import, and the record | Sila's own record of the importer and the supplier | PAFN: high risk on a first import (6.1) or repeated failures (6.2) |
| A measure in force | The agency's measure, recorded with its reference | PAFN: every consignment of dried chillies from India sampled for aflatoxins |
| A date | The day the goods arrive | MOH nicotine rules from 1 January 2027 |
| A ban | The agency's circular, recorded with its reference | Poultry from a country with avian influenza |

## 3. One desk, every agency: the life of a file at an agency

Every agency gets the same desk; its law fills it in. The stages below are the act table's acts (`acts.ts`), so each
one has who acts, what it waits on, who hears it, and what the screens show.

| Stage | What happens | Who acts | Triggered by | Built |
|---|---|---|---|---|
| 1. Before the order ships | Permits and registrations the law asks before shipment: PAFN product registration, PAAF import permit, MOH import licence, EPA chemical licence, CITRA type approval, MOI weapons licence | Importer (or its broker) | The file's goods, at opening | Built: rows on the checklist, due before shipping |
| 2. With the goods | Certificates from origin: health, veterinary, halal, phytosanitary, fumigation, analysis, conformity, safety data sheet | Supplier, its forwarder or the inspection body | The same rules | Built |
| 3. Pre-arrival check | The agency sees the file with its documents checked against its own articles; it asks for corrections, which go to whoever sends the document | Agency | The documents arriving on the file | Built (six desks); the other agencies see the file and ask |
| 4. The plan | On documents, inspection, or inspection and samples, set by the agency's own rules, first that applies; shown to the importer and broker as a heads-up | Agency | The documents and the record | Built (six desks) |
| 5. The booking | Day and place of the inspection or sampling | Agency, at the importer's request | The plan, and the goods' arrival | Partly built: the plan's day shows; booking as its own act is to build (section 4) |
| 6. Samples and tests | Samples drawn, sealed, sent to the laboratory; the tests each is checked for | Agency and its laboratory | The booking done | Tests listed per goods group (`regulation/tests.ts`); the sample record and results are to build |
| 7. Hold or warehouse release | Goods wait in the importer's licensed warehouse under an undertaking while tests run | Importer asks; agency decides | A plan with samples, or tests that take long | Built: request on the file, decision recorded with the agency's reference |
| 8. Decision | Release, refusal, re-test, re-export, destruction, with the agency's reference and reason | Agency, in its own system | The results | Built: recorded on the file; the declaration's approval waits on every agency's release |
| 9. After | The record of failures per supplier and importer; measures; the monthly integrity brief | Agency | Each decision | Built for PAFN; to extend to every desk |

## 4. To build: booking, samples and tests

What the trade lacks most is knowing, before the goods arrive, what will be tested, when, where, for what, and how long
it will hold the goods. All of it follows from rules Sila already has.

### 4.1 Tests known before shipment

- On the file, from the day its goods are known: the tests each line is expected to undergo, from the desk's rules and
  the measures in force ("dried chillies from India: aflatoxins, every consignment, PAFN-PM-26-014"). Built for PAFN and
  PAI groups; to extend to PAAF, MOH, EPA and CITRA sampling requirements.
- The supplier sees which tests its goods face, so it can send its own laboratory's certificate of analysis where the
  agency's law accepts one. To confirm with each agency which pre-shipment reports it takes.

### 4.2 The booking (new act: inspection booked)

1. Once the goods have a place and an arrival day, the importer or its broker asks the agency for an inspection or
   sampling slot from the file: the place (port inspection yard, airport cargo, border post, the importer's warehouse),
   the containers or packages, the contact on site, and whether the goods need cold storage.
2. The agency books in its own system where it has one (PAFN's automated system for imported food, PAI's Tabeq) and
   records the slot on Sila with its reference. An agency without a booking system books on Sila's calendar: the slots
   it opens, the requests it accepts. Sila never confirms a slot the agency did not set.
3. The importer, broker and shipping agent hear the day and place. Where the goods must be moved to an inspection yard,
   the request to the port operator goes with the booking (Kuwait Ports Authority: to confirm how it is asked today).
4. Fees are paid in the agency's own system; Sila records the receipt's reference if the agency wants it shown.

### 4.3 Samples (new record on the file)

- For each sample: the line and batch it was drawn from, the quantity, the seal number, who drew it and when, and the
  laboratory it went to (the agency's own, or one it accredits).
- The importer and broker see that samples were drawn, from what, and when results are due. Customs sees that the
  approval waits on tests, so it does not chase the agency.

### 4.4 Results (new record, by test)

- The laboratory's result per test, pass or fail, with its report attached as the laboratory issued it, and the
  certificate of analysis' number.
- A failure goes on the supplier's record (as PAFN's does now) and gives the importer its options under the agency's
  law: re-test within its period, re-export, destruction. Every option is the importer's request and the agency's
  decision.
- How long each test takes is to confirm with each laboratory; until then the file shows only that results are awaited.

### 4.5 Holds and their cost

- While tests run, the file shows the days the goods have waited at the port; demurrage and storage run against the
  importer. The warehouse release under undertaking (built for PAFN, PAI, MOH) is offered wherever the agency's law
  allows it.

## 5. Agency by agency: what each needs that the common desk doesn't give

| Agency | Its own functions on Sila |
|---|---|
| PAFN | Product registration (Raqeb) checked by number; Arabic labelling and shelf-life checks from the packing list (built); cold-chain temperature records for chilled and frozen goods; halal certificates from approved bodies; GCC rapid alerts recorded as measures; risk path per line (built); laboratory panels per food group (built: GSO 1016 microbiology, GSO 382 pesticide residues, and others) |
| PAAF, animal health | Import permit per consignment, checked by number; veterinary health certificate from the exporting country's authority, electronic where that country issues one; approved slaughterhouse lists for meat; quarantine period at the veterinary post for live animals, with its end day on the file; checks on live consignments on arrival (to confirm) |
| PAAF, plant resources | Import permit; phytosanitary certificate, checked against the IPPC ePhyto hub where the exporting country issues one (Kuwait's connection to confirm); fumigation certificate for wood packaging (ISPM 15 mark); inspection for pests, treatment or destruction on findings; germplasm rules |
| PAI | Inspection report from an approved body, checked against the body's register; technical evaluation validity (2 years, 3 for CB reports); G-mark for List 2 goods checked against GSO's database; process products sampled at PAI's laboratories; temporary clearance when tests run over 4 days |
| MOH | Product registration and the registered products list; import licence per consignment; cold chain for medicines; certificate of analysis per batch; release to the warehouse, then permission to circulate; nicotine products from 2027 |
| EPA | Chemical import licence; safety data sheet and GHS labels; samples to accredited laboratories; ozone-depleting substances under the Montreal Protocol (which ones Kuwait bars or licenses: to confirm); wastes under the Basel Convention, with the exporting country's consent and the movement document; protected species (CITES permits) |
| CITRA | Type approval per model, checked against CITRA's register (Sila asks the models from the invoice); samples at CITRA's office in customs; label checks |
| MOI | Weapons licence per importer and consignment; security systems approval; controlled chemicals examined by the forensic laboratories; printing and copying equipment that can counterfeit; vehicles' technical inspection (with the age limit of MOCI Resolution 59/2010, built) |
| DGCA | Drone approval (with MOI, and CITRA for its radio); airworthiness release certificates for aircraft parts (EASA Form 1, FAA Form 8130-3) |
| KFF | Approval of fire-safety equipment against its standards; fireworks and hazardous materials storage |
| MOH radiation | Import licence for radioactive sources and X-ray equipment; the source's certificate; inspection at arrival |
| Ministry of Information | Approval of printed matter, films and recordings before release; broadcast equipment |
| MOCI precious metals | Inspection and hallmarking of gold and jewellery after arrival, before sale (built as a requirement) |
| MOD and its CWC committee | Approval of goods with military use; scheduled chemicals declared under the convention |
| KPC, CBK, NCCAL, Ministry of Communications | Each approves its goods on the declaration; Sila shows the file and records the approval |

## 6. What each agency gets without any integration

The same zero-integration tools Sila for Customs offers (`06_CUSTOMS_PRODUCT.md`), for every agency from its first day:

1. The files its goods bring to it, before they arrive, with their documents.
2. Each document checked against its own articles, the article beside each check; corrections asked through the file.
3. Verification of any certificate, permit or report on a file by its number.
4. Heads-up notices: a file coming, a correction made, a booking asked.
5. The record: each supplier's and importer's history with it.
6. A monthly brief: what reached it, what failed, from where.

Integration comes only when the agency asks for it: its booking system, its laboratory's results, its decisions
recorded automatically instead of by hand.

## 7. Onboarding each agency

1. Read its law into the corpus (its articles, with the authentic Arabic).
2. Write its desk as data (`desk.ts`): what it reads, its plan's rules, its checks, its decisions and which end its part.
3. Its requirements in the registry (`regulation/requirements.ts`), each with its trigger and article.
4. Walk its goods (the regulated walks: each requirement reached by at least one good).
5. Show it to the agency on Test with its own goods, then a pilot desk with one post.

Wave 1's desks exist; their gaps are section 4 (booking, samples, results) and the electronic certificate checks of
section 5. Wave 2 starts with MOI, DGCA and KFF, whose single approval holds every consignment of their goods.

## 8. To confirm with the agencies

1. Which booking system each uses, and whether it books by consignment, container or line.
2. Which pre-shipment laboratory reports each accepts in place of its own samples.
3. Each laboratory's usual time per test.
4. Which electronic certificates Kuwait already receives (ePhyto, electronic veterinary certificates).
5. How the port operator is asked to move containers to an inspection yard.
6. Which fees are paid per consignment, and whether the agency wants the receipt shown on the file.
