# What each shipment is asked for, against Kuwait's sources

19 October 2026. Every document rule on Sila's checklist (`web/src/lib/sila/catalog.ts` RULES), checked against the
sources we hold: the GCC unified guide for first points of entry, the GCC Common Customs Law, KGAC's import workflow
(research/24), the US ITA Kuwait guide (Apr 2026, note 13 §6.3), PAFN Resolution 6/2023 and PAFN's arrival list,
KUCAS, Law 19/2009 (GCC Agricultural Quarantine Law), CITRA's Type Approval Regulation, EPA Law 42/2014, the GSO
customs guidance, and Kuwait's tariff (each line's agency codes). Rules fire on a line's agency codes in the tariff
(`tariffMatch`), so the line counts below are the goods each rule actually reaches.

Nothing here has been changed yet. Each finding has the fix it needs.

## Matches the sources

| Document | Asked of | When | Source |
|---|---|---|---|
| Commercial invoice | Supplier | Before shipping | CCL Art. 27; GCC guide; ITA |
| Packing list | Supplier | Before shipping | GCC guide; ITA; PAFN Art. 15, 18 for food |
| Certificate of origin (GCC or Arab form for duty-free) | Supplier | Before shipping | CCL Art. 25; GCC guide; ITA; UEA; GAFTA |
| Bill of lading / air waybill / CMR | Forwarder or line | Before arrival | GCC guide; ITA; CCL Arts. 36–39 |
| Delivery order (sea, air) | Shipping agent | After arrival, before the declaration | KGAC import workflow |
| Broker appointment | Importer, signed in Sila | Before the declaration | CCL Arts. 110–111; ITA |
| Health certificate (agency 2) | Supplier | Before shipping | PAFN Arts. 18–20, 54(5) |
| Halal certificate (meat, animal-origin ingredients) | Supplier | Before shipping | PAFN Arts. 23–26 |
| Phytosanitary certificate and PAAF import permit (plants) | Supplier; importer | Before shipping | Law 19/2009 Art. 15 |
| Veterinary certificate and PAAF import permit (agency 24) | Supplier; importer | Before shipping | Tariff; GCC veterinary quarantine law (not yet in the corpus) |
| Technical inspection report (optional) | Supplier | Before shipping | KUCAS §1–3 |
| G-mark certificate (GSO List 2) | Supplier | Before shipping | GSO customs guidance |
| CITRA type approval (agency 28) | Importer | Before the declaration | Tariff; Type Approval Regulation Art. 15 |
| EPA chemical approval (agencies 30, 32, 81, 88) | Importer | Before the declaration | Tariff; EPA Law Arts. 21, 23 |

Order: company papers, the supplier's documents and certificates before shipping, transport documents with loading, a
credit's or collection's presentation after shipping, the delivery order after arrival, the declaration last. This
matches KGAC's workflow and PAFN Art. 54(5) (a certificate dated after shipping is a ground to seize).

## Wrong: a rule fires on goods it doesn't belong to

| # | Rule | What happens | Evidence | Fix |
|---|---|---|---|---|
| W1 | Veterinary certificate (G-VET, agencies 1, 24) | Agency 1 is PAAF in general: pesticides (3808.91, 3808.94) and fish traps (7326.20) are asked for a veterinary certificate | Tariff: 20 lines carry agency 1, of them 5 pesticide lines and 1 fish-trap line | Veterinary certificate only for agency 24, and for agency-1 live animals and live fish (chapters 01, 03) |
| W2 | Phytosanitary certificate and PAAF import permit (agency 26) | 59 fertilizer lines (urea, chapter 31) and 20 pesticide lines (chapter 38) get a phytosanitary certificate and an import permit | Law 19/2009 Art. 15 covers plants and plant products; pesticides need registration and a licence instead (GCC pesticides law Arts. 3–4, already a requirement) | Limit both to plant goods; keep fertilizers and pesticides on their own rules |
| W3 | Chemical import approval (G-CHEM, agencies 14, 30, 32, 81, 88) | Agency 14 is the Kuwait Fire Force: 50 lines with no chemical agency (fire gloves, helmets, hydrant pillars, lifts) get "the Environment Public Authority's approval" | Tariff agency names; requirements.ts `kff` (Fire Force approval on samples, a release) | Drop 14 from the rule |

## Order

| # | Finding | Evidence | Fix |
|---|---|---|---|
| T1 | Paid on open account or by collection, the PAAF import permit comes after the supplier's documents; under a credit or advance payment it comes first | Law 19/2009 Art. 15(2): PAAF sets the conditions the exporting country's certificate must meet before the shipment leaves, so the permit precedes the phytosanitary or veterinary certificate | Permit before the supplier's documents on every payment term |
| T2 | CITRA type approval and EPA chemical approval are due "before the declaration" | CITRA Art. 15 and EPA Law Art. 21: before importing | Due before arrival |

## Required by a source, not asked

| # | Document | Goods | Source |
|---|---|---|---|
| G1 | PAAF import permit for fish and shrimp | Fish lines 0302–0306 with agency 2 only (198 lines) | PAFN arrival list, item 15 |
| G2 | Temperature records for the journey (from the carrier) | Chilled and frozen food (518 lines) | PAFN Art. 18 |
| G3 | Certificate that ground red pepper is free of Sudan dyes | 0904.22 | PAFN arrival list, item 16 |
| G4 | Heat-treatment certificate for poultry from avian-influenza countries; export approval for caviar | By origin and goods | PAFN arrival list, items 14 and 17 |

## Not from Kuwait's rules

| # | Document | What it rests on |
|---|---|---|
| N1 | Insurance certificate (CIF, CIP) | Incoterms A5, between seller and buyer; customs and the agencies don't ask for it. Needed only where a credit calls for it |
| N2 | Safety data sheet (chemicals) | A WTO notification; no text in the EPA law or resolution we hold asks for it |
| N3 | Freight invoice (EXW, FCA, FAS, FOB) | Customs value adds the freight (GCC valuation rules); not on the documents list, but the value needs it |
| N4 | Proforma, transfer confirmation, letter of credit, bill of exchange | The payment terms (UCP 600, URC 522, the sale); not customs documents |

## To confirm

- Fresh fruit and vegetables (agencies 2 and 26, 259 lines) are asked for both PAFN's health certificate and the
  phytosanitary certificate; food of animal origin with agency 24 (76 lines) for both the health and the veterinary
  certificate. Whether PAFN takes the phytosanitary or veterinary certificate as its health certificate isn't in the
  texts we hold.
- Ozone-depleting substances (agency 31 alone, 133 lines) get no EPA approval item, while EPA Law Art. 58 requires one.
- Whether PAAF issues one import permit per shipment or one covering a period: Art. 15 requires every shipment to be
  covered; the executive rules that say how aren't online.
