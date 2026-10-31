# Runs on hosted as real users (31 October, night: verification stage 7)

The owner's word, 31 October: deploy the night's fixes, then act as real users on the live sandbox, every party's
window read critically, to find what people would meet next week; fix what is found, test it, release it. Every run
here is on https://sila-iyj8.onrender.com, as my own test companies (the importer Hawally Test Imports p102923, the
brokerage Doha Port Test Clearance p102923, its one licensed broker), new suppliers and forwarders on their e-mailed
links (read from the sandbox's outbox), documents printed as their issuers would. No customs sign-in exists on hosted,
and its two test banks share a name, so neither customs' turn nor a bank's is acted here (both are walked in the walks
and the live suites). The scripts and every screenshot are kept in the session's scratchpad (`hosted/`).

## Run 1: SF-26-01052, ground chilli pepper by sea (build f45b8b6, before the night's fixes)

India to Shuwaikh, CFR, open account, sea waybill, food (health certificate, certificate of analysis). A packing list
saying 118 packages was planted against the sea waybill's 600.

- 42 checks passed; the planted defect was caught on the supplier's link ("The packing list says 118 packages; the sea
  waybill says 600 packages"), corrected as version 2, and the declaration prepared, held for the delivery order,
  approved and signed. All 14 checks passed at the end.
- Read critically, every party's window, English on a laptop and Arabic on a phone:
  - **Finding 74 (fixed, F8):** the file's Arabic title read "مجروشه أو مسحوقة" (crushed or ground), and the declaration
    sheet's tariff row "فلفل من جنس بيبر" (pepper of the genus Piper, another subheading). Traced to 794 lines of the
    tariff whose Arabic named only a material, a use or a cut ("قطن" for women's briefs, "صدور مجمدة" for chicken
    breasts).
  - **Finding 75 (fixed, F9):** the supplier was asked its packing list first and its commercial invoice last.
  - **Finding 76 (fixed, F10):** the declaration sheet's items table cut its duty column at 1,360 px.
  - Seen again, the owner's to decide (30 October, run packs, row 9): the Suggestions button covers what sits at the
    bottom right until the page is scrolled (the steps' list on the Arabic phone, the filing package's buttons on the
    broker's sheet).
  - Not a defect: places read from UN/LOCODE stay in its Latin names in Arabic ("Chennai (ex Madras)"); UN/LOCODE gives
    no Arabic, and Sila coins none.

## Run 2: SF-26-01053, camera drones by air (build f45b8b6, before the night's fixes)

China to Kuwait Airport, CPT, open account, a forwarder named by the supplier on its link, the airport's cargo handler
issuing the delivery order on its link. 15 checks passed, no gaps, the declaration approved.

- **Finding 77 (fixed, F11):** the file asked no approval for the drones: neither the Civil Aviation permit nor the
  Ministry of Interior's (Decree-Law 89/2026 Art. 12). The code asks it; hosted's rule G-AGENCY was off, retired by
  the release of 13 October and carried again from 27 October, which publishing didn't turn back on. Hosted's audit
  shows no rule ever turned off by Sila admin.
- The goods read "Fitted with a camera", the tariff line's own words under "Unmanned aircraft… not more than 250 g"
  (finding 81, below).

## Run 3: SF-26-01054, A on hosted (release 1, e9683ab)

The importer opens a file to a new supplier (lighting from China, CFR, advance payment); the supplier accepts the order
on its e-mailed link; the importer changes the terms to CIF; the supplier declines with its reason; the importer
changes them again; the supplier accepts. 11 checks passed: the correction form says the change goes to the supplier;
the change waits, the terms still CFR; the importer's file shows it waiting with "Withdraw the change"; the supplier is
e-mailed "Hawally Test Imports p102923 changed its order"; its link shows "Delivery terms: CFR Shuwaikh Port → CIF
Shuwaikh Port"; declined, the order stands at CFR and the importer is told why; accepted, the terms are CIF and the
insurance certificate the new terms ask is added.

- **Finding 78 (fixed, F12):** the history read the correction before the acceptance that made it.
- **Finding 79 (fixed, F13):** the supplier read "The order stands as you accepted it until you answer" twice on its
  screen and twice in its e-mail.
- **Finding 80 (fixed, F14):** the broker, opening the file's address before accepting the shipment, read "File not
  found. It may belong to another brokerage."

## Run 4: SF-26-01055, office swivel chairs by sea, EXW (release 1, e9683ab)

Foshan to Shuwaikh, EXW, open account, a paper bill surrendered at origin (telex release), the importer's forwarder in
Kuwait issuing the bill, its freight invoice and, at arrival, the delivery order on its link. 16 checks passed, no gaps,
the declaration approved. Read critically, every window said who acts and against what: the importer's wait for the
delivery order "against the origin office's surrender of the bill (telex release)"; the forwarder's "You issue it once
the freight and local charges are paid, to the consignee named: the bill was surrendered at origin, so no original is
handed over". No finding. (The port of loading reads "Nansha Pt", UN/LOCODE's own name.)

## Run 5: SF-26-01056, antibiotic tablets by air, advance payment (release 1, e9683ab)

Jordan to Kuwait Airport, CPT, 100% in advance: the supplier's proforma, the importer's transfer confirmation (MT103),
the supplier confirming the money arrived, then its documents; the importer's release request letter to the Ministry of
Health; the supplier naming its forwarder for the air waybill. 13 checks passed. The run stopped short of the air
waybill: the forwarder, in Jordan, is e-mailed in Arabic first ("… تطلب مستنداً واحداً"), and the run's mail lookup
reads English subjects only. Opened by hand, the forwarder's link asks "Your turn: submit the air waybill", due
tomorrow: no product gap. Read critically:

- **Finding 82 (fixed, F16)**, seen on the A file's Arabic phone view: a change from one Latin value to another read
  backwards ("CIF Shuwaikh Port ← CFR Shuwaikh Port" for a change from CIF to CFR).
- **Finding 83 (fixed, F17):** the supplier of antibiotic tablets read that Kuwait's embassy attests the certificate of
  origin "for animals and their products".
- Customs' signals behaved as they should on the run's printed documents: the certificate of origin is a general one,
  not GAFTA's (no duty-free entry as Arab goods), and the invoice names no maker (the Ministry of Health releases on
  one that does).

## Run 6: SF-26-01057, bottled water by road from the UAE (release 1, e9683ab)

Ras Al Khaimah to Kuwait by road through Nuwaiseeb, DPU, open account, a GCC certificate of origin, the road carrier's
consignment note (CMR) on its link. The run stopped at the supplier's invoice: it opened the file naming only the rule
(DPU), so the place became the arrival post ("DPU Nuwaiseeb border"), then typed the cast's "DPU Shuwaikh Industrial" on
the invoice, which Sila refused to let it sign ("The invoice names DPU Shuwaikh Industrial; the file says DPU Nuwaiseeb
border"): the run's data, and the product right to refuse it. Read critically, the supplier's step said Kuwait's
embassy attests a certificate of origin "for animals and their products" on water (finding 83, F17).

## After release 2 (439bf01), on hosted

- The rules published on start: "Sila's document rules published: turned back on G-AGENCY" (F11).
- The pepper file's windows again: its Arabic title reads "ثمار من جنس كابسكوم (فليفلة حارة) أو من جنس…" (F8); the
  broker's declaration sheet shows the items' duty column at 1,360 px (F10).
- Seen again, the owner's to decide: once the declaration is approved, the Suggestions button covers the broker's
  "Record as filed" button on a 1,360 × 900 laptop until the page is scrolled.

## Run 7: SF-26-01058, agricultural fungicide by sea, CIF (release 2, 439bf01)

Germany to Shuwaikh, CIF, open account: the supplier's invoice certifying origin, packing list, safety data sheet and
insurance certificate; the supplier naming the shipping line. With G-AGENCY back on (F11), the importer is asked the
Ministry of Health's approval (Rodent Control Project) the tariff line names, before the goods ship, with PAAF's import
permit; the broker reads them as awaited. The run stopped there: it has no printed document for that approval, and the
line named is a company with its own account on hosted, which the run can't sign in as. Every window read as it
should: "Your turn: submit the approval from the Ministry of Health (MOH), Rodent Control Project. You or your broker
apply at the agency the item names, and put its approval on the file." No finding.

## After release 3 (4d355dc), on hosted

- The drones file reads "Unmanned aircraft" / "مركبات جوية بدون طيار" on every window (F15), not "Fitted with a camera".
- A change put again on the A file and read on the supplier's Arabic phone: the arrow points the right way, and the
  terms name Shuwaikh in Arabic (F16); but each side, set apart with Unicode's first-strong isolate, laid a value opening
  in Latin out as "ميناء الشويخ CIF". Rendered side by side in a browser, a right-to-left isolate reads every case
  right ("CIF ميناء الشويخ ← CFR ميناء الشويخ", and two Latin values): the correction is the fourth release. The change
  was withdrawn again, the order standing.

## After release 4 (e75f183), on hosted

- The supplier's Arabic card with a change waiting: "شروط التسليم: CIF ميناء الشويخ ← CFR ميناء الشويخ", read from the
  first to the second (F16), with the change's terms only, the step above saying the order stands (F13). Withdrawn
  again.

## The second night of 31 October: the cases of Customs Instruction 43/2024 (live release 4, e75f183)

The owner's word: "run a closer look on runs with invoice taken over for certificate of origin as well as some where
invoice is insufficient and extra documentation is required". Office swivel chairs from Foshan, EXW, open account, by
sea, the importer's forwarder in Kuwait, a telex release; every party through its own screen or e-mailed link.

### Run 8: SF-26-01059, the invoice stands for the certificate of origin

The supplier's invoice states the origin with its certification and gives each line's packages and weights. No
certificate of origin was asked; ten checks passed; the declaration approved. Read critically:

- **Finding 92 (fixed, F27):** opening the file, "What this shipment will need" listed the packing list with nothing of
  the invoice standing for it.
- **Finding 93 (fixed, F28):** the supplier's step said "Your turn: submit the commercial invoice", but its list put the
  packing list first; working down the list, it sent the packing list first, and it stayed though the invoice stood for
  it.

### Run 9: SF-26-01061, an invoice that neither certifies the origin nor gives the packages and weights

The supplier's invoice form left "certifies the origin" unchecked and gave no line's packages or weights. Sila asked the
certificate of origin at once ("Also needed: Certificate of origin; the invoice doesn't state the goods' origin with the
exporter's certification (Customs Instruction 43/2024)"); the supplier sent it, checked ("China on the file, the invoice
and the certificate (CN Chamber of Commerce)"); the packing list stayed and was checked against the bill (9,000 kg, 600
packages); the broker read "Packing list, freight invoice, B/L, invoice and certificate of origin are in"; ten checks
passed; the declaration approved. No page error, no refusal read.

A first try (SF-26-01060) reused the first run's bill of lading number: Sila's duplicate check sent the bill back each
time ("Bill of lading ABF26NSA0731 is also on file SF-26-01059"), right, and the run's script sent the same copy again,
75 times, until stopped. The script's data, not the product: the run now gives a second file its own references, and the
matrix stops after a fourth copy and records what Sila says.

## After the fifth release (7f86889, live 12:23 UTC)

### Run 10: SF-26-01062, the parties asking each other

The importer opened a file to a new supplier (office chairs, EXW, its forwarder in Kuwait, its broker), then:

- asked the supplier for its packing list, already asked on the file: the dialog said "Already asked of Foshan Seating
  n1101d on this file, as the packing list." in red, before sending, with "Request it" off (the owner's screenshot,
  F18);
- asked "Another company, by its e-mail", an inspection company in China, for an inspection certificate: it was
  e-mailed in English and Arabic; its link asked it for the certificate, "Due before the goods arrive" (F26), and showed
  neither the supplier, the forwarder, the invoice, the proforma nor any price; the names Sila sent its link were the
  importer's and its own; its file held its own request alone. It sent the certificate; the importer had it;
- the supplier asked the importer, from its link, for a copy of its import licence, and the broker asked it for a
  product catalogue: the importer sent both; the supplier that asked saw the licence; no notice said "Other document".
  No page error; nobody read "Not done".

- **Finding 94 (fixed, F29):** the inspection company's Messages listed the broker, whose name it shouldn't know, and its
  finished step read "{importer} and {broker} take it from here"; writing to either would have been refused. Its Arabic
  phone view read right ("دوركم: قدّموا شهادة الفحص", "الموعد قبل وصول البضاعة").

### Runs 11 and 12: SF-26-01063 and SF-26-01064, the invoice standing for the packing list

With F28 live, the supplier sent its commercial invoice first. In run 11 the script left the invoice's packages and
weights out (the form shows them under "Add packages and weights", which the script never pressed): the packing list
stayed, rightly. With the script fixed, run 12's invoice gave 600 packages, 9,000 kg gross and 7,800 kg net: "No longer
needed: Packing list; the invoice gives each line's packages and gross and net weight (Customs Instruction 43/2024)";
no certificate of origin asked (the invoice certifies the origin); ten checks passed, the weights read from the invoice
against the bill; the declaration approved. So on hosted, both halves of the owner's case: the invoice standing for the
certificate of origin and the packing list (run 12), and an invoice standing for neither, the certificate asked and the
packing list kept (run 9).

### Run 13: SF-26-01065 and SF-26-01066, the correction form's choices (release 5)

The importer opened two files and opened "Correct the details" on each. By air (camera drones from China, CPT): the
delivery terms offered were EXW, FCA, CPT, CIP, DAP, DPU and DDP, none of the sea's rules (F22). By road from Saudi
Arabia (dates, DAP Nuwaiseeb): the posts offered were Nuwaiseeb and Salmi, not Abdali (F21). No page error; nobody read
"Not done".

## After the sixth release (0e1b404, live 15:31 UTC)

### Run 14: SF-26-01062 again, in Arabic

The importer's steps, in Arabic, now hold "مستندات طلبها الأطراف" (F30), the inspection certificate under it and not
under the supplier's documents. The request dialog read right in Arabic ("اطلبوا مستنداً", each company with its part on
the file, "شركة أخرى ببريدها الإلكتروني"). The inspection company's finished step read "Your documents are in. Hawally
Test Imports p102923 takes it from here.": the importer alone (F29). No page error; nobody read "Not done".

- **Finding 96 (fixed, F31, in the next release):** its link's Messages panel still listed the broker: the panel built
  its own list apart from F29's rule. It now reads the same rule.

## The domain: sila-trading.com (31 October, 16:50 UTC, on the owner's word)

The records at Wix point the apex at Render (A 216.24.57.1) and www at the service (CNAME sila-iyj8.onrender.com); Render
verified both and serves them with their certificates, www forwarding to the apex. The sign-in client `sila-app`
accepts the domain beside the onrender address (redirect, web origin, return after signing out); the app's `PUBLIC_URL`
is https://sila-trading.com (the sign-in service's `SILA_PUBLIC_URL` too), applied by redeploying the live version,
`0e1b404`. Seen as the test importer: signed in on the domain and landed on it; a request to the test supplier e-mailed
a link on the domain, which opened there; the test ask withdrawn after. The onrender address still answers; signing in
from it now returns to the domain. **To undo:** `PUBLIC_URL` back to https://sila-iyj8.onrender.com and redeploy; the
client's earlier settings and Wix's earlier records are kept in the session's scratchpad.
