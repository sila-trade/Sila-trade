# Owner decisions

Completion audit, 6 December 2026 (agent CONS). Every question here is the owner's to decide: the groups found the law,
a rulebook or practice against a decision already taken (PROMPT §3 rule 11), or found no decision at all. Nothing here
is to be fixed before the owner's word. Each item keeps the ids of what it merges (finding ids from `REGISTER.csv`,
matrix rows, the groups' unknown ids from `unknowns/*.md`, earlier owner questions from `MANUAL-RUNS-LOG.md`).

Grades: Text (the instrument read), Body (an official list or index), Practice, Not found, as Fawaz's research grades
them. "Settles": where the law or a standing rule answers the question, it is a finding, not a decision (§14).

How to read an item: the question; the options; the recommendation; the evidence; what it merges; what it blocks.

## 1. Holds, and the rule "only a full prohibition blocks"

The owner's rule: only a full prohibition blocks; everything else flags, and everyone concerned is told (ADR 0018).
M13 enumerated 417 refusal and hold sites; 14 hold where the rule or the law says flag, or need the owner's reading
(`matrices/M13-holds.csv`).

1. **OD-01 The delivery order before arrival is refused.**
   - Question: may the shipping agent send its delivery order before the arrival date?
   - Options: (a) keep the refusal; (b) a flag the agent goes past, recorded.
   - Recommendation: (b); the timing is the agent's own call.
   - Evidence: Maritime Commercial Law Art. 185 and GCC Common Customs Law (CCL) Art. 111 give the order's role, not its
     timing (Text); no text bars early issue (Not found). Probe `kinds@0412` (`do_before_arrival`).
   - Merges: HLD U1, HLD-R353.
   - Blocks: nothing else (`procedure.ts:181-183` and its test).
2. **OD-02 Customs' release recorded only after arrival (D302).**
   - Question: on a land file pre-cleared before the truck arrives, may the importer record the release on the day it
     gives?
   - Options: (a) keep D302 everywhere; (b) by road under pre-clearance, take the release day the importer gives.
   - Recommendation: (b).
   - Evidence: CCL Art. 63 (Text: release after the procedures; no arrival condition); Customs Instruction 24/2026
     (held as OCR, Text: filing before the truck arrives, lapse after 30 days). Related suspicion: CR5 own 3 (a release
     dated before arrival on a sea file, in `TO-VERIFY.md`).
   - Merges: HLD U2, HLD-R275, D302, M2-HU-LAND-02, LKW run D1.
   - Blocks: the land pre-clearance run (`TO-VERIFY.md` runs).
3. **OD-03 One credit amendment at a time.**
   - Options: (a) keep, the reason said as Sila's, not UCP's; (b) take a second amendment while one waits.
   - Recommendation: (a).
   - Evidence: UCP 600 Art. 10(c), (e) (Text) lets the beneficiary accept or reject each amendment; it does not bar a
     second. D438 covered only the bank correcting its own pending amendment.
   - Merges: HLD U3, HLD-R052, D438.
   - Blocks: wording only.
4. **OD-04 Documents at the bank hold the approval.**
   - Options: (a) keep the hold; (b) a flag the licensed broker goes past, customs to accept copies against an
     undertaking or guarantee, the importer and its bank told.
   - Recommendation: (b), the flag naming CCL Arts. 27(1) and 48.
   - Evidence: CCL Arts. 27(1), 48 (Text: the declaration with the invoice to follow within 90 days, or documents
     against a guarantee or undertaking); URC 522 Art. 7, UCP 600 (originals reach the importer from its bank). Probe
     `kinds@SF-26-0415:approve`. Today a flag only where a shipping guarantee is recorded (`originals_later`).
   - Merges: HLD U4, HLD-R374, HLD-R338, HLD-005; broker questions BQ-LKW-05 and T13-067 (how customs records the
     undertaking).
   - Blocks: credit and collection files at the approval.
5. **OD-05 The approval holds on more than required documents and bans.**
   - Question: should a document out for correction, a sum error, another consignee, a document used on another file,
     a code not in the tariff and a document not released to the broker hold the approval?
   - Options: (a) keep all as holds; (b) holds only for documents customs requires that are not in, and for a full
     prohibition; flags for the rest, the broker's went-ahead recorded and the importer told.
   - Recommendation: (b). Keep "code not in the tariff" a hold only if a broker confirms MicroClear refuses it (T13-071).
   - Evidence: CCL Arts. 27(1), 48 (Text) make `missing` right for required documents; ADR 0018 lists the others as
     flags; `correction-holds-approval.test.ts:36` asserts the holds.
   - Merges: HLD U5, HLD-005, HLD-R360, HLD-R362, HLD-R368, HLD-R369, HLD-006.
   - Blocks: ADR 0018's revision and the tests that assert the holds.
6. **OD-06 `no_delivery_order` holds the filing.**
   - Options: (a) keep it if MicroClear needs the order before a declaration is keyed; (b) a flag if not.
   - Recommendation: wait for the broker's answer (BROKER-QUESTIONS B-HLD-1); meanwhile make the code and its comment
     agree (CR1-007).
   - Evidence: CCL Art. 111 (Text: the order endorsed to the broker is its authority to clear); research/24 §2.
   - Merges: HLD U6, W1-009, CR1-007, HLD-R378, W1 broker 1.
   - Blocks: nothing until the broker answers.
7. **OD-07 A ban published after the approval holds the filing and the release.**
   - Options: (a) keep the refusals (HRD-03); (b) the approval keeps refusing under a full ban; the filing and the
     release, customs' facts in MicroClear, are recorded, flagged and told to everyone on the file.
   - Recommendation: (b); and make `recordAfterFiling(release)` follow the same rule as `recordRelease` (CR5 own 2).
   - Evidence: CCL Art. 63 (Text); ADR 0018 ("customs' decisions are recorded as made"); principle 7.
   - Merges: HLD U7, HLD-001, HLD-R274, commit 226e0558 (HRD-03), CR5 own 2.
   - Blocks: HLD-001's fix.
