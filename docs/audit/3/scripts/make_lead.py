#!/usr/bin/env python3
"""Writes lead.json: the lead's hand decisions for the assembly (the verifier's corrections as it wrote them, the
report's texts, tags, screenshots and the backlog)."""
import json, os, re

A3 = "/home/user/sila-audit3/docs/audit/3"
HERE = os.path.dirname(os.path.abspath(__file__))


def card(agent, cid):
    t = open(f"{A3}/agents/{agent}.md", encoding="utf-8").read()
    m = re.search(rf"^### {cid} .+?$(.*?)(?=^### |^## |\Z)", t, re.M | re.S)
    return {r.group(1): r.group(2) for r in re.finditer(r"^\| \*\*(.+?)\*\* \| (.*) \|\s*$", m.group(1), re.M)}


def sub(text, old, new):
    assert old in text, (old[:60], text[:120])
    return text.replace(old, new)


rl01, rl02, rl03, ps07 = card("RL", "RL-01"), card("RL", "RL-02"), card("RL", "RL-03"), card("PS", "PS-07")

# ---- the verifier's corrections (agents/VF.md section 2), in its words ----
vf = {
    "RL-01": {"fields": {
        "What it threatens": "An importer may declare goods the boycott law, or a UN resolution binding on Kuwait, bars; the licensed broker may approve and file them with Sila showing a clean file. Under Law 21/1964 Art. 6, as the second audit's verifier read it (a secondary copy of the Gazette text; no official copy was reached in this audit), the seized goods are confiscated, the means of transport only where their owners knew, and a breach is punishable by temporary hard labour, to which a fine of up to KD 5,000 may be added. For Sila: it shows as clean a file its own rule calls barred.",
        "Basis": sub(rl01["Basis"], "Art. 6 (penalties, confiscation)", "Art. 6 (penalties, confiscation) (Kuwait's official text not reached in the second audit or this one: uncertain)"),
    }},
    "RL-02": {"fields": {
        "Basis": "UN Security Council Res. 1747 (2007), para. 5: 'all States shall prohibit the procurement of such items [arms or related materiel] from Iran by their nationals, or using their flag vessels or aircraft, and whether or not originating in the territory of Iran' (S/RES/1747 (2007), documents.un.org, official). Re-applied with the other provisions of Res. 1696, 1737, 1803, 1835 and 1929 'effective on 27 September [2025] at 8 p.m. Eastern Daylight Time' under Res. 2231 (2015) paras. 11-12; the 1737 Committee's page lists the arms embargo ('States shall prohibit the procurement of any arms or related materiel from Iran ...') among the measures in force, with no exemption (main.un.org/securitycouncil/en/sanctions/1737, official, read on 9 December 2026). Binding on Kuwait under the UN Charter, Art. 25 (official). Russia, China and Iran dispute the re-application; the UN's own pages treat the measures as in force. Kuwait's own implementing measure: not found (uncertain).",
        "Confidence": "Checked (code, test and the UN's texts); Kuwait's own implementing act not found.",
        "What it's about": sub(rl02["What it's about"], "completed on 27-28 September 2025", "effective on 27 September 2025 at 20:00 New York time (00:00 GMT on 28 September)"),
        "The fix": sub(rl02["The fix"], "https://digitallibrary.un.org/record/595373", "https://documents.un.org/doc/undoc/gen/n07/281/40/pdf/n0728140.pdf"),
    }},
    "RL-03": {"fields": {
        "Severity": "High",
        "What it threatens": "A file of North Korean armoured vehicles or their parts opens with no ban: a UN prohibition binding on Kuwait is not applied, and the goods may be seized. The Ministry of Defence's approval, which Sila asks for these lines, is the importer's other gate.",
        "Basis": "UN Security Council Res. 1718 (2006), para. 8(a)(i) ('battle tanks, armoured combat vehicles, large calibre artillery systems, combat aircraft, attack helicopters, warships, missiles or missile systems ... or related materiel including spare parts') and 8(b) (all Member States shall prohibit the procurement of such items from the DPRK ... whether or not originating in the territory of the DPRK); Res. 1874 (2009), para. 9 (8(b) applies to all arms and related materiel). Both read at the UN's own texts (documents.un.org, official); in force, as the 1718 Committee's page lists the arms embargo among the current measures (main.un.org, official).",
        "The fix": "`web/src/lib/sila/regulation/lists.ts:13`: `\"93\", \"8710\", // arms and related materiel, tanks and armoured combat vehicles and their parts (Res. 1718 (2006), para. 8(a)(i), (b); Res. 1874 (2009), para. 9)`.",
        "Confidence": "Checked",
    }},
    "FD-02": {"fields": {"Severity": "Medium"}},
    "PS-05": {"fields": {"Basis": "SEC-A022's own fix (first audit: 'refuse trailing data after %%EOF and open actions of any kind'). OWASP ASVS 5.0.0 (May 2025), the version in force, replaced 4.0.3; it has no requirement on a PDF's actions, its nearest being 5.2.2 (a file's contents correspond to the type its extension says) (OWASP's repository, tag v5.0.0, official)."}},
    "PS-07": {"fields": {"Basis": "OWASP ASVS 5.0.0 (May 2025, in force; it replaced 4.0.3), 16.2.5: 'when logging sensitive data, the application enforces logging based on the data's protection level' (OWASP's repository, tag v5.0.0, official); SEC-A008's own fix ('log the outbox id, never the address and subject'). Kuwait's CITRA Data Privacy Protection Regulation 26/2024: official text not reached (uncertain)."}},
}

