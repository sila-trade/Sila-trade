# Audit: SF-26-01027 replayed from every seat (13 Oct 2026)

Replayed on hosted as SF-26-01028 (phone screens):
- Al-Kout Seafood Trading Co. W.L.L. (importer) and Sabhan Clearance Co. W.L.L. (broker), registered with their papers and verified.
- Eastern Gulf Seafood Trading Est. (Dammam supplier: link, then an account).
- "Sila Test Bank" (issuing bank: link, then an account with its papers).
- The customs officer's and PAFN's desks, as previews.
- Same goods, terms and documents as SF-26-01027.
- On SF-26-01027 itself: the supplier's and the bank's link pages, read only.

## A. Chronology (the core problem)

Under a letter of credit, the right order is:
1. The importer opens the file and names its bank.
2. The bank issues the credit.
3. The supplier receives the credit, and its request is the credit's documents-required list.
4. The supplier insures and ships.
5. The supplier presents the documents.
6. The bank examines them and honours or refuses.
7. The bank releases the documents to the importer.
8. The importer sends them to the broker and customs.
9. The delivery order comes after arrival.
10. The broker declares.

What Sila does instead:

1. **The supplier is asked for its documents before the credit exists.**
   - The request goes out at opening, at the same time as the bank's.
   - The supplier uploaded its documents and "shipped" (12 Oct) before the bank uploaded the credit.
   - The credit arrived already "Overdue" ("before shipping · 12 Oct (yesterday)").
   - The insurance certificate the credit calls for (110 % CIF) was asked only after the credit came in, i.e. after shipment.
2. **The beneficiary never sees the credit unless the importer sends it by hand.**
   - The supplier's page has no credit on it.
   - Yet it was told "Next, present the documents to the bank: make the set below" while no credit existed.
3. **Sila declares the documents compliant before the bank has examined anything.**
   - The file's "credit" check reads *pass*.
   - "Documents meet the credit's terms" sits in the customs filing package.
   - That is the bank's decision, not Sila's. Customs doesn't need it at all.
4. **A credit counts whatever the issuing bank's state.**
   - On SF-26-01027 the bank is "pending", yet its credit shows *Checked*.
   - In the sandbox the test bank is reachable at any e-mail, so anyone with the link can "issue" a credit.
5. **The delivery order is accepted before arrival.**
   - It was dated 13 Oct; the vessel arrives 15 Oct.
   - Sila's own text says the delivery order is issued after arrival.
6. **The importer is never prompted to send the documents on (manual sending).**
   - After everything came in, the overview only said "Settle with the bank".
   - The Documents tab said "nothing for you to do" while 6 documents waited.
   - Customs got the file 2 days before arrival; the post asks for 5.
7. **The declaration is prepared and filed before the importer has settled with the bank.**
   - On a negotiable bill of lading, the importer holds no title at that point.

## B. Verification and accounts

8. **An optional account forces verification.**
   - The bank lands on "Finish registering" (licence and authority to sign), justified with "an eBL passes only between verified companies" on a sea-waybill file.
   - The supplier's account asks for a registry extract and shows "On hold".
   - Verification should apply only where a file requires it (an eBL, or the producer behind a duty-free origin), never because an account was created.
9. **The sanctions matcher produced a false positive.**
   - "Khalid Al-Qahtani" (the name typed when signing) scored 1.0 against "Qahtan KHALIL" (SDN-34097).
   - The customs desk shows it as "Look closely: possible match with a name on a sanctions list" before Sila's reviewer has looked.
10. **Suppliers nobody asked to verify are still flagged.**
    - The issuer check warns "verification pending".
    - A red or orange "!" sits beside the supplier on the importer's file.
11. **The bank's home is about eBLs, not its credit.**
    - It is titled "Bills of lading" and its first card is "eBLs you hold" for a bank whose work here is a credit.
    - It still asks for "Company papers" after they were given.
    - It doesn't show its own decisions (honoured, released).

## C. Reader and forms

12. **Delivery order:** "Sila doesn't read this kind of document". The number and date had to be typed.
13. **Sea waybill:** the printed "Expected arrival" isn't read, and the form then blocks on it.
14. **Banking licence:**
    - The BIC printed on the licence isn't read.
    - The error "8 or 11 letters and digits" doesn't say the form (bank code, KW, location) or point to the licence.
    - Sign stays grey with no reason at the button.
15. **"Issued by" is marked low confidence on every letterhead paper.** This is noise.
16. **The bank set maker gets the credit wrong.**
    - The credit number isn't filled in.
    - The health certificate the credit calls for is left unticked.
    - Rows say "Usually called for" when the credit is known.
17. **"Through your bank" is asked three times and is only a name.**
    - It appears on the set maker, the present dialog and the request page.
    - The supplier's bank has no role in Sila unless the file is an eBL.

## D. Wrong names, copy and layout

18. **A sea waybill is called a "bill of lading" / "B/L" everywhere:**
    - the send dialog, the set, the checks, key facts and the declaration's sources;
    - the step heading "Loading and the bill of lading";
    - "present the originals on paper" on a waybill;
    - the delivery-order requirement mentions an endorsed original B/L.
19. **The goods title is replaced by the invoice's description.** It shows the Latin name, with the tariff name repeated under it.
20. **The invoice requirement still says "with 12-digit HS codes".**
21. **The declaration sheet:**
    - says "HS codes from the exporter's invoice";
    - lists only the certificate of origin under certificates, without the health certificate;
    - has a stray "·" in the header.
22. **The broker's file contradicts itself.** It says "Every document is in", then "Starts once the importer sends you the documents".
23. **Your broker appointment goes to the bank.**
    - After naming the bank, a second "Send to your bank" dialog offers the broker appointment.
    - On SF-26-01027 your bank received your broker appointment.
24. **"Goods made in" defaults to the supplier's country.** A Saudi supplier silently makes a GCC duty-free claim.
25. **The sandbox has a single "Sila Test Bank".** Every tester's bank gets that name: yours and mine are both "Sila Test Bank".
26. **The PAFN plan is a wall of rules.**
    - "How the plan is set" opens the full If/Then table.
    - The rule that fired, and why, should lead: fish is high-risk food (Res. 6/2023, Art. 1), so visual inspection and lab samples, with the goods held until results (Art. 34, 49).
    - Its wording reads as if customs inspects; the inspection is PAFN's.
27. **Small items:**
    - "Est.." with a double period.
    - "1 days".
    - The "Customs and d…" tab is truncated on phones.
    - Two back arrows on the file.
    - Two titles on the papers page, "Company papers" and "Company papers 4", and the status shown twice.
    - The bank is told "shipments your buyers send you"; a bank has no buyers.
    - "Record" looks like a button but isn't one.
    - A "How it works" essay on the partners page.
    - The appointment's dates are labelled as the licence's.
    - The confirm-e-mail link asks you to sign in again.
