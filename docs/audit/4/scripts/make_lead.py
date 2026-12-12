#!/usr/bin/env python3
"""The lead's hand decisions for audit 4, written to lead.json: the verifier's corrections (binding), sections,
the order to fix, the plain words of the report and the backlog."""
import json, re
A4 = "/home/user/audit4/docs/audit/4"
FIELDS = ["ID", "Reopens", "Severity", "Section", "Title", "Where", "What it's about", "What's wrong", "The rule beneath it",
          "What it threatens", "How it should be", "The fix", "The guard", "Basis", "How checked", "Confidence",
          "For the developer", "Screenshot"]
vf = open(f"{A4}/agents/VF.md", encoding="utf-8").read()
over = {}
for m in re.finditer(r"^#### ((?:RL|FD|PS)-\d+) corrections\s*$(.*?)(?=^#### |^## |\Z)", vf, re.M | re.S):
    fields = {}
    for line in m.group(2).splitlines():
        for f in FIELDS:
            if line.startswith(f + ": "):
                fields[f] = line[len(f) + 2:].strip()
                break
    over[m.group(1)] = {"fields": fields}

section_of = {"RL-01": 3, "RL-02": 3, "RL-05": 3, "RL-03": 5, "RL-04": 5, "RL-06": 7,
              "FD-01": 8, "FD-03": 8, "FD-02": 6, "FD-06": 6, "FD-10": 6, "FD-04": 4, "FD-05": 4, "FD-07": 4, "FD-09": 4,
              "FD-11": 4, "FD-08": 10, "PS-02": 9, "PS-17": 9, "PS-03": 11, "PS-06": 11, "PS-09": 11, "PS-18": 11,
              "PS-07": 10, "PS-08": 10, "PS-10": 10, "PS-11": 10, "PS-15": 10, "PS-16": 10,
              "PS-01": 12, "PS-04": 12, "PS-05": 12, "PS-12": 12, "PS-13": 12, "PS-14": 12, "PS-19": 12}
fix_order = ["FD-01", "RL-01", "RL-05", "RL-02", "RL-03",
             "PS-02", "PS-03", "FD-06", "FD-02", "FD-03", "FD-04", "RL-04", "FD-05", "PS-01", "PS-05", "PS-04",
             "PS-06", "PS-18", "FD-09", "PS-10", "PS-07", "FD-08", "PS-17", "RL-06", "FD-10", "FD-07", "PS-11", "PS-16",
             "PS-08", "PS-09", "FD-11", "PS-15", "PS-12", "PS-13", "PS-14", "PS-19"]
