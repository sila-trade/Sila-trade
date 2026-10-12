# Fixes to make in one pass

Noted during runs, fixed together later. Each says where it shows, what is wrong, and the fix.

## From the owner's run, 12 Oct 2026 (SF-26-01027, sea waybill, letter of credit)

1. **The supplier's bank card on its link.**
   - Where: the supplier's request link, on a file paid by letter of credit or collection ("Your bank · The bank your credit nominates to take the documents · Pick your bank · Name this bank").
   - Wrong: it sits at the top of the page, above the documents, and reads as a required step. It isn't one: naming the seller's bank only records that the documents are presented through it. With an eBL, it also lets the bill be endorsed to that bank. Under a sea waybill nothing passes to that bank in Sila.
   - Fix: show it only where it does something. With an eBL, at the endorsement. Otherwise, as an optional line at the presentation step ("Present through your bank"). Plain wording: "The bank you present the documents through".
2. **Two setup cards on the supplier's link.**
   - Where: the supplier's request link, "Verify your company" (registry extract, signatory, bank account) and "Work from an account (optional)".
   - Wrong: they read as two registrations.
   - Fix: one card.
     - Verification stays: Sila needs it for every supplier, and banks and eBLs rely on it.
     - The account is offered only once verification is in, as one line.
     - Where the eBL requires registration, one flow: register and verify together, nothing asked twice.
   - Owner's view: verification is the redundant one. My view: the account card is the redundant one. To settle when we do the pass.
3. **The letter of credit form doesn't take "available with".**
   - Where: the credit's form (the bank's link, or the importer adding it).
   - Wrong: the credit names the bank it is available with (for example "Saudi National Bank, by negotiation"). Sila doesn't capture it, so the supplier is asked to name the bank its credit nominates, though the credit already says.
   - Fix: add "Available with" to the form, and offer that bank first in the supplier's pick.

## From the live runs of the same day

4. **A request the importer holds says "From you".**
   - Where: the importer's step list, on a row an agency asked for ("Asked by the Public Authority for Food and Nutrition (PAFN) · From you · due …").
   - Wrong: the importer decides who sends it; "From you" suggests it must produce it.
   - Fix: name who issues it ("Issued by Al-Safi Meat Processing Co."). The buttons already offer asking them, submitting it yourself, or answering without it.
5. **Arabic of the new request notices.**
   - Where: the importer's notice when an agency asks for documents, and the supplier's e-mail when the importer passes it on.
   - Wrong: "اطلب ذلك من …" and "ردّ بدلاً منه" are literal.
   - Fix: include them in the Arabic pass (#237).
6. **Re-exported goods' certificate of origin.**
   - Where: origin checks, on a file whose goods leave from a GCC state but originate elsewhere (US salmon from Dammam).
   - To check: the certificate is issued in Saudi Arabia, origin United States of America. Sila must not read it as a GCC origin claim, and must not ask for a GCC certificate.
   - Fix if the run shows otherwise.
7. **Demo tests out of date.**
   - Where: `web/tests/e2e` sheet, agency, stake, origin.
   - Fix: bring them up to the current screens. Open since the agency screens' redesign.
8. **Runs still to finish on the new code.**
   - The meat live run after its three fixes.
   - The eBL, eBL with credit and empty-database live runs.
   - The weekly A–Z scenario (2-rice and 5-breakers steps changed).
