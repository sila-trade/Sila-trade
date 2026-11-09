# Full manual audit: the plan (8 November 2026)

## Where we stand, measured

- **By hand on Test:** about 45 shipment files over the last week (R1 to R22, W1 to W7, Y1 to Y12). The current Test database holds 51 files.
- **Actions:** the product has 189 actions (open a file, send a document, issue an eBL, record a payment, and so on). **135 have been used by hand on Test at least once. 54 never have** (listed below).
- **Automated tests:** on every release they walk every pair of the choices a file opens with, plus more than 40 problem-and-fix situations. They check that nobody is ever stuck and that every instruction comes with a button. **They don't check that the rules match practice, or how the screens read.** Only a person reading, as each party, can judge that.
- **Configurations covered by hand on the current Test:**

  | Choice | Covered by hand | Never by hand |
  |---|---|---|
  | Payment | advance, open account, D/P, D/A, letter of credit, no commercial value | (none missing, but credit and collection only 3 files each) |
  | Bill | paper bill, eBL, sea waybill, air waybill, CMR | house bill from a forwarder, multimodal bill, bulk (charter party), shared container |
  | Post | Shuwaikh, airport, Nuwaiseeb | Shuaiba, Doha, Salmi, Abdali |
  | Incoterms | CIF, CFR, CPT, DAP, DDP, EXW, FOB | FCA, FAS, CIP, DPU |
  | Who clears | the importer's broker, the forwarder, the supplier | the line (door delivery) |

## What "no stone unturned" means: four layers

1. **Practice.** Every rule Sila applies, checked against its source, with a verdict per rule (right, wrong, or a question for you). The sources:
   - **Trade terms:** Incoterms 2020.
   - **Banking:** UCP 600, ISBP 821, eUCP, URC 522.
   - **Carriage:** the Kuwaiti Maritime and Commercial Codes; carriers' practice for bills, telex release, the delivery order and shipping guarantees.
   - **Customs:** the GCC customs law and KGAC's instructions (43/2024 on the invoice, certificate of origin and packing list; valuation; exemptions; GCC origin; first point of entry).
   - **eBL:** the eBL rulebook, MLETR and DCSA.
2. **Paths.** Every action used by hand at least once. Every way a file can go wrong walked by hand, with each way it is put right.
3. **Combinations.** Every value of every choice met by hand at least once. The risky pairs walked by hand: D/A with an eBL, a credit by air, GCC goods by land under DDP, a forwarder clearing under a credit, and so on.
4. **Screens.** At every step, every party's screen read:
   - in English and in Arabic;
   - at phone width;
   - with every e-mail and every PDF.

## The problems and their fixes: the catalogue to walk by hand

✔ = walked by hand already. Everything else is to do.

### Documents

