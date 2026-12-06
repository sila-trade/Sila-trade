# Findings of agent WRD (M12 words and content, M16 business, legal and commercial readiness)

Scope: `msg-catalogue.ts` (3,265 messages), the word modules by scan, `guide.ts`, `faq.ts`, every public page, the
privacy policy, the terms, the eBL Rulebook, `seed.ts`, the film script `brand/film/walkthrough.cjs`, the decks and the
business plan in `brand/deck/`. Matrices: `matrices/M12-words.csv`, `matrices/M16-business.csv`.

How each is proved. A words finding is the text itself set against the code, the deployment settings (`render.yaml`) or
another text of Sila's. Where the code side was read and not run, the finding says so, and its guarding test is the run
or test that settles it. No hosted system was read: where a finding depends on what Test or Production run, it rests on
`render.yaml` and `PLATFORM-REVIEW.md` §2, and the lead confirms it against Render's settings.

Severity: High blocks launch with real companies or misstates a legal or security fact to customers or government;
Medium misleads a reader or contradicts the product; Low is wording.

---

## High

### WRD-001 No legal entity: the terms, privacy policy and eBL Rulebook name no one
- **Where:** `web/src/lib/legal.ts:25` (privacy), `:241` (terms: "offered by Sila (\"Sila\", \"we\")"); `web/src/lib/legal-ebl.ts:26` ("The operator of the Services, as identified in the General terms and conditions"), `:220` ("Sila warrants that it holds any licence it needs"); `web/src/lib/sila/home.ts:20` (`CONTACT = "sila.team.kw@gmail.com"`); `render.yaml` `MAIL_FROM: Sila <SilaTeam@proton.me>`.
- **Rule:** a contract and a privacy notice name the party that offers them (Practice). The Rulebook's liability cap (KWD 300,000 per User), insurance undertaking and licence warranty need a party that can hold them.
- **Evidence:** no entity, registration number or address in the legal texts; grep for "W.L.L.", "K.S.C.", "incorporat", "legal entity" across `docs/` and `research/` finds only example parties. The Rulebook defers identity to the terms, which give none. The business contact is a consumer Gmail box and the sender a Proton box.
- **Severity:** High.
- **Fix:** name the operating company (name in English and Arabic, commercial registration, address, contact) in the terms, privacy policy and Rulebook; a company mailbox on Sila's own domain for contact and mail. Owner and counsel decide; until then, no real company should accept the terms.
- **Guarding test:** a legal-text test that the terms' "Agreement" section and the privacy "General" section carry the entity's name and registration number, and that `CONTACT` is on Sila's domain.

