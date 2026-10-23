# Month 1 readiness

Written 23 October 2026, for the restart on Sunday 25 October. Month 1 of the action plan (`brand/deck/Sila-Timeline.pdf`)
and what the platform needs to be ready for it: what is built, what is left, the order of work, the tests, and the
decisions only you can take.

## 1. Month 1, and what "ready" means

| Month 1 | To secure |
|---|---|
| Closed tests with one friendly brokerage and one of its clients | They take part; their feedback written down |
| A customs official from our network reviews the documentation | The official taking part; the feedback written down |
| Company establishment | The company established |
| Servers in Kuwait, for data hosting compliance | Data hosted in Kuwait, compliant |

The platform is ready for Month 1 when five things hold before the first real document goes in:

1. **Real data only in Kuwait.** Production runs in a CITRA-licensed provider's Kuwaiti data centre, from an empty
   database. Staging in Frankfurt keeps test data only. This is our own gate G1: Kuwait hosting, security baseline,
   penetration test, DPIA (`research/23_BUILD_PLAN.md`).
2. **The brokerage and its client do their whole part without us.** They register with their real papers and are
   verified the same day. They open a file and collect its documents, and the checks run. The licensed broker approves
   the declaration sheet and files in the customs system from it. All of this works in Arabic or English, on a laptop
   or a phone.
3. **What they read is true, and what does not apply in Month 1 is off.** Banks join in Month 2. There is no eBL title
   for real trade, no chain, and no AI reading abroad.
4. **We can run it.** It is monitored and backed up, a restore has been rehearsed, mail comes from Sila's own domain,
   there is a support channel, and feedback is logged.
5. **The customs official has what to review.** That means an officer's seat on sample files, the government deck and
   a short guide.

## 2. Where the platform stands

### Built and proved

| Area | State | Proof |
|---|---|---|
| Every party's part of an import, end to end | **Configurations:** every Incoterm. Every payment: advance, open account, D/P, D/A, letter of credit. Sea on a paper bill, a waybill or an eBL; air; road. Goods under every agency the tariff names. **Turns:** declines, returns, questions, agency outcomes, cancellations, and bank refusals in every order UCP 600 Art. 16 and URC 522 Art. 26 allow. **Planted defects** in every document. | Release gate of 24 Oct: 4,914 walk tests, each party's screen checked at every step. 346 database tests. |
| The live product from an empty database | The way production will start | CI's live suites: sea under a credit, eBL, air under a collection, road from the GCC, the exceptions. Plus OWASP ZAP and a local chain. |
| Real use on hosted | 22–23 Oct: three companies registered with real addresses and were verified by Sila's admin. They worked a file from the supplier's link to the approved declaration. A brokerage invited by e-mail registered and found its appointment waiting. | 61 checks, every e-mail read back (`RELEASE_2026-10-24.md`) |
| Customs and the agencies | The 11 promises on the government page, each held to the code that delivers it | `CUSTOMS-PROMISES.md`; every walk compares the desks with Sila's view |
| Banks | Audited against UCP 600, URC 522 and ISBP | `BANKS-AUDIT.md` |
| What each party reads | Every text audited. The mechanical rules fail CI. Arabic is in the plural of respect, and "the customs system" is used throughout. | `TEXT-AUDIT.md`; CI's text gate |
| Screens | Every page checked on a laptop and a phone: nothing cut, nothing past the edge | CI's layout check |
| Rules core | 94 % of statements and 85 % of branches reached | Coverage floor in CI (`COVERAGE.md`) |
| Reference data | Kuwait's tariff (13,412 lines); UN/LOCODE; the Central Bank of Kuwait's rates; the UN, EU, US and UK sanctions lists daily; 34 legal instruments article by article; the regulation watcher | `READINESS.md`, ADR 0013, 0025 |
| Security | Review of 8–9 Oct: 120 findings traced, all fixed except three (B5 below). OWASP ASVS level 2 self-check. | `docs/compliance/SECURITY_BACKLOG.md`, `isms/pentest.md` |
| Sales material | Broker deck, government deck, business plan and action plan, in English and Arabic | `brand/deck/` |

### On the work branch, not yet released

| Commit | What |
|---|---|
| `1c6ee3c` | A file's bar turns red only for a problem in the reader's own view. A delivery order received outside Sila names who issued it. |
| `dfede6d` | A grouped e-mail's subject leads with the newest event. The desk lists every document due, with no two-week window. |
| `fc0e42e` | Arabic screens keep a Latin company name's full stop at its end. |

