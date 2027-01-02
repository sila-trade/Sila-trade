# Fixes since audit 228

Every fix made since the developers' audit of 26 December 2026 (211 items after its verifier: 4 critical, 48 high, 113 medium, 46 low), what it changed and why. Then the fixes from the A to Z audit run 2 of 1 January 2027, and the one carried over from the Russian platform the same day.

Why, in one line for all of them: each defect was fixed at the rule that produced it, so every case the rule covers is right, not only the one the audit found; where the rule can be held over every case, a guard test holds it. Where the owner decided not to change something, or to wait, the reason is given.

## Audit 228 in numbers

| State | Items |
|---|---|
| Fixed | 169 |
| Not changed | 13 |
| Deferred | 7 |
| Open, with the eBL work | 5 |
| Open | 4 |
| As decided | 3 |
| Fixed (decided later) | 3 |
| Partly | 3 |
| Open, with the server move | 2 |
| Done in audit run 2 | 1 |
| Ongoing | 1 |
| **All** | **211** |

All the fixed items are in release AAA (commit a4419418), live on Test since 1 January; Production waits for the owner's word. "Partly", "Open" and "Deferred" items are listed again at the end.

## Security (KSEC, 9)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KSEC-06 | Critical | The importer could act for the supplier, bank and carrier, and the log would record it as theirs | Fixed | A request link's code is its addressee's alone: its sender sees the request and its e-mail, never the code | 3dfcdcb, 93b2874, 65eda0f |
| KSEC-01 | High | The PDF check for embedded programs could be bypassed | Fixed | Uploads: a PDF's object streams read as a viewer reads them, whatever their dictionary's length, spelling or predictor | 4ea7c55 |
| KSEC-02 | High | A signature wasn't bound to content: the browser said what was signed, the server didn't check | Fixed | Signatures bound to the act's data: the server checks it before running | 182fad3, 5acbe5e |
| KSEC-03 | High | Second factor not required of customs, agencies and Sila staff, though the policy promised it | Not changed | Second factor stays optional for every role; the promise was removed from the privacy policy and STATUS. The second factor stays optional; a session records one only where Keycloak asked for it (audit 228 KSEC-03) | 1584366 |
| KSEC-07 | High | All data, personal and customs, held in Frankfurt, not Kuwait | Fixed | The security page and the decks say where the data is held today (the EU, Frankfurt) and that hosting in the country of a government or bank that requires it comes before it works in Sila; the privacy notes say the same. | 300857a |
| KSEC-04 | Medium | The guard against test modes on the production server recognised production by two addresses and a database name | Fixed | The deployment names itself (SILA_ENV: production, test or development), needed wherever the server runs built; Production by that name refuses the sandbox, test sign-in, payment simulation, a Tap test key, the test routes and the agencies' preview on any address; "test" on Production's address or database is refused; more Production addresses come from the deployment's settings (PRODUCTION_HOSTS). render.yaml names the test deployment. | 300857a |
| KSEC-05 | Medium | A password change from the account page didn't revoke access keys, though the e-mail said it did | Fixed | A password changed on the account page goes through the same rule as a reset (passwordChanged): every other session ends here and at Keycloak and every API key made on the account is revoked, then the e-mail goes. | 300857a, 77ddef6 |
| KSEC-08 | Low | Third-party libraries: 3 moderate vulnerabilities on the server, 1 on the web (all denial of service) | Fixed (decided later) | Deferred, then decided in batch D3: the libraries updated. Semver 7.8.6 and glob 15 (its minimatch fixed) by overrides, 0 advisories in what the server and the site ship; CI now fails at moderate unless .github/audit-accepted.txt names the advisory (scripts/audit.mjs); Dependabot proposes updates weekly. | e05227d |
| KSEC-10 | Low | The server log kept people's network addresses openly; the test sign-in tied them to the user | Fixed | No line of the log carries the address of a person's machine (IPv4 or IPv6, masked on the written line as e-mail addresses are); request lines and the sandbox's sign-in no longer write it. | 300857a |

## Workflow: who records what (KWF, 9)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KWF-03 | Critical | The importer could record 'bank released the documents' itself, even unpaid under D/P | Fixed | The importer's record of a release, made from the notice of a bank that works on Sila, is its word until the bank confirms or refuses it; the bank and the exporter hear of it, a check warns meanwhile (URC 522 Art. 7). | de96c41 |
| KWF-01 | High | The importer could mark 'released by customs' itself: no number, before filing, before PAFN's decision | Fixed | Who recorded the release: customs' own record says "Released", the importer's side's says it marked it, not checked against MicroClear | a17864b, f3b171d |
| KWF-02 | High | The importer removed the broker after approval, yet the broker stayed on the file and filed | Fixed | Ending an appointment loads the files with an approved declaration too, so the broker comes off them on the server as in the core; a declaration with a release recorded keeps its state. A guard holds the server's loading to the core over every declaration state. | de96c41 |
| KWF-04 | Medium | A delivery order issued on a paper bill the importer didn't hold the original of | Fixed | Under a paper bill, a delivery order that doesn't say what it was issued against is a warning for the carrier's agent to check (Commercial Law 68/1980 Art. 185) | e45c78e |
| KWF-05 | Medium | A file cancelled after approval with no word that the declaration must be withdrawn in MicroClear | Not changed | Not changed: withdrawing a declaration in MicroClear is the broker's, outside Sila. |  |
| KWF-07 | Medium | The step-order table promised 'never before', where Sila flagged or said nothing | Fixed | The order table marks the orders Sila only recommends and flags (the delivery order against the original bill; approving before the bank releases the documents); the D/A chronology now runs accepted, the draft paid at maturity, then the proceeds remitted | c500c9d |
| KWF-08 | Medium | A broker adds a document for a party that works on Sila itself: a delivery order without the line's agent | As decided | No restriction, on the owner's word: a document the broker adds for another party is marked 'received outside Sila and added by' the broker, seen by every party. |  |
| KWF-06 | Low | After approval the importer could move arrival into the future: the goods 'not arrived' again | Fixed | Once the delivery order or the carrier's arrival notice is in, the arrival date moves only earlier | c500c9d, e430b2b |
| KWF-09 | Low | A land declaration lapses after 30 days without arrival; Sila didn't track it | Fixed | The land filing's line says the customs system may cancel it and to check its status (Instruction 24/2026; the 30 days marked to be confirmed). The importer and broker are reminded 3 days ahead and after the day passes, with no hold. The broker can record the cancellation, which sends the declaration back to preparation with the broker kept | c500c9d, d6c178b, b7600fb, 309e776 |

## Companies, verification and brokers (KON, 10)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KON-01 | Critical | A verified importer could take another's name, customs code and AEO status and stay verified | Fixed | A verified company's legal name, address, registration and licence numbers, customs code, AEO certificate, BIC, LEI, carrier code and signatories change only on Sila's reviewer's approval; until then the record keeps what it had, and the account page shows the asked value "under Sila's review". A name or number another company on Sila holds is refused at once. The reviewer decides the change by itself, each change logged as asked and as applied. | de96c41, 65eda0f |
| KON-03 | High | Anyone given a licence number became a 'licensed broker' on Sila | Fixed | A broker's licence is their own, checked by Sila | 3719643, 65eda0f |
| KON-04 | High | The importer's customs code for box 43 was checked by no one, at registration or on change | Fixed | Box 43 marks a customs code no one checked with customs | 7b664b7, 1fa47bc |
| KON-05 | High | Sila didn't know who signs for a company: the signatory a typed name and e-mail, no Civil ID | Open | To do: A one-time identity check (Civil ID) per user, with the signatory chosen among checked users, is not built yet. |  |
| KON-07 | High | A foreign supplier 'confirmed by the registry' when its own extract file showed its name and number | Fixed | A supplier's registry turns green only from a source outside its files | 1fa47bc |
| KON-02 | Medium | An unverified clone of a broker was at once visible to every importer, who signed it a mandate | Fixed | Registration: a company is made once its address is confirmed | 773acdd |
| KON-06 | Medium | Manual paper checks left no trace; a company could be approved before sanctions screening | Not changed | Left as is, on the owner's word. |  |
| KON-08 | Medium | A company's expired papers changed almost nothing; brokers and carriers weren't reminded | Fixed | A lapsed broker's licence flags the declaration, no longer blocks it | e45c78e |
| KON-09 | Medium | Sila asked companies for other papers than Kuwait customs does: no commercial licence or Civil ID | Fixed | A broker's office is asked the Chamber's certificate (Decision 14/1984 Art. 6) as a warning, never holding its verification back; nobody else is asked it. | 3b47fec, 773acdd, 7cea165, 1974ba7 |
| KON-10 | Low | The broker's mandate was open-ended and unrelated to its authority in customs' system | Done in audit run 2 | A broker is appointed per shipment and ended per shipment (run 2, t2-06, decision 6): the appointment on the file is the mandate. |  |