- ✔ Wrong file in a slot (Y8).
- ✔ Corrected version sent (Y1, Y5).
- ✔ Invoice price differs from the proforma (Y1, W5).
- ✔ Packages or weight differ between documents (Y5).
- ✔ Tariff code corrected by the broker (Y1).
- ✔ The importer confirms a price change was agreed (C1).
- ✔ A certificate names a batch that isn't on the packing list (C1).
- ✔ An expired certificate (C1).
- ✔ An origin that differs between documents, and a missing certificate of origin (C1, C3; C3's corrected certificate after the 9 Nov release).
- ✔ The supplier's forwarder sends documents for it, then hands them back (C2).
- ✔ With several suppliers, choosing which one sends a certificate (C2).
- ✔ A field Sila read with low confidence, corrected by its sender (C1).
- ✔ A requested document shared on with others (C1).
- ✔ A document asked of a company not on the file (C1).
- ✔ A document sent late (reminders) (C1).

### Order and parties

- ✔ The supplier declines (Y9).
- ✔ The order changed after acceptance.
- ✔ The broker declines (Y3).
- ✔ A colleague invited and removed (Y10).
- ✔ The broker changed in the middle of a file (P1).
- ✔ The line declines the bill, and the supplier names another (P2).
- ✔ The agent declines the delivery order (P3).
- ✔ The file deleted as it opens (P4).
- ✔ The file cancelled once shipped (P5); with the declaration filed, Close isn't offered; with a live eBL it is refused (R8).
- ✔ The sailing moved (P6); a late arrival is left to the walks (it needs the clock).

### Payment and banks

- ✔ Proforma, then advance payment.
- ✔ Discrepant documents, then a waiver.
- ✔ D/P unpaid, protested and returned (R7).
- ✔ Murabaha (R1).
- ✔ Shipping guarantee (R1, R3).
- ✔ The bank declines to issue the credit, and the importer applies elsewhere (B1, B7).
- ✔ The bank declines a credit amendment (B1).
- ✔ A credit cancelled: asked, sent, refused by the beneficiary, recorded (B1).
- ✔ D/A not accepted (B2).
- ✔ An accepted draft unpaid at maturity (B3).
- ✔ The bank refuses financing (B1).
- ✔ A trust receipt (B6).
- ✔ The seller picks which verified account it is paid to (B2).
- ✔ The importer pays into a different account than the proforma's (B4).
- ✔ Paper originals sent back for correction (B5c).
- ✔ Telex release (B4).
- ✔ An eBL to the shipper's order, endorsed on (B6).

### Customs

- ✔ A question answered with a document (Y11).
- ✔ The price signal (Y11).
- ✔ A question answered without the document (C4a).
- ✔ Customs asks for several documents at once: one document per question today (C4-g, a question for you).
- ✔ The officer takes a "reviewed" mark back (C4a).
- ✔ A duty exemption recorded: PAAF (C4a), KDIPA's investment exemption (C4c).
- ✔ The industrial exemption (C4a).
- ✔ The importer's customs code (C4a; on the filing sheet).
- ✔ A post's own settings: Shuwaikh's notice set, flagged on late files, cleared.
- ✔ The join link made, read and switched off; no ask sent (it would e-mail every head).
- ✔ Prohibited goods stopped before shipping (pork: not pickable).
- ✔ The vehicle age limit (C4b).
- ✔ Anti-dumping duty (C4a).
- ✔ DDP value after the fix (C4c).

### Carriage

- ✔ Paper bill, eBL, air waybill, CMR.
- ✔ House bill from a forwarder (B2).
- ✔ Multimodal bill: by sea to Dammam, by road through Salmi (K1; its form now asks the arrival).
- ✔ Bulk on a chartered vessel: charter party bill, weight certificate, FAS (K2).
- ✔ Shared container under a forwarder's house bill, DPU (K5).
- ✔ Transshipment at Jebel Ali: loaded at Nhava Sheva as the bill states (K4).
- ✔ The posts never used: Doha (K3, from Iran by dhow), Salmi (K1), Abdali (K6, from Iraq); Shuaiba in B2 and K2.
- ✔ The Incoterms never used: FAS (K2), DPU (K1, K5); FCA in B2 and K6, CIP in B4.
- ✔ Door delivery by the line: the line names the broker from its file (K4).

### Accounts

- ✔ Verification rejected, then given again: a6 registered, refused with a reason, the corrected paper uploaded, verified.
- ✔ Closing a company: a6 closed its own account (the signing box now names it as the company's act).
- ✔ Deleting an account: a colleague invited to a6, then deleting her own account.
- ✔ Changing one's own e-mail: sign in again, link to the new address, the old one told.
- ✔ Morning e-mail settings: off, kept after a reload, back on.
- Sila staff adding and switching off a document rule: in the core walks only; on Test a rule reaches every open file of its layer, others' included.
- ✔ A change in the law reviewed: the food authority's news page recorded as no change to the rules.

**Out of scope (switched off in the MVP):** the agencies, what follows the filing, and eBL exchange with other platforms. They make up about a dozen of the 54 unused actions.

## How each run is done

- **One file per run**, opened and worked by each real party on Test:
  - importer;
  - supplier from its link or account;
  - broker;
  - bank;
  - line and agent;
  - customs officer.
- **Every screen read** at each step, English and Arabic, and the e-mails and PDFs.
- **Every finding logged** with the screen it was on. Then:
  - a plain bug is fixed on the work branch with a test that fails without the fix;
  - a design or practice question goes to you, with a screenshot.

## Order of work

1. **Practice review of money and title first:** banks, eBL, paper bills, telex release, shipping guarantee. It's where a mistake costs a user most.
2. **Runs in batches by area,** in this order:
   1. payment and banks;
   2. documents;
   3. order and parties;
   4. customs;
   5. carriage (with the posts and Incoterms never used);
   6. accounts.
3. **After each batch:**
   - the fixes collected;
   - your questions in one list;
   - one release to Test on your word;
   - the changed paths run again.
4. **Last:** the earlier runs' key screens read again on the final build, English and Arabic, on a phone.

**Size:** about 70 runs plus the practice review: several days of continuous work. I report every evening: what was walked, what was fixed, what needs you.