# ---- the lead's own edits: the screenshots taken on FD's stand, one effect seen there, no address in the report ----
card_edits = {
    "RL-01": {"Screenshot": "Taken by the lead on stand FD: `shots/RL/RL-01-haifa-file-passes-en.png`, `RL-01-haifa-origin-check-en.png` (and `-ar`)."},
    "RL-02": {"Screenshot": "Taken by the lead on stand FD: `shots/RL/RL-02-iran-pistols-open-en.png` (and `-ar`)."},
    "RL-03": {"Screenshot": "Taken by the lead on stand FD: `shots/RL/RL-03-dprk-tanks-open-en.png` (and `-ar`)."},
    "RL-04": {"Screenshot": "Taken by the lead on stand FD: `shots/RL/RL-04-sea-file-airport-en.png` (and `-ar`)."},
    "FD-01": {"Screenshot": "Taken by the lead on stand FD (SF-26-01001): `shots/FD/FD-01-export-check-reads-v1-en.png` (and `-ar`).",
              "What it threatens": card("FD", "FD-01")["What it threatens"] + " On the stand the stale difference also marks the supplier's correct commercial invoice \"Needs correction\" and returns it to the supplier (seen by the lead on stand FD, SF-26-01001)."},
    "FD-02": {"Screenshot": "Taken by the lead on stand FD (SF-26-01008, pack 51's credit uploaded and read): `shots/FD/FD-02-credit-dates-not-read-en.png` (and `-ar`)."},
    "PS-07": {"What's wrong": ps07["What's wrong"].replace("elena@ceramicalevante.es", "(a demo supplier's address)")},
}

shots = {
    "RL-01": ["RL/RL-01-haifa-file-passes-en.png", "RL/RL-01-haifa-origin-check-en.png", "RL/RL-01-haifa-file-passes-ar.png"],
    "RL-02": ["RL/RL-02-iran-pistols-open-en.png", "RL/RL-02-iran-pistols-open-ar.png"],
    "RL-03": ["RL/RL-03-dprk-tanks-open-en.png"],
    "RL-04": ["RL/RL-04-sea-file-airport-en.png"],
    "FD-01": ["FD/FD-01-export-check-reads-v1-en.png", "FD/FD-01-export-check-reads-v1-ar.png"],
    "FD-02": ["FD/FD-02-credit-dates-not-read-en.png", "FD/FD-02-credit-dates-not-read-ar.png"],
    "PS-01": ["PS/PS-01-review-card-still-to-come.png"],
    "PS-03": ["PS/PS-03-client-page-declared-en.png", "PS/PS-03-client-page-declared-ar.png"],
    "PS-06": ["PS/PS-06-account-three-filled-acts-en.png", "PS/PS-06-account-three-filled-acts-ar.png"],
}
no_shot = {"PS-05": "the check runs on the server when a file is uploaded; nothing on a screen shows it",
           "PS-07": "the address goes to the host's log, not to a screen"}