8. **OD-08 The release waits on MicroClear's number, and customs' reference stays optional.**
   - Questions: (a) does PRC-01 (commit 9e06bfee, 4 December: release only after the broker files and records the
     number) supersede D270 (owner, 6 November: "the customs system's number is optional ... nothing waits on it")?
     The wave-3 brief cites "owner, 5 December" for release after filing (RUNS-WAVE3 W3-IMP-09); the commit carries no
     owner note. (b) Must the release carry customs' own reference, as principle 7 says ("records the decision with
     that body's reference")?
   - Options: (a) confirm PRC-01, or restore D270; (b) require the reference, or keep it optional.
   - Recommendation: (a) confirm PRC-01 (CCL Art. 63, Text, agrees); (b) require customs' release reference once a
     broker says what customs gives (B-LKW-04, T13-014); until then a release without one is recorded as the importer's
     statement, never as customs'.
   - Evidence: CCL Art. 63 (Text); principle 7; runs W3-IMP-09 (F1-IMP-091, F1-CUS-018 "wrong"); probe
     `plain_error@recordRelease:control`.
   - Merges: HLD U8, HLD-R001, LKW-008, PST-011, M2-P7-03, D270, PRC-01.
   - Blocks: LKW-008 and PST-011's fixes.
9. **OD-09 Asking the supplier for documents before the credit, the payment or the proforma is refused.**
   - Options: (a) keep; (b) a flag, as the twin check in `submitBlockers` already is.
   - Recommendation: (b).
   - Evidence: no text bars asking (Not found; UCP 600 does not).
   - Merges: HLD U9, HLD-002, HLD-R114, HLD-R115, HLD-R116, RUN-003.
   - Blocks: HLD-002's fix.

## 2. Principle 7: decisions stay with whoever owns them