first = {
 "FD-01": ["On a file into the airport under one multimodal bill, paid through the bank, the delivery order can be issued while the bank still holds the original bill.", "the seller may lose the security of its collection or credit: goods released before the importer pays."],
 "RL-01": ["When the importer says yes to the narcotics and precursors question, the file asks only MOH's permit and drops the other approval the same goods need (MOI's forensic laboratory, MOI weapons, civil aviation).", "goods held at the port for the missing approval."],
 "RL-05": ["The UN arms bans on Iran and North Korea cover only weapons (chapter 93) and tanks (8710); military aircraft, helicopters, warships and their parts that Kuwait's own tariff names as military open with no warning.", "an importer may procure what a Security Council measure binding on Kuwait bars."],
 "RL-02": ["A file with goods of GCC origin and goods of Arab origin asks two certificates of origin under the same key, so the Arab certificate lands on the GCC item.", "the Arab claim can never be judged and the file never completes."],
 "RL-03": ["When the GCC claim is met but the Arab claim fails, the declaration sheet charges duty on the GCC line too (KWD 307.000 where about KWD 154 is owed); it shows once RL-02 is fixed.", "the broker may key an overstated duty into MicroClear."],
 "PS-02": ["A request link's e-mail that failed is never shown to the importer: the server looks the mail up by a field the stored mail doesn't have.", "a supplier or bank never gets the link while the importer thinks it was sent; documents late."],
 "PS-03": ["Any Sila staff seat, whatever its permission, can download any company's file record as a PDF, and nothing is written to the audit log.", "a company's whole file leaves Sila outside its parties, unaudited."],
 "FD-06": ["The free-time warning fires only at exactly 3 or 1 days left: a delivery order arriving with 2 days skips the first warning, and one on the last day gets none.", "demurrage and storage charges the importer was not warned of."],
 "FD-02": ["The broker can close a file whose declaration is approved but not yet filed; the owner's ruling keeps that for the importer.", "the importer loses the decision on its own goods."],
 "FD-03": ["The bank's own reference is required on six bank acts but not when a bank takes on or declines a collection, nor when it declines financing.", "the parties have no reference to quote to the bank."],
 "FD-04": ["Under a credit that calls for no packing list (or certificate of origin), the supplier's invoice form requires weights, marks (or origin) and says the credit asks for them, whatever the credit says.", "extra work and a false reason given to the supplier."],
 "RL-04": ["The car's model-year check runs on 8 of the 24 tariff lines split by model year; most passenger cars (8703.23 and 8703.24) are never checked.", "a car declared under the wrong tariff line (no duty difference today)."],
 "FD-05": ["The file's record PDF, marked built as 'documents, history, checks', holds no checks.", "a party keeping the record as proof of what Sila checked has none."],
 "PS-01": ["The deploy script lets through a release run part that was cancelled, treating it as replaced by its own sibling in the same run.", "a commit with part of its release run unproved may reach Test (Production still needs the owner's word)."],
 "PS-05": ["The release run cancels the cheap push run on the same branch, and it costs 30 to 35 minutes and 339 to 377 job-minutes, not the 25 minutes and 250 claimed.", "failures a 12-minute run finds cost a full release run; planning on wrong figures."],
 "PS-04": ["The free preflight caught only 1 of the 7 failures of release runs 433 and 442: it samples walks by position, not by what they vary.", "paid release runs keep failing on what a free run could find."],
 "PS-06": ["An uploaded PDF whose action opens an outside address passes the scan when the words '/S /GoTo' appear anywhere in its action.", "a document that sends whoever opens it to an outside address reaches every party."],
 "PS-18": ["A failed e-mail's provider error, which often quotes the recipient's address, goes to the log unmasked.", "addresses kept in logs outside the retention Sila states."],
 "FD-09": ["The credit's transhipment term is checked, but the reader never reads the port of transhipment off the bill.", "a bill showing transhipment of goods not in containers passes unless the sender types the port."],
 "PS-10": ["Three request-link pages opened without their token stay on 'Loading' for ever.", "a supplier, bank or line with a cut link waits and never asks for a new one."],
 "PS-07": ["The file's 'Record (PDF)' download fails silently (FD-08 is the same line).", "the person waits for a file that never comes."],
 "PS-17": ["An e-mail that bounces after the provider accepted it is never recorded as failed.", "the importer is not told a link went to a wrong address."],
 "RL-06": ["The narcotics permit item names the wrong MOH unit.", "the importer may ask the wrong unit for the permit."],
 "FD-10": ["A person removed from the brokerage stays on the clients assigned to them, and the admin can then no longer change that client's team.", "a client shown as handled by someone who left."],
 "FD-07": ["The goods-line boxes the forms require carry no reason, and the guard that checks every required box has a reason doesn't reach them.", "a sender is not told why a line box is required."],
 "PS-11": ["On a touch phone the file's act buttons are 36 to 38 px, not the 44 px the earlier fix promised, and the phone check claimed in CI doesn't exist.", "mis-taps on acts that send or decline."],
 "PS-16": ["Sila's monitoring page scrolls sideways on a phone when a company's name is long.", "the act buttons off screen."],
 "PS-08": ["A rules editor sees an empty Analytics page with no reason; the overview asks a read the seat may not make.", "staff read 'no data' where it is 'not yours'."],
 "PS-09": ["Analytics shows part of a month's duty as the whole month's.", "a part read as the whole."],
 "FD-11": ["The record PDF's Arabic sentences carry English dates; the customs brief has the same.", "a mixed-language line in an official record."],
 "PS-15": ["CI's screen crawl leaves out agency, bank, shipping line, shipping agent, forwarder and rules-editor seats.", "a party's screen that breaks in Arabic or on a phone ships unseen."],
 "PS-12": ["The wording guard reads quoted strings only and misses text written between tags, and the Arabic comma and semicolon.", "untranslated words ship with the guard reporting clean."],
 "PS-13": ["The core boundary guard misses single-quoted and side-effect imports.", "the shared core may pick up a browser dependency unseen."],
 "PS-14": ["The coverage floor covers 12 of 205 rules files.", "new rules ship with no coverage signal."],
 "PS-19": ["A sign-in realm change is redeployed but never applied, and the deploy says it reached people.", "a release that needs a realm change runs without it, reported done."],
}
tags = {
 "RL-01": {"document": ["MOH narcotics and precursors permit", "MOI and DGCA approvals"], "agency": ["MOH", "MOI", "DGCA"], "party": ["Importer"]},
 "RL-02": {"document": ["Certificate of origin"], "party": ["Supplier", "Importer"]},
 "RL-03": {"box": ["Box 31 (duty per item)", "The sheet's total duty"], "party": ["Broker"]},
 "RL-04": {"box": ["The tariff line (commodity code)"], "agency": ["Customs"]},
 "RL-05": {"party": ["Importer"]},
 "RL-06": {"document": ["MOH narcotics and precursors permit"], "agency": ["MOH"]},
 "FD-01": {"document": ["Multimodal bill of lading", "Delivery order"], "party": ["Bank", "Forwarder's agent"]},
 "FD-02": {"party": ["Broker", "Importer"]}, "FD-03": {"party": ["Bank"]},
 "FD-04": {"document": ["Commercial invoice"], "party": ["Supplier"]},
 "FD-05": {"document": ["The file's record (PDF)"]}, "FD-06": {"document": ["Delivery order"], "party": ["Importer", "Broker"]},
 "FD-07": {"document": ["Commercial invoice", "Packing list"], "party": ["Supplier"]},
 "FD-09": {"document": ["Bill of lading"], "party": ["Bank"]}, "FD-10": {"party": ["Broker"]},
 "FD-11": {"document": ["The file's record (PDF)", "Customs' monthly brief"]},
 "PS-01": {"release": ["scripts/deploy.mjs"]}, "PS-02": {"party": ["Importer", "Supplier"]},
 "PS-03": {"document": ["The file's record (PDF)"], "party": ["Sila staff"]}, "PS-04": {"release": ["scripts/preflight.sh"]},
 "PS-05": {"release": [".github/workflows/ci.yml", "CLAUDE.md's time claims"]}, "PS-07": {"document": ["The file's record (PDF)"]},
 "PS-08": {"party": ["Sila staff"]}, "PS-09": {"party": ["Sila staff"]}, "PS-10": {"party": ["Supplier", "Bank", "Shipping line"]},
 "PS-12": {"release": ["check-wording"]}, "PS-13": {"release": ["check-core-boundary"]}, "PS-14": {"release": ["coverage-floor"]},
 "PS-15": {"release": ["The crawl (live suite)"]}, "PS-16": {"party": ["Sila staff"]}, "PS-19": {"release": ["scripts/deploy.mjs"]},
}
backlog = []
def B(what, ids, sev, size, rule, waits="nothing"):
    backlog.append({"what": what, "ids": ids, "severity": sev, "size": size, "rule": rule, "waits": waits})