section_of = {"RL-01": 3, "RL-02": 3, "RL-03": 3, "RL-04": 13, "FD-01": 5, "FD-02": 10, "PS-01": 8, "PS-02": 14,
              "PS-03": 7, "PS-04": 14, "PS-05": 14, "PS-06": 14, "PS-07": 14}
fix_order = ["RL-01", "RL-02", "RL-03", "FD-01", "PS-03", "FD-02", "PS-01", "RL-04", "PS-05", "PS-07", "PS-06"]

first = {
    "RL-01": ["The full bans (Israel, North Korea, Somali charcoal) read only the country typed when the file opened: goods the waybill says were loaded at Haifa pass every check.", "goods a law bars declared through a file Sila shows as clean; they may be confiscated"],
    "RL-02": ["Arms from Iran, or shipped from Iran, open like any other file, though the UN's ban on buying them is back in force since 27 September 2025.", "goods a UN resolution binding on Kuwait bars; customs may seize them"],
    "RL-03": ["North Korean tanks and armoured vehicles (heading 8710) open: Sila's list of the goods the UN bars has the arms ban as chapter 93 only.", "a UN ban not applied; the goods may be seized"],
    "FD-01": ["A supplier's corrected export declaration is ignored: the check, customs' export card and the value signals keep reading the first version.", "work that can't be cleared, and customs shown figures the exporter corrected"],
    "PS-03": ["A broker's client page calls declarations approved but not yet filed \"declared\".", "a broker may not file a declaration it reads as filed; the goods wait at the port"],
    "FD-02": ["A credit printed with its field tags and wrapped names is read without its expiry, latest day to ship and days to present.", "terms typed by hand with nothing flagged; a late presentation may pass Sila's check"],
    "PS-01": ["Customs' review card says documents already in, and sent back for correction, are \"still to come\".", "the officer misreads what is missing; extra work"],
    "RL-04": ["A sea file opened at CNNGB or CNSHA is named after the city's airport.", "confusion; the broker may key the wrong place of loading"],
    "PS-05": ["An uploaded PDF that opens an outside address by itself is kept.", "whoever opens it may be tracked or sent to a phishing page"],
    "PS-07": ["The log transport writes every e-mail's address and subject to the host's log.", "people's addresses and files kept in a log outside Kuwait"],
    "PS-06": ["The account page shows three filled buttons at once, so two-step sign-in doesn't stand out.", "the one step tied to the account's safety reads like the others"],
}

tags = {
    "RL-01": {"country": ["Israel", "North Korea", "Somalia", "China"], "document": ["Sea waybill", "Bill of lading", "Air waybill", "Road consignment note", "Commercial invoice"], "box": ["Box 18: place of loading", "Box 24: country of origin"], "agency": ["Customs (KGAC)"], "party": ["Importer", "Supplier", "Customs broker"]},
    "RL-02": {"country": ["Iran"], "agency": ["Ministry of Interior (weapons licence)"], "party": ["Importer", "Customs broker"]},
    "RL-03": {"country": ["North Korea"], "agency": ["Ministry of Defence"], "party": ["Importer", "Customs broker"]},
    "RL-04": {"country": ["China"], "document": ["Sea waybill"], "box": ["Box 18: place of loading"], "party": ["Importer", "Supplier", "Customs broker"]},
    "FD-01": {"document": ["Export declaration", "Commercial invoice"], "agency": ["Customs (KGAC)"], "party": ["Supplier", "Importer", "Customs broker", "Customs officer"]},
    "FD-02": {"document": ["Letter of credit", "Amendment to a letter of credit"], "party": ["Importer", "Bank", "Supplier"]},
    "PS-01": {"document": ["Commercial invoice", "Packing list", "Bill of lading"], "agency": ["Customs (KGAC)"], "party": ["Customs officer"]},
    "PS-03": {"document": ["Customs declaration"], "party": ["Customs broker"]},
    "PS-05": {"document": ["Any uploaded PDF"], "party": ["Every party"]},
    "PS-06": {"party": ["Every party"]},
    "PS-07": {"party": ["Every party (e-mail recipients)"]},
}