## Regulated goods (KRG, 14)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KRG-09 | Critical | A bill of lading loaded at Haifa passed every check when the file was opened with another port | Fixed | Every transport document's port of loading and of transhipment is read by the bans on where goods are shipped from, whatever the file was opened with: a bill loaded at Haifa holds the file under the boycott law (Law 21/1964). Another loading port than the file's is said, never a ban. | 68bc7f0 |
| KRG-01 | High | Toys: Sila didn't ask for the GSO type certificate and the G mark, required since 1 March 2022 | Fixed | Every line of heading 9503 now asks the exporter, before shipping, for a GSO notified body's certificate for the models on the invoice (or for the consignment where the importer is not linked to the maker) and the G-mark with its QR code on the toy (GSO BD-131704-01, Issue 2 of 8 May 2013, Art. 6 and 18; in the corpus by reference). PAI's G-mark check reads the toys as it reads List (2) of the low-voltage regulation, citing each regulation. Missing, it is a warning, never a hold: PAI decides at the port. Game consoles (9504.50) are left out (Annex I, item 14), and no Kuwaiti start day is shown for it. | 3825a94 |
| KRG-03 | High | THC passed as an ordinary chemical, without the Ministry of Health's permission | Fixed | The Ministry of Health's permit for narcotics, psychotropics and precursors came only from the tariff's agency mark, which tetrahydrocannabinols (2932.95) and ephedra (1211.50) don't carry. A reference list of the tariff subheadings that name a substance under the UN Conventions of 1961, 1971 and 1988 (HS 2022, as Kuwait's tariff names them) now brings in the permit as a required document before the goods ship, whatever the line's mark; the importer's answer at opening stays for the general lines. Kuwait's own schedules of Law 159/2025 are not in the corpus yet; Table II solvents are left to them. | 3825a94, 8fc7271 |
| KRG-02 | Medium | Incandescent and halogen lamps: PAI's ban not shown; ordinary lamps had no authority at all | Fixed | A warning that PAI may ban incandescent and halogen lamps | 0598103 |
| KRG-04 | Medium | Halal: gelatine sweets, processed cheese and additives weren't asked about animal ingredients | Fixed | Food that may hold animal ingredients asks about them | 1c573e3 |
| KRG-05 | Medium | Cosmetics and medicines: no Ministry of Health registration asked, and an extra document asked of cosmetics | Fixed | MOH registrations before import; analysis for medicines and devices only; importer's steps in the plan | ae31b73 |
| KRG-06 | Medium | Shelf life: PAFN saw green with one day left; Kuwait's minimum remaining shelf life wasn't checked | Fixed | The 14-day shelf-life warning is gone; only food expired by arrival fails, as the law says. | b1aad47, 1974ba7 |
| KRG-07 | Medium | Used cars: the 2025 rules unknown; the age ban rested on a text never read | Fixed | A used vehicle's title and steering; age a warning | 742ce6f |
| KRG-10 | Medium | PAFN's prior permit and product registration weren't in the importer's plan | Fixed | MOH registrations before import; analysis for medicines and devices only; importer's steps in the plan | ae31b73, 32a860d |
| KRG-08 | Low | CITRA: the type approval is needed before import, Sila set it due 'before the declaration' | Fixed | CITRA's type approval is asked before the goods ship | 02ff270, 742ce6f |
| KRG-11 | Low | Kuwait's October 2025 imported food regulation was missing from Sila's corpus | Fixed | Every PAFN row asking an original says PAFN may for a time not ask for it (Decision 5/2026), beside the rule, never a block. | 33a11f0 |
| KRG-12 | Low | Gaming machines and casino chips: the gambling ban not shown | Fixed | Gaming machines and casino chips, by what the importer's side says they are for | c70c57e |
| KRG-13 | Low | A refusal on a banned code gave no reason: pork and wine looked like 'permit needed' | Fixed | A banned tariff line says "Kuwait bans importing ... (pork and pig products); no permit is issued", from one fixed group per prohibited line (pork, alcohol, narcotics, asbestos, used tyres, ivory, mace, asses' and mules' meat), never a body to ask. A guard holds that every prohibited line has its group. | 33a11f0 |
| KRG-14 | Low | A file for coin-operated gaming machines was called 'game consoles' | Fixed | A line reading "Other X" that names its own goods reads by them, not by its heading's first item: 950430 is "Games operated by coins", not "Video game consoles and machines" (11 lines change, every "Other" line compared). | 33a11f0 |

## Origin, sanctions and trade agreements (KRC, 9)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KRC-01 | High | Sila didn't know the GCC's agreements with Switzerland, Norway and Singapore: duty at the general rate | Fixed | The trade agreements as one table; GCC-EFTA and GCC-Singapore added | 1df8890, 35ff87c |
| KRC-05 | High | Kuwait's national sanctions list wasn't part of the parties' screening | Fixed | Kuwait's national list (Ministerial Resolution 176/2025) is a list Sila screens against. Sila's administrator enters each Committee decision (list or lift, by decision number and day); the list's hash, count and day follow; matches hold nothing, as with every list. Admin page: Monitoring, Lists. | 2078bb7 |
| KRC-08 | High | No country import ban took effect: chicken from Spain and the US opened without a flag | Fixed | Sila's ban list says how fresh it is, and food files say so while it is stale | f0a72fb |
| KRC-03 | Medium | The boycott rule was narrower than the law: Israeli producers, carriers and vessels weren't checked | Fixed | The boycott law reads the certificate's producer too; parts made in Israel are customs' to decide (audit 228 KRC-03) | 7f8f824 |
| KRC-04 | Medium | Sanctions screening didn't see the vessel and the parties named in the documents | Not changed | Not changed: customs screens vessels and document parties; only made sure the lists load on every deploy. The sanctions lists load on every deploy, each named with the day it was published (audit 228 KRC-04) | 6bd705b, 77ddef6 |
| KRC-06 | Medium | An outdated FATF list: four countries removed on 30 October 2026 were still flagged | Fixed | The country-risk check goes red only when the FATF lists can't be fetched; the lists' own age is said, never held against them. | f7c1bef, 742ce6f, e430b2b |
| KRC-07 | Medium | Transhipment at Jebel Ali: Sila asked a Chinese supplier for a UAE import declaration that doesn't exist | Fixed | A GCC port a bill names is never taken as where the goods were cleared: the importer's side says whether they were cleared there, kept in a free zone or a warehouse, or only transhipped; cleared, that point of entry's declaration is asked of the importer, not the seller. | 68bc7f0 |
| KRC-09 | Medium | Arab (GAFTA) certificate of origin: its validity wasn't checked, and goods via a UAE free zone lost the preference | Fixed | GAFTA goods through a free zone are customs' to decide | 0e13658, 742ce6f |
| KRC-11 | Medium | Iran: Sila barred arms only, not the nuclear and missile goods under UN sanctions | Fixed | Iran's nuclear and missile items flagged by chapter | 9e1cdc6 |

## Transport documents (KDT, 13)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KDT-02 | High | Goods descriptions weren't compared across invoice, packing list and bill of lading | Not changed | Not changed: descriptions are written differently by each party and a strict comparison gives false flags; the bill's description as printed is shown to the broker for information. A transport document's shipper, goods as printed and place of delivery, for the broker to read (audit 228 KDT-02, KDT-11) | 85ce08c |
| KDT-04 | High | Loading at another GCC country's port didn't ask for the first point of entry declaration | Fixed | A GCC port a bill names is never taken as where the goods were cleared: the importer's side says whether they were cleared there, kept in a free zone or a warehouse, or only transhipped; cleared, that point of entry's declaration is asked of the importer, not the seller. | 68bc7f0 |
| KDT-01 | Medium | An order bill without the importer's name passed the check: no notify party field | Fixed | The bill's notify party is entered (a party on the file, or a name), read from the form, kept on a new version; a bill made out to order whose notify party is not the importer warns that it names no holder of the import licence. The issued bill notifies the importer. | 727fdd5 |
| KDT-03 | Medium | The bill's port of loading was compared with nothing; the credit form had no port fields | Fixed | The credit's fields 44E and 44F are entered and read from the SWIFT text, and examined against the transport document's ports (any port in a country is the bank's to read). Under FOB or FAS, a port of loading other than the named place warns, compared by code where both were picked, else by name in the same script. (The check of documents against the credit's terms was later removed by the owner in audit run 2, decision 7: that is the bank's to determine.) | 727fdd5 |
| KDT-05 | Medium | The certificate of origin was waived without checking the exporter's signature and stamp on the invoice | Fixed | The invoice's sender ticks that it carries the exporter's signature and stamp and a statement of origin; an invoice standing for the certificate of origin without the tick warns, never bars (Customs Instruction 43/2024). The pack and run tests send their invoices ticked, as their exporters would. | 727fdd5, e05227d |
| KDT-06 | Medium | A transport document could be submitted with no file, only a number and fields | Fixed | The server refuses a document sent to a file without its uploaded file, however it is sent (the broker files the PDF itself in MicroClear); what Sila issues itself goes by commands of its own. The test browser uploads a file for each document, as the screen does. | 33a11f0, c70c57e, a62cc01 |
| KDT-07 | Medium | Returning a bill of lading for correction ignored that the vessel's manifest was already filed | Fixed | A transport document sent back once the vessel's manifest is likely filed (by sea, four days or less before arrival, or the manifest marked) carries in its reason that the carrier's agent corrects or cancels the manifest as customs' procedure sets (Customs Instruction 25/2021, recorded unverified until its text is read) and justifies any difference in packages or weight (Common Customs Law Arts. 33-34). The forwarder or the carrier's agent marks the manifest filed, its correction asked, or accepted, with the number; the mark is asked of them while a transport document is back. No charges, no hours, no block. | f337ae4 |
| KDT-11 | Medium | A bill discharging outside Kuwait (Jebel Ali) was marked checked | Fixed | A transport document's shipper, goods as printed and place of delivery, for the broker to read (audit 228 KDT-02, KDT-11) | 85ce08c |
| KDT-08 | Low | Small inconsistencies in transport documents that Sila didn't notice | Fixed | A delivery order releasing containers the transport document doesn't carry is said, never sent back (another bill or another consignee still is); a certificate of origin issued neither where the goods are from nor where they ship from is said. The container check digit stays a warning. | 70b2181 |
| KDT-09 | Low | Sila didn't know Doha and Shuaiba ports' limits: small vessels and dangerous goods | Fixed | Each sea port carries what it takes, as Kuwait Ports Authority describes it, with the source and the day it was read; containers to Doha Port (small vessels, dhows and general cargo) are said. Nothing is said of dangerous goods to Shuaiba. | 70b2181 |
| KDT-10 | Low | The road consignment note was called 'CMR', though Kuwait, Saudi Arabia and Iraq aren't in the CMR Convention | Fixed | Transport differences as warnings, the ports' cargo, the road consignment note's name | 70b2181, 65eda0f |
| KDT-12 | Low | eBL in Kuwait rests on contract; two statements Sila made about the law were unsupported | Fixed | The sea waybill's description and the FAQ no longer cite the e-transactions law; research/13 is marked unverified. | 727fdd5 |
| KDT-13 | Low | The invoice's paper original wasn't tracked, though Sila itself refers to it | Fixed | The invoice's row says its paper original is on customs' request, to the importer's side and the broker; the broker marks it received, or takes the mark back. Never asked, never reminded. | f337ae4 |

## Duty and customs value (KDL, 12)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KDL-01 | High | Customs value took in the forwarder's charges in Kuwait: CIF and duty overstated | Fixed | A freight invoice's charges in Kuwait after arrival are read and summed by fixed labels (destination handling, the delivery order, delivery, clearance, storage); the customs value takes the freight to the port alone, as before, and the sender confirms the sum. | c6c0bfd, e05227d |
| KDL-02 | High | Kuwait's tariff (rates, bans, authorities) came from an unofficial site | Fixed | Tariff: dated by its check against customs; bars only by an act | 76772cc |
| KDL-03 | Medium | Tariff codes differed from KGAC's: a real code refused, a non-existent one accepted | Fixed | Tariff: dated by its check against customs; bars only by an act | 76772cc |
| KDL-04 | Medium | Bans without their law blocked the declaration; the wrong act named for e-cigarettes | Fixed | Tariff: dated by its check against customs; bars only by an act | 76772cc |
| KDL-05 | Medium | Tobacco: duty only as 100% of CIF, without the minimum duty per piece and per kilogram | Fixed | Tariff: dated by its check against customs; bars only by an act | 76772cc |
| KDL-06 | Medium | Kuwait approved the GCC excise agreement, yet the declaration sheet always said no excise | Fixed | No more "Kuwait levies no excise". Excise is a setting with its source and check date (Decree-Law 140/2026 approved the GCC agreement; start, goods and rates not announced). Box 48B says "not levied until announced"; tobacco and soft or energy drink lines get an "expected on lines" note; no other Gulf state's rates | c500c9d |
| KDL-07 | Medium | A declaration could be approved and filed without an exchange rate: CIF and duty empty, then drifting | Fixed | What the value doesn't know is flagged before the approval, never silent | a62cc01 |
| KDL-08 | Medium | Insurance present but no premium printed: Sila added 0 and called the value complete | Fixed | What the value doesn't know is flagged before the approval, never silent | a62cc01 |
| KDL-09 | Low | Carriage in Kuwait after import wasn't deducted from the customs value under CPT and CIP | Fixed | Samples pay duty at the tariff, with temporary admission for an exhibition; the value note cites its rule (audit 228 KCF-08, KDL-09) | 57ce1ad |
| KDL-10 | Low | A rounded duty shown as exact; a GCC certificate named for Egyptian goods | Fixed | The duty at stake on an origin claim is exact to the fils, not rounded to the dinar; the sheet names the certificate from its own rule's agreement (GCC or GAFTA), not from the file's country | c500c9d |
| KDL-11 | Low | An invoice in two currencies: the customs value didn't equal the sum of the lines | Fixed | An invoice in two currencies is valued and checked currency by currency, whatever total it prints | 945b74e |
| KDL-12 | Low | The declaration sheet's Incoterm had no named place, only 'FOB' | Fixed | An invoice that states its Incoterms rule without the named place is a warning; the sheet then shows the file's place under the same rule | c500c9d |