### Hosted today: staging, test data only

| Service | Plan | State |
|---|---|---|
| App (`sila`) | Render Starter, Frankfurt | Always on. Mail goes through Sila's Gmail account. Sanctions screening, due diligence, exchange rates, valuation benchmarks and the regulation watcher are on. The sandbox is on. |
| Sign-in (`sila-signin`, Keycloak) | Render free, Frankfurt | Sleeps after 15 idle minutes, so the first sign-in after a pause takes minutes |
| Database | Neon, Frankfurt | The provider's point-in-time restore. No export under a second account yet. |
| Website (`sanad`) | Render static site | Live |
| Switched off | | OCR for scans (no OCR service running), antivirus (no ClamAV), the AI reader (G2), the seal (no certificate), the chain (G4), eBL exchange with other platforms (no DCSA platform code) |

## 3. What is left, by track

### A. Production in Kuwait (blocks real data)

| # | What | Who | Effort |
|---|---|---|---|
| A1 | **Hosting provider.** Shortlist: Ooredoo, LEAN Services and Huawei Cloud, the CITRA-licensed providers confirmed in `research/03` §9. I write a one-page requirements sheet for their quotes. The contract needs the company. | You sign; I write the sheet | Sheet: half a day |
| A2 | **The environment.** <ul><li>The app, two instances.</li><li>Keycloak.</li><li>PostgreSQL with point-in-time restore, plus a daily encrypted export to a second Kuwaiti site.</li><li>ClamAV, and Sila's OCR service.</li><li>TLS and secrets.</li></ul>Documents are kept in the database, so no separate storage is needed. | Me | 2–3 days after access |
| A3 | **Production settings.** <ul><li>Empty database, base data and Sila's admin.</li><li>`HOST_COUNTRY=KW`: the watcher reads customs' own sites, which answer only from Kuwait, and the tariff can come from customs.</li><li>Antivirus and OCR on; sandbox off.</li><li>Mail over SMTP from the domain.</li></ul> | Me | Within A2 |
| A4 | **Database roles split** (security finding O1): the app's role can no longer alter the append-only tables | Me | Half a day |
| A5 | **Backups and a restore drill:** at most 15 minutes of data lost, back in service within 4 hours (`isms/continuity.md`). The drill is timed and written down before real data. | Me | 1 day |
| A6 | **Monitoring:** uptime and the jobs' health (`/api/health/jobs`) alert you and me; logs kept in Kuwait | Me | 1 day |
| A7 | **Releasing to production:** from `sila-redesign` once CI is green and staging checked. Migrations and rollback written in a runbook. | Me | 1 day |
| A8 | **Domain and mail.** `sila.kw` has been open to everyone since October 2025 through a CITRA-accredited registrar, so it can be registered now. A mailbox provider on it, with SPF, DKIM and DMARC, and the app sending from it. This replaces the Gmail account: an unverified app, under Gmail's limits. | You register; I do DNS and settings | 1 day |
| A9 | **Staging sign-in always on** (Render Starter), so rehearsals and the official's review don't wait minutes at sign-in | You approve the cost | Minutes |

### B. Security and privacy (gate G1)

| # | What | Who |
|---|---|---|
| B1 | **External penetration test,** scoped in `isms/pentest.md`. It runs on staging with test data and includes a re-test of the fixes. Book it in week 1; it takes one to two weeks. | You engage the firm; I support and fix |
| B2 | **DPIA under CITRA's Data Privacy Protection Regulation** (No. 26 of 2024). It covers: <ul><li>what Sila holds, and for what purpose;</li><li>retention;</li><li>consent;</li><li>correction and deletion;</li><li>breach notice to CITRA within 24 hours.</li></ul> | I draft from `isms/privacy.md`; counsel reviews |
| B3 | **Terms and privacy notice.** Our drafts are live on the site in English and Arabic (`web/src/lib/legal.ts`); counsel reviews them before real users. | Counsel |
| B4 | **Pilot agreement** with the brokerage and the client: confidentiality, data processing, free of charge, feedback, either side may stop | Counsel |
| B5 | **The three open findings.** O1 is done in A4. O2: request-link tokens are kept readable so the importer can copy a link again. That is acceptable for Month 1, because a link closes with its request and is rotated when its party changes. O4: the reminders read every open file in one go, which matters only at thousands of files. | Me (O1) |
| B6 | **Second factor.** Required of customs and Sila's staff and offered to companies, as you decided. It stays so for Month 1. | |