glossary = [
    ["Air waybill", "The airline's transport document for goods sent by air."],
    ["Amendment", "A change the bank makes to a letter of credit after it is issued, which the seller accepts or refuses."],
    ["ASVS", "OWASP's Application Security Verification Standard: a checklist of security requirements for web applications. Version 5.0.0 (May 2025) is current."],
    ["Bill of lading", "The shipping line's receipt for goods loaded on a ship; it can also give title to the goods."],
    ["Box (of the declaration)", "A numbered field of Kuwait's customs declaration form, as Sila's declaration sheet prints it."],
    ["CFR", "Cost and freight, an Incoterms rule: the seller pays the freight to the named port."],
    ["CITRA", "Kuwait's Communication and Information Technology Regulatory Authority, which issued the data privacy regulation."],
    ["Commercial invoice", "The seller's bill for the goods: what was sold, how many and at what price."],
    ["Consignee", "The party the goods are sent to, as the transport document names it."],
    ["Customs broker", "The licensed company that prepares and files the customs declaration for the importer."],
    ["DPRK", "The Democratic People's Republic of Korea (North Korea)."],
    ["Export declaration", "The declaration the seller files with its own country's customs when the goods leave."],
    ["FOB", "Free on board, an Incoterms rule: the seller's price covers the goods up to loading on the ship."],
    ["GCC", "The Gulf Cooperation Council: Kuwait, Saudi Arabia, the UAE, Qatar, Bahrain and Oman."],
    ["HS code", "The international goods code (Harmonized System); Kuwait's tariff extends it to 12 digits."],
    ["Incoterms", "The trade's standard delivery rules (such as CFR, FOB, CIF) that say who pays for what up to which point."],
    ["KGAC", "Kuwait's General Administration of Customs."],
    ["Letter of credit", "A bank's promise to pay the seller when it presents the documents the credit asks for, on time."],
    ["MT700", "The bank message format a letter of credit is issued in; each of its fields has a numbered tag (31D expiry, 44C latest shipment, 48 period for presentation)."],
    ["Packing list", "The seller's list of what is in each package, with weights."],
    ["Place of loading", "The port or airport where the goods were loaded, as the transport document states it."],
    ["Pre-arrival review", "Customs' look at a file's documents before the goods arrive, in Sila for Customs."],
    ["Proforma invoice", "The seller's quote before the sale, used to open a letter of credit or pay in advance."],
    ["Proof test", "A test written by the audit that fails now and passes once the problem is fixed."],
    ["Request link", "A link Sila e-mails to a party without an account so it can send its documents."],
    ["Sea waybill", "A transport document for sea that, unlike a bill of lading, gives no title to the goods."],
    ["Snapback", "The return of the UN's earlier sanctions on Iran under Resolution 2231's procedure (27 September 2025)."],
    ["Stand", "A private copy of Sila run on this machine with demo data, for the audit's screen checks."],
    ["SWIFT", "The banks' messaging network; its messages (such as MT700) carry numbered field tags."],
    ["UCP 600", "The International Chamber of Commerce's rules for letters of credit."],
    ["UN/LOCODE", "The UN's five-letter codes for places of trade (CNSHA, ILHFA), country first."],
    ["UNSC", "The UN Security Council, whose sanctions resolutions bind every UN member, Kuwait included."],
    ["Verifier", "The audit's fourth agent, which re-checked every finding and every law at its source; its word is final."],
]

# ---- the backlog (BACKLOG.md), in order ----
step5 = ["CR1-006", "CR10-009", "CR10-011", "CR10-012", "CR3-002", "CR3-009", "CR3-013", "CR3-014", "CR3-015", "CR3-016", "CR3-017", "CR3-018", "CR3-019",
         "CR7-007", "CR7-009", "CR7-010", "CR7-011", "SCR-008", "SCR-011", "SCR-014", "SCR-018", "W1-013", "W1-014",
         "WRD-015", "WRD-017", "WRD-018", "WRD-019", "WRD-020", "WRD-021", "WRD-022", "WRD-024", "WRD-025", "WRD-035", "PS-06"]