10. **OD-10 The broker, and the importer, put a letter of credit on the file in the issuing bank's place.**
    - Options: (a) keep; (b) only the importer, only for a credit received outside Sila, shown as "a copy received
      outside Sila"; with the bank on Sila, the bank is asked to confirm and the copy doesn't count until it does.
    - Recommendation: (b); the broker never adds one.
    - Evidence: UCP 600 Art. 7 (Text: the issuing bank's undertaking); principle 7; ACT-001's runs (the copy counts, the
      supplier is asked to ship under it, the bank isn't told).
    - Merges: ACT-001 (lead note: "whether the broker may at all: owner decision").
    - Blocks: ACT-001's fix.
11. **OD-11 The importer records its bank's decline of the financing with no reference.**
    - Options: (a) keep; (b) the bank's reference or its letter required; without either, recorded as "the importer
      says".
    - Recommendation: (b).
    - Evidence: principle 7; ACT-002.
    - Merges: ACT-002.
12. **OD-12 The owner of the goods declaring its own goods.**
    - Options: (a) brokers only in the first product, said plainly on the site and in the terms; (b) an owner's
      representative registered with customs, recorded like a broker's licence, prepares and records its own
      declaration.
    - Recommendation: (a) now, (b) once a broker answers T13-061 (what KGAC accepts today).
    - Evidence: CCL Art. 110(1) (Text: declarations from the owners of the goods or their authorised representatives);
      matrix rows `declaration.* × importer` (never permitted); WG-2.5 "open (owner, later)".
    - Merges: ACT-005, WG-2.5, M8-P-040, T13-061; related WRD-013 (OD-41).
13. **OD-13 Sila completes the seller's presentation when the last document comes in.**
    - Question: 142 of 193 presentations in the runs were completed by a document another party sent. May Sila present
      for the seller?
    - Options: (a) the seller presents, one act; (b) the seller's standing consent recorded once, when it accepts the
      credit, each presentation recorded as made under it.
    - Recommendation: (b).
    - Evidence: UCP 600 Art. 2 (Text: presentation is the beneficiary's delivery of documents); no decision found in
      RUN-PLAN or the ADRs.
    - Merges: ACT-U3.
14. **OD-14 The bank's five banking days (D307).**
    - Question: the decision stands (Sila shows no day to examine by and no "late" mark). Confirm it against the rule?
    - Options: (a) confirm D307, remove the dead `examineBy` and its stale comment; (b) show the bank its own day, as
      information, never a mark to others.
    - Recommendation: (a).
    - Evidence: UCP 600 Arts. 14(b), 16(d) (Text) bind the bank; D307; principle 7.
    - Merges: O-INT-7, CR1 to-verify 10, CR5 item 6, SCN unknown 7, X-C19, X-E12-07.
15. **OD-15 A document sent to a party the routing rule says never sees it.**
    - Question: `sees.ts` NEVER keeps the credit from the broker, carrier, customs and agencies (UCP 600 Art. 4) and the
      delivery order and licence from the supplier and its bank; `sendDoc` lets anyone send any document it sees to
      anyone on the file (owner, 8 November).
    - Options: (a) NEVER gives way to a deliberate send, recorded, confirmed in a dialog that names it; `leaks()` skips
      sent documents; (b) `sendRecipients` leaves out the roles NEVER names.
    - Recommendation: (a).
    - Merges: CR6 to-verify 3.
16. **OD-16 Sila's removal of a company cancels its file whose goods have arrived.**
    - Options: (a) keep; (b) removal leaves an arrived or declared file open, the importer and its broker told.
    - Recommendation: (b), consistent with the owner's 6 November rule that arrived goods are cleared, sent back or given
      up under customs' rules.
    - Merges: U-RUN-09 (W3-SIL-01, SF-26-0398).
17. **OD-17 Closing a file with its goods at sea, or once the seller has instructed its bank under a collection.**
    - Options: (a) keep (R21: cancelled after sharing); (b) refuse closing once title or a collection is with a third
      party, as Sila already does for an issued eBL (D171), an issued credit and arrived goods; offer "end the sale with
      the supplier's agreement".
    - Recommendation: (b).
    - Evidence: Hague Rules 1924 Art. 3(3)-(4) (Text); URC 522 Arts. 3(a), 4(a), 26(c)(iii) (Text); Kuwait Civil Code
      Art. 196 (cited from memory, to verify: RESEARCH-BRIEF T33); runs E8, REPRO1, REPRO2.
    - Merges: SCN-001, SCN-008 (advance paid, no refund asked), X-E8-05, X-E8-06, X-C35, SCN unknowns 1, 2.
18. **OD-18 A company closes with declarations approved and not yet filed.**
    - Options: (a) keep (the approved declaration stays as the record); (b) refuse closing while an approved declaration
      waits to be filed; (c) return it to draft and tell the importer and the broker.
    - Recommendation: (b) for a brokerage; (c) for an importer.
    - Evidence: CCL Arts. 108-110 (Text) for who may file; whether an approval survives the appointment's end is to
      verify (CR5 own 6).
    - Merges: RUN-002, CR12 own 7, CR5 own 6.
19. **OD-19 Customs isn't told when a file moves to another post.**
    - Options: (a) keep (every officer sees a file that reached customs); (b) tell both posts' desks.
    - Recommendation: (b).
    - Merges: CR12 settled item 1, CR5 own 7, WORKFLOW-GAPS §7 row 4 (W1 to-verify 5).
20. **OD-20 An account e-mail that timed out is never sent again and nobody is told.**
    - Options: (a) keep (the person asks again); (b) count it on the monitoring page; (c) tell the person on screen.
    - Recommendation: (b) and (c).
    - Merges: DEF to-verify 4, F2-failures row "cleared as designed".
21. **OD-21 Who reads the rule of every action.** CLAUDE.md asks each action's rule in `policy.ts`; Sila's staff
    commands check `needPerm` in `actions.ts`. Recommendation: move them into `policy.ts` (a reading of the rule, no
    behaviour change). Merges: CR1 to-verify 13, CR5 item 8.

## 3. Switched-off features, and when each goes on (SWITCHES.md, W1-017)

None of features 1, 2, 4, 5, 7 and 8 has a decision on when it goes on; 9 has a condition and no date. Agencies,
agencies acting and after filing also have no server setting (`env.ts`), so they can't be switched on without a build
(U-RUN-01).

22. **OD-22 Agencies on Sila, and agencies acting (switches 1, 2).**
    - Options: (a) stay off until the owner decides; (b) on per desk, one desk at a time (the owner's order of 29
      November), each on an agency's written agreement to a pilot.
    - Recommendation: (b), PAFN first, after: a server setting for each switch; the desk's live suite passing with
      agencies acting; CR7-008, CR8 own 4, M7-C-07 and RUN-010 fixed. Until then the site says agencies act on Sila
      "by agreement with each agency".
    - Merges: SWITCHES 1, 2; W1-017; Q-OWN-12; M16-020, M16-023; U-RUN-01; SCN unknown 8; U-AGT-09; M7-C-07; X-E4-01,
      X-E4-11; R11W-H1.
    - Blocks: E4 by the agency; M3's "works, unproven" rows; F1-AGY-003.
    - Done in code (7 December): the server setting per desk (`AGENCY_DESKS`, by the body: `pafn=act`); CR7-008, CR8
      own 4, M7-C-07 and RUN-010 fixed; PAFN's desk run end to end with only its desk acting
      (`server/test/pafn-desk-run.test.ts`). Left: the live suite with PAFN acting, E4 by PAFN, and its written
      agreement to a pilot.
23. **OD-23 After filing (switch 4).**
    - Recommendation: on with the first real files, as optional records the importer and broker make (ADR 0028), once
      OD-07 and OD-08 are settled.
    - Merges: SWITCHES 4, LKW-011, RUN-007, RU-WL-03, F1-BRK-023, F1-IMP-091.
24. **OD-24 Help inside the product (switch 5).** Recommendation: on at launch, once the wording check reads it.
    Merges: SWITCHES 5.
25. **OD-25 eBL exchange with other platforms (switch 7, D172).**
    - Recommendation: off until a carrier or platform agrees a pilot; the site, FAQ and terms say "by agreement"; a
      server setting replaces the constant in `pint.ts`.
    - Merges: SWITCHES 7, WRD-005, Q-OWN-6, M16-030, F1-WEB-006.
26. **OD-26 Publishing to a public chain (switch 8).**
    - Options: (a) connect a chain on Production before launch; (b) say "published to a public blockchain once
      connected" in the site, terms, privacy policy and plan now.
    - Recommendation: (b) now; (a) after the hosting decision (OD-35).
    - Merges: SWITCHES 8, WRD-002, Q-OWN-5, ADR 0022.
    - Blocks: WRD-002.
27. **OD-27 The reader's AI (switch 9).** The condition stands (ADR 0012: only the in-country endpoint). Goes on with
    hosting in Kuwait (OD-35). Merges: SWITCHES 9.
28. **OD-28 Antivirus on Render (switch 16).** Recommendation: on before real companies' uploads reach Production (a
    scanner beside the app on Render, or the Kuwait stack). Merges: SWITCHES 16, SEC-A007, F1-WEB-002, U-RUN-05.
29. **OD-29 The law watcher on Production.** It is on on both platforms while `render.yaml` says off, and the Kuwaiti
    sources answer only from Kuwait. Recommendation: keep it on and make `render.yaml` say so. Merges: SWITCHES 10,
    W1-015, OMAR-LWC-01.
30. **OD-30 Screening, due diligence, benchmarks and exchange rates are on (switches 11 to 13).** Confirm, and disclose
    screening in the privacy policy (WRD-004, a finding).

## 4. The first product's scope

31. **OD-31 Exports, re-exports and transit out of Kuwait.**
    - Options: (a) out of the first product, in the data stage; (b) in it (research/17 §2 lists exports as Missing in
      the MVP table).
    - Recommendation: (a); the site keeps describing exports as part of the product.
    - Evidence: MVP-PLAN §1 (26 October) names no exports; REGULATORY-GAPS keeps KGAC's 18-item export ban list for then.
    - Merges: FUN-001, F1-EXP-001, EXP-002, EXP-004, IMP-097, LKW-010, WG-2.7.
32. **OD-32 Creating documents in Sila (invoice, packing list, certificate of origin draft).**
    - Recommendation: invoice and packing list from the order in the first release after launch; the certificate of
      origin stays the chamber's (a draft for it only).
    - Merges: FUN-002, F1-SUP-008, research/17 §2, research/23 §1.
33. **OD-33 Records across files, the broker's desk work and billing.**
    - Recommendation: records and reports across files in the first product (they also give the broker its register of
      transactions, CCL Art. 115, Text, BQ-LKW-06); assigning work and billing clients after launch.
    - Merges: FUN-003, F1-IMP-012, FUN-004, F1-BRK-004, LKW-013.
34. **OD-34 Payments and terms not modelled.**
    - Usance credits (deferred payment, acceptance, negotiation): in the first product or later? Recommendation: later,
      and TRADE-COVERAGE §4 stops calling them Guided until then. Evidence: UCP 600 Arts. 2, 6(b), 7, 12(b), MT700 41a,
      42C, 42P (Text). Merges: INT-003, O-INT-3, K-INT-1.
    - A deposit by transfer and the balance under a credit or collection: D170 (owner, 5 November) removed the balance.
      SCN-004 shows split terms have no path. Recommendation: keep D170 for the first product; revisit with banks.
      Merges: SCN-004, X-C34, WORKFLOW-GAPS §7 row 13, WG-7.13.
    - Goods sold while at sea to another Kuwaiti buyer: hand the file to the new buyer (its broker, papers, customs
      code), the seller's record staying with the first importer; or keep one importer for life. Recommendation: later
      stage, by eBL transfer first. Merges: WORKFLOW-GAPS §7 row 3, WG-7.3.
    - Standby credits, demand guarantees and other instruments: decided later (INT-006, INT-007); no change.
    - Consolidation by a forwarder (FUN-005), claims after delivery (FUN-010), regimes other than home use (LKW-010):
      later stages; no change.

## 5. Hosting in Kuwait

35. **OD-35 Where Sila is hosted.**
    - Question: every document, declaration and person is held in Frankfurt (all four services, the Neon project in
      eu-central-1). The north star asks Kuwait hosting from day one; the AI reader may run only in Kuwait (ADR 0012).
    - Options: (a) a cloud region in Kuwait; (b) a Kuwaiti data-centre provider; (c) Frankfurt until a customs pilot,
      said plainly.
    - Recommendation: choose (a) or (b) before customs data or real companies' documents flow on Production; until
      then the site says "Frankfurt today" and the decks stop saying "Hosted in Kuwait".
    - Evidence: CITRA's Cloud Computing Regulatory Framework and Data Privacy Protection Regulation 26/2024 (Body here;
      texts not held: RESEARCH-BRIEF T32); HOSTED-SETTINGS §1.
    - Merges: SEC-A011, WRD-012, PST-014 (folds into SEC-A005 to A011), SEC U6, LKW-009, U-LKW-09, Q-RES-2, Q-OWN-11,
      M16-004, M16-005, M16-028, OP34, SWITCHES 9, T13-001, T13-004.
    - Blocks: OD-27 (AI reader), OD-26 (chain), the costs at launch (OP34), the data processing agreement (OD-39).

## 6. Legal entity, licences and terms

36. **OD-36 The legal entity.** Which company offers Sila, its registration and address, and a contact mailbox on
    Sila's own domain. Nothing legal can be signed without it. Merges: WRD-001, Q-OWN-1, M16-001, M16-003, M12-LEG-001,
    -021, -033, -039.
37. **OD-37 Licences Sila holds or needs** (Rulebook clause 21.1 warrants them): commercial licence; any CITRA licence
    for a platform holding trade data; any role under Law 20/2014's certification rules (protected signatures). For
    counsel (RESEARCH-BRIEF T33). Merges: Q-OWN-2, M16-008, LKW-015, U-LKW-09.
38. **OD-38 Liability cap and insurance.** The Rulebook caps liability at KWD 300,000 per user and KWD 1,500,000 a
    year, insured with a regulated insurer. Is the policy in place? If not, the clause changes. Merges: Q-OWN-3,
    M16-007, M12-LEG-038.
39. **OD-39 Governing law, the data processing agreement and sub-processors.**
    - The terms choose Kuwaiti law and courts; the Rulebook English law (Electronic Trade Documents Act 2023) and KCAC
      arbitration. Confirm with counsel, after Decree-Law 148/2025 is read (T32). Merges: Q-OWN-4, M16-009, M12-LEG-032,
      -041, O-INT-10, M1-RB-23.
    - A data processing agreement and the named sub-processors (Render, Neon, Google, Wix, the mail provider).
      Merges: WRD-027.
40. **OD-40 A straight eBL under Kuwaiti law.** Kuwait's Maritime Commercial Law Art. 178(2) «ويتداول سند الشحن
    بالتظهير اذا كان اسميا او للأمر، وبالتسليم اذا كان للحامل» (Text): a named bill negotiates by endorsement unless it
    states prominently that it may not (Art. 178(4)). Sila treats a straight eBL as "transferred" once and no further
    (EBL-AUDIT §4.7, agreed 18 October), under its Rulebook's English law. Options: (a) keep, and print "non-negotiable"
    on a straight eBL per Art. 178(4); (b) let a named eBL pass by endorsement. Recommendation: (a), after counsel.
    Merges: O-INT-9, M1-MCL-178, EBL-AUDIT §4.7.
41. **OD-41 The business plan against the site and the north star.** The plan has Sila filing declarations and taking
    brokers' fees, "brokerage optional"; the site, FAQ and north star say Sila never files. Which stands? If the plan
    stands, broker-facing material must not promise what it reverses. Merges: WRD-013, Q-OWN-7.
42. **OD-42 Pricing.** The terms promise a price list that doesn't exist; free for everyone until when, and who pays
    first. Merges: WRD-026, Q-OWN-8.
43. **OD-43 Security claims on the site.** (a) "ISO 27001 in progress": is a certification body engaged? If not the
    line goes (Q-OWN-9, M12-SITE-015, M12-FAQ-028). (b) Second factor: the privacy policy says staff and customs
    officers sign in with one; nobody is required to. Government-grade (a principle) settles it: require it, then the
    policy is true. Merges: WRD-003, SEC-A001.
    **Decided (the owner, audit 228 KSEC-03):** not required. The second factor stays optional for every role; the
    privacy policy no longer says staff and officers sign in with one, and a session records a second factor only
    where Keycloak asked for one.
44. **OD-44 "Every document verified at its source".** The home page keeps it (owner, 5 December, 0fc2aa6a) while
    Verify now says only "unchanged since it was uploaded": Sila checks the sender, not the issuer. Options: (a) keep
    the home page; (b) "every document traced to who sent it" until checks at source exist. Recommendation: (b).
    Merges: WRD-037, OMAR-PLN-01, PST decision 1, T13-063.
45. **OD-45 Materials still in use.** The Trusted Trade Lane (22 Oct) and Timeline (23 Oct) decks say "Hosted in
    Kuwait" and "filing declarations ourselves"; the 1 December film said food needs no certificate of origin (its
    narration isn't in the repository). Retire or re-cut each. Merges: Q-OWN-10, Q-OWN-11, M12-DECK-007 to -009,
    M12-FILM-008, WRD-014, WRD-016.

## 7. Payments and banking: the rulebooks against decisions

46. **OD-46 Sea rules at opening (FAS, FOB, CFR, CIF by air and road).** RUN-PACKS #6 keeps them on the wizard, each
    said to be a sea rule; FINDINGS #88 and F22 made Sila refuse them off the sea. On `release0` the opening takes them
    and the correction refuses them. Incoterms 2020 keeps the four for sea and inland waterway (Text). Options: refuse
    at opening; or let the correction take them. Recommendation: let both take them with the sea-rule flag (invoices
    say FOB by air in practice; B-INT-3 sizes it). Merges: O-INT-1, INT-001, R-INT-2.
47. **OD-47 Public holidays (D307).** Sila moves only the Friday and Saturday weekend ("at worst a day early around a
    holiday"). UCP 600 Art. 29(a) (Text) extends an expiry or last day for presentation falling on any day the bank is
    closed, a public holiday included; Art. 33 counts banking days. Options: (a) keep D307; (b) load the banks' holiday
    calendar (K-INT-2, T13-017) and extend on holidays too. Recommendation: (b) once the calendar is in hand. Merges:
    O-INT-2, PST-001, DEF-008, K-INT-2, T13-017. The weekend cases (INT-002, CR1-001, DEF-006) are inside D307 and are
    findings (§14).
48. **OD-48 EXW with payment through the banks.** Incoterms 2020's EXW guidance points to FCA where the seller must
    present a transport document; Sila opens EXW under a credit or collection silently and its credit summary asks the
    seller for the buyer's transport document. Options: warn and offer FCA; change what the credit calls for; keep.
    Recommendation: warn and offer FCA. Merges: O-INT-4, INT-004, WORKFLOW-GAPS §7 rows 1 and 7, W1 to-verify 5,
    K-INT-6, R-INT-3.
49. **OD-49 The insurance's clauses.** BANKS-AUDIT keeps the risks covered as the examiner's reading (UCP 600 Art.
    28(g)-(i)); Incoterms 2020 CIF A5 and CIP A5 set Institute Cargo Clauses (C) and (A) as minimum (Text), a letter a
    fixed rule can compare. Options: keep the reading; add an "Institute Cargo Clauses" field (A, B, C, other) read
    from the certificate and compared with A5. Recommendation: add the field. Merges: O-INT-5, INT-005, DOC-004,
    F1-IMP-054, WORKFLOW-GAPS §7 row 6, K-INT-5.
50. **OD-50 Interest and case-of-need written as free text (owner, 5 November).** URC 522 Art. 20(c) (interest not to
    be waived holds the documents), Art. 21(b) (charges), Art. 25 (case-of-need's powers) (Text). Sila reads charges;
    interest in "other" is never read, so the bank may release on the principal alone. The decision stands; confirm,
    or add interest and case-of-need as choices. Recommendation: add them. Merges: O-INT-6, M6-CAD-20, M6-CAD-25.
51. **OD-51 The seller's bank named as text (16 October).** URC 522 Arts. 3, 4 (the remitting bank sends the
    collection instruction) and UCP 600 Art. 12 (a nominated bank) (Text). In Sila the seller instructs the collecting
    bank directly. The decision stands; INT-008 (the instruction doesn't state URC 522) is a finding beside it.
    Confirm after asking a Kuwaiti collecting bank (K-INT-3). Merges: O-INT-8, BANKS-L1, PATH-L1, R11-17, ACT-U4.
52. **OD-52 The credit application's documents to call for.** Runs 15 to 19: the application leaves out the health and
    halal certificates the file asks of the supplier, while the bank's credit form lists them. Options: suggest every
    document the file needs from the supplier, marked as the bank's choice; or only what credits usually call for.
    Recommendation: suggest all, marked. Merges: MRL-R15-19 (runs 15, 16, 17, 19).
53. **OD-53 The bank's form presets "Draft paid" and "Draft accepted".** Runs 24 and 25: at a D/A draft's maturity
    the form opens with "Draft paid" ticked before the importer says it paid. Options: keep; nothing ticked until the
    importer marks it. Recommendation: nothing ticked (principle 7). Merges: runs 24 and 25 "owner question".
54. **OD-54 eBL title, open questions from EBL-AUDIT and the runs.**
    - Open account: the seller endorses the eBL with its documents at shipment (§4.6 "recommend keeping", no recorded
      agreement). Recommendation: confirm. Merges: EBL-D6.
    - Blank and bearer endorsement (§4.4, "later, when a bank asks"; Art. 178(1) allows a bill to bearer). Confirm
      later. Merges: EBL-D4.
    - The line issues an eBL to a supplier not registered (M48): holding needs no account and only passing on does, or
      the issue waits for the shipper's account. Recommendation: holding needs none; the card's words follow.
    - The supplier is asked to courier the originals of a bill to its own order without being told to endorse them
      (M9): settled by law (§14).

## 8. Agencies (beyond the switches)

55. **OD-55 The phytosanitary original signed after the courier left (M110).** Options: ask the supplier for a second
    sending; or the "send the originals" step waits for every certificate due before shipping. Recommendation: the
    second sending, as practice does.
56. **OD-56 PAFN's sampling line seen only by customs (run 19).** Customs reads "PAFN takes samples from this shipment
    and holds the food until the results"; the importer and its broker never do. Recommendation: show them the same
    line (everyone concerned told).
57. **OD-57 Certificates of analysis per batch (M149).** One per batch, the file holds one per row, and a correction
    replaces it. Options: a second batch's certificate joins the first (the bank receives both); or one upload carries
    every batch's certificate. Recommendation: the first.
58. **OD-58 The MOFA electronic attestation (Customs Instruction 24/2024) asked on every declaration.** On GCC national
    goods by road (M100, run 17) and on no-commercial-value samples (run 29). Recommendation: decide after T30
    (RESEARCH-BRIEF) reads Instructions 24/2024 and 28/2024 and a broker answers T13-021 and T13-034. Merges: M100,
    MRL-R19-MOFA, runs 17, 29.
59. **OD-59 Halal certificates attested by the embassy.** Not asked (the owner, RESEARCH-CHECK T5; REGULATORY-GAPS
    "settled without a change"), while PAFN's 2023 arrival-documents list items 12 and 13 still ask it and its 2025
    guide doesn't (T5-006, Body). The decision stands until T13-035 is answered.
60. **OD-60 Sports exhausts.** MOCI Resolution 76/2022 Art. 1 bars "modified sports exhaust systems"; the condition
    shows on every 8708.92 line, tractors' and buses' included. Options: narrow to the car lines, or keep. Merges: CR9
    to-verify 1.
61. **OD-61 Research the plan dropped without a word.** T7 (mark PAFN's risk classes official, the rest inferred) and
    T9 (Jordan's electronic certificates of origin) never landed and no reason is recorded. Dropped on purpose, or
    to build? Merges: W1 to-verify 7, W1-007, RESEARCH-CHECK T7.
62. **OD-62 New tyres and KUCAS.** AGT-001 (medium) finds a KUCAS report shown missing where PAI's procedure has none;
    W1 dropped the tyre item as a rule defect (the report is optional; REVIEW-ITEMS D.2); REGULATORY-GAPS "settled
    without a change". Not a decision until a broker answers B-AGT-2 and T13-060; recorded here because the groups
    disagree.

## 9. Screens

63. **OD-63 The clickable-words rule.** Today an act takes one of four looks, chosen screen by screen; destructive acts
    are sometimes the faintest control (SCR-001, SCR-009, SCR-013). Proposed rule (SCR, in full in `unknowns/SCR.md`
    D1):
    1. a filled button for the screen's one primary act only;
    2. a button for every act that signs, pays, files, presents to a bank, releases, accepts or refuses an order or an
       appointment, cancels or closes a file, ends an appointment, removes a person or a company, or deletes; such an
       act opens a dialog that names what it does and to whom, and is confirmed there;
    3. a clickable word for everything secondary and reversible (open, view, history, messages, corrections, adding to
       a list, help, and the alternative to the primary act in the same sentence: "Approve, or send it back");
    4. the word in the accent text colour, weight 500, underlined on hover and focus and always in running text; a
       destructive word in the "bad" colour, always underlined;
    5. a real button or link, 44 x 44 px on touch and at least 24 x 24 px elsewhere;
    6. in Arabic the polite plural imperative, the word in its right-to-left place with "،".
    - Decide: the rule as written or a variant; whether History and Messages leave the file header as words.
    - Merges: SCR D1, REVIEW-ITEMS B.7, PROMPT §7 item 7, SCR-001, SCR-009, SCR-013, CR10-013.
64. **OD-64 A second type family for references.** File, invoice and HS numbers and fingerprints are set in JetBrains
    Mono (2,477 runs); CLAUDE.md says one sans family. The rule settles it (Inter with tabular figures) unless the
    owner amends CLAUDE.md. Merges: SCR D2.
65. **OD-65 The PDFs' fonts and language.** ADR 0020 accepted English names in standard fonts; Arabic-first and
    SCR-003 (Arabic prints as "?") ask embedded fonts. Options: bilingual PDFs with Inter and IBM Plex Sans Arabic
    embedded (which language leads), or English-only PDFs with embedded fonts. Recommendation: bilingual, Arabic first
    for customs' copies. Merges: SCR D3, SCR-002, SCR-003, CR4 own 8.
66. **OD-66 Date fields.** The browser's own date field shows 12/04/2026 on a US-English browser where every other
    screen writes "4 Dec 2026". Keep it, or a field that writes the day and month as Sila does. Merges: SCR D4.
67. **OD-67 Step bars.** Files show a four-part bar, the wizard five. They carry labels and dates (a step indicator);
    CLAUDE.md forbids progress dots and asks step lists. Confirm they stay. Merges: SCR D5.
68. **OD-68 Faint text contrast.** The proposed palette of 2 October still waits; faint text fails WCAG 1.4.3.
    Approve the palette. Merges: PST-003, R19-D1, SCR-010 (focus ring).
69. **OD-69 Explainer boxes "kept for now"** against the design rules (R19-D5): keep or remove.
70. **OD-70 The Suggestions pill.** Kept as asked ("clear enough to be seen while working", V1), while W1-012 and
    CR3-012 find it over content on every working screen. Keep, or move it into the header. Merges: V1, W1-012,
    CR3-012.
71. **OD-71 The goods title differs by language** (owner, 15 November: titles stay). The decision stands; W1-011 is
    recorded against it. Confirm. Merges: 15NOV-D1, TEXT-TL3, W1-011.
72. **OD-72 The line's one act shown twice** (V6, D461: built on purpose) against "a row never repeats what its
    heading already says". Keep or drop the card's button.

## 10. Data retention

73. **OD-73 How long Sila keeps what, and how it ends.**
    - Question: no retention end is implemented; the privacy notice promises one (5 years after a file closes; mail 12
      months); the command log, signatures' address and browser, suggestions and request-link tokens are kept for
      ever; the ledger and audit are append-only by trigger.
    - The law the parties are bound by: Commercial Law (Decree-Law 68/1980) Art. 32 (books 10 years, correspondence
      and documents 5 years; Text); AML Law 106/2013 Art. 11 (5 years after the relationship; Text); CCL Art. 175
      (customs may destroy its records after 5 years; Text). CITRA's DPPR 26/2024 is cited and not held (T32).
    - Options: (a) one period for everything; (b) trade records 10 years after the file closes, personal data in
      commands and signature metadata 5 years then erased by destroying its key (the ledger keeps hashes only), mail 12
      months as the notice says, request links expiring when the file closes.
    - Recommendation: (b); the notice and the FAQ say the same.
    - Merges: PST-004, PST-005, PST-006, PST-007, SEC-A012, SEC-A013, WRD-030, M14 rows "missing (retention end)" (11)
      and "missing (retention end, not declared)", "missing (not declared, no period)", LKW to-verify 10.
    - Blocks: the privacy notice; real data on Production.

## 11. Earlier owner questions never answered (MANUAL-RUNS-LOG, runs 1 to 29 and the 1 December round)

REVIEW-ITEMS B.3 and M17 confirm none has an answer in RUN-PLAN or REAL-SHIPMENTS-DECISIONS. Those the law settles are
in §14; those placed above are pointed to.

74. **OD-74 M4 Deadlines.** The bill of lading is due 2 days before arrival; customs at Shuwaikh asks to see the file
    3 days before. Recommendation: one day, the earlier: the bill due by customs' day.
75. **OD-75 O1 An invoice dated the day after it was signed in Sila passes every check.** On a credit, settled by law
    (§14). Off the banks: a flag ("dated after it was sent") for the sender. Recommendation: the flag.
76. **OD-76 M18 Arab goods sold out of a free zone.** Whether they keep GAFTA's exemption (a law question:
    RESEARCH-BRIEF T19); the origin check reads the free zone from the supplier's company record, not the file's answer;
    the sheet reads the origin claim for GCC goods only. Recommendation: the check reads the file's answer; the sheet
    reads Arab claims too; the duty after T19. Merges: M18, D619, V19 (the sheet's duty rests on a claim the check
    doubts: show the duty with "claim not met"; CR7-003 part 2).
77. **OD-77 M20 and M34 Who the declaration names as the ship's agent.** Options: the forwarder named at opening (today);
    the bill's carrier's agent at the port of discharge once the bill is in, or the delivery order's issuer when the
    agent isn't on Sila. Recommendation: from the bill, then the delivery order.
78. **OD-78 M46 The supplier's signer isn't on its extract.** Recommendation: the supplier's link takes an authority
    to sign (board resolution or power of attorney), as a line's or brokerage's papers do.
79. **OD-79 M72 Master and house air waybill on the sheet.** Recommendation: carry both; confirm with a broker
    (T13-018).
80. **OD-80 M114 Bagged cargo on a chartered vessel.** Recommendation: the sheet declares the packages the transport
    document or weight certificate states, "in bulk" only where none; the form reads "On a chartered vessel (in bulk or
    in bags)".
81. **OD-81 Run 21 DPU: unloading at the port of import shown apart on the invoice.** Should it come off the customs
    value, as D-term duty and delivery after import do? A law question first (RESEARCH-BRIEF T36, B-INT-2). Merges:
    MRL-R21-DPU, B-INT-2, M1-INC-DPU-A9, M5-DPU rows.
82. **OD-82 Run 28 Goods returned after repair.** Ask the repairer for its repair invoice and the importer for the
    export declaration, so the broker attaches them? Recommendation: yes. Merges: MRL-R28-REPAIR.
83. **OD-83 Run 29 The original health certificate by courier.** Show the courier and tracking number on the broker's
    sheet and ask the importer to record its arrival? Recommendation: yes. Merges: MRL-R29-COURIER.
84. **OD-84 The 1 December round (V-items for the owner).**
    1. V2: the sign-in page's serif crystal "SILA": settled by the design rules (§14).
    2. V3: "Released" four times on one screen: settled by the design rules (§14).
    3. V6: see OD-72.
    4. V14: foreign ports in Latin letters in Arabic (UN/LOCODE has no Arabic): add Arabic names for the ports Kuwait's
       trade uses most. Recommendation: yes.
    5. V17: the agent issuing a delivery order against a sea waybill sees no waybill particulars. Recommendation: show
       them, as the line answering a surrender sees the bill's.
    6. V18: the forwarder issuing its own delivery order is asked "Issued by (the airline's handling agent ...)".
       Recommendation: drop the field when the issuer is the sender.
    7. V19: see OD-76.
    8. V20: by land the declaration's number is the truck's pre-clearance reference, yet recording it is optional and
       it isn't carried to the supplier or its trucker. Recommendation: required by land, and given to the trucker.
    9. V23: "gabbro" finds nothing (2517.10). Recommendation: the trade's names as search words.
    10. V25: the multimodal bill asks no port of discharge. Recommendation: ask it.
    11. V26: the air waybill's list of cargo agents offers a shipping agency. Recommendation: list by mode.
85. **OD-85 WORKFLOW-GAPS §7 rows 3 and 13.** Row 3 (goods sold at sea) and row 13 (a deposit and the balance) are
    in OD-34.

## 12. Omar's waiting list

86. **OD-86 PRC-09, SEC-04, SEC-05, ARC-02 to ARC-10, PLN-02, PLN-05 to PLN-09, LWG-01.** No description exists in the
    repository, its history, the docs, the research or the code (PST, all branches of the clone). Nothing can be
    decided or built from the ids alone. A lead, not evidence: his ARC-01 is the Russian fork's AR-02 and his ARC-12 the
    fork's SEC-18, so ARC-02 to ARC-10 may be the fork's AR-03 to AR-10 (pagination, a pack from one file, a background
    recheck, a cost-based limit, a migration lock, object storage and backups, idempotency, monitoring). The owner is
    asked for Omar's handover and developer file. Merges: PST unknowns 3.

## 13. Other product calls

87. **OD-87 Screening Arab names.** A party's two-word name ("Faisal Al-Mutairi") never matches a listed chain
    ("Faisal bin Nasser bin Hamad Al-Mutairi") under the length rule (`match.ts:79`, deliberate); an Arabic-only name
    is matched only against lists with original-script names (UN, UK). Raise a two-word name that matches a chain's
    first and last words, for Sila's reviewer alone? Recommendation: yes. Merges: CR4 own 1, 2; beside CR4-001.
88. **OD-88 An airline as a carrier on Sila.** Carrier codes with a digit (IATA J9, G9, 5X) are refused; only SMDG and
    SCAC are modelled. Mode-agnostic says yes. Recommendation: accept IATA codes. Merges: CR9 to-verify 3.
89. **OD-89 The agency desk keeps arrived files in its arrival window** (customs' desk drops them; agencies keep an
    "Arrived" tab). Intended? Merges: CR10 to-verify 4.
90. **OD-90 Public pages signed out answer 401 in the console** (FINDINGS 73, deferred as the owner's call). Fix with
    W1 to-verify 1, or leave. Merges: FIND-73.

## 14. Settled by the law or by a standing rule: findings, not decisions

The lead raises each as a finding; the owner need not decide.

1. **O1 on a credit:** UCP 600 Art. 14(i) (Text): a document must not be dated later than its date of presentation.
   An invoice dated after its sending in Sila is discrepant on a credit file. (OD-75 keeps the off-bank case.)
2. **M9:** a bill to the shipper's order passes by the shipper's endorsement (Maritime Commercial Law Art. 178(2),
   Text). The supplier must be told to endorse before couriering.
3. **The weekend under a credit:** UCP 600 Art. 29(a) (Text): INT-002, CR1-001, DEF-006 (inside D307).
4. **V2:** CLAUDE.md: no serif display faces; the crystal S beside the sans wordmark.
5. **V3:** CLAUDE.md: "a status shows once per screen".
6. **The broker making a document set for a bank** (U-RUN-04, F1-BRK-020): under a credit the beneficiary presents
   (UCP 600 Art. 2, Text); under a collection the principal's documents go through its remitting bank (URC 522 Art. 3,
   Text). Sila's refusals are right; the F1 row is wrong.
7. **The two names the library gave two documents** (PROMPT §2, CONSOLIDATION-ROADMAP row 29, "owner's decision"):
   settled by practice in consolidation phase 9 (the official name stays with the official document: Sila's check
   report reads "تقرير فحص صلة", the seller's request "Payment request"), and a test refuses one name for two documents.
   A scan of `library.ts` (107 entries, CONS script) finds no name shared in either language. The roadmap's row is
   stale; the owner may confirm the two renames.
8. **The second factor for staff and officers** (OD-43 b): optional for every role (the owner, audit 228 KSEC-03).
9. **The broker's register of transactions:** CCL Art. 115 (Text) binds the broker; whether Sila offers it is OD-33.
