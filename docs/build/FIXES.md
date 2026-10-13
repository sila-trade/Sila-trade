# Fixes to make in one pass

Noted during runs, fixed together later. Each says where it shows, what is wrong, and the fix. Each "Done" says what
was built (12 Oct 2026, in the pass after the owner's letter-of-credit run).

## From the owner's run, 12 Oct 2026 (SF-26-01027, sea waybill, letter of credit)

1. **The supplier's bank card on its link.**
   - Where: the supplier's request link, on a file paid by letter of credit or collection ("Your bank · The bank your credit nominates to take the documents · Pick your bank · Name this bank").
   - Wrong: it sits at the top of the page, above the documents, and reads as a required step. It isn't one: naming the seller's bank only records that the documents are presented through it. With an eBL, it also lets the bill be endorsed to that bank. Under a sea waybill nothing passes to that bank in Sila.
   - Fix: show it only where it does something. With an eBL, at the endorsement. Otherwise, as an optional line at the presentation step ("Present through your bank"). Plain wording: "The bank you present the documents through".
   - Done: the card is gone. "Present through your bank (optional)" is one line beside an eBL (the bill's row, the line's issuing card, and before the supplier endorses it on), with the bank the credit is available with first. Without an eBL it is one optional field when the supplier makes its set for the bank ("The bank you present the documents through"), pre-filled from the credit.

2. **Two setup cards on the supplier's link.**
   - Where: the supplier's request link, "Verify your company" (registry extract, signatory, bank account) and "Work from an account (optional)".
   - Wrong: they read as two registrations.
   - Fix: one card.
     - Verification stays: Sila needs it for every supplier, and banks and eBLs rely on it.
     - The account is offered only once verification is in, as one line.
     - Where the eBL requires registration, one flow: register and verify together, nothing asked twice.
   - Owner's view: verification is the redundant one. My view: the account card is the redundant one. To settle when we do the pass.
   - Done: one card. Verification comes first; once it is given, the account is one optional line at the foot of the same card. Where the eBL requires it, the register card stays alone and verification follows in the account. My view stands as noted; if the owner still wants verification dropped for suppliers, that is a separate decision (it backs the supplier checks, the bank account and the eBL).

3. **The letter of credit form doesn't take "available with".**
   - Where: the credit's form (the bank's link, or the importer adding it).
   - Wrong: the credit names the bank it is available with (for example "Saudi National Bank, by negotiation"). Sila doesn't capture it, so the supplier is asked to name the bank its credit nominates, though the credit already says.
   - Fix: add "Available with" to the form, and offer that bank first in the supplier's pick.
   - Done: "Available with" on the credit's form, read by Autofill ("Any bank" when freely available), shown in the bank set, and the bank it names comes first in the supplier's pick.