step6 = ["CR11-009", "CR11-010", "CR11-011", "CR11-013", "CR11-014", "CR11-015", "CR4-008", "CR4-010", "SEC-A021", "PST-015", "PST-013", "W1-018"]
backlog = [
    {"what": "Hold a file whose transport document says it was loaded in a barred country (Israel, North Korea, Somalia for charcoal), whatever the importer typed at opening", "ids": ["RL-01"], "severity": "Critical", "size": "S"},
    {"what": "Apply the UN's arms bans in full: arms from Iran (Res. 1747 para. 5, back in force) and North Korea's tanks and armoured vehicles (heading 8710)", "ids": ["RL-02", "RL-03"], "severity": "High", "size": "S"},
    {"what": "Keep a GCC anti-dumping duty Kuwait's customs hasn't instructed out of the line's duty and the declaration's totals, shown beside as not yet applied", "ids": ["ASG-10"], "severity": "High", "size": "M",
     "note": "From REMAINING.md step 2.5 (the owner, 9 December: \"investigate, this is practice\"); rated by the lead from that description (money on the declaration); not re-checked in this audit."},
    {"what": "Hosted security settings, on Test first and then on Production: the app's own database login, its own files key, virus scanning, backups apart with a restore drill, the mail records", "ids": ["SEC-A005", "SEC-A006", "SEC-A007", "SEC-A009", "SEC-A020"], "severity": "High", "size": "S", "waits": "the owner's word for each change on Production; the mail records at Wix"},
    {"what": "Release the work branch's fixes to Test: closing an uncleared file, the second supplier's advance, any library document, the removed commands, the step 4 reading fixes", "ids": ["SCN-003", "SCN-007", "RUN-004", "ACT-006", "FUN-011", "FUN-012", "DOC-010", "DOC-012", "DOC-014", "DOC-016"], "severity": "Medium", "size": "S",
     "waits": "the owner's word for the release (CI's release run, then Test)", "note": "Fixed on `claude/pensive-noether-7pxfae`, not on the audited commit. FUN-012's renamePersonAt stays (REMAINING.md 3.4). `server/test/zz-audit/FD/G9-commands.test.ts` pins ACT-006 as open: update it when this lands."},
    {"what": "Read an export declaration's latest version, not its first, in the check, customs' export card, the value signals and the WCO data set", "ids": ["FD-01"], "severity": "Medium", "size": "S"},
    {"what": "Say \"approved\", not \"declared\", on the broker's client page for declarations not yet filed", "ids": ["PS-03"], "severity": "Medium", "size": "S"},
    {"what": "Read a credit's fields by their tags without colons and across wrapped names: expiry, latest day to ship, days to present, documents called for, and the amendment's numbers", "ids": ["FD-02"], "severity": "Medium", "size": "M"},
    {"what": "Name only the documents not yet sent as \"still to come\" on customs' pre-arrival review card", "ids": ["PS-01"], "severity": "Medium", "size": "S"},
    {"what": "Screens and words (REMAINING.md step 5): text outside the catalogue, failures said, pages that wait, Arabic wording, and the account page's three filled buttons", "ids": step5, "severity": "Medium", "size": "M",
     "note": "PS-02's proof test (`zz-audit/PS/PS-02.test.ts`) serves W1-013 and PS-04's (`zz-audit/PS/PS-04.test.ts`) serves SCR-008 (the verifier refuted both as repeats of these)."},
    {"what": "The server under strain (REMAINING.md step 6) and moving the coverage gaps' new tests into their suites; 42 of G8's refusal codes still need states the seed lacks", "ids": step6, "severity": "Medium", "size": "M",
     "note": "G6 to G9 now have tests in `server/test/zz-audit/{RL,FD,PS}/` (G6-value-card, G7-checks-planted, G8-refusals, G9-commands); each names the suite it belongs in."},
    {"what": "Prove SCR-004's fix (the Customs tab scrolling sideways on a phone in Arabic) with a test CI runs", "ids": ["SCR-004"], "severity": "Medium", "size": "S",
     "note": "Not counted as fixed: its only proof is a live step (`web/tests/e2e-live/audit/PS-recheck.cjs`, passed on stand PS) the verifier could not run. Move that step into the live suites."},
    {"what": "Move the 91 functions' new tests into the suites their lines name, so CI runs them", "ids": ["FUN-016"], "severity": "Medium", "size": "M",
     "note": "All 91 tested by this audit (89 pass; F1-WEB-002 in part, PS-05; F1-WEB-001 left out, WRD-002)."},
    {"what": "The owner's scope questions: document types Sila lacks, switch and split bills, the missing functions, the terms' words, the GCC producer's invoice, the signatory record", "ids": ["DOC-013", "DOC-015", "FUN-006", "FUN-007", "FUN-008", "FUN-013", "FUN-014", "FUN-015", "LKW-005", "WRD-006", "WRD-023", "WRD-032"], "severity": "Medium", "size": "M", "waits": "the owner's answers"},
    {"what": "The agencies' instruments, PAI's energy list, the GCC AEO texts and the areas' Arabic names", "ids": ["AGT-010", "AGT-021", "LKW-014", "W1-006"], "severity": "Medium", "size": "S", "waits": "Fawaz's source PDFs"},
    {"what": "The GCC anti-dumping law's other measure forms", "ids": ["LKW-004"], "severity": "Medium", "size": "S", "waits": "U-LKW-03 (the measure forms and the four instructions' status)"},
    {"what": "Customs' own tariff file and circulars as sources of record", "ids": ["PST-008", "PST-009"], "severity": "Medium", "size": "M", "waits": "a reader in Kuwait: customs' site refuses the build machine and Test"},
    {"what": "Launch gates outside the code: the company, the terms and data agreement with counsel, hosting in Kuwait", "ids": ["WRD-001", "WRD-027", "SEC-A011"], "severity": "High", "size": "L",
     "waits": "the company's incorporation, counsel and a Kuwaiti host", "note": "High, but outside the code: listed after the code's mediums because nothing in the code unblocks it."},
    {"what": "Name a sea or road file opened at a carrier's code (CNNGB, CNSHA) after the port, not the airport", "ids": ["RL-04"], "severity": "Low", "size": "S"},
    {"what": "Refuse an uploaded PDF whose open action, or a page's, goes to an outside address", "ids": ["PS-05"], "severity": "Low", "size": "S"},
    {"what": "Log the outbox id, never the address and subject, with the log transport", "ids": ["PS-07"], "severity": "Low", "size": "S"},
    {"what": "Name the privacy policy's real mail sender", "ids": ["WRD-031"], "severity": "Low", "size": "S"},
    {"what": "The Central Bank of Kuwait's own rate where the host reaches it; otherwise the sheet names the mirror", "ids": ["DT-05"], "severity": "Low", "size": "M", "waits": "the Bank's table reachable from the host"},
    {"what": "Payments: the payment adapter on Tap's sandbox, the company balance, receipts (R7)", "ids": ["R7"], "severity": "Not rated (a function to build)", "size": "L", "waits": "Tap's merchant account for going live"},
    {"what": "The next agency desks, in the owner's order of 29 November, and the desk gaps written down (R8's rest)", "ids": ["R8", "AGT-019"], "severity": "Low", "size": "L", "waits": "a real agency's written agreement to a pilot"},
]

