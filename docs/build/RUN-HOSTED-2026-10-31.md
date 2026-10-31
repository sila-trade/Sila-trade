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