## Customs regimes and exemptions (KCF, 13)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KCF-01 | High | An ordinary trading company could record a diplomatic, military or charity exemption for itself | Fixed | A duty exemption is recorded from the body's letter, and can be withdrawn | 1bd2618, 55187e9, 77ddef6 |
| KCF-03 | High | Goods from a UAE free zone passed as duty-free GCC goods: the zone was lost | Fixed | Goods made in a GCC state and leaving from it are asked whether they come out of a free zone; out of one they are foreign goods (GCC Common Customs Law Arts. 85, 88): no GCC certificate asked, the duty at the tariff's rate. | 68bc7f0, 65eda0f |
| KCF-12 | High | Returned Kuwaiti goods: a foreign supplier asked for a GCC certificate, the export declaration not asked | Fixed | Kuwaiti goods coming back ask their export declaration, not a GCC certificate | 55187e9, ad082cb |
| KCF-02 | Medium | An authority's exemption decision dated before the invoice or the file couldn't be recorded | Not changed | Not changed: Sila doesn't check an exemption decision's date; the parties pass exemption papers themselves. |  |
| KCF-04 | Medium | An ATA carnet was accepted on a Kuwait file, though Kuwait doesn't accept ATA carnets | Fixed | Kuwait doesn't accept the ATA carnet: a warning on a file holding one, the list with its source and day | e45c78e |
| KCF-05 | Medium | Road imports via Iraq (Abdali) didn't know the TIR carnet, already in use there | Fixed | A TIR carnet that runs out before arrival is a warning (TIR Convention 1975, recorded unverified) | e45c78e |
| KCF-06 | Medium | Only import for home use known; no warning when another regime is needed | Fixed | New file: asks whether the goods stay, and where a further supplier ships from | 1947c82 |
| KCF-08 | Medium | The samples exemption 'Art. 104 bis, up to 5,000 riyals' printed without a Kuwaiti basis | Fixed | Samples pay duty at the tariff, with temporary admission for an exhibition; the value note cites its rule (audit 228 KCF-08, KDL-09) | 57ce1ad |
| KCF-09 | Medium | Nothing could be corrected after the broker approved the declaration; corrections and cancellations unrecorded | Fixed | A licensed broker withdraws its approval before filing, with its reason; the value's unknowns aside in the tests that read nothing gone past | ff36477 |
| KCF-11 | Medium | An agency's re-export decision closed its part and nobody was reminded of the deadline | Not changed | Not changed: Sila works up to release or refusal; re-export is outside the platform. |  |
| KCF-07 | Low | Duty charged on any amount: no small-consignment threshold | As decided | The owner's decision was that commercial consignments through a broker pay duty on any amount (Instruction 94/2020's threshold is for personal goods and express parcels): nothing to change. |  |
| KCF-10 | Low | A cancelled file couldn't be restored | Fixed | Kuwait's national list, the holiday calendar's sources, no "In order" over a remark, the cancellation's reason | 2078bb7 |
| KCF-14 | Low | A supplier from another country joined the same bill without being asked where it ships from | Fixed | New file: asks whether the goods stay, and where a further supplier ships from | 1947c82 |

## Banks, credits and trade finance (KTF, 14)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KTF-01 | High | A new file could be opened under a credit already fully drawn; an order went to the supplier | Fixed | A credit offered for a further shipment says what is left and its latest shipment date (Later reversed by the owner in audit run 2, decision 4: each file stands alone, nothing drawn across files.) | 6811aea, 92533f3 |
| KTF-03 | High | Sila's calendar lacked the 3 and 7 January 2027 holidays: credit deadlines counted wrong | Fixed | Every bank holiday names its source and the day it was read; the monitor is red from 60 days before a holiday the banks expect but nobody has announced. Guard: calendar-check.test.ts. | 2078bb7, e430b2b |
| KTF-04 | High | Sila presented the seller's documents to the issuing bank itself, bypassing the nominated bank | Fixed | A set for a bank that hasn't opened the file is "ready for" the bank, never "presented": the seller and the importer are told to present the originals themselves, the exporter's step links to recording the courier's delivery, and the importer's own copy of the credit can be added for a bank working outside Sila. A new walk turn (bank-offline) walks it; the message spec gains its four titles. | 85cc1ed |
| KTF-05 | High | Seller and importer told 'presented to Burgan Bank', the bank knowing nothing of it | Fixed | Bank off Sila and the credit's own words (audit 228 KTF-04, KTF-05, KTF-10, KTF-15) | 85cc1ed, 334501e, a1757ae |
| KTF-13 | High | Release on the bank's behalf confirmed by one code from the bank's shared mailbox | Not changed | Not changed: codes go to named people at the bank, never to a department box. |  |
| KTF-06 | Medium | Presentation periods counted from the day the set was assembled, not from the originals' arrival at the bank | Fixed | A credit's presentation on paper is judged by the day the originals reach the bank (audit 228 KTF-06) (The check of documents against the credit's terms was later removed by the owner in audit run 2, decision 7: that is the bank's to determine.) | 7f81acc |
| KTF-07 | Medium | The bank's five banking days to examine weren't counted or shown | Fixed | A credit's drawings through Sila are said, never taken off; its bank's examination day shows (audit 228 KTF-09, KTF-01, KTF-07) | 92533f3, b09715e |
| KTF-08 | Medium | 'Credit received' even when the importer uploaded the copy; the supplier asked to ship | Fixed | A buyer's copy of a credit says so, and tells the supplier to wait for its bank's advice (audit 228 KTF-08) | 9f9123e |
| KTF-09 | Medium | The credit's balance counted wrong: unpaid drawings deducted, another currency as zero | Fixed | A credit's drawings through Sila are said, never taken off; its bank's examination day shows (audit 228 KTF-09, KTF-01, KTF-07) (Later reversed by the owner in audit run 2, decision 4: each file stands alone, nothing drawn across files.) | 92533f3, 9f9123e |
| KTF-10 | Medium | Sila's credit had no goods, quantity, price or ports: the commonest discrepancies unchecked | Fixed | The credit's goods (45A), additional conditions (47A), confirmation instructions (49), places of receipt and final destination (44A, 44B) and "about" are read from the MT700 and entered on the form. The pre-check warns, as every row does, on the invoice's description (UCP 600 Art. 18(c)), the quantity within its tolerance (Art. 30(a)(b)), the amount drawn with partial shipments prohibited (Art. 30(c)) and the place of final destination against the transport document. A guard holds the rows to the rules over every case. (The check of documents against the credit's terms was later removed by the owner in audit run 2, decision 7: that is the bank's to determine.) | 85cc1ed |
| KTF-12 | Medium | Electronic credit: no place and formats for presentation, nor notice of its completion | Deferred | Deferred to the eBL work (eBL is off). |  |
| KTF-11 | Low | Credit amendments: a presentation under an unaccepted amendment a 'discrepancy'; a second couldn't be issued | Fixed | The pre-check reads a set against the credit and the amendment waiting for an answer (audit 228 KTF-11) | ee79ab9 |
| KTF-14 | Low | Murabaha: one rule for every bank, KFH's own terms and other Islamic finance schemes absent | Fixed | Islamic financing: the bank's one step, its product and the promise (audit 228 KTF-14) | 334501e |
| KTF-15 | Low | Sila didn't take bank messages' text about the credit, nor give the bank's answers in their format | Fixed | Bank off Sila and the credit's own words (audit 228 KTF-04, KTF-05, KTF-10, KTF-15) | 85cc1ed |

