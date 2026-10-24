# Ready for the closed tests: the week's plan

Written 24 October 2026. One week, Sunday 25 to Saturday 31 October, for everything the closed tests need: the
brokerage, its client and a customs official from our network working on Sila, the company established, and the data in
Kuwait. Below: what "ready" means, where the platform stands, the plan day by day, what depends on others and the
fallback for each, the tests, and your decisions.

## 1. What "ready" means

By Saturday 31 October:

1. **Real data only in Kuwait.** Production runs in a CITRA-licensed provider's Kuwaiti data centre, from an empty
   database. Staging in Frankfurt keeps test data only.
2. **The brokerage and its client do their whole part without us.** They register with their real papers and are
   verified the same day. They open a file and collect its documents, and the checks run. The licensed broker approves
   the declaration sheet and files in the customs system from it. Arabic or English, laptop or phone.
3. **What they read is true, and what doesn't apply to them is off.** Banks aren't on Sila yet, there is no eBL title
   for real trade, no chain, and no AI reading abroad.
4. **We can run it.** Monitored, backed up, a restore rehearsed, mail from Sila's own domain, a support channel, and
   feedback written down.
5. **The customs official has reviewed it.** An officer's seat on sample files, the government deck, a short guide and
   a walkthrough.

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
| Security | Review of 8–9 Oct: 120 findings traced, all fixed except three (Sunday, below). OWASP ASVS level 2 self-check. | `docs/compliance/SECURITY_BACKLOG.md`, `isms/pentest.md` |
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

## 3. The plan, day by day

### Sunday 25 October

| Who | What |
|---|---|
| You | <ul><li>File the company.</li><li>Send the hosting requirements sheet to Ooredoo, LEAN Services and Huawei Cloud (the CITRA-licensed providers in `research/03` §9), asking for access by Tuesday.</li><li>Book a penetration test that starts by Tuesday.</li><li>Engage counsel for the pilot agreement, the terms and the privacy notice.</li><li>Confirm the brokerage, the client and the official, with a kickoff today.</li><li>Register `sila.kw`, open to everyone through a CITRA-accredited registrar.</li><li>Approve the always-on plan for staging's sign-in.</li></ul> |
| Me | <ul><li>Hosting requirements sheet, by 10:00: two app instances, Keycloak, PostgreSQL with point-in-time restore and a daily encrypted export to a second Kuwaiti site, ClamAV, Sila's OCR service, TLS. Documents are kept in the database, so no separate storage.</li><li>Release the work branch's batch (`1c6ee3c`, `dfede6d`, `fc0e42e`): full gate, CI, deploy to staging.</li><li>Staging's sign-in on the always-on plan, once you approve.</li><li>Banks not on Sila: verify that the importer records its bank's part itself and Sila e-mails nothing to a bank that hasn't joined; fix if not.</li><li>A switch keeping eBL issuance off in production until counsel's rulebook (G5).</li><li>Production scripted end to end (containers, settings, backups, monitoring), so it goes up in hours once access comes.</li><li>Points for the pilot agreement for counsel: confidentiality, data processing in Kuwait, free of charge, feedback, either side may stop.</li></ul> |
| Kickoff with the brokerage and the client | <ul><li>The customs system's declaration entry, as screens or a printout, so the sheet follows its order and names.</li><li>The client's usual goods, origins, modes and payment terms.</li><li>Whether the client's suppliers send through their links this week, or the client uploads what it receives outside Sila.</li></ul> |

### Monday 26 October

| Who | What |
|---|---|
| Me | <ul><li>The declaration sheet aligned to the customs system's entry; the filing package checked against what the customs system accepts as attachments.</li><li>The client's goods and terms walked on the local stack, and any of your open practice questions they touch put to you (notional insurance, MOH cosmetics, certificates of analysis in several batches, MT103 against the proforma, PAAF plant quarantine, courier/postal and Doha Port).</li><li>Quick start guides in Arabic and English, one page each: the broker, the importer, the supplier's link.</li><li>The officer's guide, one page: shipment look-up, verification by number, the check report inside the declaration, heads-up notices, the integrity brief for the head of post.</li><li>The sample world on staging refreshed with the current release; the customs screens checked in Arabic.</li><li>The DPIA under CITRA's Data Privacy Protection Regulation (No. 26 of 2024), drafted for counsel: what Sila holds and why, retention, consent, correction and deletion, breach notice within 24 hours.</li><li>The feedback log (`docs/build/FEEDBACK.md`): who, which screen, what, how serious, the decision, the release that fixed it.</li></ul> |
| The brokerage and the client | Rehearsal on staging with sample papers: register, be verified, open a file, collect documents, prepare and approve a declaration |
| The official | A customs officer's seat at Shuwaikh on staging, in the sample world, with the guide |

### Tuesday 27 October