### C. The product for the closed test

| # | What | Who |
|---|---|---|
| C1 | **Release the work branch's batch:** full gate, CI, deploy | Me, Sunday |
| C2 | **What is off in Month 1, and how the product behaves.** <ul><li>**Banks** are outside Sila in Month 1. I verify the path where the importer records its bank's part itself and Sila e-mails nothing to a bank that hasn't joined. If that path is missing, I add it.</li><li>**eBL:** issuing one needs the carrier on Sila and verified, so none will be issued in Month 1. I add a switch that keeps eBL issuance off in production until G5, counsel's rulebook.</li><li>**The chain, eBL exchange with other platforms, the seal and the AI reader** stay off.</li></ul> | Me |
| C3 | **Real documents, measured before live files.** With the client's consent, it uploads the documents of 5–10 recent shipments to production in Kuwait, once A and B1 are done. We measure each field's reading and each check's findings, and fix false alarms in the rules before the live files. So far Sila's reader has been measured on about two dozen outside documents (ADR 0023). | Client, me |
| C4 | **The declaration sheet against the customs system.** The brokerage shows us the customs system's declaration entry, as screens or a printout. The sheet then follows its order and names, so the broker keys straight through. The filing package is checked against what the customs system accepts as attachments. | Brokerage, me |
| C5 | **Onboarding rehearsal.** <ul><li>On staging, the brokerage and the client register with sample papers.</li><li>On production, they register with their real ones. The brokerage brings its commercial registration, customs broker licence, signature authentication and chamber membership. The client brings its import licence and customs code.</li><li>Sila's reviewer verifies the same day, against a written checklist.</li></ul> | Them, me |
| C6 | **Their goods and routes.** We ask the client for its usual goods, origins, modes and payment terms, and walk exactly those on the local stack before its first live file. Any of your open practice questions they touch is settled first: notional insurance, MOH cosmetics, certificates of analysis in several batches, MT103 against the proforma, PAAF plant quarantine, courier/postal and Doha Port. | Client, you, me |
| C7 | **Suppliers.** The client first uploads the documents it receives outside Sila. Then it invites one supplier willing to send through its link. A supplier gets Sila's e-mails, so the client asks it first. | Client |
| C8 | **Quick start guides,** one page each in Arabic and English, for the broker, the importer and the supplier's link. Taken from the broker deck and the screens. | Me |
| C9 | **Feedback written down.** A log in `docs/build/FEEDBACK-M1.md` records: <ul><li>who;</li><li>which screen;</li><li>what;</li><li>how serious;</li><li>the decision;</li><li>the release that fixed it.</li></ul>A weekly session with the brokerage and the client, and e-mail to Sila's team for anything urgent. | You, me |
| C10 | **Support:** answered the same working day. We use screen sharing for problems; production has no sandbox, so we never open their seats. | You, me |
| C11 | **Fixes during the test:** one release a day; a blocker ships at once | Me |

### D. The customs official's review

| # | What |
|---|---|
| D1 | **A seat on sample files only.** A customs officer's seat at Shuwaikh on staging, in the sample world: files at every stage, every agency, the monthly brief. Real files reach customs once official access is agreed in Month 2, and then only with the importer's consent. |
| D2 | **Sample world refreshed** on staging with the current release, with the customs screens checked in Arabic |
| D3 | **Material and walkthrough.** The government deck (English and Arabic) and a one-page officer's guide covering: <ul><li>shipment look-up;</li><li>verification by number;</li><li>the check report inside the declaration;</li><li>heads-up notices;</li><li>the monthly brief.</li></ul>Then a one-hour walkthrough with us. |
| D4 | **Feedback** in the same log as C9 |

### E. Company establishment: what the platform needs from it

- **The papers:** a commercial licence covering software and IT services, membership of the Chamber, and a bank account.
  These unblock the hosting contract (A1), `.com.kw`, Google's app verification and the trademark "Sila / صلة".
- **The accounts:** GitHub, Render, Neon, Google, the domain and the hosting provider move into the company's name.
  The secrets go into your sealed copy.

### F. Consolidation

| # | What |
|---|---|
| F1 | **Retire the old demo** (your decision): its CI step, its stand-in documents and its path in the rules core. CI gets shorter and nothing confuses it with the product. |
| F2 | **One resume point.** `STATUS.md` was last rewritten on 9 October. I rewrite it as the single resume point and fold in where `READINESS.md` and `LAUNCH.md` repeat it. |
| F3 | **The task list cut to this plan.** About forty items are still marked in progress from earlier nights. Each is either released (22–24 Oct) or moved here. |
| F4 | **`main` as the record of releases,** fast-forwarded to each release that passes CI and the hosted check (your word) |