4. **When the file reaches customs and the agencies.** To be thought through and settled before it's built.
   - What happens now:
     - The importer consents at opening (ticked by default). With a broker on the file, Sila sends it on the spot (`shareOpened`).
     - The post's officers get "New file sent in", and every agency the goods concern gets "New file for you", by e-mail.
     - All this before any document, before the supplier's invoice confirms the goods (the codes are still the importer's), and before any dates.
     - On SF-26-01027 every seat was told with nothing to look at.
   - Why it's wrong:
     - An officer opens an empty file. A desk that e-mails for nothing gets ignored.
     - An agency can be told about goods that turn out not to be its own once the invoice comes in, and it never hears they aren't.
     - A file cancelled before any document should never have reached a government desk.
     - It also sends more than they need (research/22: "only what they need or ask for").
   - What a solid rule has to settle:
     - **Consent and delivery are two things.** The importer's consent (or the broker's appointment) is recorded at opening, as now. Nothing reaches an authority until there is something for it to use.
     - **Customs:** the file reaches the post when the supplier's invoice is in and sent to customs (the goods and value are then the supplier's, not stand-ins). Possibly also the transport document, since its arrival date opens the post's pre-arrival window. One notice, then nothing more per document.
     - **Each agency:** when the invoice confirms goods that are its own and the first document it uses is sent to it (the health certificate for PAFN; the inspection report for PAI, or the invoice without one). Goods the invoice drops before then: the agency never hears. After: it hears they're no longer its own.
     - **Timing against arrival:** early enough for review before arrival, which is the point of pre-arrival screening. Each post's notice setting (days before arrival) decides when the officers' e-mail goes; the desk lists the file as soon as it qualifies.
     - **Automatic sending:** with the importer's automatic sending on, the same triggers apply as documents come in.
     - **Questions:** customs and the agencies can ask only once the file has reached them, as now.
   - Then: the customs desk and agency desk list only files that reached them, and the live runs check the notice comes with the first real document, not at opening.
   - Done, as proposed: consent is recorded at opening and tells nobody. Customs and the agencies get nothing until the supplier's invoice is in; the first documents sent to customs, or to an agency, are when the file reaches it, with one notice and none per later document. Customs' e-mail goes at once only when the goods arrive within the post's notice window; otherwise the notice waits for the officers' daily e-mail. An agency the invoice drops before then never hears; one it drops after hears once and the file leaves its desk. The desks, look-up, questions, the monthly brief and the server's seat queries read "reached", not "consented" (migration 0027 marks files already sent).

5. **The bank gets two e-mails for one step.**
   - Where: the bank named for the credit. At 21:54 Sila Test Bank got "Vas & co names you as its bank for the letter of credit" and "Vas & co asks you for the letter of credit", the same minute, for the same act.
   - Fix: one e-mail. Naming the bank and asking it for the credit happen together.
   - Done: naming the bank no longer e-mails it, and a bank on its link gets no notice for being named at all; the one e-mail is the request for the credit (with the supplier's proforma invoice), or the first documents sent.

## From the live runs of the same day

6. **A request the importer holds says "From you".**
   - Where: the importer's step list, on a row an agency asked for ("Asked by the Public Authority for Food and Nutrition (PAFN) · From you · due …").
   - Wrong: the importer decides who sends it; "From you" suggests it must produce it.
   - Fix: name who issues it ("Issued by Al-Safi Meat Processing Co."). The buttons already offer asking them, submitting it yourself, or answering without it.
   - Done: "Issued by Al-Safi Meat Processing Co." on the row, in the step list and the client view.

7. **Arabic of the new request notices.**
   - Where: the importer's notice when an agency asks for documents, and the supplier's e-mail when the importer passes it on.
   - Wrong: "اطلب ذلك من …" and "ردّ بدلاً منه" are literal.
   - Fix: include them in the Arabic pass (#237).
   - Done: "المهلة حتى …، يمكنكم من الملف طلبه من …، أو الرد دونه" and "الطلب من …، والمهلة حتى …".

8. **Re-exported goods' certificate of origin.**
   - Where: origin checks, on a file whose goods leave from a GCC state but originate elsewhere (US salmon from Dammam).
   - To check: the certificate is issued in Saudi Arabia, origin United States of America. Sila must not read it as a GCC origin claim, and must not ask for a GCC certificate.
   - Fix if the run shows otherwise.
   - Checked: origin goes by the goods' country, not where they leave from. Spanish salmon from Dammam with the Dammam chamber's certificate: no GCC certificate asked, no duty-free claim, the origin check passes ("Spain on the file, the invoice and the certificate; shipped from Saudi Arabia"). Kept as a server test (test/reach.test.ts).

9. **Demo tests out of date.**
   - Where: `web/tests/e2e` sheet, agency, stake, origin.
   - Fix: bring them up to the current screens. Open since the agency screens' redesign.
10. **Runs still to finish on the new code.**
   - The meat live run after its three fixes.
   - The eBL, eBL with credit and empty-database live runs.
   - The weekly A–Z scenario (2-rice and 5-breakers steps changed).