| Who | What |
|---|---|
| Me | <ul><li>Production in Kuwait built as soon as access comes: empty database, base data, Sila's admin; `HOST_COUNTRY=KW`, so the watcher reads customs' own sites; antivirus and OCR on; sandbox off.</li><li>The database roles split, so the app can't alter the append-only tables (security finding O1).</li><li>Mail from `sila.kw` with SPF, DKIM and DMARC, replacing the Gmail account.</li><li>Backups running; monitoring alerting you and me; logs kept in Kuwait.</li><li>Fixes from Monday's rehearsal, released to staging.</li></ul> |
| Penetration test | Starts on staging, test data only (scope: `isms/pentest.md`) |
| The official | One-hour walkthrough with us; the feedback written down |

### Wednesday 28 October

| Who | What |
|---|---|
| Me | <ul><li>Restore drill on production, timed and written down: at most 15 minutes of data lost, back in service within 4 hours (`isms/continuity.md`).</li><li>The release on production; the smoke check: health, jobs, sign-in, an e-mail delivered, public verification.</li><li>Penetration test findings fixed as they come.</li></ul> |
| You | The pilot agreement signed by the brokerage and the client, before their real papers go in |
| The brokerage and the client | Register on production with their real papers: the brokerage's commercial registration, customs broker licence, signature authentication and chamber membership; the client's import licence and customs code. Sila's reviewer verifies the same day |

### Thursday 29 October

| Who | What |
|---|---|
| The client | Uploads the documents of 5–10 recent shipments on production |
| Me | Each field's reading and each check's findings measured on them; false alarms fixed in the rules and released the same day. So far Sila's reader has been measured on about two dozen outside documents (ADR 0023) |
| The brokerage and the client | First live files in the afternoon |
| Penetration test | Report; fixes released; re-test of the fixes |

### Friday 30 and Saturday 31 October

| Who | What |
|---|---|
| Me | <ul><li>Fixes from the live files, released daily; a blocker at once.</li><li>The feedback written down; what changes next.</li><li>`STATUS.md` rewritten as the single resume point; the task list cut to what is open.</li><li>The old demo retired, if you approve.</li></ul> |
| You and me | Review on Saturday: what works, what the testers said, what is open |

## 4. What depends on others, and the fallback

| Dependency | Needed by | If it's late |
|---|---|---|
| Hosting access in Kuwait | Tuesday | The contract can be signed in your name or an existing company's and moved to the new company later, so the company's papers don't hold it up. Without access, nothing real goes in: the testers keep working on staging with sample papers, and real files start the day production passes its checks |
| The company | Not needed by the platform this week, if the hosting contract is signed as above | `.com.kw`, Google's app verification and the trademark wait for it |
| The penetration test | Starts Tuesday | Our own gate (G1) puts it before real data. If no firm can start by Tuesday, either real files wait for its report, or they start on production after our own checks (CI's ZAP scan, the review of 8–9 Oct) with the test following. Your call |
| Counsel | Pilot agreement by Wednesday | Real papers go in only once the agreement is signed. The terms and privacy notice already on the site are our drafts until counsel's review |
| `sila.kw` | Tuesday | Mail goes out from Sila's Gmail account meanwhile; it works, but under Gmail's limits for an unverified app |

## 5. Tests

| When | What |
|---|---|
| Every change | `scripts/check.sh`: types, lint, the core tests; `--db` when server code or the database changed |
| Every release | `scripts/check.sh --full` (every walk with each party's screens, about 4,900 tests, and the database lane); then CI: the live suites from an empty database, ZAP, the layout check on every page, the text gate, the coverage floor |
| Production, before real data | The restore drill, timed; the smoke check |
| Before the first live file | The rehearsal on staging; the client's goods and terms walked; the real documents measured |
| After every production deploy | The smoke check |

## 6. Your decisions, Sunday morning

1. **Hosting:** which provider, and whose name signs if the company isn't ready.
2. **Penetration test:** the firm, and whether real files wait for its report.
3. **Counsel** for the pilot agreement, the terms, the privacy notice and the DPIA.
4. **Reading:** Sila's own reader and OCR, in Kuwait (recommended). The AI reader stays off (G2).
5. **Suppliers this week:** through their links, or the client uploads what it receives outside Sila.
6. **The official sees sample files only.** Real files reach customs once official access is agreed, and then only
   with the importer's consent.
7. **Staging's sign-in on the always-on plan.**
8. **Retire the old demo**, and `main` as the record of releases.
9. **Your open practice questions**, only those the client's goods touch.

Kept as they are: the second factor required of customs and Sila's staff and offered to companies; request-link tokens
kept readable so the importer can copy a link again (security finding O2: a link closes with its request and is rotated
when its party changes); the reminders reading every open file at once (O4: matters only at thousands of files).