## Customs and the agencies (KGV, 12)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KGV-01 | High | Customs' view log was kept by the browser: downloads, searches and direct requests left no trace | Fixed | The importer and its broker no longer read who of customs opened a file (the customs card's "Viewed by customs" line, its words and the trader-sees note on the officers' access log are gone; the view strips the log from the importer's side). Every opening by an officer, repeats included, goes to the audit log: who, when, which file. The FAQ says the views are logged for Sila's audit and the post's head. | 7d99834, e16221a |
| KGV-02 | High | Any officer at any post read every post's files, with no reason and no trace | Fixed | An officer at a post reads and acts on that post's files alone, in the server's file scope, its per-post counts and the commands (policy customsSees); an officer with no post, customs' pre-arrival desk, every post's. | 7d99834, c0ae99d, 94c38b0, e16221a |
| KGV-03 | High | Customs saw facts of files not sent to it, though the privacy policy promised otherwise | Fixed | Of the files not shared, customs sees how many are expected, nothing else | 94c38b0 |
| KGV-05 | High | Sila appointed customs' managers, and staff sign-in tied to nothing governmental | Fixed | Sila never makes a customs head by default | c0ae99d, 9ba49be |
| KGV-06 | Medium | An ordinary officer read the whole post's log: the manager's acts and colleagues' e-mails | Fixed | A post's journal by role on the server: its head (the desk's head: every post) and an officer the head gives it to; any other officer, their own entries; each entry carries who acted | 28f68dd |
| KGV-07 | Medium | The site promised an officer could verify a document by number or copy, with nothing outside Sila to do it | Fixed | The site no longer promises verifying a document by its number or a copy; the check report prints each document's full SHA-256 | 28f68dd |
| KGV-09 | Medium | An agency's decision looked the same whoever recorded it, and Sila itself declared 'Free to sell' | Not changed | Not changed: agencies stay apart from the shipment's flow and only read the checks they need. |  |
| KGV-10 | Medium | The monthly brief to customs named suppliers 'on hold', by name and without consent | Fixed | The monthly brief counts the exporters on hold, never names them; a country or tariff chapter under 3 files folds into one "others" row, at the source, so the page and the PDF show the same | 28f68dd |
| KGV-12 | Medium | The figures on selling Sila to government were out of date | Not changed | Not a product matter: a business-plan point, removed from the report. |  |
| KGV-13 | Medium | The agencies page promised more than the product does | Fixed | The agencies page says what Sila does: files the importer shared, certificates checked against the goods and documents (with the issuer where it agreed), the decision entered by the agency or the broker with its system's reference; in English, Arabic and Russian | 28f68dd |
| KGV-14 | Medium | An agency saw all of customs' documents and its internal log of which officers opened the file | Fixed | An agency's desk reads what its scheme reads plus the invoice and packing list, in preview too; customs' views, notes, review and officers stay customs' | 28f68dd |
| KGV-15 | Medium | PAFN's desk said 'Documents: In order' though the health certificate named no lots | Fixed | A desk's documents heading and customs' line count the remarks (warnings); "In order" and "No signals" only with none. A health certificate naming no batches, against a packing list that has them, is not met (PAFN Res. 6/2023 Arts. 19, 54.2), the agency's to decide. Guard: in-order.test.ts. | 2078bb7 |

## Rules in real shipments (KRL, 8)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KRL-01 | High | Rice and chicken in one consignment: a correct veterinary certificate for the chicken refused | Fixed | Several health certificates per file, each for the goods lines it covers | 201ada4, 86be38f |
| KRL-04 | High | A Saudi first point of entry declaration 'covered' any quantity and any number of files | Fixed | The first point of entry's declaration keeps a balance by its number across every file | b746b42, a023c0c, 21edeb0, f0a72fb |
| KRL-08 | High | PAFN's grounds to detain food seen by PAFN alone: supplier, importer and broker not told | Fixed | An agency's rules found on a document are told to whoever sent it | e3ccd1a, 201ada4, ca96040 |
| KRL-03 | Medium | Smartphones: the Ministry of Communications' approval asked before shipping; release via CITRA unknown | Fixed | CITRA's rules for telecommunications devices, from CITRA's own pages | a1e1061 |
| KRL-06 | Medium | A road file always one truck: 79.6 t on one note and one truck number passed | Fixed | One consignment note per lorry, each with its truck and trailer plates and its weight | 3d2bd41, 32cd41b |
| KRL-09 | Medium | The importer changed the shipping date against the bill; the sheet gave it as the bill's date | Fixed | The checks that count from shipment (halal, health, inspection) take the on-board date of the transport document where it has one. A ship date that differs from it, set by anyone but its issuer, needs a reason, kept in the file's history. KRL-07: FAS, FOB, CFR and CIF by air or road are a warning naming FCA, CPT or CIP (Incoterms 2020), not a refusal; every rule is offered in every carriage, with that hint. Under E and F terms by air without a forwarder the air waybill is the importer's, and the importer's booking step leads with naming its forwarder, then the dates; by sea the bill stays the seller's as shipper, and under a credit or a … | 9a67f29, b54044d |
| KRL-02 | Low | Supplier's link: the step title about the health certificate, the explanation about the bill | Fixed | A finding is its document's sender's to settle; a lead keeps its own reason | 19372a6 |
| KRL-07 | Low | Under FOB the importer wasn't offered to name its forwarder, and the air waybill was asked of the seller | Fixed | The ship date from the bill; sea rules off the sea warned; the buyer names its forwarder | 9a67f29 |

## Document reading (KRD, 15)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KRD-01 | High | One PDF with several documents: the form confidently filled from another document | Fixed | A file that holds several documents is cut by their titles, and only the row's own is read | eec2fca, 494f24a |
| KRD-02 | Medium | Latin text on an Arabic page read backwards, with confidence | Fixed | The words Sila splits from one piece of a PDF's own text keep that piece as their run, so an Arabic page checked by the OCR no longer reverses "DHOW / KWT" or "USB-C 25W" (their letter-share spaces measured as wide as a cell's gap). On a scan, two Latin words whose gap could be a space or a cell are marked for the sender to check. Guard: every Latin run, at every size, beside its Arabic label, on pages drawn with Sila's own fonts. | b9c9046 |
| KRD-03 | Medium | Air waybill: a line break lost the arriving flight to Kuwait; the departing flight went to the declaration | Fixed | An air waybill's flights read whole across a broken line; the declaration takes the leg into Kuwait (audit 228 KRD-03) | c168c82, 6612829 |
| KRD-04 | Medium | Bilingual tables (English and Arabic headers): goods lines not read at all | Fixed | Reader: a goods table's heading in two languages; a certificate's country of issue never its origin line | 531e5d7 |
| KRD-05 | Medium | Arabic invoice and packing list: number, date and currency read right, yet left empty | Fixed | Arabic documents: figures both readings agree on are sure; unread ones are said; accuracy measured by language (audit 228 KRD-05) | c739041 |
| KRD-06 | Medium | Scans with ruled tables: goods lines and totals not read; the claimed 96% unconfirmed | Fixed | Reader: ruled tables read; a labelled scan set measured every build | f960c9e |
| KRD-07 | Medium | A scan turned 90 or 180 degrees wasn't read, and Sila didn't say the rotation was why | Fixed | Before reading a scan or a photo, the local engine and the OCR service set each page upright by Tesseract's orientation detection; where it guesses, the way up that reads more words surely is kept. Where a page reads as turned and neither way reads, the file is unreadable for that reason and the form asks the sender to turn the scan and upload it again. | b9c9046 |
| KRD-09 | Medium | A corrected version with lines reordered: HS code and lot went to the wrong goods, unmarked | Fixed | A read line keeps only its own goods' code; legalisation by a word is a hint; the reader's ADR as it works; accounts compared as one form | bf8340c |
| KRD-10 | Medium | The 'another document uploaded' warning didn't fire for scans and photos | Fixed | Reader: a file's title kept with its reading, from the text Sila read, a scan's included | c5088fa |
| KRD-13 | Medium | Arabic bill of lading and delivery order: vessel, port of loading, packages, weight and consignee not read | Fixed | The vessel, the port of loading, the packages, the gross weight, the consignee and the last free day read by the Arabic labels Gulf lines and agents print (اسم الباخرة, ميناء التحميل, عدد الكراتين, الوزن الإجمالي, المستلم, آخر يوم مجاني and their variants), and the Arabic party labels end a field's value. A document's title is never read as its issuer or as a party; nor is a figure with its unit ("6,250 KG", "KG" a German legal form too), nor a name already read for a party. Guard: every label, both ways a right-to-left form sets it out. | 2c9e65c |
| KRD-16 | Medium | Reading accuracy measurement didn't show how Sila reads Arabic documents and scans | Fixed | Reader accuracy by language and method; the team told when sure fields slip | b79e5bb |
| KRD-17 | Medium | Scan recognition in one shared queue: one sender could hold it about an hour | Fixed | OCR shared fairly: one scan per file, senders by turn, a day's page limit | 56a06af, 7cea165 |
| KRD-11 | Low | A packing list with two-line column headers: packages and net weight neither read nor marked | Fixed | A heading cell holding two headings ("Packages Net weight", a PDF's one piece) is cut by its words into the columns they name before the headings are stacked, so "(kg)" under the second goes with it. A column of figures under a heading Sila doesn't know is kept off every field and said on the form. Guard: every two of the packing list's figure columns, set as close as two headings stand, a unit under either; an unknown column beside each. | 2c9e65c |
| KRD-12 | Low | Certificate of origin legalisation: Sila caught a word in a negation and didn't know Kuwait's stamp | Fixed | A read line keeps only its own goods' code; legalisation by a word is a hint; the reader's ADR as it works; accounts compared as one form | bf8340c |
| KRD-15 | Low | The design docs' account of filling from a document differed from how it works | Fixed | A read line keeps only its own goods' code; legalisation by a word is a hint; the reader's ADR as it works; accounts compared as one form | bf8340c |

## Arabic and the screens (KUX, 11)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KUX-01 | Medium | The Arabic goods name was the tariff line's whole legal text, up to 340 characters | Fixed | A list, a title or an e-mail read the GCC copy's whole Arabic description, every level run together (5418 lines over 70 characters, up to 697). The goods' Arabic is now cut from the government's own words as the English is: the line's own words where they name the goods (with the level's "من ..." where the English takes "of ..."), else the official text under its level; its first clause, as many list items as the English joins, to 48 characters, never ending on a joining word. Each line's whole name stays the official text (lineName), and the check report's goods row reads every line's whole published Arabic (goodsOfficialAr). Guard: every … | 030cdfe |
| KUX-02 | Medium | On a phone the Arabic goods name was cut from the start, not the end | Fixed | The one .truncate rule already cuts Arabic at its end and the goods name opens whole on tap; the short names now rarely need the cut. | 030cdfe |
| KUX-03 | Medium | One name field per company and person: Latin in the Arabic interface and e-mails | Not changed | Not changed: names are not translated and no second name field; Latin names in Arabic text are isolated by direction (KUX-06). |  |
| KUX-04 | Medium | The Kuwaiti dinar written four ways, some without fils (one decimal instead of three) | Fixed | The dinar written one way, to the fils; a rounded sum says it is | 3966c52 |
| KUX-05 | Medium | Sila always opened in English: the browser's, the account's and the e-mail's language ignored | Fixed | Sila opens in its reader's language; e-mails set Latin names apart and speak one language in the subject | 1e71fe5 |
| KUX-06 | Medium | Latin names in Arabic e-mails not isolated: the full stop jumped sides, the subject doubled | Fixed | Sila opens in its reader's language; e-mails set Latin names apart and speak one language in the subject | 1e71fe5 |
| KUX-08 | Medium | Screen readers lost their way on the declaration sheet, the header buttons and the admin chart | Not changed | Not done, on the owner's word. |  |
| KUX-09 | Low | The Kuwait site offered Russian, which sign-in and the platform don't have | Fixed | The Kuwait build in Arabic and English only; the Russian-market materials apart from it | b8b7ca0 |
| KUX-10 | Low | Arabic layout details: the date broke, 'و' stuck to Latin, ports and codes written differently | Fixed | Days kept on one line, Latin set apart on Arabic screens, the sheet's ports and codes | 52e6828, 77ddef6 |
| KUX-11 | Low | The file's PDF record always English first and left to right, page numbers in English | Fixed | The file record PDF follows the reader's language (the page's, else the company's country's): Arabic first, the page right to left, its dates and page numbers in Arabic. The PDF writer mirrors its cells for an Arabic lead. | 030cdfe |
| KUX-12 | Low | Dead ends and messages that didn't say what to do | Fixed | Every refusal said in words, never as its code; a form names the field; no dead ends | e7ab23e |

## Data robustness (KDR, 13)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KDR-04 | High | The invoice check refused a correct invoice when the unit price was printed rounded | Fixed | An invoice line priced rounded adds up | a2b09ed |
| KDR-01 | Medium | An invisible zero-width character or a cut emoji in any text: the action didn't save | Fixed | Every text a command takes or the reader reads is made plain before it is kept | 437a57a |
| KDR-02 | Medium | A temporary scan reading failure marked the file 'unreadable' for good | Fixed | A scan is marked unreadable only when it has no text | faf115b, ee9db9d |
| KDR-03 | Medium | A damaged PDF accepted at upload; the bank got a placeholder with the wrong reason | Fixed | An upload is opened as the bank set and filing package open it (a PDF's pages copied, an image read to its end); a damaged one is refused at once. | 4984e85, 2e8e55d, b54044d |
| KDR-05 | Medium | A phone photo of a document went into the bank's set sideways | Fixed | A photo's EXIF turn is applied in every PDF Sila makes (JPEG, TIFF, WebP), and a single photo is turned in the browser as each page of several is (guard over the eight orientations in each kind, and every image cut short). | 4984e85 |
| KDR-06 | Medium | After a lost connection the screen didn't load what changed meanwhile | Fixed (decided later) | Deferred, then decided in batch D1. Every reconnection of the live stream fetches what changed while it was down. | 1974ba7 |
| KDR-07 | Medium | False alarm 'transfer went to another account' when the account number was typed in Arabic digits | Fixed | A read line keeps only its own goods' code; legalisation by a word is a hint; the reader's ADR as it works; accounts compared as one form | bf8340c |
| KDR-08 | Medium | Screens loaded all data at once; a rule change rewrote every file together and slowed everyone | Partly | Run 2 part 10 pages the broker's client files and the declaration lines; lists served a page at a time from the server (t8-02) and compressed answers remain, before launch. |  |
| KDR-09 | Medium | Hijri dates not understood: '1448' silently accepted, and an arrival in 9999 too | Fixed | A Hijri date typed (day first or year first) or read from a paper with no Gregorian date beside it is its Umm al-Qura day, said beside the field; days before 1990 and sailing or arrival more than two years ahead are refused (guard over every day of the Hijri years read). | 4984e85 |
| KDR-12 | Medium | The antivirus in the self-hosted build had 2 GB, below its minimum, and nobody checked it worked | Fixed | The antivirus and the OCR asked each minute; scans tried three times; 4 GB for the antivirus | ee9db9d |
| KDR-13 | Medium | Two people editing goods codes at once: one edit silently lost | Fixed | A goods-codes correction carries the codes its form opened on; a list someone changed meanwhile is refused, never overwritten. | 4984e85 |
| KDR-10 | Low | The upload and signing limit lasts up to an hour, the screen said wait a minute | Fixed | Limits slide, uploads count by size, the screen says when to try again | 56d6696 |
| KDR-11 | Low | Misleading server answers: 'file empty', a general 'not saved', hidden fractions of a fils | Fixed | A text upload is refused as a kind Sila doesn't take, with the kinds it takes; entered totals, premiums, charges after import and line values are kept to their currency's smallest unit. | 4984e85 |

## Business, payments and the legal pages (KBS, 15)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KBS-02 | High | A started payment recorded nowhere: money could be taken and not reach the balance; no refunds | Fixed | Every payment written down before the gateway, read again until it ends, and taken back as negative lines | cb60fb5, d9e0be7, 247e824 |
| KBS-03 | High | The file price not published; the Terms silent on the amount, non-refund and the balance | Fixed | The price published once: a pricing page, the FAQ and the Terms | 1b6b982 |
| KBS-07 | High | The site contradicted itself: 'data in Kuwait, kept for ever' against the FAQ, policy and code | Fixed | One hosting line (site.ts HOSTING: Render in Frankfurt for the application, Neon in the European Union for the database), used by the FAQ and the privacy policy; the security page no longer says records are kept "for good", but unchanged for as long as the file is kept, ten years after it closes. | 816068b, 9263a59, f6c3a92 |
| KBS-15 | High | The analytics page promised what Sila lacks and its own Terms and Policy forbid | Fixed | The analytics page says what Sila will give the state, in aggregate only | 4b81b55 |
| KBS-01 | Medium | The return link from payment on Sila's address could lead to another server | Fixed | Payment returns only to Sila's own pages, from a fixed list | 0445061 |
| KBS-04 | Medium | No receipt or invoice: nothing for a company's accounts | Fixed | Receipts for payments to the balance, the seller from the server's settings | a5ce2df |
| KBS-05 | Medium | The balance stuck with Sila: neither spent nor refunded, even on closing the company | Fixed | Top-ups from KWD 1; short of a file's fee, only the difference is paid | 9b6a062, 22794a3 |
| KBS-06 | Medium | Any company that opened a file pays, yet only the importer saw the payment screen | Fixed | One rule for who pays for files and sees billing; a broker's line names its client | 682ee54 |
| KBS-08 | Medium | The Terms and Policy didn't name Sila: no legal entity, registration number or address | Fixed | "Sila is operated by Arkan Labs" in the Terms, the Privacy policy, the footer and the contact page until the registration details are set. | f6c3a92, 1974ba7 |
| KBS-09 | Medium | The privacy policy silent on payments and wrong in places about what Sila does | Fixed | The Privacy policy says what Sila does with payments, reading, breaches and the browser | a24af54 |
| KBS-10 | Medium | Abandoned files kept for ever: '10 years after closing' didn't apply to them | Fixed | Files nothing is done on close after 3 months, and end 30 days later | c625613 |
| KBS-11 | Medium | Search engines saw the site only in English: no Arabic pages for them | Fixed | Each public page at its English address and its Arabic one under /ar/ (audit 228 KBS-11) | e82231e, 3658c0c |
| KBS-12 | Low | Consent to the Terms recorded nowhere; parties working by link had no Terms at all | Fixed | Acceptance of the Terms recorded: who, which version, when; earlier versions kept | 50d05b5 |
| KBS-13 | Low | Payment details: the gateway page always in English; an amount in Arabic digits couldn't be typed | Fixed | Payment notices limited and pre-checked; the gateway's page in the payer's language | 7fb0f9d |
| KBS-14 | Low | Payment notices unthrottled: others' requests could exhaust Sila's limit at Tap | Fixed | Payment notices limited and pre-checked; the gateway's page in the payer's language | 7fb0f9d |

## Architecture and operations (KAR, 21)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KAR-01 | High | Every server start rechecked every open file at once: with growth, start-up would fail | Fixed | The server refuses to start when an older migration never ran | 64bbb6a |
| KAR-05 | High | Production's database had no independent backup, though the recovery plan rests on it | Open, with the server move | To do: Independent encrypted daily backup to another account and region, Test and Production in separate Neon projects, a quarterly restore drill. |  |
| KAR-07 | High | The site promised records nobody could rewrite, while production had no chain anchoring | Fixed | Production keeps the chain of fingerprints in Sila's database and anchors none yet: the security page, its description, the terms' ledger definition and the privacy policy say so, and that anchoring to a public blockchain will be switched on later. | 816068b |
| KAR-11 | High | Production failures found late: no external monitoring, alerts visible only inside Sila | Open, with the server move | To do: External monitoring polling a health check that always reaches the database, alerts by e-mail and a second channel. |  |
| KAR-02 | Medium | The daily digest built in one heavy operation over every user and file | Partly | Run 2 t8-04/t8-05 send suppliers one e-mail a day and one line per event over many files; the digest sent in batches with the next due date kept as a column is not built yet. |  |
| KAR-03 | Medium | Sila's admin and customs with 'all posts' got every file in one answer | Partly | As KDR-08: the admin's and all-posts lists a page at a time from the server is run 2's t8-02, before launch. |  |
| KAR-06 | Medium | The self-hosted build never copies backups off the machine | Deferred | Deferred: the owner will take it separately (with the server move). |  |
| KAR-08 | Medium | Every company's and person's 'own' signing keys derived from one server secret | Fixed | A document's signature is named as Sila's, as operator, on behalf of the company that sent it. | 5f9849a, 2e8e55d |
| KAR-09 | Medium | The rules for selecting shipments for customs inspection readable by any visitor without signing in | Not changed | Left as is, on the owner's word. |  |
| KAR-12 | Medium | Production's background work slept after 10 minutes without visitors | Fixed | On Production's address or database the server refuses IDLE_AFTER_MINUTES above 0, MAIL_TRANSPORT=log and a missing FILES_KEY (files under the key derived from APP_SECRET still open and move); guard over each on every mark Production is known by, and Test may. | 5f9849a, 2e8e55d |
| KAR-13 | Medium | Production's settings written nowhere: changed by hand in the hosting panel and sign-in console | Fixed (decided later) | Deferred, then decided in batch D1: production's settings written down. Infra/render/settings.json lists each service's settings by name (plain switches by value, secrets never), and what Production needs before its next deploy. | 1974ba7 |
| KAR-14 | Medium | All Sila's mail from a free Gmail box, also the contact for banks and government | Open | To do: Mail from Sila's own domain with SPF, DKIM and DMARC: needs the owner's mailbox and DNS records. |  |
| KAR-16 | Medium | 'Declared' and 'done' recomputed in database queries, bypassing the core | Open | To do: 'Declared', 'done' and 'cancelled' written by the core as columns on save, queries reading only them. |  |
| KAR-19 | Medium | The country hard-coded: Bahrain, Qatar or Saudi Arabia would need a separate copy | Fixed | ADR 0031, one build per GCC country, its reference data as data with source and date. | 5f9849a |
| KAR-23 | Medium | Production could start without antivirus, with e-mail 'to the log' and eBL issuance on | Fixed | On Production's address or database the server refuses IDLE_AFTER_MINUTES above 0, MAIL_TRANSPORT=log and a missing FILES_KEY (files under the key derived from APP_SECRET still open and move); guard over each on every mark Production is known by, and Test may. | 5f9849a, 2e8e55d |
| KAR-18 | Low | Chain anchoring searched from the chain's start after a failure; lack of funds only logged | Deferred | Deferred: the owner will take it separately (chain anchoring). |  |
| KAR-20 | Low | PDFs built with a library abandoned since 2022; the vulnerability check skipped moderate ones | Fixed | Semver 7.8.6 and glob 15 (its minimatch fixed) by overrides, 0 advisories in what the server and the site ship; CI now fails at moderate unless .github/audit-accepted.txt names the advisory (scripts/audit.mjs); Dependabot proposes updates weekly. | e05227d |
| KAR-21 | Low | Code hard to change: files of thousands of lines, functions of hundreds, 23 circular imports | Ongoing | Split as each part is touched, no separate refactor: done where changes landed, not as a project. |  |
| KAR-22 | Low | Docs and sample settings described another system than the code | Fixed | The example settings are the settings the server reads, each once (guard both ways, and that the example loads as written): the model reader's and Anthropic's settings, GDELT and the registry watch, never built, are gone from the example, the README and the privacy notice; ADR 0021 says what due diligence runs; the health routes and the retry hours as they are. | 5f9849a |
| KAR-27 | Low | Automated checks didn't cover antivirus, recognition, every button and the phone | Open | To do: Uploads (antivirus and recognition) in the release run; the all-buttons and phone suites weekly. |  |
| KAR-28 | Low | The recognition service built on a library whose licence requires opening the source | Deferred | Deferred: the owner will take it separately (recognition service licence). |  |

## Chain and eBL (KCH, 13)

| Item | Severity | What was wrong | State | What was done, and why | Commits |
|---|---|---|---|---|---|
| KCH-01 | High | One Sila key held every right on chain and could 'transfer' another's eBL without the company's signature | Fixed | A key for each role in the deploy script and the contract tests | 610ced6 |
| KCH-02 | High | The 'trust Sila not' verification asked Sila which contract and node to check | Fixed | The verifier takes no contract or node from Sila's server | 2ef4e74 |
| KCH-05 | High | A public chain would show how many and which documents each importer files with KGAC, PAI and PAFN | Fixed | A public chain carries the ledger's roots and nothing else | 4df214f |
| KCH-06 | High | Sila issues eBLs without being on the P&I clubs' approved list or in the DCSA framework | As decided | eBL issuance is off on Production; negotiable eBLs off by default, a warning to the carrier when turned on: with the eBL work. |  |
| KCH-03 | Medium | One network failure stopped writing eBL moves to the chain for good, while the file said 'waiting' | Open, with the eBL work | To do: Chain writes: retry with backoff on a network failure, check the chain before counting a lost confirmation as failed, alert after an hour. |  |
| KCH-04 | Medium | Anchoring counted final after two blocks: after a reorganisation it stops silently | Open, with the eBL work | To do: Count a block final by the node's finality, not two confirmations. |  |
| KCH-07 | Medium | The time and signature in Sila's ledger aren't what Kuwaiti law recognises as evidence | Fixed | The history check says when the latest anchor went on the chain, by the chain's own block time, apart from when each step was done. | e05227d |
| KCH-08 | Medium | An eBL issued on Sila had no text of its own: its fingerprint didn't depend on the bill's terms | Open, with the eBL work | To do: Each eBL its own document text (consignee, quantity, ports), fingerprinted from it. |  |
| KCH-09 | Medium | An eBL sent to a silent platform stuck for good: neither surrendered nor switched to paper | Deferred | Deferred to the eBL work (eBL is off). |  |
| KCH-10 | Medium | Chain records need cryptocurrency, banned in Kuwait since 2023 | Deferred | Deferred: the owner will take it separately. |  |
| KCH-11 | Medium | On chain Sila signed as 'the carrier' with a key the carrier never had | Open, with the eBL work | To do: Sila signs on chain 'on the carrier's signed message', with that message's fingerprint. |  |
| KCH-13 | Medium | eBL offered under credits and collections, though in Kuwait an eBL rests only on the parties' contract | Deferred | Deferred to the eBL work (eBL is off). |  |
| KCH-12 | Low | Contract gaps: an eBL burnt on the holder's signature alone; revocations and suspensions not sent to chain | Open, with the eBL work | To do: Contract gaps: switching to paper needs the carrier; revocations and suspensions sent to chain. |  |

## A to Z audit run 2 (1 January 2027)

The run-2 audit on Test found 167 cards; the owner answered each in the audit page. The answers changed nine earlier rules (the decisions below), and the work plan `docs/build/AZ2-WORKPLAN.md` puts every card in one of eleven parts. Parts 1 to 5, 7 and 10 are done and committed on the working branch, not yet pushed (the owner: finish all the work first, then one push and one release); part 6 is in progress; 8, 9 and 11 follow.

### The owner's decisions that changed earlier rules

1. Any team member can pay and top up, not only the admin (R1; replaces 21 December). Cards t2-04, t1-11.
2. One account per e-mail per company: a second registration with an e-mail already in use is refused with the reason,
   never cancels the first (R2, t1-22).
3. Arabic addresses the company in the polite plural everywhere (R3, t2-14).
4. A credit is drawn per file: each file stands alone, nothing carried from other files (R4, t4-15). Reverses audit 228
   KTF-01 and KTF-09.
5. The all-others anti-dumping rate (20%) applies until a document in the file names the producer (R5, Q4, t7-05).
6. A broker is appointed per shipment and ended per shipment (t2-06; the 16 October decision A7). The rule "one
   appointment covers every shipment" came from a misreading of the 7 November note and goes.
7. Sila does not check documents against a credit's terms: that is the bank's to determine. It keeps checking documents
   against each other, and the bank sees the same results as the other parties (t4-08). Reverses audit 228 KTF-06.
8. "Send documents" is a general tool: any document on the file, or a new upload, to any party on the file (t3-03).

9. Clearance left to the supplier (R6, t3-04; decided 1 January): the supplier names the broker (from its link if it
   is not on Sila); the broker accepts or declines; if it has not registered within 3 working days, the supplier is told
   and names another; no "importer's brokers first" list. The importer only signs the broker's authorization, because
   customs takes it from the goods owner (GCC Common Customs Law Arts. 110-111).

### Part 1. Money and accounts: Done (commit 5eb893d, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| R1: payment and top-up for every team member (t2-04, t1-11). | t2-04, t1-11 | t2-04: the Payment step shows "KWD 10.000 / Pay with / KNET / Credit or debit card / A code from Sila". Choosing card and "Pay KWD 10.000" calls `pay/start` and gets `403 {"error":"not_yours"}`. The screen … t1-11: the header reads "Importer · verified". The billing card says "You can add to your balance once Sila has verified your company." | Done |
| One reader for typed amounts and codes: Arabic digits accepted, more than 3 decimals refused with the reason (t2-11, t2-10). | t2-11, t2-10 | t2-11: "10.1234" gives "KNET / Card / Pay KWD 10.123". t2-10: "١٠" and "١٠٫٥" are refused: "Enter an amount from KWD 1.000 to KWD 5,000.000, in digits 0 to 9." (Arabic: "أدخل مبلغًا من 1.000 د.ك إلى 5,000.000 د.ك، بالأرقام 0 إلى 9."). - The code "١٣٧٧" is … | Done |
| Receipts and the payment e-mail with the seller's details: Arkan Labs AI Ltd, DIFC, CL15290, no TRN (t2-09, Q7). | t2-09 | t2-09: the statement shows "Paid by card (chg_TS03A3020270939h4O90101124) KWD 10.000" and "SF-27-01347: the file's fee KWD -10.000". No receipt can be opened and no payment mail comes. | Done |
| One source for the price, used by the site and the app (t1-15); no "free for brokers" left (t1-02, t4-19 stands). | t1-15, t1-02, t4-19 | t1-15: "KD 10 per shipment file". The app itself writes "KWD 10.000" / "10.000 د.ك". t1-02: "Register your brokerage on Sila to answer your client's appointment. … Sila is free for customs brokers." / "صلة مجانية للمخلّصين الجمركيين." | Done |
| Tap page shows Sila and "Shipment file fee SF-…" (t2-15); the note says 5 free files (t2-21). | t2-15, t2-21 | t2-15: the page reads "PAYMENT FOR Tap Payments", with no Sila name. t2-21: server/src/config.ts:177: "the first 3 free", while config.ts:184 and Test say 5 ("This file is free: 1 of your 5 free files"). | Done |
| R2: one e-mail per company; the confirmation e-mail names the company; an old link says it was replaced (t1-22). | t1-22 | t1-22: two identical "Confirm your e-mail address — Hello Nasser Al-Rashed, confirm this address to finish setting up your Sila account" mails. Neither names the company. The first link then says "This link … | Done |

### Part 2. Brokers and clearance: Done (commit 073dbb0, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| Appointment per shipment: signed on the file, accepted on the file, ended on that file only; the confirmation names the files it touches (t2-06). | t2-06 | t2-06: the dialog says only "These files lose their broker, and you name another for each: SF-27-01354, SF-27-01341". Once signed, SF-27-01343, 01344, 01345 and 01351 (still waiting for the broker to … | Done |
| Each broker keeps its own record of an off-Sila client; once the client registers it sees all its brokers' files and its own verified details apply to all (t2-02, Q2). | t2-02 | t2-02: brk had recorded T2 Al-Khairan (CR 493021) with licence IL-2026-493021 and importer code 10493021. brk2 then recorded the same CR with licence IL-2026-999999, valid to 30 Jun 2027, code 10999999: - … | Done |
| After an authorization ends, the broker keeps read-only access to the files it worked (t2-03, Q3). | t2-03 | t2-03: brk opened SF-27-01354 for its client T2 Al-Sanam on its own free file ("This file is free: 2 of your 5 free files"; its statement says "SF-27-01354: a free file, for T2 Al-Sanam Trading Co."). The … | Done |
| Clearance by the supplier, decision 9 (t3-04, t3-19, R6). | t3-04, t3-19 | t3-04: The dialog says "A brokerage T3 Dasma General Trading Co. W.L.L. appointed already takes the shipment once it accepts; one new to T3 Dasma … is appointed by it first". Its list is 31 brokerages in … t3-19: "T3 Dasma General Trading Co. W.L.L. is told, and chooses another broker for it." On this DDP file it was the supplier who was asked to "Name another brokerage", and it did. | Done |
| The importer's consent to customs survives a broker declining (t3-01). | t3-01 | t3-01: The importer opened the file with "Let customs see the file before the goods arrive" ticked. The card read "Customs sees this file before arrival · Once the broker accepts, Customs at Shuaiba Port … | Done |
| Record client asks the registered address from the same company facts as registration (t5-23); its field checks give the reason (t2-17); the importer's customs code shown and correctable (t2-16); one name per identifier and per document (t2-18, t2-19, t5-24). | t5-23, t2-17, t2-16, t2-18, t2-19, t5-24 | t5-23: "Buyer … Registered address / Kuwait": only the country. "Record a client" asks for no address. t2-17: code "K-12" or "12" gives "Not done: Give the client's importer code in Kuwait Customs' system"; - licence "IL 2026 493021" gives "Not done: Give the client's import licence number"; - an … | Done |
| Home for an importer with nothing yet: "Start a shipment" and "Appoint a broker" (t1-30). | t1-30 | t1-30: "Needs you — Nothing needs you right now." The company has no broker and no file. Its mail says "You can open shipments and appoint your customs broker." | Done |

### Part 3. Steps and flow: Done (commit b26c726, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| Who does each step comes from the Incoterm and the roles, never from who has an open act (t3-10, t3-17). | t3-10, t3-17 | t3-10: "Loading and the bill of lading · 12 Dec 2026 · By you", on a CFR file. It became "By T3 Foshan … and you" once the bill was in. t3-17: The step reads "The customs declaration · By you" with no broker (B, D), and "By T3 Jahra … and you" with one (C). On A it read "By you" before a broker was named and again after the broker approved … | Done |
| The lead step and the list in the same order, by date, for every party (t3-09). | t3-09 | t3-09: The lead reads "Send the bill of lading · Due 1 Jan 2027" with "Submit". The list below reads "1 of 1 not submitted yet · Proforma invoice · Needed now". The Submit dialog opens the bill of lading … | Done |
| Words follow the payment terms, not whether the bank is on Sila (t3-06). | t3-06 | t3-06: Before the originals arrived: "Once the bank releases the original bills, T3 Dasma … hands one in, endorsed, and you give the guarantee back to it." After: "The bank has released the original bills: … | Done |
| Delivery against a bank guarantee: no original bill of lading asked; after surrender, "Return the guarantee to the bank" (t3-07, t3-08). | t3-07, t3-08 | t3-07: The lead still reads "Record the 3 original bills of lading received … so that you can collect the delivery order from T3 Gulf Pearl Shipping Agency W.L.L. against one of them, endorsed by you." The … t3-08: The importer's file only says "…it gave shipping guarantee GB-SG-27-00412 back to you". No lead and no button asks the importer to return the guarantee to Gulf Bank. The lead is "Appoint your customs … | Done |
| Send documents, decision 8 (t3-03). | t3-03 | t3-03: The dialog lists no documents, and "Send" does nothing. The lead stays stuck and the release action doesn't show. The only way on: Documents tab, then the Arrival notice row, then "Share". After that … | Done |
| Every screen updates on any change to the file (t4-23). | t4-23 | t4-23:  | Done |
| A cancelled file collapses to one line and asks for nothing (t2-13). | t2-13 | t2-13: the cancelled SF-27-01347 ("Cancelled on 1 Jan 2027 … The order fell through with the supplier.") shows under past files with its documents as still needed. | Done |
| "Released by customs" only when customs released; otherwise who recorded it (t3-02). | t3-02 | t3-02: The lead's heading is "Released by customs", with the body "You marked it released on 1 Jan 2027, not checked against MicroClear." The broker's status uses the same words. | Done |
| PAFN pre-shipment steps under their own step (t7-07); held presentation wording (t4-04); the wizard's lead wording (t4-11); the certificate-of-origin condition written once (t3-20); border posts by country of dispatch (t5-07); producer field on the supplier's invoice form (t5-08); agent label by the transport document chosen (t3-16); the airline's agent issues the delivery order after arrival (t5-04). | t7-07, t4-04, t4-11, t3-20, t5-07, t5-08, t3-16, t5-04 | t7-07: F1: "Send the import permit (PAAF) for T7 Al-Sanabel … / Before the goods ship, with Public Authority for Food and Nutrition (PAFN): The Public Authority for Food and Nutrition's prior approval … / … … t4-04: the lead "Settle with Sila Test Bank to receive the documents — The bank examines the documents presented under your letter of credit once it has them…". The set is still held, and the secondary line … | Done |

### Part 4. Banks: Done (commit a4c2bfb, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| Decision 7: the credit-terms rows go. This also ends t4-01 (goods words), t4-02 (quantity) and t4-06 (amendment instead of invoice correction), which were rows of that check. | t4-01, t4-02, t4-06 | t4-01: "Goods as the credit describes them: The credit describes the goods as 36,800 kg Indian basmati rice 1121, CFR Shuwaikh Port (Incoterms 2020), as per proforma invoice PI-T4C-26-4357; the invoice's … t4-02: "Quantity within the credit's tolerance: The invoice states 36,800 against the credit's 73,600 … (UCP 600 Art. 30)". | Done |
| Decision 4: nothing drawn across files (t4-15). | t4-15 | t4-15: "What this shipment will need" still lists "Letter of credit · Before shipping · Your bank" under a credit already issued. The card says only that "its latest shipment date, 28 Dec 2026, has passed: … | Done |
| "Keep holding" shown as holding, not as new terms (t4-03). | t4-03 | t4-03: "Pay Sila Test Bank USD 181,300 for the documents — Presented again on T4 Coastal Distribution FZE's new terms. The bank presented T4 Coastal Distribution FZE's 2 documents to you on 1 Jan 2027 with … | Done |
| The bank gets an amendment request as a decision to take: "Decide on the amendment: issue or refuse" (t4-09, t4-10). | t4-09, t4-10 | t4-09: mail 12990 (t4bank). After the request text, it says "Send a corrected version to the file. The earlier one stays on the record." with the link "Send the correction". t4-10: "Issue the amendment to the letter of credit", with the buttons "Decline the amendment" and "Send an amendment". | Done |
| Collection instruction asks whether charges may be waived, as for interest (t4-12). | t4-12 | t4-12: the form asks for account, bank, charges, Keep holding/Return, interest, case of need and other instructions. | Done |
| The broker's request closes when a collection's documents go back (t4-13); amount hint by document (t4-14); the importer and the bank see the same fact on held documents (t4-16); HS code on every line of the credit application (t4-17); issue and amendment dates kept apart (t4-07). | t4-13, t4-14, t4-16, t4-17, t4-07 | t4-13: the broker's Requests still list SF-27-01362 with "Accept". Pressing it only gives the toast "Not done: Sila Test Bank returned the documents to T4 Coastal Distribution FZE unpaid: the collection has … t4-14: the hint reads "Enter the amount the request asks, and its currency." This is the request-for-payment hint. | Done |

### Part 5. Notices and e-mails: Done (commit 5787b5c, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| Suppliers by link: one e-mail a day listing their files; find everything else that sends per file (t8-04, Q5). | t8-04 | t8-04: In the round at the grown start, export@izmirsteel.example.com got 248 separate e-mails within one second. Each one reads "2 overdue on SF-26-10171 …", one per file. - Account holders were capped at … | Done |
| One event over many files: one line with a link to the list (t8-05). | t8-05 | t8-05: The importer first got 28 separate ban e-mails within the minute. The other 877 were held ("recipient"). - At 12:00 UTC it got one e-mail with subject "Import ban lifted: PAFN circular … | Done |
| One rule for each notice's link and recipients, checked over every notice kind (t3-05); the e-mail names who actually sent the document (t4-18); no document requests before the order is accepted (t7-10). | t3-05, t4-18, t7-10 | t3-05: "Open the file" links to https://sila-iyj8.onrender.com/?lang=en, the home page. The footer reads "You get this e-mail because you work on this in Sila". The forwarder had no account and no link yet. t4-18: six broker mails (12520-12564) name the importer as the sender of the supplier's documents. | Done |
| Resend the signing code (t2-01); resend the confirmation link on Test (t2-12). | t2-01, t2-12 | t2-01: Sila records the mails (`st.mails` of each company), but many never reach the inbox: - The broker's inbox got 2 of the 7 "… asks you to clear shipment SF-27-…" mails at once (01347 and 01351). … t2-12: "Confirm your e-mail address first: use the link Sila sent you." There is no "send it again" button. Only `/api/auth/verify/resend` worked. | Done |
| Terms banner for someone who never accepted; /accept shows the terms (t1-12); the refusal reason and the internal note apart (t1-20); the invitation subject like every other (t2-20); no double full stop after "Ltd." (t1-18). | t1-12, t1-20, t2-20, t1-18 | t1-12: "A new version is in force: accept, for yourself and your company, Sila's general terms and conditions…". The /accept page had shown no terms at all. t1-20: in the Arabic half, "لم يُعتمد التوثيق" is followed by the reviewer's English text: "The commercial registration you uploaded shows 731924…". | Done |
| EMAILS.html built from the templates (t4-22). | t4-22 | t4-22: docs/build/EMAILS.html shows bilingual subjects (KUX-06 made them monolingual). It shows no bank mail after "asks you for the letter of credit", although the bank receives amendment, waiver, … | Done |

### Part 6. Verification and access: Done (commit 641dfc5a, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| The review card and the approval read one screening result (t1-01). | t1-01 | t1-01: the card reads "Sila's checks: 7 passed", and its passed list includes "Sanctions lists — No match for the company or its people on the UN Security Council list of 1 Jan 2027, the EU sanctions list … | Done (commit 641dfc5a, not yet on Test) |
| PEP: in office now or in the last 5 years, and alive; nothing more (t1-04). | t1-04 | t1-04: "Politically exposed people — High — A possible politically exposed person acts for it, not yet reviewed". Monitoring: "Yousef Al-Khaled: يوسف الخالدي (Q2578232) · Mayor of Jerusalem". Verify then … | Done (commit 641dfc5a, not yet on Test) |
| The checked signature authentication shows its result (t1-24); search finds a review by its number (t1-26); the issuing body filled from the paper type (t1-27); 10 reviews per page (t8-10). | t1-24, t1-26, t1-27, t8-10 | t1-24: "Sila's checks: 7 passed / Authorised signatory / PAM-SIG-731942: uploaded, to be checked against the issuer / Open". This shows after "Signature authentication … Checked with the Public Authority … t1-26: "Search by company, person, e-mail or identifier". The application reference "KYB-JCSWMBP4X2T6TEB8" finds nothing; the company's name finds it. | Done (commit 641dfc5a, not yet on Test) |
| The Arabic name changes only with a paper (t1-03); chamber membership not asked (t1-09); the statement of legal address asked per KGAC 28/2020 (t1-10); one initials rule (t1-13); one password rule on screen and server, new not equal to old (t1-14); disposable-mail list with source and date (t1-25); licence number as printed (t3-15). | t1-03, t1-09, t1-10, t1-13, t1-14, t1-25, t3-15 | t1-03: for the verified company, "Change" opens a plain text field holding "شركة دار السعادة للتجارة العامة ذ.م.م" with "Save". It asks for no paper and sends no review. The page heading says "Each detail … t1-09: "Chamber membership (KCCI) — Not uploaded yet", counted as "1 still coming in", after the three papers were checked. | Done (commit 641dfc5a, not yet on Test) |
| Each screen gets only the names of companies it picks from, not their e-mails or numbers (t5-05); reading messages on another's file refused (t5-26); an agency officer whose desk is not open is told so (t8-08); an officer accepts the terms for themselves (t7-09). | t5-05, t5-26, t8-08, t7-09 | t5-05: the broker's state carries 34 other brokers, 37 carriers, banks and agencies, each with contact e-mail, CR, licence and address. Examples: humoudfhalsabah@gmail.com, vas.vozyakov123@proton.me, … t5-26: 200 `{"result":null,"changed":false}`. Other commands on that file answer 404 (correctDetails) or are refused with a reason (sendMessage). | Done (commit 641dfc5a, not yet on Test) |

### Part 7. Legal corpus and rules: Done (commit 7681eb2, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| Full measure-by-measure comparison with the GCC's published list, every missing one added with source and dates, and a written list of every other gap (t6-02). | t6-02 | t6-02: `ANTI_DUMPING` (antidumping.ts:46) holds nine measures; none on plates, sheets and strip of aluminium alloys, not coated, polished or heat-treatable (the lines ending 0001 and 0003 under … | Done |
| Measures take their tariff lines from their own wording, and a check over every measure finds any line missed (t6-03). | t6-03 | t6-03: kgac-instr-16-2025 covers `hs: ["760612100002", "760612200002", "760612300002"]` (antidumping.ts:54), with the note "Kuwait's tariff splits each at 12 digits into the uncoated line, ending 0001, and … | Done |
| Each agency's requirement applies only to the goods its law covers, not to every line with its mark; swept over all agencies and codes (t6-06, t7-06). | t6-06, t7-06 | t6-06: PAFN's requirements (release, prior approval, registration, health certificate, label, sampling, hold) fire on all 2,175 PAFN-marked lines, including 470692000000 "Chemical" wood pulp, … t7-06: F10: "Methanol (KFF): The Kuwait Fire Force's approval of the fire-safety equipment, on samples approved by it". | Done |
| The tariff source says what was read; re-read every capped search (t6-05). Customs' Arabic names kept exactly (t6-07, t6-08); Arabic goods names from the tariff (t3-13, t5-25). | t6-05, t6-07, t6-08, t3-13, t5-25 | t6-05: "Kuwait customs' own HS search (customs.gov.kw/HSCode), read in full one subheading at a time on 21 December 2026" (kgac-read.py:144). The capture has 13,510 lines; 86 queries returned a full page of … t6-07: 134 lines differ from customs' Arabic by the hyphens, commas and locants only: Sila "هيليوم3" where customs has "هيليوم-3"; "5 1ثنائي(2كلوروايثيل ثيو)nبنتان" for "5,1-ثنائي(2-كلوروايثيل ثيو)-n-بنتان" … | Done |
| Every source current and citeable, each act its own working link, a periodic check (not per release) (t6-12); an official-source field on every text (t6-10); cited acts stored (t6-11). | t6-12, t6-10, t6-11 | t6-12: kw-law-28-1996 (law.ts:641) and kw-dl-159-2025 (law.ts:638) both give https://www.lexismiddleeast.com/gazette/Kuwait/2025_1767/en, which answers 404 (3,082 bytes). t6-10: naserlawyer.com 27 (CITRA 153/2021, EPA 9/2022, the GCC agricultural quarantine, animal welfare, industrial regulation and pesticides laws, Laws 106 and 112/2013, 13/2016, 13/2020, 20/2014, PAFN … | Done |
| Holidays re-checked against one official source, each citing its decision (t6-13). | t6-13 | t6-13: 2027-02-25 and 2027-02-26 carry the source "The Cabinet, 8 December 2026; Civil Service Commission circulars 15 and 16 of 2026" (home.ts:77-78). That meeting declared Sunday 3 and Thursday 7 January … | Done |
| The producer rate by decision 5 (t7-05); customs sees the same first-import samples as trade (t7-01); one department's plan never becomes the file's (t7-02); the agencies on each line reconciled (t6-04); Test's measure data reloaded (t6-01). | t7-05, t7-01, t7-02, t6-04, t6-01 | t7-05: F11, supplier "United Aluminum Co., Ltd", no certificate of origin on the file: "anti-dumping duty: 7.1% of the CIF value on top of the duty, the rate for United Aluminum Co., Ltd (Customs … t7-01: F2 and F3 (pepper, stuffed dates, date molasses, orange juice; broken rice, sesame oil, cola, guava, sweets). The PAFN desk list says "Samples for the lab · Documents to come"; the file page and … | Done |

### Part 8. Customs tools: Done (commit 6b72cdc7, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| The green shield only on a document its issuer sent on Sila; the uploader stays named (t7-03). | t7-03 | t7-03: "MCI-T7-11-2027" gives "Registered documents / Insurance certificate · MCI-T7-11-2027 · T7 Al-Bayan Customs Clearance Co. W.L.L. / View" beside a green ShieldCheck. The certificate was issued by T7 … | Done |

### Part 9. Arabic and public text: Done (commit d17ac4e4, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| A company is feminine in Arabic everywhere (t1-17); decision 3 (t2-14); ordinary digits, no brackets, the noun agrees with the number (t1-29); every count through the plural rule (t8-13); each exception said once (t5-15); Arabic goods name in the price sentence (t5-16); Arabic joined in the PDF record (t5-03); broker registration words split by kind (t1-28). | t1-17, t2-14, t1-29, t8-13, t5-15, t5-16, t5-03, t1-28 | t1-17: The client row reads "دُعي اليوم: بانتظار تسجيله وتفويضكم". - The confirmation reads "أرسلت صلة الدعوة إلى ⁨T1 Al-Nakheel Food Trading Co. W.L.L.⁩ بالبريد. لتصله أسرع…". - Both are masculine, where … t2-14: "أدخل مبلغًا من 1.000 د.ك …", in the singular, where every other Sila sentence addresses the company in the plural ("أدخلوا", "حاولوا"). | Done |
| The Arabic legal pages show the address (t1-05); site claims checked against what is built: no "verified by number", no "AI", no "authorised signatory signs every document" (t1-07, t1-08, t1-32). | t1-05, t1-07, t1-08, t1-32 | t1-05: "للاستفسار عن هذه الشروط راسلونا على {email}." and "تكتب الشركة التي تعترض على رسم إلى صلة على {email}". The same holds on the privacy policy (3 places) and the eBL Rulebook (2). The English pages … t1-07: /solutions/banks/: "One PDF to verify — A document set with each document's fingerprint, verifiable by its reference." - /solutions/exporters/: "… buyers and banks can verify it". - … | Done |
| Each PDF problem named once (t8-12); an unsupported upload refused in Sila's words (t8-11); one time rule, Kuwait time labelled (t3-11). | t8-12, t8-11, t3-11 | t8-12: "The PDF carries an embedded file, embedded files. Save it as a plain PDF (print to PDF) and upload that." t8-11: `415 {"error":"FST_ERR_CTP_INVALID_MEDIA_TYPE","message":"Unsupported Media Type"}`. | Done |

### Part 10. Scale: Done (commit 4816dfc, not yet on Test)

| Fix | Cards | Why: what the audit saw on Test | State |
|---|---|---|---|
| Lists served from the server a page at a time, before launch (t8-02, Q6). | t8-02 | t8-02: Each page load fetches `/api/state` with every current file, whole, and the screen works from it all. - Raw size and gzip per seat: / Seat / Raw / Gzip / What it holds / /---/---/---/---/ / Customs … | Done |
| Broker desk: each file's status worked out once (t8-01); each company's uploads read separately (t8-03); the declaration's lines a page at a time, problems first (t8-09). | t8-01, t8-03, t8-09 | t8-01: "shown" (main text drawn, nothing busy) took 10,330 ms at 1360 en and 10,278 ms at 390 ar. - At 390 ar with a phone-class CPU (CDP throttle ×4) it took 52,818 ms. - The state itself comes back in … t8-03: **Timings.** The filing package for 3,000 lines took 2 min 14 s (298 A4 pages, 3.9 MB). For 5,000 lines it took 25 min 56 s (job sent at 11:48:40 after starting at 11:22:44). - **The queue.** While … | Done |

### Not done in run 2, with the reason

- Not a defect: t1-06, t1-19, t1-21, t2-22, t3-18, t5-09, t5-18, t5-20, t7-08, t8-07, t8-15; t2-07 and t4-19 are by
  earlier decisions.
- Later: t4-05 (reader), Q1 and t1-06 (Test memory upgrade).
- To check, not yet a Sila fix: t2-05 (KNET on Test fails at once: Tap's test setup).

### Repairs the checks found while doing parts 1 to 5

- A broker asked onto a file held by another broker overwrote the first one's authorization: the ask is now kept apart (`askedSigned`) until the file is handed over, and the broker handing over keeps read-only access to it (decision 6, t2-06).
- The credit fields left on opening and correcting a file by decision 4 were removed from the server's commands too.
- The end-authorization dialog moved to the file page's root, so it opens from every place that offers it.
- The walks that planted a defect against the credit's terms (gone by decision 7) now plant a defect between documents (an invoice made out to another buyer), so the bank's refusal path is still walked.
- The messages record is folded into the full record instead of replaced by the quick lane's sample, and MESSAGES.md is complete again (it was stale).

## Other fixes since the audit, not from an audit item

Fixes made between 26 December and 1 January that no audit 228 item or run 2 card names: found by the checks, the release runs, the audit run 2 measurements and the owner's decisions. "Where" says whether each is on Test already (release AAA) or committed and going to Test with the audit run 2 batch.

### In the product

| What was done | Why | Where | Commit |
|---|---|---|---|
| Anti-dumping: a named producer's own rate applies only once a document on the file (usually the certificate of origin) names the producer; until then the rate for all others, and the broker is told why. The GCC's aluminium alloy duty added. | The seller's name stood in for the producer, so a file could get a producer's lower rate no document supported (owner's decision 5). | With the run 2 batch | a6f2fc68 |
| Trade measures read a line's goods from its words by whole phrases ("coated" inside "not coated" no longer counts), with no Arabic words written into the rule's code. | A measure could catch goods it doesn't cover, or miss ones it does, on how a description happened to be worded. | With the run 2 batch | d9c593bc |
| Tariff: 582 lines now carry customs' own Arabic text where Sila's copy differed only in punctuation or was cut short; the source says what was read. | The declaration must carry customs' wording; a guard now holds every line customs gives in full. | With the run 2 batch | 91db0ac0 |
| Tariff: the source says the agencies marked on each line are hscode-kw.com's, not yet reconciled with customs' own tariff. | So nobody reads those marks as customs' word. | With the run 2 batch | c8df294c |
| Goods names: an Arabic name lists as many goods as its English one ("Table, kitchen or other household articles" is no longer only "tableware"). | The Arabic name said less than the English one. | With the run 2 batch | b476ba4b |
| Requirements: an agency's rules apply only to the goods its law covers (PAFN's to food as Law 112/2013 defines it, the Fire Force's to fire equipment, not methanol). | The tariff marks agencies on goods outside their law, which sent files to the wrong desks. | With the run 2 batch | f013296f |
| Agency plans: each goods line goes on its own department's plan, with one list of samples in every view. | One line of sheep sent bulbs, timber, semen and feed to the same desk. | With the run 2 batch | c114d046 |
| Legal sources: each act links the page it was read from or its official copy; an unofficial copy names the official publication it reproduces; the holidays cite what set them. | A link to a publisher's home page, or a copy with no official source, is no citation. | With the run 2 batch | c50f5e68 |
| A client's files on the broker's page come a page at a time. | A large client's 818 files took 3.2 seconds to draw (audit run 2). | With the run 2 batch | 8b9e5a3f |
| The declaration sheet's lines come a page at a time, the lines to look at first leading. | A 5,000-line sheet took 6 to 12 seconds to draw (audit run 2 t8-09). | With the run 2 batch | 2f27a3db |
| The worker keeps a queue per company, and reads documents apart from making PDFs. | One company's 5,000-line package took 26 minutes and held every other company's reads for up to 19 (t8-03). | With the run 2 batch | 8b9d4dcd |
| The broker's desk works out each file's next step once for the whole desk. | It was worked out six times per file: 625 files took ten seconds, close to a minute on a phone (t8-01). | With the run 2 batch | a12b8b6a |
| The rules read the day from Sila's clock alone, and a guard holds that over every rule file. | On 1 January a price rule took the year from the machine's clock and the Comtrade price tests failed. | On Test (AAA) | a4419418 |
| An officer told a file isn't at their post, never that it wasn't sent; every screen is read only once its page has settled. | A fixed wait guesses a machine's speed; one release run failed on it. | On Test (AAA) | 642907d3 |
| The value's open questions (no rate, old rates, premium unknown) are read from the documents the broker holds. | Under a credit the invoice reaches the bank first, so the broker was asked about documents it couldn't see yet. | On Test (AAA) | 8c278183 |
| The payment title says what holds the approval apart from the value's unknowns, on every file before signing. | The approval's blocker wasn't stated before signing. | On Test (AAA) | 75bbba4f |
| Signing begins only for an act that can run; otherwise the rules' own refusal is shown. | A signature could start for an act that would then be refused, with a bare "not found". | On Test (AAA) | 3787c8cf |
| The bank's prompt to confirm a release says what the importer recorded. | Its body was empty: it read from checks the bank's view doesn't carry. | On Test (AAA) | 6f02a9f7 |
| A file nothing was done on is dated by its opening. | Files with no history had no date for the idle close. | On Test (AAA) | 8812bc63 |
| A balance is given up only where there is one. | Dead code the coverage floor found. | On Test (AAA) | 7fc3d31d |
| The receipt's rows and button use the shared layout. | They didn't fit a phone's width. | On Test (AAA) | 151af5e2 |
| ws updated to 8.23.4. | Two published high security advisories on 8.23.1 stopped the server's audit. | On Test (AAA) | b3fae0f7 |

### Release and test housekeeping

| What was done | Why | Where | Commit |
|---|---|---|---|
| The command replay keeps a terms version's name as written. | Moving it like a date made the replay refuse acceptTerms. | On Test (AAA) | 4e36a9f2 |
| The core tests run on one fixed clock; two files opened at the same instant are ordered by number. | Tests never depend on the clock (working rule). | On Test (AAA) | 12b827d2 |
| Core tests reach the calendar's day comparison, the anchor's time and a company with no papers. | The coverage floor required it. | On Test (AAA) | 41f53c63 |
| Coverage floor for plain-text.ts as the change run measured it. | The floor was set above what the run measures. | On Test (AAA) | 73613543 |
| Walks reach the new steps (the question at a GCC port, the free-zone choice). | The coverage floor failed: no walk reached them. | On Test (AAA) | ee9f1607 |
| Audit run 2's prompt, its work plan from the owner's answers, the clearance-by-supplier decision, and RELEASES.md for batch AAA. | Records of the audit and the release. | With the run 2 batch | 3ecc0d7f, b54868db, 980ac31f, 304722d4 |

## Carried over from the Russian platform (1 January 2027)

The Russian platform's run on real shipments found that a broker who opens a file for its client while the goods are already on the way, without the supplier on Sila, was sent back to the start: asked for the proforma invoice first, with every other document waiting on it and shown overdue. Kuwait had the same rule, so the same fix (Russian commits a9d8480 and 15595c6):

- By collection or on open account, the seller's documents wait for its proforma only until the goods ship: once a transport document is in, the wait ends, and what the seller and the importer's forwarder owe is asked at once, without telling anyone a proforma was received (`bank.ts` proformaPending, `actions.ts` submitDocument).
- By collection or on open account, the proforma is no longer asked once the supplier's invoice is in: nothing is done against a proforma there, customs and the collection work on the invoice. Under a credit or payment in advance the proforma came first and stays. A proforma already sent stays on the file (`engine.ts` wanted).

State: done (commit 641dfc5a, not yet on Test); all 381 quick walks and the proforma, collection and opening tests pass.

## Still open from audit 228

| Item | What remains | State |
|---|---|---|
| KON-05 Sila didn't know who signs for a company: the signatory a typed name and e-mail, no Civil ID | To do: A one-time identity check (Civil ID) per user, with the signatory chosen among checked users, is not built yet. | Open |
| KTF-12 Electronic credit: no place and formats for presentation, nor notice of its completion | Deferred to the eBL work (eBL is off). | Deferred |
| KDR-08 Screens loaded all data at once; a rule change rewrote every file together and slowed everyone | Run 2 part 10 pages the broker's client files and the declaration lines; lists served a page at a time from the server (t8-02) and compressed answers remain, before launch. | Partly |
| KAR-05 Production's database had no independent backup, though the recovery plan rests on it | To do: Independent encrypted daily backup to another account and region, Test and Production in separate Neon projects, a quarterly restore drill. | Open, with the server move |
| KAR-11 Production failures found late: no external monitoring, alerts visible only inside Sila | To do: External monitoring polling a health check that always reaches the database, alerts by e-mail and a second channel. | Open, with the server move |
| KAR-02 The daily digest built in one heavy operation over every user and file | Run 2 t8-04/t8-05 send suppliers one e-mail a day and one line per event over many files; the digest sent in batches with the next due date kept as a column is not built yet. | Partly |
| KAR-03 Sila's admin and customs with 'all posts' got every file in one answer | As KDR-08: the admin's and all-posts lists a page at a time from the server is run 2's t8-02, before launch. | Partly |
| KAR-06 The self-hosted build never copies backups off the machine | Deferred: the owner will take it separately (with the server move). | Deferred |
| KAR-14 All Sila's mail from a free Gmail box, also the contact for banks and government | To do: Mail from Sila's own domain with SPF, DKIM and DMARC: needs the owner's mailbox and DNS records. | Open |
| KAR-16 'Declared' and 'done' recomputed in database queries, bypassing the core | To do: 'Declared', 'done' and 'cancelled' written by the core as columns on save, queries reading only them. | Open |
| KAR-18 Chain anchoring searched from the chain's start after a failure; lack of funds only logged | Deferred: the owner will take it separately (chain anchoring). | Deferred |
| KAR-21 Code hard to change: files of thousands of lines, functions of hundreds, 23 circular imports | Split as each part is touched, no separate refactor: done where changes landed, not as a project. | Ongoing |
| KAR-27 Automated checks didn't cover antivirus, recognition, every button and the phone | To do: Uploads (antivirus and recognition) in the release run; the all-buttons and phone suites weekly. | Open |
| KAR-28 The recognition service built on a library whose licence requires opening the source | Deferred: the owner will take it separately (recognition service licence). | Deferred |
| KCH-03 One network failure stopped writing eBL moves to the chain for good, while the file said 'waiting' | To do: Chain writes: retry with backoff on a network failure, check the chain before counting a lost confirmation as failed, alert after an hour. | Open, with the eBL work |
| KCH-04 Anchoring counted final after two blocks: after a reorganisation it stops silently | To do: Count a block final by the node's finality, not two confirmations. | Open, with the eBL work |
| KCH-08 An eBL issued on Sila had no text of its own: its fingerprint didn't depend on the bill's terms | To do: Each eBL its own document text (consignee, quantity, ports), fingerprinted from it. | Open, with the eBL work |
| KCH-09 An eBL sent to a silent platform stuck for good: neither surrendered nor switched to paper | Deferred to the eBL work (eBL is off). | Deferred |
| KCH-10 Chain records need cryptocurrency, banned in Kuwait since 2023 | Deferred: the owner will take it separately. | Deferred |
| KCH-11 On chain Sila signed as 'the carrier' with a key the carrier never had | To do: Sila signs on chain 'on the carrier's signed message', with that message's fingerprint. | Open, with the eBL work |
| KCH-13 eBL offered under credits and collections, though in Kuwait an eBL rests only on the parties' contract | Deferred to the eBL work (eBL is off). | Deferred |
| KCH-12 Contract gaps: an eBL burnt on the holder's signature alone; revocations and suspensions not sent to chain | To do: Contract gaps: switching to paper needs the carrier; revocations and suspensions sent to chain. | Open, with the eBL work |