B("Hold the delivery order while the bank holds a multimodal bill into the airport", ["FD-01"], "High", "S", "procedure.ts billAtBank: gate on paperBills(s), not on mode")
B("Give MOH's narcotics permit its own document type so the goods' other approvals stay asked, and name its MOH unit", ["RL-01", "RL-06"], "High", "S", "engine.ts buildChecklist one item per type; requirements.ts moh-controlled; itemFor ignores r.label")
B("One arms list for the UN bans on Iran and North Korea, covering the lines Kuwait's tariff names military", ["RL-05"], "High", "S", "regulation/lists.ts IRAN_ARMS and DPRK_BANNED's arms entries")
B("Key each origin group's certificate apart, then take the duty exemption line by line for the claim that failed", ["RL-02", "RL-03"], "High", "M", "engine.ts reorigin and itemFor keys; filing.ts gccClaimUnmet and tariff.ts dutyLine")
B("Hosted security settings, Test first then Production: the app's own database login, files key, backups apart with a restore drill, the mail records", ["SEC-A005", "SEC-A006", "SEC-A009", "SEC-A020"], "High", "S", "render.yaml and hosted settings", "the owner's word for each change on Production; the mail records at Wix")
B("Launch gates outside the code: the company, the terms and data agreement with counsel, hosting in Kuwait", ["third audit backlog 18"], "High", "L", "outside the code", "the company's incorporation, counsel and a Kuwaiti host")
B("Show a request link's failed e-mail by reading the opened token, and record bounces after the provider accepted", ["PS-02", "PS-17"], "Medium", "M", "core/projection.ts mail lookup; outbox delivery status")
B("Serve the file's record only to its parties (or audited staff with the preview permission)", ["PS-03"], "Medium", "S", "routes/api.ts /api/files/:id/record")
B("Warn of free time by band (3 days or less, then the last day), not on exact days", ["FD-06"], "Medium", "S", "actions.ts remindDue free-time block")
B("Before filing only the importer closes; the broker closes once the declaration is filed", ["FD-02"], "Medium", "S", "policy.ts closesUncleared")
B("Require the bank's own reference on a collection's answer and a financing decline", ["FD-03"], "Medium", "S", "actions.ts answerCollection, answerFinancing")
B("Ask the invoice to state what the credit's 46A asks, not what its missing calls imply", ["FD-04"], "Medium", "M", "bank.ts invoiceStatesUnderCredit")
B("Read the model-year split from the national digits or the Arabic name for all 24 car lines", ["RL-04"], "Medium", "S", "engine.ts MODEL_YEAR, modelYears")
B("Put the file's checks in its record PDF", ["FD-05"], "Medium", "S", "server/src/pdf/record.ts recordPdf")
B("Count a cancelled release-run part as replaced only by a later run of the same check in another workflow run", ["PS-01"], "Medium", "S", "scripts/deploy.mjs replaced")
B("Keep the push run from being cancelled by the release run, balance the database split, and state the release run's real time and cost", ["PS-05"], "Medium", "S", ".github/workflows/ci.yml concurrency; server/scripts/test.mjs; CLAUDE.md")
B("Sample the preflight's walks by what they vary, across every share", ["PS-04"], "Medium", "M", "server/test/journeys.test.ts sampled; scripts/preflight.sh")
B("Test a PDF action's own /S type, following references and /Next", ["PS-06"], "Low", "S", "server/src/files/scan.ts onlyShowsAPage")
B("Mask e-mail addresses in every logged string", ["PS-18"], "Low", "S", "server/src/app.ts logger formatters")
B("Read the bill's port of transhipment", ["FD-09"], "Low", "S", "doc-fields.ts transport rows; server/src/reader/fields.ts")
B("Link pages without their token say the link isn't complete", ["PS-10"], "Low", "S", "useLinkState")
B("A failed download says so wherever it is started", ["PS-07", "FD-08"], "Low", "S", "web/src/lib/live/api.ts download()")
B("Take a removed person off the clients assigned to them", ["FD-10"], "Low", "S", "actions.ts person removal; assignClient")
B("Give the goods-line boxes their reasons, inside the guard", ["FD-07"], "Low", "S", "entry-rules.ts entryProblem, entryMissing")
B("One touch size for every standalone control on a phone, and the phone check CI is said to run", ["PS-11"], "Low", "S", "web/src/components/ui.tsx base")
B("Long names never widen the monitoring page on a phone", ["PS-16"], "Low", "S", "admin monitoring page OrgLine span")
B("A staff page asks only what the seat may read and says each refusal", ["PS-08"], "Low", "S", "admin/analytics/page.tsx, admin/page.tsx")
B("Analytics says how many files a month's duty includes", ["PS-09"], "Low", "S", "server/src/routes/ops.ts /api/admin/analytics")
B("Arabic dates in the Arabic sentences of the record, the brief and the other PDFs", ["FD-11"], "Low", "S", "server/src/pdf/kit.ts day")
B("Derive the crawl's people from the seed: one per kind of company and staff permission", ["PS-15"], "Low", "S", "web/tests/e2e-live/crawl.cjs people")
B("The wording guard reads text between tags and every Arabic character", ["PS-12"], "Low", "S", "server/scripts/check-wording.mjs")
B("The core boundary guard reads every import form", ["PS-13"], "Low", "S", "server/scripts/check-core-boundary.mjs")
B("The coverage floor covers every rules file it measures", ["PS-14"], "Low", "S", "coverage-floor.mjs FILES")
B("The deploy refuses a realm change until it was applied in the sign-in's admin console", ["PS-19"], "Low", "S", "scripts/deploy.mjs sign-in rule")
B("Phone width for every party that acts, in both languages, in the release run (P3); the one act still unproved on screen (the seller instructing the bank on goods consigned to it)", ["roadmap P3", "roadmap P2"], "Medium", "M", "web/tests/e2e-live (crawl and functions)")
B("The owner's open scope questions: document types Sila lacks, switch and split bills, missing functions", ["DOC-015", "FUN-006", "FUN-007", "FUN-015"], "Medium", "M", "see the third audit's backlog 14", "the owner's word")
B("The mailbox's second approver", ["PST-015 (rest)"], "Low", "S", "see CONSOLIDATED.csv", "the owner's word")
B("Payments live through Tap", ["third audit backlog 24"], "Medium", "L", "server/src/pay", "Tap's merchant account")
B("Import licence activities against the goods; dated tariff versions", ["roadmap 6"], "Medium", "M", "data checks", "the official sources")
B("The agencies' instruments, PAI's energy list, the GCC AEO texts, the areas' Arabic names", ["AGT-010", "AGT-021 (rest)"], "Medium", "S", "web/public/law", "Fawaz's source PDFs")
B("The GCC anti-dumping law's other measure forms", ["LKW-004"], "Medium", "S", "tariff.ts measures", "U-LKW-03")
B("Customs' own tariff file and circulars as sources of record; Kuwait's sanctions list; Kuwait's list of terms", ["PST-008", "PST-009", "WRD-032"], "Medium", "M", "reference data", "a reader in Kuwait (the sites refuse the build machine)")
B("SPF, DKIM and DMARC for the mail domain", ["roadmap: waits"], "Low", "S", "DNS at Wix", "the Wix key")
B("The next agency desks, in the owner's order of 29 November", ["third audit backlog 25"], "Low", "L", "agency desks", "a real agency's written agreement to a pilot")