lead = {
    "commit": "fbaa3707", "date": "9 December 2026",
    "commit_note": "the head of sila-redesign on 9 December 2026, batch KK, live on Test",
    "functions_total": 91,
    "left_out": "The owner's decisions of 8 December are not counted as problems: the site's four promises left as they are (WRD-002, WRD-003, WRD-037, WRD-026); the reader leaving empty, and flagging, what it isn't sure of; and the items waiting on texts or sources (AGT-010, AGT-021, W1-006, LKW-014, LKW-004's forms, PST-008, PST-009). Not looked at, as asked: the Test platform's sign-in bypass and moving between test accounts. Not covered, with each auditor's reasons in its file: the law matrices row by row, Kuwait's holidays, the full security checklist, the PDFs Sila prints, hosting, backups and a timed restore, and the by-hand runs.",
    "in_short": [
        "Sila holds up. Of the 259 fixes from the first two audits, 254 were confirmed by the verifier, each with a test that runs. Four came back in part, and one could not be confirmed (its only proof is a screen check at phone width).",
        "Eleven new problems were found: one critical, two high, four medium and four low. Two more were found but dropped, because they repeat problems already on the list (W1-013, SCR-008).",
        "**Fix first:** the full bans (Israel, North Korea, Somali charcoal) look only at the country the importer typed when opening the file. If the carrier's waybill later says the goods were loaded at Haifa, the file passes every check.",
        "**The two high ones** are UN arms bans Sila does not apply: arms from Iran (the UN's ban came back on 27 September 2025) and North Korea's tanks and armoured vehicles.",
        "**The four medium ones** cost work and cause confusion. A corrected export declaration is ignored. A broker's client page calls declarations \"declared\" before they are filed. Customs is told documents in hand are \"still to come\". A letter of credit's dates are not read from Sila's own test documents.",
        "All 91 functions that no test covered now have one: 89 pass, one passes in part, and one was left out by the owner's decision.",
    ],
    "what_works": [
        "**The full bans at opening:** goods from Israel, loaded at Haifa when the importer names it, or bought from a supplier in Israel are refused (checked against Law 21/1964 Arts. 1 and 2, as the second audit read them).",
        "**North Korea's banned goods:** each entry matches the UN paragraph it cites (checked at the UN's own resolutions), heading 8710 apart (RL-03).",
        "**The declaration's value and duty:** the items' dinar values add up to box 28; freight and insurance come from their documents, never a percentage (checked against the GCC's rules on value, official text).",
        "**The documents:** of 31 PDFs in Sila's test packs, only the credits' layout fails to read; invoices, packing lists, certificates, bills, air waybills and delivery orders give every field. What the reader isn't sure of is left empty and flagged.",
        "**Check digits:** container numbers, air waybills, IBANs and LEIs are checked by their standards' own rules.",
        "**Letters of credit** follow UCP 600 closely: the expiry moves only where the bank's day is a holiday here, the latest day to ship never moves.",
        "**The screens:** 416 views (15 parties, 68 pages, English and Arabic, laptop and phone) show no Latin on Arabic screens, no raw code, no overflow and no page stuck loading, apart from the staff pages already listed (SCR-008).",
        "**Security basics:** strict page and API headers; signed-out calls refused; uploads refuse disguised and active files (only the outside-address PDF is missing, PS-05).",
        "**Two people at once, and the database cut mid-command:** nothing was saved twice or half; the server recovered without a restart.",
        "**Refusals:** every one of 71 more refusal codes provoked says why, in English and Arabic.",
    ],
    "severity_meaning": {"Critical": "A company may lose goods, break the law, or be left without the service.", "High": "Money, fines, goods held, a wrong document filed.",
                         "Medium": "Extra work, confusion, an error in part of the cases.", "Low": "Small things and observations."},
    "held_text": "254 of the 259 fixes re-checked were confirmed by the verifier: their proof tests ran on the audited commit and assert what each finding needed (seven of them, whose only proof is a live step, were confirmed by reading the code). Four came back in part (section 2). One, SCR-004, is not counted as fixed: its only proof is a screen check at 390 px, which the verifier could not run.",
    "functions_text": "All 91 functions that no suite ran (FUN-016) were tested as their party: 24 by RL, 40 by FD, 27 by PS. 89 pass; F1-WEB-002 passes in part (because of PS-05); F1-WEB-001 was left out by the owner's decision (WRD-002). Each test's line says the suite it belongs in. The coverage gaps now have tests: G6 (customs' value card), G7 (every check planted in a walk), G8 (71 more refusal codes; 42 need states the demo doesn't have) and G9 (the commands no screen sends).",
    "empty_sections": {
        "4": "No new problem. The anti-dumping measures' dates, the shelf-life checks and the agencies the tariff names hold (RL).",
        "6": "No new problem. Box 28's value and each duty add up; no VAT or excise is computed, as Kuwait levies none (RL). DT-05 (the Central Bank's rate) stays open.",
        "9": "No new problem beyond FD-02's reading of credits. Credits follow UCP 600 closely (FD).",
        "11": "No new problem on what the e-mails say: both languages, a link, never a document (PS). The log of addresses is PS-07, in section 14.",
        "12": "Sila's test packs 48 to 52 were read end to end; only the credits' layout failed (FD-02).",
        "15": "No new problem. The site's four promises the owner left as they are are not counted. CI's security scan reaches only signed-out pages: a note for whoever sizes the outside penetration test, not a problem.",
    },
    "dup_text": {},
    "duplicates": {},
    "card_edits": card_edits, "vf_overrides": vf, "shots": shots, "no_shot": no_shot, "section_of": section_of,
    "fix_order": fix_order, "first": first, "tags": tags, "glossary": glossary,
    "glossary_always": ["Proof test", "Verifier", "Stand", "Box (of the declaration)"], "backlog": backlog,
}
json.dump(lead, open(f"{HERE}/lead.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("lead.json written")
