# Unknowns of agent WRD (M12, M16)

Each item names its matrix rows. "Research" items go to `RESEARCH-BRIEF.md`, "Broker" items to `BROKER-QUESTIONS.md`,
"Owner" items to `OWNER-DECISIONS.md`, "Native" items to a native Arabic reader, "Other matrix" items to the agent that
owns the rule.

## Questions for a native Arabic reader

1. **Q-AR-1 The catalogue's Arabic as a whole.** 3,265 messages; the English was read in full, the Arabic only by
   script (glossary terms present where the English names the document; no Latin words but acronyms; Arabic comma and
   question mark; singular imperatives searched). Grammar and agreement rest on `msg-catalogue.test.ts`. A native
   reader should read at least the notices (`notice.*`), the leads (`lead.*`, `plan.*`) and the bank messages
   (`bank.*`), about 1,050 messages. Rows: M12-CAT-*.
2. **Q-AR-2 Company gender.** TEXT-AUDIT "Left open": verbs for a company follow its name's gender case by case. Is
   the masculine default ("أرسل المورد {seller}") right for every company name, or should the part always lead?
3. **Q-AR-3 "Release" for the bank's act.** The catalogue says a bank "يُفرج عن المستندات" (releases the documents)
   under URC 522. Is الإفراج right for a bank's release of documents, or does banking Arabic say "يسلّم المستندات"?
   (Distinct from WRD-006, which is the importer's sending.)
4. **Q-AR-4 "تفويض المخلّص" vs "توكيل".** The broker appointment is "تفويض"; Kuwaiti brokers may say "توكيل" or
   "كتاب تفويض". Which word does a Kuwaiti broker use for the client's appointment?
5. **Q-AR-5 `history.applyGoods.addedBy`.** "Added from Kuwait's tariff: {label}, released by {by}" / "تُفرج عنه {by}":
   does the Arabic read as the body that releases the goods (meant) and not as a release already given?
6. **Q-AR-6 The site's Arabic register.** The home and solution pages read in formal plural; a reader should confirm
   they read as professional Gulf business Arabic, not translated English.

## Questions for the owner

1. **Q-OWN-1 The legal entity** (WRD-001): which company offers Sila, its registration and address; the contact
   mailbox on Sila's own domain. Rows M16-001, M16-003, M12-LEG-001, -021, -033, -039.
2. **Q-OWN-2 Licences** (Rulebook clause 21.1 "Sila warrants that it holds any licence it needs"): which licences
   Sila holds or needs (commercial licence; any CITRA licence for a platform holding trade data; any role under Law
   20/2014's certification rules). Row M16-008.
3. **Q-OWN-3 Liability cap and insurance** (Rulebook clause 19: KWD 300,000 per User, KWD 1,500,000 a year, insured
   with a regulated insurer): is the policy in place? Row M16-007, M12-LEG-038.
4. **Q-OWN-4 Governing law**: the terms choose Kuwaiti law and Kuwaiti courts, the Rulebook English law and KCAC
   arbitration. Confirmed with counsel? Rows M16-009, M12-LEG-032, -041.
5. **Q-OWN-5 Anchoring** (WRD-002): connect a public chain on Production before launch, or change the site, terms and
   privacy policy to "published once connected"?
6. **Q-OWN-6 eBL interop wording** (WRD-005): the owner set PINT aside on 5 November; should the site, FAQ and terms
   say "available by agreement" or drop it?
7. **Q-OWN-7 The business plan** (WRD-013): Sila filing declarations and "brokerage optional" against the north star
   and the broker pages. Which stands?
8. **Q-OWN-8 Pricing** (WRD-026): free for everyone until when; who pays first.
9. **Q-OWN-9 ISO 27001 "in progress"** (security page, FAQ): is a certification body engaged? If not, the line goes.
   Rows M12-SITE-015, M12-FAQ-028.
10. **Q-OWN-10 The 1 December film** that said food needs no certificate of origin: where is its narration? Not in the
    repository (rendered films are in `brand/renders`, ignored). Row M12-FILM-008.
11. **Q-OWN-11 The decks still in use**: Trusted Trade Lane (22 Oct) and Timeline (23 Oct) say "Hosted in Kuwait" and
    "filing declarations ourselves"; retire or re-cut? Rows M12-DECK-007 to -009.
12. **Q-OWN-12 Agencies, help, after-filing**: when each switched-off feature goes on (PLATFORM-REVIEW §2.1); the site
    describes agencies acting. Rows M16-020, M16-023.

## Questions for a licensed broker (BROKER-QUESTIONS)

1. **Q-BRK-1** Which body issues the authorised-signatory record customs asks for: the Kuwait Chamber of Commerce and
   Industry or the Public Authority for Manpower? (WRD-023; `guide.ts:198-199`; seed PAPERS SIG.)
2. **Q-BRK-2** Does customs ask for the authorised-signatory record "on every declaration" (`guide.ts:198`)?
3. **Q-BRK-3** Is the duty paid by the importer approving a payment request on KGAC eServices, as seed message M-03
   says, or by the broker through KNET? (WRD-008.)
4. **Q-BRK-4** How does Sila's reviewer confirm a broker licence "with customs" (`plan.licence.checking`,
   `act.registerCompany.2`): against a KGAC published list, or by asking customs? Rows M12-CAT for both ids.
5. **Q-BRK-5** Is an import licence valid one year (`guide.ts:187`)?
6. **Q-BRK-6** Do LED lamps and fittings go through a pre-shipment KUCAS inspection report (seed M-01), or the local
   route like new tyres?

## Research (RESEARCH-BRIEF)

1. **Q-RES-1 Decree-Law 148/2025** replacing Arts 2 and 3 of Law 20/2014 (in force 2 November 2025, `law.ts:316`):
   the text, to confirm the FAQ's "Sea waybills, electronic records and electronic delivery orders are recognised ...
   as amended in 2025" and whether negotiable records (eBLs) are covered or excluded. Row M12-FAQ-007, M16-010.
2. **Q-RES-2 Kuwait's data protection rules** for a private platform holding trade data and customs officers' data
   (CITRA's data privacy regulation; NCSC data classification), for the privacy policy, the DPA and hosting. Not in
   the corpus. Rows M16-004, M16-005, M16-028.
3. **Q-RES-3 Kuwait's national sanctions list** (the committee implementing UN Security Council resolutions): its
   source and format, for screening Kuwaiti parties (WRD-032).
4. **Q-RES-4 PAI-approved inspection bodies** (`guide.ts:215`: SGS, Bureau Veritas, Intertek, TUV) and the KUCAS
   certificate "digital since December 2024" (`guide.ts:221`). M3.

## For other matrices

1. M1: GCC Common Customs Law "Art. 104 bis" cited for the commercial samples exemption (`filing.duty.samples`,
   `filing.sheetRows.4`).
2. M2: `decl.bank.guarantee` ("customs takes the copies against the importer's undertaking ... the invoice within 90
   days"); `lead.planOf.560` (declaration only after arrival, by mode, with Instruction 24/2026's land pre-clearance);
   `guide.ts:160` (pre-clearance lapses after 30 days).
3. M3: `agency.refusalRecordWords.1` ("Two refusals make its food high risk") against PAFN Resolution 6/2023.
4. M4: seed SF-26-0389 date molasses (dibs) under HS 2009.89.
5. M10: security page "uploads screened, scripts and embedded content refused" with `CLAMAV=off`; "every action logged,
   including every time a file is opened" for trade parties; FAQ "Every view is logged in the file". Rows
   M12-SITE-017, -019, M12-FAQ-003.
6. M11: the importer's lead on a file at sea (PLATFORM-REVIEW §6.1).

## Not reached

1. Word modules other than `guide.ts`, `faq.ts`, the site and the legal texts: scanned by pattern only (7,969 pairs),
   not read line by line. Row M12-WRD-SCAN.
2. The public account pages (register, join, accept, login, password, verify-email, workspaces) and `/show`'s scenes:
   pattern scan only. Rows M12-SITE-034, -035.
3. The Arabic and Saudi versions of the decks and plan, and `brand/onepager`: not read. Row M12-DECK-010.
4. E-mail templates in `server/src/mail`: not read in this pass (M11 covers e-mails).