### WRD-002 The site, the terms and the privacy policy say every record is anchored to a public blockchain; nothing is anchored on the deployments
- **Where:** home `web/src/app/page.tsx:43` ("Every document and every step is anchored to a public blockchain: no one, Sila included, can change or delete it without it showing, and anyone can prove a document is genuine"); security page `app/platform/security/page.tsx:24-25` ("Anchored to a public blockchain", "Provable by anyone ... without taking Sila's word for it"); terms `legal.ts:251`, `:271`, `:322`; privacy `legal.ts:41`, `:132`; business plan slide 9 source "as deployed: evidence ledger, Merkle batches and anchoring".
- **Rule:** a public or contractual statement is true of what runs (CLAUDE.md lets the site describe built features that are off; it does not make a present-tense guarantee about records already made true).
- **Evidence:** `render.yaml:83-102` leaves `CHAIN_NETWORK`, `ANCHOR_*`, `CHAIN_*` unset (`sync: false`); `PLATFORM-REVIEW.md` §2.3 "On-chain publishing and anchoring: off, no chain chosen"; Sila's own admin line `platform.chain` "Recorded, not published: no chain connected yet"; the verifier's own words `verify-words.ts:47` "Anchoring on a public blockchain follows". "Sila included" is also not so while the app's login owns the schema and can switch off the append-only triggers (`PLATFORM-REVIEW.md` §5.8). Proof: text against the deployment's settings; the lead confirms on Render (read only).
- **Severity:** High (a security and evidence representation to customs, banks and courts).
- **Fix:** either connect a chain on Production before launch (owner decision), or say what is so: "recorded in a tamper-evident ledger; published to a public blockchain once connected", in the site, terms, privacy policy and plan. Keep "Sila included" only once the app runs without owning its schema.
- **Guarding test:** a site-copy test that fails when the anchoring sentences show while the deployment reports no chain (the ops status route's chain state), or a release checklist line read against Render's settings.

### WRD-003 The privacy policy says Sila's staff and customs officers sign in with a second factor; nobody is required to
- **Where:** `web/src/lib/legal.ts:182` ("Sila's staff and customs officers sign in with a second factor").
- **Rule:** a privacy notice states the security measures actually applied (Practice).
- **Evidence:** `server/src/routes/oidc.ts:216-217` "the authenticator code is each person's to turn on ... nobody is made to set one up"; every session is created `mfaDone: true` (`oidc.ts:222`, `test-sign-in.ts:51`); `infra/keycloak/realm-sila.json` flow "sila forms": "sila second factor" is CONDITIONAL; required actions `CONFIGURE_TOTP` and `webauthn-register-passwordless` are not default actions. Proof: code and realm read; M10 owns the security defect (PLATFORM-REVIEW §5.1) and proves it by a sign-in run.
- **Severity:** High (a false statement about government users' access in a legal notice).
- **Fix:** require a second factor for customs and Sila's staff (M10's fix), or change the sentence to what is so until then.
- **Guarding test:** a server test that a customs or staff sign-in without a second factor is refused; the privacy sentence then stands.

## Medium

### WRD-004 The privacy policy doesn't say that people are screened against sanctions lists and checked for public positions
- **Where:** `legal.ts` "How we use data" ("screen the parties on a file") and `:168` ("public registries and sanctions lists, against which the names of organisations are checked").
- **Rule:** a privacy notice names the processing of personal data, above all screening of natural persons (Practice).
- **Evidence:** signatories are screened (`act.sanctionsMatch` "{name}, who signs for the company, may be listed"; `screening.screened` "companies and signatories screened"; `review.sanctionsLine.2` "the company or its people"); public-position checks on the people who act for a company (`diligence.pepNone`, seed `pep` source "Wikidata"); the eBL Rulebook says Sila screens "the persons who sign for them" (`legal-ebl.ts` Compliance).
- **Fix:** say in the privacy policy that the people who sign or act for a company are screened against the named lists and checked for public positions, on what basis and for how long the result is kept.
- **Guarding test:** a legal-text test that the privacy policy names each screening source `screening/lists.ts` and `diligence` use.

### WRD-005 eBL exchange with other platforms is presented as working; the owner set it aside on 5 November
- **Where:** nav `lib/site.ts:19` ("Title passed by signature, across platforms"); `app/platform/ebl/page.tsx:23-26`; `app/solutions/logistics/page.tsx:19`; FAQ `lib/faq.ts:89` ("Can an eBL come from, or go to, another platform? Yes."); terms `legal.ts:272`, `:330`; Rulebook "Other platform" and clause 16.
- **Rule:** the site may describe what is built and off (CLAUDE.md), but not answer "Yes" to a direct question about a function the owner has set aside.
- **Evidence:** `server/src/dcsa/pint.ts:47-53`: "set aside for now (the owner, 5 November): an eBL is issued, held and ended on Sila, and nothing comes in from outside it"; `EBL_INTEROP = false`; the six PINT routes never register.
- **Fix:** the FAQ says it is built and switched on by agreement with each platform; the nav line drops "across platforms"; the Rulebook keeps clause 16 conditional ("Where Sila is connected", which it already says) and the terms' eBL definition the same. Owner decides the wording.
- **Guarding test:** a site-copy test keyed to `EBL_INTEROP`: when false, no page or FAQ answer states interop in the present tense.

### WRD-006 "Release" (الإفراج) names the importer's sending of documents in the terms and the film
- **Where:** terms `legal.ts:267` (definition "Release", Arabic "الإفراج": "The importer's act of making a document ... available to another party"), privacy and terms passages "as the importer releases them"; film `brand/film/walkthrough.cjs:43` ("فتُفرج عن كل منها لمخلّصها أو بنكها أو الجمارك", caption "وتُفرج عنها لمن تختار").
- **Rule:** one name per act, the trade's own (CLAUDE.md "Names come from practice"); `ARABIC-TERMS.md` keeps الإفراج for customs release; principle 7 (no one in Sila is shown granting a release).
- **Evidence:** the product calls this act "Sent" / "أرسل" (`history.sent`, `audit.sendDocs.1`, `plan.documents.sendOn`).
- **Fix:** terms define "Send on" / "إرسال المستندات" (or "Share"), and the film says "فترسل كلاً منها".
- **Guarding test:** a legal-text test that no defined term in the terms uses a word `ARABIC-TERMS.md` reserves for another act.

### WRD-007 Seed SF-26-0361: cotton woven fabrics sold by a lighting maker
- **Where:** `web/src/lib/sila/seed.ts:151-157` (exporter `ningbo`, Ningbo Everbright Lighting, `activity: "maker"`, goods "Cotton poplin" HS 5208.21).
- **Rule:** seed data true to the trade (the demo, `/show`, the films and the manual runs use it).
- **Evidence:** the file's own data; the comment "released last week" while the declaration is only approved (see WRD-009).
- **Fix:** give the file a textile maker as exporter (a new seeded org), or make the goods lighting.
- **Guarding test:** a seed test that each file's goods fall in the chapters its exporter's activity covers (a small table per seeded maker).

### WRD-008 Seed SF-26-0377: the broker says "Filed yesterday" on a file that waits for filing
- **Where:** `seed.ts:426` (chat M-03: "Filed yesterday in the customs system as TD-26-0884731. Please approve the duty payment request on KGAC eServices today"); the file `seed.ts:141-150` has `decl: { state: "approved" }` and no filing; comment `seed.ts:506` "the fridges (SF-26-0377) are declared and here".
- **Rule:** seed data consistent with the file it sits on.
- **Evidence:** the file's declaration state; PLATFORM-REVIEW §6.4 saw it on screen.
- **Fix:** record the filing on the seeded file (declaration `filed`, temporary number TD-26-0884731), or change the message to what the file shows. The duty-payment practice it names goes to BROKER-QUESTIONS.
- **Guarding test:** a seed test that every seeded message naming a temporary declaration number matches a file whose declaration is filed with that number.

### WRD-009 Seed: PAI's release recorded on a declaration that was never filed
- **Where:** `seed.ts:501-505` (`paiReleased("SF-26-0353", ...)`, comment "given on the filed declarations"), with SF-26-0353 `decl: { state: "approved" }` (`seed.ts:175`); SF-26-0361 "released last week" (`seed.ts:151`) with no filing or release.
- **Rule:** an agency's release follows the filed declaration (`refuse.releaseBeforeFiling`; `decl.card.sub` "An agency's release comes after the declaration").
- **Evidence:** the seed bypasses the rules with `withEnv(... agenciesAct: true)` and writes a state the rules refuse.
- **Fix:** file the seeded declarations before recording releases, through the same commands the walks use.
- **Guarding test:** a seed test that replays every seeded outcome through the rules' own refusal checks.

### WRD-010 The verify page says a document's number shows who signed it; by number Sila returns only the sender
- **Where:** `web/src/app/verify/page.tsx:35` ("Its number shows who sent and signed it, when, and whether a newer version exists").
- **Rule:** the public page is true to the service.
- **Evidence:** `server/src/routes/verify.ts:13-14` "By a document's number, only that a document with this number came through Sila from this company (no signer, no fingerprint)"; `:94-95` `describe(docs, false)`; the live box says so itself (`verify/live-verify.tsx:146`).
- **Fix:** "Its number shows which company sent it through Sila. Its PDF shows who signed it, when, and whether it changed."
- **Guarding test:** the live verify suite asserts the card text against the fields a number lookup returns.

### WRD-011 The privacy policy says the verify page reveals no document not presented to it; a set reference lists every document with its signer
- **Where:** `legal.ts:149` ("does not reveal any document that is not presented to it").
- **Evidence:** `server/src/routes/verify.ts:73-76`: by a bank set's reference the service returns each document in the set, with `describe(docs, true)` (signer's name and fingerprint). Whether the reference is guessable is M10's question (PLATFORM-REVIEW §5.6).
- **Fix:** either limit a set lookup to the set's own PDF fingerprint, or say in the privacy policy what a set reference shows and to whom. M10 decides the code side.
- **Guarding test:** a server test of `/api/verify` by set reference asserting the fields returned, matched to the privacy sentence.