lead = {
 "commit": "4ec21b59", "date": "12 December 2026",
 "commit_note": "batch PP, live on Test since 11 December, release run 449 passed; 57 commits since the third audit's fbaa3707; Production still at batch W",
 "card_edits": {}, "vf_overrides": over, "drop": {}, "merge": {"FD-08": "PS-07"},
 "section_of": section_of, "fix_order": fix_order, "first": first, "tags": tags, "backlog": backlog,
 "left_out": "The owner's rulings (prompt section 2) are not reported: no authority decisions in the platform; a file goods customs didn't clear closes; open account payment outside Sila; a food packing list's package size asked, not required; the reader leaves unsure values empty; payments simulated on Test; the demo account (only its refusal was tested, and it holds); FUN-008, FUN-013, FUN-014, the other customs regimes, RL-01 of the third audit, WRD-002/003/037/026, virus scanning and outside backup; and what waits on outside parties (AGT-010, AGT-021's rest, LKW-004, PST-008, PST-009). Not run: the document packs end to end (each is a five-party run by hand), a bank acting on a phone (the demo's bank has no open link), the server under a load burst (the machine was shared), `api.test.ts` (it wipes the sign-in's users). The 30-minute preflight was not rerun: it had passed on this same commit (BASELINE.md). Cards whose screen needs a file the demo stand doesn't hold (RL-01 to RL-05, FD-02, FD-03) are proved by core reproductions, without a screenshot.",
 "in_short": [
  "Of the 115 things marked done since the third audit, **91 hold at their rule and 24 do not**. The 24 that do not are almost all features of the 11 December roadmap that work for the case they were built for and stop short of the rule's other cases: the delivery order held at the bank (by sea, not into the airport), one certificate per origin group (not when two groups meet on one file), the narcotics permit (it pushes out the goods' other approval), the model-year check (8 of 24 lines), the failed e-mail (not for request links), the deploy gate (a cancelled part slips through).",
  "The audit found **35 problems** (one more merged into another): 5 high, 11 medium, 19 low. None is critical. The five high ones: a delivery order that can be issued while the bank holds the bill into the airport (FD-01); the narcotics question that drops the goods' other approval (RL-01); the UN arms bans that leave out military aircraft, helicopters and warships (RL-05); two certificates of origin under one key (RL-02) and the duty it then gets wrong (RL-03).",
  "The verifier reproduced every card from its own text: none refuted, 21 corrected (severity, fix or figures), one merged. Its corrections are in the cards.",
  "The release system works but costs more and catches less than it says: the preflight caught 1 of the 7 failures of runs 433 and 442, the release run cancels the cheap push run, and a run takes 30 to 35 minutes and 339 to 377 job-minutes, not 25 and 250.",
 ],
 "what_works": [
  "The full bans (boycott, North Korea, Somali charcoal, heritage) on every path the third audit named; Iran's arms in chapter 93 and 8710 (`full-bans`, 27 tests).",
  "Duty: an uninstructed GCC anti-dumping duty stays out of the duty and the totals; rounding to the fils once; the Central Bank of Kuwait's own rates read from its XML export (134 currencies).",
  "Sila's fee: 3 free files, then KD 10.000 charged once at opening; three racing openings on KD 10 make one file; the simulation answers 404 where payments aren't `sim` and is refused on Production.",
  "Access between companies through the API: another company's file and record are 404; customs sees only shared files; analytics refuses companies, customs and staff without the permission.",
  "756 pages crawled for 19 parties in English on a laptop, Arabic on a phone and English on a phone: no page error, no stuck page, no English phrase or raw code on an Arabic page.",
  "The reader: no value read sure and wrong over 81 measured documents; unsure values left empty and flagged.",
  "SCN-007 (a further supplier paid in advance), the TIR carnet as a transit document, the broker's admin assigning clients, bulk on a sea waybill, the multimodal bill on screen in both languages and on a phone.",
  "The demo account's script refuses off a sandbox and on Production; every CI job has a timeout; both test partitions are complete.",
 ],
 "held_text": "Each claim was re-checked at the rule it changed, then by the verifier: **91 hold, 24 do not**. The 24 are listed in section 2, each with the card that carries it. The proof walk records each capability walked on a stand as its party, in English, Arabic and at phone width.",
 "severity_meaning": {"Critical": "A company may lose goods, break the law, or be left without the service", "High": "Money, fines, goods held, a wrong document filed", "Medium": "Extra work, confusion, an error in part of the cases", "Low": "Small things and observations"},
 "empty_sections": {"7": "No other problem with the agencies and customs: an agency's own work stays on its desk (ruling 1), and customs' monthly brief by product reads right in both languages and on a phone.", "13": "The packs were not run end to end: each is a run by hand across five parties. Their documents were read by the reader's measurements (81 documents, no value read sure and wrong)."},
 "good_notes": {
  "3": ["the full bans on every path; the national invoice for GCC national goods; EERS by product group; exemptions per GCC CCL Arts. 98 to 105."],
  "4": ["seeded documents all carry a number (86 of 86); the TIR carnet as a transit document; the record holds every current document each party sees."],
  "5": ["box 28 once, kept rates, rounding to the fils once; an uninstructed anti-dumping duty kept out of boxes 37 and 48."],
  "6": ["closing an uncleared file after filing; SCN-007; the broker's admin assigning a client in both languages and on a phone."],
  "8": ["Sila's fee charged once, with no second charge on a replay; the importer may still pay while the seller has the bank hold the documents (URC 522 Art. 26)."],
  "10": ["every field walked has a name a screen reader says; nothing red before typing; the keyboard reaches a file's act with visible focus."],
  "11": ["another company's file and record are 404; a Sila admin on a request link off a sandbox gets the read-only page; the payment simulation is 404 where payments aren't sim."],
  "12": ["every CI job has a timeout and every matrix fail-fast false; both partitions complete; `deploy.mjs` walks to the parent only for skipped paths and resolves GH_REPO."],
 },
 "shots": {"FD-01": ["FD/FD-01-air-multimodal-means.png"], "FD-05": ["FD/FD-05-record-ends-after-steps.png"], "FD-11": ["FD/FD-11-record-arabic-english-date.png"],
           "PS-02": ["PS/PS-02-failed-mail-not-said-en-circled.png"], "PS-08": ["PS/PS-08-analytics-empty-for-editor-en.png"],
           "PS-10": ["PS/PS-10-request-without-token-ar-phone-circled.png"], "PS-11": ["PS/PS-11-act-38px-touch-ar-phone.png"],
           "PS-16": ["PS/PS-16-monitoring-long-name-ar-phone.png"]},
 "shot_caption": {"FD/FD-01-air-multimodal-means.png": "FD's stand (localhost:8106): Importer, New shipment, the carriage step: the opening promises the agent releases against the bill",
                  "FD/FD-05-record-ends-after-steps.png": "FD's stand: Record (PDF) for SF-26-0412: it ends after the steps, with no checks",
                  "FD/FD-11-record-arabic-english-date.png": "FD's stand: the record's Arabic footer with an English date",
                  "PS/PS-02-failed-mail-not-said-en-circled.png": "PS's stand (localhost:8107): Importer, SF-26-0412: the step reads 'Sent on 11 Dec 2026' though the link's e-mail failed",
                  "PS/PS-08-analytics-empty-for-editor-en.png": "PS's stand: a rules editor on /admin/analytics/: an empty page, no reason",
                  "PS/PS-10-request-without-token-ar-phone-circled.png": "PS's stand: /request/ without its token, Arabic, phone: Loading for ever",
                  "PS/PS-11-act-38px-touch-ar-phone.png": "PS's stand: a file's act on a touch phone, 38 px tall",
                  "PS/PS-16-monitoring-long-name-ar-phone.png": "PS's stand: Sila's monitoring, Arabic, phone: a long name widens the page"},
 "no_shot": {"RL-01": "the demo stand holds no file with such goods; proved by the core reproduction (repro/RL/RL-narc-permit.test.ts)",
             "RL-02": "the demo stand holds no mixed GCC and Arab file; proved by repro/RL/RL-mixed-claim-duty.test.ts",
             "RL-03": "it shows only once RL-02 is fixed; proved by repro/RL/RL-mixed-claim-duty.test.ts",
             "RL-04": "proved by repro/RL/RL-model-year.test.ts over the tariff", "RL-05": "proved by repro/RL/RL-arms-lines.test.ts over the tariff",
             "RL-06": "proved by repro/RL/RL-narc-permit.test.ts", "FD-02": "proved by repro/FD/FD-close-before-filing.test.ts",
             "FD-03": "the demo's bank has no open link; proved by repro/FD/FD-bank-no-ref.test.ts", "FD-06": "a reminder sent on a day; proved by repro/FD/FD-free-time.test.ts"},
 "glossary": [
  ["Delivery order", "The carrier's or its agent's order to release the goods to the holder at the port or airport."],
  ["Multimodal bill of lading", "One transport document covering every leg from origin to destination, often a FIATA FBL."],
  ["Documentary collection", "The seller's bank sends the documents to the buyer's bank, which hands them over against payment (D/P) or acceptance (URC 522)."],
  ["Letter of credit", "A bank's undertaking to pay the seller against documents that comply with the credit (UCP 600)."],
  ["46A", "The field of a credit (SWIFT MT700) listing the documents it calls for."],
  ["43T", "The field of a credit saying whether transhipment is allowed."],
  ["Certificate of origin", "The document stating where the goods were made; for GCC and Arab goods it supports a duty exemption."],
  ["GCC", "The Gulf Cooperation Council customs union: goods of GCC origin enter Kuwait free of duty."],
  ["GAFTA", "The Greater Arab Free Trade Area: goods of Arab origin qualifying under its rules are exempt."],
  ["MicroClear", "Kuwait customs' declaration system, where the broker keys the declaration."],
  ["Free time", "The days the carrier lets the goods stay before demurrage and storage are charged."],
  ["Demurrage", "The carrier's charge for a container kept past its free time."],
  ["Precursors", "Chemicals usable to make narcotics (acetone, sulphuric acid, ephedrine), controlled under licence."],
  ["Preflight", "The free check on the build machine before the paid release run."],
  ["Release run", "CI's full run (walks, database tests, live suites) that must pass before a deploy."],
  ["Walks", "Generated runs of a file through every combination of choices, checking every party's screen."],
  ["Guard", "A test that holds a rule over every case it covers, never one example."],
  ["Sandbox", "A deployment holding test data only (Test), where Sila's admins can open any seat."],
  ["OWASP ASVS", "The Application Security Verification Standard, version 5.0.0."],
  ["Record (PDF)", "The file's record as one PDF: its parties, documents and steps."],
 ],
}
json.dump(lead, open("/home/user/audit4/docs/audit/4/scripts/lead.json", "w"), indent=1, ensure_ascii=False)
print("overrides", {k: list(v["fields"]) for k, v in over.items()})