## 4. Tests: what runs and when

| When | What |
|---|---|
| Every change | `scripts/check.sh`: types, lint, the core tests; `--db` when server code or the database changed |
| Every release | `scripts/check.sh --full`: every walk with each party's screens (about 4,900 tests) and the database lane. Then CI: the live suites from an empty database, ZAP, the layout check on every page, the text gate, the coverage floor. |
| Before any real data | The penetration test and its re-test; the restore drill, timed; the production smoke check (health, jobs, sign-in, an e-mail delivered to our mailbox, public verification) |
| Before the first live file | Real documents measured (C3); the onboarding rehearsal (C5); the client's configurations walked (C6) |
| After every production deploy | The production smoke check |
| Weekly | The feedback session; jobs' health; a backup checked |

The old demo's suites stay out, and no suite runs for a change it doesn't reach.

## 5. Week by week, from Sunday

| Week | You | Me | With the brokerage, client and official |
|---|---|---|---|
| **1** · 25–29 Oct | <ul><li>File the company.</li><li>Ask three providers for quotes.</li><li>Book the penetration test.</li><li>Engage counsel.</li><li>Confirm the participants and a kickoff date.</li><li>Register `sila.kw`.</li><li>Approve the always-on staging sign-in.</li></ul> | <ul><li>Release the batch (C1).</li><li>Requirements sheet (A1).</li><li>Production runbook: setup, deploy, backup, restore, monitoring.</li><li>The Month 1 switches (C2).</li><li>Quick starts and officer's guide (C8, D3).</li><li>Sample world refreshed (D2).</li><li>Feedback log (C9).</li><li>`STATUS.md` and the task list (F2, F3).</li></ul> | <ul><li>Kickoff on staging: sample papers, a sample file.</li><li>The customs system's declaration entry (C4).</li><li>The client's usual goods and terms (C6).</li></ul> |
| **2** · 1–5 Nov | <ul><li>Choose the provider; sign.</li><li>Counsel on terms, privacy and the pilot agreement.</li></ul> | <ul><li>Production in Kuwait (A2–A7) once access comes.</li><li>Domain mail (A8).</li><li>DPIA draft (B2).</li><li>The client's configurations walked.</li><li>Sheet aligned to the customs system.</li></ul> | <ul><li>The official's session on staging (D).</li><li>Penetration test on staging.</li></ul> |
| **3** · 8–12 Nov | Pilot agreement signed | <ul><li>Penetration test fixes and re-test.</li><li>Restore drill.</li><li>Production smoke check.</li><li>Rules fixed from C3.</li></ul> | <ul><li>Brokerage and client register on production with real papers and are verified.</li><li>Past documents measured (C3).</li></ul> |
| **4** · 15–19 Nov | Weekly session | Daily fixes | <ul><li>First live files.</li><li>End of month: the feedback written down, what changes before Month 2's roll-out, and the material for the official talks with customs.</li></ul> |

**Critical path:** the company, then the hosting contract, then production in Kuwait, then real files. Everything on
staging runs in parallel and waits for none of it: the rehearsal, the official's review, the guides and the sheet. If
the company or the contract slips, the live files slip by the same.

## 6. Decisions needed from you

1. **Hosting provider,** after the quotes (A1).
2. **Penetration test firm, and when real files start.** I recommend that real files wait for the test's report.
3. **Counsel** for the terms, the privacy notice, the pilot agreement and the DPIA's review.
4. **Reading in Month 1.** I recommend Sila's own reader and OCR, running in Kuwait. The AI reader stays off (G2).
5. **Suppliers in Month 1** (C7).
6. **The official sees sample files only in Month 1** (D1).
7. **Staging sign-in always on** (A9).
8. **Retire the old demo, and `main` as the record of releases** (F1, F4).
9. **Your open practice questions:** only those the client's goods touch (C6).

## 7. Ahead, for Month 2

Named now so they don't surprise:

- **More brokerages:** each takes the reviewer's time to verify.
- **Banks on Sila:** `BANK-ONBOARDING.md`; each bank's trade-finance domain added to `banks.ts`.
- **Customs and agency seats on production,** after the official talks. A second factor is already required of them.
- **Later items:** the seal's certificate, DCSA's platform code and the in-country AI reader (#193). Anchoring on a
  public chain stays later (G4).
