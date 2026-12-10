# The owner's answers to the audit (from 6 December 2026)

Every answer the owner gives, in the order given, with the finding and decision ids it settles. Nothing is fixed
until every question is answered (the owner: "We have to go through all issues then only after all is answered start
addressing them"). Questions go in batches of 10.

## Round 0: the owner's replies to the summary

1. SEC-A001 (MFA): the owner asked what it is and why it would be forced ("I mean we make it optional, why force
   it?"). Explained; decision in batch 1, Q1.
2. SEC-A002, SEC-A003, PST-012 (API keys): **fix.**
3. SEC-A005 (the app's database login owns its audit guards): the owner asked whether it is only the temporary host.
   Explained: it is the app's database setup, the same on any host; decision in batch 1 (recorded as fix with the
   Kuwait setup unless the owner says otherwise).
4. SEC-A011, OD-35 (hosting in Frankfurt): **temporary host; the move to Kuwait comes later.** Not a fix now; stays
   the gate before real companies' data.
5. LKW-006, PST-010 (bans in force not loaded): the owner asked why. Explained (never curated from the November
   research and customs' list; nothing on Test either). **Fix** (R1).
6. CR9-001, W1-002 (a lift ends the whole ban): **fix.** Solution given: a lift names its codes and countries and
   ends only those; the rest of the ban stays in force; lifts are matched to bans in the same load, in date order.
7. DOC-001 (a correction after filing changes the sheet): **"after filing nothing should be able to change."**
   Details in batch 1, Q2 and Q3.
8. CR7-003 (the package differs from the sheet): the owner asked why. Explained (the package lists the whole first
   invoice while its duty columns come from the shipped part; and shows "0% GCC" without checking the claim). **Fix.**
9. SCR-013 ("End" ends the broker's appointment on one press): the owner asked whether it is wrong. Explained (it
   ends the broker on every open file and resets prepared declarations, with no confirmation; the broker's own side
   asks first). Recorded as **fix** (a confirming dialog naming the effect) unless the owner says otherwise.
10. CR10-001 (the B/L form's decimals): **fix.**
11. ACT-001, OD-10 (a credit uploaded by the broker or importer counts): the owner: "banks verify letters anyway ...
    This way we detach dependency on bank being registered." **Kept by design.** Guards in batch 1, Q4.
12. ACT-002, OD-11 (the importer records its bank's decline of financing): the owner asked why it is bad. Explained;
    batch 1, Q5.
13. WRD-001, OD-36 (no legal entity): **the company isn't incorporated yet; the terms name it once it is.** A gate
    before launch, not a fix now.
14. WRD-002, OD-26 (anchoring to a public chain): **"we do it later."** What the site says meanwhile: batch 1, Q6.
15. WRD-003 (MFA in the privacy policy): with batch 1, Q1 and Q6.

## Round 0, the owner's follow-ups

1. MFA: optional ("2FA is optional").
2. Bans and the lift fix: agreed.
3. Declaration (DOC-001, CR7-003): ok.
4. SCR-013: the owner asked for the fix. Proposed: pressing "End" opens one confirmation naming the open files the
   broker is on and what happens to them; nothing else. (Answer in batch 2 if the owner objects; else recorded.)
5. ACT-001, OD-10: **if the bank submitted the credit, the bank's is the one used; where the bank didn't, the one the
   other party submitted is used.**

## Batch 1 (sent 6 December): answers

1. SEC-A001, WRD-003: **MFA optional for everyone; the privacy policy reworded.**
2. DOC-001: **a correction after approval and before filing sends the declaration back to draft and tells the
   broker.** (The owner: it should be extremely rare.)
3. DOC-001: **after filing, nothing on the file changes.** The broker's written request to customs is not Sila's: no
   record of it in Sila.
4. ACT-001: **no "copy added by" label.** If the bank uploaded the credit, the bank's is the version used.
5. ACT-002, OD-11: **the importer's record of its bank's decline is not needed and sends no notices:** the importer
   names another bank. ("Stop spamming with stupid notices.") Applies as a rule: no notice without a purpose.
6. WRD-002, 003, 005, 012, 037, OD-43, OD-44: **no site changes now;** the site is set when the product launches.
7. HLD-001, OD-07: the owner didn't understand: re-asked plainly in batch 2, Q1.
8. LKW-008, PST-011, OD-08: **no filing number demanded to record the release.** (Customs' release reference stays
   optional, D302.)
9. OD-01, OD-06: re-asked plainly in batch 2, Q2.
10. OD-04, OD-05: re-asked plainly in batch 2, Q3.

## Batch 2 (sent 6 December): answers

0. SCR-013: no objection to the proposed fix: **"End" opens one confirmation naming the broker's open files and what
   happens to them.**
1. HLD-001, OD-07: **a ban that comes after approval: filing is allowed, the ban flagged to the broker.** (Release
   recorded the same way.)
2. OD-01, OD-06: the owner: the delivery order comes after arrival and the broker's approval after it. **Confirmed by
   the form: box 5 of the developed declaration (Instruction 19/2024) is the delivery order. Both holds stay** (land
   files, which have no delivery order, are untouched). The audit's recommendation was wrong.
3. OD-04, OD-05: the owner asked for a proposal from the workflow, not a question. Proposal in batch 3, Q1.
4. OD-09: **any party on a shipment may be asked for a document at any time.**
5. OD-12, ACT-005: **Kuwait requires a licensed broker: no self-declaring.** ACT-005 closed.
6. OD-17, SCN-001: the owner asked for a solution from practice. Proposal in batch 3, Q2.
7. OD-18, RUN-002: **a company may close its account while declarations wait to be filed.**
8. OD-31, OD-32, FUN-001, FUN-002: **no exports and no creating invoices or other documents in Sila: cut from the
   roadmap.**
9. OD-46, INT-001: re-asked plainly in batch 3, Q3.
10. OD-47, PST-001: re-asked plainly in batch 3, Q4.

## Batch 3 (sent 6 December): answers

1. OD-04, OD-05 (what stops approval): **agreed as proposed.** Stops: a full ban; an empty box the declaration needs
   (invoice number, transport document number, delivery order number, each line's code, origin, quantity, value,
   weights); a document whose figures are on the sheet out for correction. Warns only: a certificate or permit not in
   yet, a failing check that isn't a ban, originals still at the bank. (The owner: it also lines Sila up for its own
   declarations later.)
2. OD-17, SCN-001 (closing after the goods sailed): **agreed** (close refused once the transport document is issued;
   the file ends when cleared, or when the seller takes the goods elsewhere). The owner: nuanced; the logic is to be
   worked through thoroughly when it is built.
3. OD-46, INT-001: **not a question for the owner; decided from practice:** sea rules by air or road are accepted
   everywhere, consistently, and treated like FCA, CPT, CIP for who pays freight and insurance.
4. OD-47, PST-001: **decided:** Sila holds Kuwait's official public holidays and counts them as closed days for
   banks' and agencies' deadlines.
5. OD-27 and the reader: **no AI reader. Sila reads documents by OCR and fixed rules only; the AI provider stays off
   for good** (the owner: AI invents answers). Switches at launch otherwise as proposed: antivirus, the law watcher and
   screening on. **Agencies: start building their architecture now** (the owner), not later: a release of its own.
6. OD-13: **agreed:** the seller consents once, when it accepts the credit, and Sila presents under that consent.
7. OD-15: **two different things:** a party asking for or sending a document to another party (allowed, the
   8 November rule); and the documents the file needs, submitted to the file, which keep their visibility rules (the
   credit isn't shown to the broker or carrier by default).
8. OD-16: **yes:** Sila's removal of a company leaves arrived or declared files open for the broker to finish.
9. OD-48 (EXW with a credit or collection): **decided from practice, not the owner's:** the transport document is
   asked of whoever books the carriage (the importer's forwarder), and the credit's draft doesn't ask the seller for
   it.
10. OD-52: **decided:** the credit application's draft lists every document the file needs from the supplier; the
    bank decides what the credit calls for.

Rule for the rest (the owner): what law or practice settles is decided by the audit and recorded, not asked. Only real
business choices go to the owner.

## Decided by the audit from law, practice or the owner's rules (not asked)

Each can be overturned by the owner; until then it is the plan.

1. OD-02: release recorded only after arrival (D302) stands. OD-03: one credit amendment at a time stays (practice).
2. OD-14: D307 stands (no examination day shown, no "late" mark); the dead `examineBy` removed.
3. OD-19: no notice when a file moves post; the new post's desk shows it (no notice without a purpose).
4. OD-20: an account e-mail that may not have gone out: the person sees "we couldn't confirm the e-mail was sent:
   send it again" on screen, and it is counted on the health page.
5. OD-21: staff permissions read in `policy.ts` like every other rule (no behaviour change).
6. OD-24: help on at launch. OD-25: eBL exchange with other platforms off until a carrier or platform agrees a pilot,
   behind a server setting. OD-28, 29, 30: antivirus, the law watcher and screening on (batch 3).
7. OD-33: records and reports across files in the first product (the broker's register of transactions is law, CCL
   Art. 115).
8. OD-37, 38, 39: licences, liability insurance, governing law and the data processing agreement: launch gates with
   the incorporation (OD-36), for counsel. OD-40: a straight eBL prints "non-negotiable" prominently (Maritime
   Commercial Law Art. 178(4)), for counsel to confirm.
9. OD-43, 44, 45: the site, the decks and the film are set at launch (batch 1).
10. OD-49: an "Institute Cargo Clauses" field (A, B, C, other), read and compared with Incoterms A5. OD-50: interest
    and case-of-need as fields (URC 522 Arts. 20, 21, 25). OD-51: the seller's bank as text stands; the instruction
    states URC 522 (INT-008). OD-53: nothing ticked on the bank's form until the importer marks it (principle 7).
11. OD-54: the open-account eBL endorsed with the seller's documents at shipment; blank and bearer endorsement later.
    OD-55: the supplier sends late originals in a second sending (practice). OD-57: a second batch's certificate of
    analysis joins the first.
12. OD-56: the importer and its broker see PAFN's sampling line (they act on it).
13. OD-58, OD-81: wait on the research brief (T30, T36). OD-59: halal attestation not asked, stands. OD-62: AGT-001
    fixed (no inspection report shown missing for KUCAS Group III), a broker to confirm.
14. OD-60: the sports-exhaust bar narrowed to car lines (the resolution's text). OD-61: T7 (PAFN's risk classes marked
    official) and T9 (Jordan's electronic certificates of origin) built: both are law.
15. OD-64: one sans family, Inter with tabular figures for numbers (CLAUDE.md). OD-65: PDFs embed Inter and IBM Plex
    Sans Arabic, bilingual, Arabic first on customs' copies. OD-66: date fields write the day as Sila does. OD-67:
    the step bars stay (labelled, dated). OD-68: the palette raised to WCAG AA contrast. OD-70: the Suggestions pill
    stays visible but never covers content (space kept for it). OD-71: goods titles stay (owner, 15 November). OD-72:
    stays (D461).
16. OD-73: trade records 10 years after the file closes; personal data in the command log and signature metadata
    5 years, then erased by destroying its key; mail 12 months; the privacy notice says the same (counsel to confirm
    the periods against the Commercial Code and Law 106/2013).
17. OD-74: one deadline, the earlier: the bill due by customs' day. OD-75: a flag "dated after it was sent". OD-76:
    the origin check reads the file's answer; the sheet reads Arab claims too; the duty after T19. OD-77: the ship's
    agent from the bill, then the delivery order. OD-78: a supplier's link takes an authority to sign. OD-79: master
    and house air waybill both on the sheet. OD-80: bagged cargo on a chartered vessel declares its packages.
    OD-82: the repairer's invoice and the export declaration asked on repair returns. OD-83: the courier and tracking
    number shown on the broker's sheet (no extra ask).
18. OD-84: the V-items as recommended there. OD-87: screening matches short Arab names and Arabic script. OD-88:
    IATA airline codes accepted. OD-89: the agency desk keeps its "Arrived" tab (agencies act at the border). OD-90:
    the console 401 fixed.

## Batch 4 (sent 6 December): answers

1. OD-23 (after filing): **kept as it is (off) in the deployed version; revisited after the baseline is consolidated.**
   (Explained: after filing, the channel, inspection, duty payment, the agencies' release, customs' release and the
   gate-out all happen in customs', the agencies' and the port's systems; Sila ends when the importer marks the goods
   released.)
2. OD-34 (credits paid later, split payments): the owner didn't understand; re-asked plainly in batch 5.
3. OD-41 (Sila filing declarations itself): **not now.**
4. OD-42 (pricing): **importers pay.** When and how: researched (batch 5, Q2).
5. OD-63 (clickable words): the owner doubts it is elegant or top-level professional; asked for an example and the
   lead's view (given in batch 5, Q3).
6. OD-69 (explainer boxes): they are "How it works" on Partners and broker, and "What people can do" on Team
   (research/19 D5). Re-asked in batch 5.
7. OD-86 (Omar's waiting items): **settled from his handover PDF:** they wait on the owner for "who records the
   filing; hosting and proxy settings; the audit log's tamper evidence" (PRC-09, SEC-04, SEC-05, ARC-02 to ARC-10,
   PLN-02, LWG-01) and "site wording, pricing, the 2027 declaring plan, the legal entity in the terms" (PLN-05 to
   PLN-09). All answered in batches 1 to 4 (no filing number demanded; hosting temporary; the audit guards fixed;
   site at launch; no declaring now; legal entity at incorporation; pricing in batch 5).
8. OD-33 (assigning files to clerks and billing clients): the owner didn't understand; re-asked in batch 5.

## Batch 5 (sent 6 December): answers

1. OD-34, INT-003: **credits paid later (deferred payment, acceptance) are added; to be thought through properly when
   built. D170 stands for deposits** (part payments run as advance).
2. OD-42 (how importers pay): **per shipment, like CargoX in Egypt** (a fee once per filing, paid from prepaid units;
   CargoX charges its ACI fee once per ACID however often the filing is amended). **Two ways to pay: a top-up balance
   on the company's profile, or a one-off card or KNET payment when the shipment is set up.** Charged once per file at
   set-up. (Gateway: a CBK-licensed one such as Tap or MyFatoorah; needs the incorporation and a Kuwaiti bank account;
   KNET has no automatic charges, so the top-up and the one-off payment fit it; the CBK forbids passing the payment fee
   to the customer.) Note: `research/05_NORTH_STAR.md` §4 (a fee inside the broker's fee, stage 2) and
   `research/09_FINANCIAL_POTENTIAL.md` are older and to be brought in line.
3. OD-63: **no clickable words. Every act is a button (one filled button for the main act, outlined for the others);
   plain links only for opening, viewing and light edits; anything that ends, removes or cancels asks to confirm.**
4. OD-69: **the explainer boxes become a helper: tailored to each party, at each step of the workflow** (with OD-24,
   help in the product).
5. OD-33: **assigning files to clerks and billing clients through Sila: later.**

## Batch 6 (6 December): answers

1. The price per file: the owner asked what CargoX's Egypt fee is based on and includes. Answered (batch 7, Q1).
2. **The first 3 files are free for a new importer.**
3. **No refund** when a file is closed before the supplier accepts.

## Batch 7 (6 December): answers

1. OD-42: **KD 25 per shipment file** (the first 3 free, no refund).
2. The owner proposed Stripe. Checked (December 2026): Stripe signs up businesses in the UAE only in the Gulf, not
   Kuwait, and takes no KNET (cards, Apple Pay, Google Pay only); a Kuwaiti company would need a UAE entity, and its
   KNET payers would be left out. Proposed instead: a gateway licensed by the Central Bank of Kuwait (Tap: KNET, cards,
   Apple Pay, published rates, an API like Stripe's). Owner's answer pending.
3. **The payment gateway: the best Kuwaiti one** (the owner). Chosen: **Tap Payments** (licensed by the Central Bank
   of Kuwait as a large e-payment provider; KNET, cards, Apple Pay; published rates; the fullest API, SDKs and test
   environment of the Kuwaiti gateways; GCC-wide). Built behind one payment adapter, so another licensed gateway can
   replace it.

All questions from the audit are answered (6 December). Next: the roadmap rewritten to these answers, for the owner's
review before any fix starts.

## 8 December: answers

1. DOC-011 (what Sila read with low confidence): "You read the document, you fill the boxes. If you're unsure, you
   leave the box empty and flag it, so the person inputs the details. We don't autofill and send. We autofill and let
   the person see." Done: a field read below the threshold is left empty and flagged on the sender's form; the review
   after signing (its command, its seeded rows, its screens) is removed.
2. The four statements on the site and legal pages (WRD-002, WRD-003, WRD-037, WRD-026): **left as they are** for now.

## 9 December: answers

1. SCN-003 (arrived goods that can't be cleared): Sila doesn't record customs' decisions ("They still communicate with
   broker"), but the file must end. **The ordinary close, nothing added:** before filing, the importer closes the file
   even after the goods arrived; after filing, the broker or the importer closes it, and it reads "Closed, not cleared
   by customs". What becomes of the goods isn't recorded. The half-built re-export and destruction record is removed.
2. Another session working on the code: **no.** Helpers (agents): **no.** One read-only try at customs' site: **yes**
   (made; refused, REMAINING.md step 2.3). The chat export as a link: **no.**
3. Fawaz's texts: "you have his research in our repo": the summaries are there, not the source PDFs (REMAINING.md 2.3).
4. GCC measures Kuwait hasn't instructed: "investigate, this is practice": found and decided, REMAINING.md 2.5.
5. Step 4: "check out in Mihak repo the reader research": placed under DOC-012 (REMAINING.md step 4).

## 10 December: answers

1. OD-42, the fee: **KD 10 per shipment file** to start (the first 3 free, no refund), in place of KD 25 (batch 7).
2. Payments: **a simulation** until Tap's merchant account is open ("I want a simulation"): on Test, with KD 10.
