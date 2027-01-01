# A to Z audit run 2: work plan

From the owner's answers in the audit artifact (1 January 2027), every card and question, all rounds, plus the 47
items removed from the artifact as already known. Each fix is made at the rule that produces the defect, with a guard
that holds the rule over every case; no example tests. Card ids are the audit's (t1-01 …).

## Decisions that change earlier rules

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

## Open: one point for the owner

- t3-04 / R6, clearance left to the supplier. The R6 comment: the supplier sends the link, the broker accepts or
  declines, the importer's choice does not matter once it left clearance to the supplier. The later "Fix it" on t3-04
  took my card, which also had the importer's brokers first and the importer told. Proposed, per R6: the supplier names
  the broker (by link if off Sila); the broker accepts or declines; if it has not registered within 3 working days, the
  supplier is told and names another; no "importer's brokers first". The importer only signs the broker's authorization,
  because customs takes it from the goods owner (GCC Common Customs Law Arts. 110-111).

## Work, in order

### 1. Money and accounts
- R1: payment and top-up for every team member (t2-04, t1-11).
- One reader for typed amounts and codes: Arabic digits accepted, more than 3 decimals refused with the reason (t2-11,
  t2-10).
- Receipts and the payment e-mail with the seller's details: Arkan Labs AI Ltd, DIFC, CL15290, no TRN (t2-09, Q7).
- One source for the price, used by the site and the app (t1-15); no "free for brokers" left (t1-02, t4-19 stands).
- Tap page shows Sila and "Shipment file fee SF-…" (t2-15); the note says 5 free files (t2-21).
- R2: one e-mail per company; the confirmation e-mail names the company; an old link says it was replaced (t1-22).

### 2. Brokers and clearance
- Appointment per shipment: signed on the file, accepted on the file, ended on that file only; the confirmation names
  the files it touches (t2-06).
- Each broker keeps its own record of an off-Sila client; once the client registers it sees all its brokers' files and
  its own verified details apply to all (t2-02, Q2).
- After an authorization ends, the broker keeps read-only access to the files it worked (t2-03, Q3).
- Clearance by the supplier, per the open point above (t3-04, t3-19, R6).
- The importer's consent to customs survives a broker declining (t3-01).
- Record client asks the registered address from the same company facts as registration (t5-23); its field checks give
  the reason (t2-17); the importer's customs code shown and correctable (t2-16); one name per identifier and per document
  (t2-18, t2-19, t5-24).
- Home for an importer with nothing yet: "Start a shipment" and "Appoint a broker" (t1-30).

### 3. Steps and flow
- Who does each step comes from the Incoterm and the roles, never from who has an open act (t3-10, t3-17).
- The lead step and the list in the same order, by date, for every party (t3-09).
- Words follow the payment terms, not whether the bank is on Sila (t3-06).
- Delivery against a bank guarantee: no original bill of lading asked; after surrender, "Return the guarantee to the
  bank" (t3-07, t3-08).
- Send documents, decision 8 (t3-03).
- Every screen updates on any change to the file (t4-23).
- A cancelled file collapses to one line and asks for nothing (t2-13).
- "Released by customs" only when customs released; otherwise who recorded it (t3-02).
- PAFN pre-shipment steps under their own step (t7-07); held presentation wording (t4-04); the wizard's lead wording
  (t4-11); the certificate-of-origin condition written once (t3-20); border posts by country of dispatch (t5-07);
  producer field on the supplier's invoice form (t5-08); agent label by the transport document chosen (t3-16); the
  airline's agent issues the delivery order after arrival (t5-04).

### 4. Banks
- Decision 7: the credit-terms rows go. This also ends t4-01 (goods words), t4-02 (quantity) and t4-06 (amendment
  instead of invoice correction), which were rows of that check.
- Decision 4: nothing drawn across files (t4-15).
- "Keep holding" shown as holding, not as new terms (t4-03).
- The bank gets an amendment request as a decision to take: "Decide on the amendment: issue or refuse" (t4-09, t4-10).
- Collection instruction asks whether charges may be waived, as for interest (t4-12).
- The broker's request closes when a collection's documents go back (t4-13); amount hint by document (t4-14); the
  importer and the bank see the same fact on held documents (t4-16); HS code on every line of the credit application
  (t4-17); issue and amendment dates kept apart (t4-07).