### WRD-012 Hosting: the site's "data residency" line can't be evidenced, and a deck says "Hosted in Kuwait"
- **Where:** `app/platform/security/page.tsx:44-46` ("Data is stored in accordance with regional data residency requirements"); `Sila-Trusted-Trade-Lane.pdf` slide 14 ("Data kept in Kuwait: Hosted in Kuwait under national cybersecurity rules; only fingerprints ever leave"); `Sila-Timeline.pdf` "Servers in Kuwait".
- **Rule:** principle 4 (Kuwait hosting); claims true of the deployment.
- **Evidence:** `render.yaml:12`, `:121` `region: frankfurt`; Neon `eu-central-1` (CLAUDE.md); the privacy policy itself says data may be stored in the EU.
- **Fix:** the security page states where data is held today (Frankfurt, EU) and the plan for Kuwait hosting; the deck says "to be hosted in Kuwait". Hosting in Kuwait is an owner decision (PROMPT §7 item 7).
- **Guarding test:** none in code; a release checklist line comparing the security page to Render's region.

### WRD-013 The business plan has Sila filing declarations and taking brokers' fees; the site, the FAQ and the north star say Sila never files
- **Where:** `brand/deck/Sila-Business-Plan.pdf` (23 Oct; source `build_plan.py`): "lets Sila file declarations itself: half of all declarations by 2028", "Brokerage optional", "the brokers' fees come to Sila", "filed automatically from the checked sheet"; `Sila-Timeline.pdf` "Start filing declarations ourselves".
- **Rule:** north star §2 (free for brokers; brokers file in MicroClear), principle 6 (partners over enemies), FAQ `faq.ts` "Sila never files for you and automates nothing in government systems", brokers page "Sila never files for you".
- **Evidence:** the plan's own slides 1, 13, 14, 19, 21, 22, 23.
- **Fix:** an owner decision (`OWNER-DECISIONS.md`): this is strategy, not a defect to fix in code. If the plan stands, the broker-facing material must not promise what the plan reverses.
- **Guarding test:** none; owner decision.

