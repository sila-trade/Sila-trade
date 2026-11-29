# 29 · Wave 1 desks: what each has, what its practice adds, what to build

Written 29 November 2026, from `28_AGENCIES_ONBOARDING.md` §1 (wave 1), the desks in code (`desk.ts`), the registry
(`regulation/`), and the sources at the end. The owner's order of 29 November: wave 1 only, one desk at a time, with
the owner's seats beside the brokerage's on Test; the agencies' work stays off the trade's path.

## 1. How the desks run on Test (preview)

The owner's word of 29 November: on Test the agencies have desks and seats, **view only**, and they are in no way part of
the workflow. So the agency preview (`env.ts agencyPreview`, the server's `AGENCY_PREVIEW`, on wherever the sandbox is):

- Each wave 1 desk sees the files its goods are for once customs has them: the documents customs sees, Sila's checks
  against the agency's rules, and the plan those rules give. Its seats open (`http/caller.ts seatOpens`).
- The desk takes no act: checking, planning, booking, samples, results, outcomes, questions and document requests are
  all refused, as with agencies off.
- Nothing reaches the importer, the broker, customs, the banks or the carriers: their screens, notices and e-mails are
  the same with the preview on or off (`server/test/agency-preview.test.ts`).
- The owner's seats: one at each wave 1 desk, on the sign-in that holds the owner's brokerage seat on Test (added 29
  November).

The desks' own work below (booking, inspection, samples, results, outcomes) is built for when agencies act on Sila.

## 2. What every desk gets

| Function | Today | To build |
|---|---|---|
| Files reaching the desk before arrival, documents checked against its law | Built | Preview mode (§1) |
| Plan: documents, inspection, samples, quarantine | Built (rules per desk) | |
| Booking | Built (29 November) | The agency's reference, the day and place, the containers, the inspector, cold storage, on the plan step |
| Inspection | Built (29 November) | Each point the inspector checks on the consignment (the group's points in `regulation/tests.ts`), conforms or not, with the inspection report's number and day |
| Samples | Built (29 November) | Each sample: the goods line and batch, quantity, seal number, who drew it, when, the laboratory |
| Results | Built (29 November) | Each test a sample's goods are checked for (`regulation/tests.ts`), conforms or not, the laboratory's report number and day; a repeated test reads by its latest result |
| Outcome | Built, with reference and note | |
| Record per supplier and importer | Built for PAFN | Every desk |
| Measures | Built for PAFN and PAAF | |

## 3. Desk by desk

### PAFN: imported food (build first)

- **Has:** documents read (origin, health, halal, veterinary, analysis, free sale, fumigation, phytosanitary, the food
  approval, delivery order); the risk path by Resolution 6/2023 Art. 1, 6, 32; samples by Art. 34–37; test panels per food
  group (GSO 1016 microbiology, GSO 382 pesticide residues and others); measures (Art. 57–58); temporary release under
  undertaking; re-test, re-export, destruction; the record of failures.
- **Practice adds:** product registration on PAFN's Raqeb platform before import (secondary sources); laboratories at the
  ports; halal certificates read, but PAFN has no accreditation of halal bodies yet (PAFN's halal guide, July 2025). Kuwait's notice to the IPPC (October 2025)
  summarises Art. 54.4 in English as a certificate needing a date before production; the Arabic text in the corpus says
  the opposite and is the one followed: the consignment is detained when its health certificate was issued before the
  production date (54.4), when a health or halal certificate was issued after the shipping date (54.5, supplementary or
  amended certificates aside), and for the halal slaughter certificate's date against production (54.6). Art. 54.6 reads
  "the production date before the halal slaughter certificate's date", which as written is what Art. 23 requires (the
  certificate issued after the slaughter or production; Art. 26 likewise for a halal certificate): read with Art. 23 and
  54.4, the ground is a certificate dated before the meat it certifies (manual run, 29 November: the literal reading
  flagged every compliant meat file on PAFN's desk).
- **Built:** booking, inspection, samples, results (§2); the health certificate's dates (54.4–54.5, already on the desk);
  the halal certificate's dates (54.5–54.6, 29 November), a ground to detain in the plan.
- **To build:** the Raqeb registration number on the file, checked for presence (PAFN's register isn't public: no lookup,
  and no published format); it comes from the trade, so it waits until agencies act on Sila.

### PAI: KUCAS conformity

- **Has:** the route (exporting country or local); inspection report (TIR) and technical evaluation (TER, 2 years, 3 for
  CB reports); certificate of conformity; class (process or not); plan; temporary clearance (tests over 4 days); outcomes.
- **Practice adds:** the Kuwait Quality Mark required for some building materials from 22 December 2025, and a new
  product group from March 2025 (secondary sources: to confirm with PAI's own text); a technical inspection report for
  detergents (SGS, April 2025).
- **Built:** booking, inspection, samples, results (§2).
- **To build:** the quality-mark requirement once PAI's own text is in the corpus (only secondary sources so far).

### PAAF: animal health and plant resources

- **Has:** import permit; veterinary and phytosanitary certificates; fumigation; CITES; quarantine and inspection plans;
  treatment, quarantine, re-export, destruction; four checks.
- **Practice adds:** the permit's number written on the health certificate; live birds limited to listed exceptions;
  commercial import of dogs and cats banned (November 2025, news); no transit of live animals through the airport since
  1 September 2023 (secondary).
- **Built:** booking, inspection, samples, results (§2); the quarantine's last day on the plan (29 November), on or
  after the day it starts.
- **To build:** the permit number matched between the permit and the health certificate: a new field read from the
  certificate, which its sender confirms, so it reaches the trade and waits until agencies act on Sila.

### MOH: medicines, health and cosmetic products, medical devices

- **Has:** registration, import licence, release request, analysis certificate, free sale certificate; plans (samples,
  inspection, documents); release to the warehouse, permission to circulate, re-export, destruction.
- **Practice adds (four ministerial decisions, December 2025):** the Drug and Medical Products Registration and Control
  Administration alone releases and authorises circulation of medical products; every human medicine registered before
  import, certificates verified electronically instead of on paper; registration tracks with set evaluation times;
  cosmetics registered for five years. A local agent licensed by MOCI and MOH imports medicines (secondary).
- **Built:** booking, inspection, samples, results (§2).
- **To build:** the four decisions' texts into the corpus first (only a news report so far); then the release authority's
  name, the pre-registration and cosmetics' five-year registration on the file.

### EPA: chemicals, ozone-depleting substances, wastes

- **Has:** chemical licence, safety data sheet, undertaking not to dispose, dangerous goods declaration; plan on documents
  or samples; two checks; outcomes released and refused.
- **Practice adds:** release in three steps (EPA, September 2025): the documents (import licence, safety data sheet), the
  laboratory (samples tested at EPA-accredited laboratories), the technical approval by the Chemical Safety Department;
  customs' Circular 1/2025 (from 6 January 2025): the importer undertakes not to use, sell or move the goods until EPA's
  examination and laboratory results are out; EPA's own e-service registers chemicals, issues approvals and follows the
  release request, with fees paid there.
- **Built:** booking, inspection, samples, results (§2): the documents, the laboratory and the outcome are the desk's
  steps already.
- **To build:** the technical approval's name, a re-export outcome and the release under undertaking (Circular 1/2025)
  once EPA's procedure and the circular are in the corpus (only a news report and a journal summary so far).

### CITRA: telecoms and radio equipment

- **Has:** type approval and declaration of conformity read; plan on documents or samples; two checks.
- **Practice adds:** type approval per model, valid three years, on ETSI test reports and the EU-type examination
  certificate; approval before customs release (testing laboratories' guides).
- **Built:** the approval's models checked against the invoice's and its expiry against the arrival day (already on the
  desk), its outcomes, and booking, inspection, samples and results where it samples (§2).

The desk's steps, in order: check the documents, plan on arrival (with the booking), the inspection (any plan with a
day and place), the samples and their laboratory results (a plan for samples), the outcome (with what is still to come
from the laboratory and the inspector). In the preview none of it reaches the trade (`server/test/agency-preview.test.ts`).

## 4. Order of work

1. Preview mode (§1), proven by the walks.
2. Booking, samples and results on the desk model, PAFN first, then the other five reading the same model.
3. Each desk's own additions from §3, one desk at a time, with its walks.

## Sources

- [Resolution No 6 of 2023 on imported food, Kuwait](https://dpss.gov.ua/storage/app/sites/12/vymogy%20krain%20svitu/kuwait/kw-2023-6-food-imp-en.pdf)
- [IPPC: Kuwait's regulation of imported food (October 2025)](https://www.ippc.int/en/countries/kuwait/reportingobligation/2025/10/kuwaits-regulation-of-imported-food/)
- [PAFN, halal import guide (July 2025)](https://www.pafn.gov.kw/assets/images/Uploads/202572894846.pdf)
- [ChemLinked: Kuwait food regulation (Raqeb)](https://food.chemlinked.com/foodpedia/kuwait-food-regulation)
- [SGS: Kuwait conformity assessment datasheet](https://www.sgs.com/-/media/sgscorp/documents/corporate/brochures/sgs-pca-kuwait-datasheet-en.cdn.en.pdf)
- [SGS: technical inspection report for detergents (April 2025)](https://ecustoms.sgs.com/2025/04/30/new-technical-inspection-report-for-detergents-imported-to-kuwaitrtification-2/)
- [Keerki: import from China to Kuwait 2026 (quality mark, product groups)](https://keerki.com/en/blog/import-china-to-kuwait-guide-2026)
- [Times Kuwait: PAAF bans commercial import of dogs and cats](https://timeskuwait.com/paaafr-bans-import-of-dogs-and-cats-for-commercial-trade/)
- [USDA APHIS: export live animals to Kuwait](https://direct.aphis.usda.gov/live-animal-export/export-live-animals-kuwait)
- [Times Kuwait: four Ministry of Health decisions (December 2025)](https://timeskuwait.com/health-ministry-unveils-four-new-regulations-to-strengthen-medicine-and-cosmetic-safety/)
- [Arab Times: MOCI and MOH electronic licensing link](https://www.arabtimesonline.com/news/new-service-to-streamline-drug-and-food-control-licensing-in-kuwait/)
- [Arab Times: EPA's three-step release of chemical shipments](https://www.arabtimesonline.com/news/kuwait-sets-three-step-customs-release-process-for-imported-chemical-shipments/)
- [Lexis Middle East: customs Circular 1/2025](https://www.lexismiddleeast.com/eJournal/2025-03-10_21)
- [Nanotech: CITRA type approval](https://www.nanotechsol.com/kuwait-citra-type-approval)
- [Approve-it: CITRA approvals](https://approve-it.net/blog-page/how-citra-cst-and-tra-differ-in-their-wireless-device-approvals/)