### 5. Notices and e-mails
- Suppliers by link: one e-mail a day listing their files; find everything else that sends per file (t8-04, Q5).
- One event over many files: one line with a link to the list (t8-05).
- One rule for each notice's link and recipients, checked over every notice kind (t3-05); the e-mail names who actually
  sent the document (t4-18); no document requests before the order is accepted (t7-10).
- Resend the signing code (t2-01); resend the confirmation link on Test (t2-12).
- Terms banner for someone who never accepted; /accept shows the terms (t1-12); the refusal reason and the internal note
  apart (t1-20); the invitation subject like every other (t2-20); no double full stop after "Ltd." (t1-18).
- EMAILS.html built from the templates (t4-22).

### 6. Verification and access
- The review card and the approval read one screening result (t1-01).
- PEP: in office now or in the last 5 years, and alive; nothing more (t1-04).
- The checked signature authentication shows its result (t1-24); search finds a review by its number (t1-26); the
  issuing body filled from the paper type (t1-27); 10 reviews per page (t8-10).
- The Arabic name changes only with a paper (t1-03); chamber membership not asked (t1-09); the statement of legal
  address asked per KGAC 28/2020 (t1-10); one initials rule (t1-13); one password rule on screen and server, new not
  equal to old (t1-14); disposable-mail list with source and date (t1-25); licence number as printed (t3-15).
- Each screen gets only the names of companies it picks from, not their e-mails or numbers (t5-05); reading messages on
  another's file refused (t5-26); an agency officer whose desk is not open is told so (t8-08); an officer accepts the
  terms for themselves (t7-09).

### 7. Legal corpus and rules
- Full measure-by-measure comparison with the GCC's published list, every missing one added with source and dates, and
  a written list of every other gap (t6-02).
- Measures take their tariff lines from their own wording, and a check over every measure finds any line missed
  (t6-03).
- Each agency's requirement applies only to the goods its law covers, not to every line with its mark; swept over all
  agencies and codes (t6-06, t7-06).
- The tariff source says what was read; re-read every capped search (t6-05). Customs' Arabic names kept exactly
  (t6-07, t6-08); Arabic goods names from the tariff (t3-13, t5-25).
- Every source current and citeable, each act its own working link, a periodic check (not per release) (t6-12); an
  official-source field on every text (t6-10); cited acts stored (t6-11).
- Holidays re-checked against one official source, each citing its decision (t6-13).
- The producer rate by decision 5 (t7-05); customs sees the same first-import samples as trade (t7-01); one
  department's plan never becomes the file's (t7-02); the agencies on each line reconciled (t6-04); Test's measure data
  reloaded (t6-01).

### 8. Customs tools
- The green shield only on a document its issuer sent on Sila; the uploader stays named (t7-03).

### 9. Arabic and public text
- A company is feminine in Arabic everywhere (t1-17); decision 3 (t2-14); ordinary digits, no brackets, the noun agrees
  with the number (t1-29); every count through the plural rule (t8-13); each exception said once (t5-15); Arabic goods
  name in the price sentence (t5-16); Arabic joined in the PDF record (t5-03); broker registration words split by kind
  (t1-28).
- The Arabic legal pages show the address (t1-05); site claims checked against what is built: no "verified by number",
  no "AI", no "authorised signatory signs every document" (t1-07, t1-08, t1-32).
- Each PDF problem named once (t8-12); an unsupported upload refused in Sila's words (t8-11); one time rule, Kuwait time
  labelled (t3-11).

### 10. Scale
- Lists served from the server a page at a time, before launch (t8-02, Q6).
- Broker desk: each file's status worked out once (t8-01); each company's uploads read separately (t8-03); the
  declaration's lines a page at a time, problems first (t8-09).

### 11. Prove and ship
- Local checks of what each part touches; push with commit 3ecc0d7; change run; promote; release run; deploy to Test;
  RELEASES.md.
- Delete the audit's test companies on Test (Q8). Then film every window once the baseline is right.

## Not doing
- Not a defect: t1-06, t1-19, t1-21, t2-22, t3-18, t5-09, t5-18, t5-20, t7-08, t8-07, t8-15; t2-07 and t4-19 are by
  earlier decisions.
- Later: t4-05 (reader), Q1 and t1-06 (Test memory upgrade).
- To check, not yet a Sila fix: t2-05 (KNET on Test fails at once: Tap's test setup).