### WRD-026 Pricing and billing: the terms promise a price list that doesn't exist
- **Where:** `legal.ts:366` ("fees set out in a separate written agreement or in a price list shown to you before you incur them"); `lib/site.ts` `PRICING`; research/17 §2 "Pricing and billing: Missing: not decided".
- **Evidence:** no price list or billing code; nothing is charged today.
- **Fix:** decide pricing (owner); until then the terms say all Services are free and any fee needs a written agreement and 30 days' notice.
- **Guarding test:** none; owner decision.

### WRD-027 No data processing agreement and no named sub-processors
- **Where:** privacy "Data controller and data processor" and "Service providers" (`legal.ts:168`); terms "Personal data protection".
- **Rule:** where Sila processes uploaded content on the organisations' behalf, the organisations need its terms of processing and the list of sub-processors (Practice).
- **Evidence:** no DPA text in the repository; providers unnamed (Render, Neon, Google for mail, Cloudflare in front per `render.yaml` TRUST_PROXY comment, the reader's provider).
- **Fix:** a DPA annex to the terms and a sub-processor list page.
- **Guarding test:** none; legal deliverable.

### WRD-030 Retention promises with nothing behind them, and the FAQ contradicts the privacy policy
- **Where:** `legal.ts:124`, `:130`, uploaded-content retention paragraph; FAQ `faq.ts:37` ("Nothing submitted is deleted or overwritten").
- **Evidence:** no purge or retention job in `server/src` (grep "purge", "retention", "retain": none); `commands.args` and signatures' IP and user agent kept with no purge (PLATFORM-REVIEW §5.10); account deletion exists (`server/src/auth/account-deletion.ts`). The FAQ says nothing is deleted; the privacy policy says content is deleted after the legal period and personal data within 30 days.
- **Fix:** one retention schedule, implemented as a job, and the FAQ and privacy policy saying the same thing.
- **Guarding test:** a db test that the retention job removes usage data older than a year and keeps file records for their legal period.

### WRD-037 "Every document verified at its source": Sila verifies the sender, not the issuer
- **Where:** home lead `app/page.tsx:54`; business plan "Verified at the source".
- **Evidence:** the verify page itself: "Sila doesn't check a certificate with the body that issued it" (`verify/page.tsx:27`); research/17 §5 item 6, issuers' verification (MOCI, KCCI) missing.
- **Fix:** "every document signed by the company that sends it and checked against the rest of the file".
- **Guarding test:** none; copy review.

## Low

### WRD-014 Trusted Trade Lane deck breaks the design rules
- **Where:** `brand/deck/Sila-Trusted-Trade-Lane.pdf` (22 Oct): all-caps headings ("HOW IMPORTS CLEAR TODAY", "WHAT KUWAIT GAINS", "ARCHITECTURE IN ONE PICTURE"), numbered markers "(01)" to "(06)".
- **Rule:** CLAUDE.md Design (no all caps, no numbered markers). **Fix:** re-cut or retire the deck. **Test:** none.

### WRD-015 The demo signs with "Kuwait Mobile ID · Qualified certificate · PACI"; no PACI integration exists
- **Where:** `components/sign-drawer.tsx:93`, `:144`, `:223`, `:291`; `sign.mobileIdCodeWords.1`; `doc-ui.ts:222`.
- **Evidence:** the drawer simulates the round trip ("Prototype: simulates the WebAuthn / Kuwait Mobile ID round-trip"); `connections.ts:16-18` needs PACI credentials; research/17 §5 item 4. The films are cut from the demo build (`walkthrough.cjs:1-3`).
- **Fix:** drop Mobile ID from the demo signing choices until it is integrated. **Test:** a component test that the demo offers only methods the live build has.

### WRD-016 Film narration: singular address, and a scene whose click no longer works
- **Where:** `brand/film/walkthrough.cjs:35-47`: captions "ما ينتظرك اليوم، وشحناتك", "تصلك المستندات أولاً، وتُفرج عنها لمن تختار", "ابدأ بشحنتك القادمة"; the first scene clicks `button[aria-label='تابع إلى الموقع']`, while the site's label is "تابعوا إلى الموقع" (`app/page.tsx:61`), and the `.catch` hides the miss.
- **Rule:** `ARABIC-TERMS.md` Style (plural of respect). **Fix:** plural captions; select the button by role, not by its words. **Test:** the film script fails when a scene's selector finds nothing.

### WRD-017 Arabic in the singular where the rule is the plural
- **Where:** `bank.setFooter.signed` ("تحقق من هذه المجموعة", printed on the bank set PDF); `seats-page.ts:30` ("اطلب دعوة جديدة"); seed notice N3 ("جدّدها لدى وزارة التجارة", `seed.ts:412`); seed KYB note ("تحقق من ورود اسم", `seed.ts:397`).
- **Fix:** "تحققوا", "اطلبوا", "جدّدوها", "تحققوا". **Test:** extend the P5 singular check in `msg-catalogue.test.ts` to word modules and seed text.

### WRD-018 Two names for the broker appointment
- **Where:** `notice.appointBroker.2` ("Client mandate signed"), `audit.endMandate.2` ("Ended mandate {id}"); the library name is "Broker appointment" (`library.ts:262`).
- **Fix:** "Broker appointment signed", "Ended broker appointment {id}". **Test:** `ui-words.test.ts` list of library names extended to the catalogue's English.

### WRD-019 A company called "they"
- **Where:** `act.brokerTurnedDown.1` ("Their reason"), `acts.surrender.paper` ("Issue the paper bill to them").
- **Rule:** TEXT-AUDIT A3. **Fix:** "Its reason", "to it". **Test:** A3 promoted to the gate for these two shapes.

### WRD-020 Internal research files cited to the reader as sources
- **Where:** `check-law.ts:65` ("(TRADE-FLOWS P1.1)", in English and Arabic); `catalog.ts:584` ("(TRADE-FLOWS S3)").
- **Fix:** cite the practice in words ("payment practice") or the rulebook. **Test:** a check that no user-facing string names a file in `docs/` or `research/`.

### WRD-021 Sila speaks as "we" on a platform screen
- **Where:** `library-ui.ts:271` ("We check it is exactly the file that was signed"; Arabic "نتحقق").
- **Rule:** TEXT-AUDIT A4. **Fix:** "Your browser checks it is exactly the file that was signed", as `live-verify.tsx:88` says. **Test:** A4 gate over word modules.

### WRD-022 Seeded people have addresses at real government domains
- **Where:** `seed.ts`: `customs.gov.kw` (7 addresses), `pai.gov.kw` (3), `pafn.gov.kw` (3), plus real-looking company domains and `sila.kw`.
- **Rule:** PROMPT §3 rule 9 (example parties use `@example.com`). Risk: mail to a real inbox if the demo data ever reaches a deployment with mail on.
- **Fix:** `@example.com` subdomains per party (`customs.example.com`). **Test:** a seed test that every seeded address ends in `example.com`.

### WRD-023 Who issues the authorised-signatory record: the guide says KCCI, the seed says the Public Authority for Manpower
- **Where:** `guide.ts:198-199` vs `seed.ts` PAPERS `type: "SIG"` "Public Authority for Manpower".
- **Fix:** settle with a broker which body issues the record customs asks for (BROKER-QUESTIONS), then align both. **Test:** a seed test that each seeded paper's issuer is the library's issuer for its type.

### WRD-024 "Marked released by {org}" loses the release in Arabic
- **Where:** `notice.recordRelease.3` (Arabic "سجّله {org}").
- **Fix:** "سجّل {org} الإفراج". **Test:** none beyond the catalogue contract; native read.

### WRD-025 "Clear" names the admin's wiping of every file
- **Where:** `act.clearFiles.1` ("Sila cleared every shipment file"), `notice.clearFiles.1`, `audit.clearFiles.1`, `admin.clearAllFiles`.
- **Rule:** "clear" is customs clearance in this trade; TEXT-AUDIT D1 (Sila clearing). **Fix:** "deleted every shipment file" / "Delete all files?". **Test:** the D1 gate rule reads "Sila clear(ed)".

### WRD-031 The privacy policy names Gmail as the sender; the deployment logs mail and sends from Proton
- **Where:** `legal.ts:114`; `render.yaml` `MAIL_TRANSPORT: log`, `MAIL_FROM: Sila <SilaTeam@proton.me>`; recipients and subjects in the log (PLATFORM-REVIEW §5.8).
- **Fix:** name the mail provider that runs, and say that delivery logs keep recipients and subjects. **Test:** none; release checklist.

### WRD-032 The terms say Sila screens against the lists of any authority with jurisdiction; Kuwait's list isn't screened
- **Where:** `legal.ts:346`; `screening/lists.ts` (UN, EU, OFAC, UK, US CSL); research/17 §2 "Kuwaiti parties and denied-party lists not yet".
- **Fix:** name the lists screened, or add Kuwait's national list. **Test:** a screening test per named list.

### WRD-035 Casual or loose wording
- **Where:** `goods.dutyGapWords.1` ("worth checking the codes ... before paying"); seed notice N2 ("the broker appointment filled itself", `seed.ts:411`).
- **Fix:** "check the codes, the origin and the value before paying"; "the broker appointment was added from your signed appointment". **Test:** none.

---

Not findings (to the lead, for other matrices): the importer's lead "Mark the goods released once customs releases them"
on a file at sea (PLATFORM-REVIEW §6.1) is a screen defect (M11/F2), its words are right; SF-26-0415's pre-shipment
KUCAS report for new tyres (§6.2) is M3's rule, recorded in M12 as `REVIEW-6.2`.
