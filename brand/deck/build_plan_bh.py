"""Sila for Bahrain: the product and its economics, in English.

The Kuwait deck of 30 November 2026 ("Sila for Kuwait: the product and its economics", 29 slides) slide for slide,
adjusted to Bahrain (the owner, 15 Dec 2026: "literally identical approach to Kuwait"). Its layout is the Saudi deck's
(build_plan_sa.py), whose helpers this file copies. The owner's terms for Bahrain: a customs decision makes Sila the
mandatory pre-arrival system for imports from 2027; the Bahraini importer pays the filing fee; Sila earns from the filing
fee and the declarations it files as a licensed clearing agent; the delivery order and the electronic bill of lading are
free functions of the file. Bahrain contracted OFOQ2 in 2021, so the Kuwait deck's customs-system stream has no Bahraini
counterpart. No AI wording (the owner, 6 December): documents are read by OCR, every check and flag is a fixed rule.

Figures and sources are on each slide; the revenue: research/models/bahrain-financials/plan.py; the two product screens:
screens_bh.cjs.

    python3 build_plan_bh.py && NODE_PATH=$(npm root -g) DECK=plan-bh node render.js --previews
"""
import os
import re
import build_plan as P
from build_plan import (at, title, bubble, item, tick, stat, tile, ic, mix, journey_col, journey_band, tl_point,
                        NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE, RULE_DARK, IMG)

HERE = os.path.dirname(os.path.abspath(__file__))
SLIDES = []
B = '<b style="font-weight:600">'
FX = "Dollar amounts in dinars at BD 1 = USD 2.66."


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def band(text, color=SEA, bg=SEA_SOFT, y=None, x=120, w=1680):
    inner = (f'<div style="min-height:70px;border-radius:14px;background:{bg};border:1px solid {mix(color, .22, bg)};display:flex;'
             f'align-items:center;gap:16px;padding:16px 26px"><span style="font-size:20px;line-height:1.45;color:{NAVY}">{text}</span></div>')
    return at(x, y, w, inner)


def divider(head, line, points):
    """a section's opening: its name and promise, and what the section holds; light, with dark type"""
    rows = "".join(f'<p style="font-size:27px;line-height:1.35;font-weight:500;color:{NAVY};margin-top:{0 if k == 0 else 26}px">{t}</p>'
                   for k, t in enumerate(points))
    slide(at(120, 0, 1680, f'<div style="height:1080px;display:grid;grid-template-columns:1fr 1fr;gap:120px;align-items:center">'
                           f'<div><div style="font-size:84px;font-weight:600;line-height:1.08;color:{NAVY}">{head}</div>'
                           f'<p style="margin-top:30px;font-size:30px;line-height:1.4;color:{BODY}">{line}</p></div>'
                           f'<div style="border-left:3px solid {SEA};padding:8px 0 8px 56px">{rows}</div></div>'), hero="light")


# ================================================================================================= 1 cover
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">The product and its economics</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY};max-width:1010px">A unified digital environment for foreign trade, for business and the state, built on verified data</p>')
slide(f"""
{at(120, 64, 1180, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 summary
EXEC = [
    ("Sila is a trade and customs platform.", "It puts everyone around a shipment into a unified digital environment: importers, exporters, forwarders, shipping agents, clearing agents, banks, customs and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it. Customs and the agencies see each import at or before departure, so they plan their inspections and tests before the goods arrive."),
    ("The problem.", "Bahrain imports about BD 5.9bn a year, and the documents behind it travel as copies by e-mail, WhatsApp and courier: 60 hours of document work per import, against 3.4 in high-income OECD economies. Nothing reaches Bahrain before the goods are loaded. Customs sees the documents as photos attached to the declaration, which nobody verifies with their issuers: about BD 112m of duty a year, and 10% VAT, is assessed on them."),
    ("For importers.", "Every document of a shipment in one file, from the party that issues it; errors fixed by their senders while the goods are at sea; health and standards certificates in place before arrival, so no goods wait in port for a document; declarations right the first time."),
    ("For clearing agents.", "Each party sends its own documents into the client&#39;s file, and Sila chases whoever is late; the declaration&#39;s values come ready from documents their senders confirmed, with nothing retyped; errors go back to their sender before the clearing agent declares in OFOQ."),
    ("For the state.", "Undervalued invoices and unbacked duty-free claims found before release, each with the duty and VAT at stake; the documents before loading, as Saudi Arabia and the UAE now require; delivery orders and electronic bills of lading in the same file, under Bahrain&#39;s 2018 law."),
    ("The economics.", "Sila is free for everyone in Bahrain until 2027, when a customs decision makes it the mandatory pre-arrival system, as CargoX is in Egypt: a filing fee on every import, paid by the Bahraini importer. Sila, licensed as a clearing agent, files half of all import declarations from 2028, at today&#39;s published clearance fee. Revenue grows from BD 0.7m in 2027 to BD 4.6m in 2035."),
]

slide(f"""
{title("Summary")}
{at(120, 188, 880, '<div class="txt">' + "".join(f'<p style="font-size:19px;line-height:1.5;margin-bottom:14px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:700px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("BD 5.9bn", "imports in 2024; non-oil imports up 9% in Q4 2025")}
 {tile("≈ 200k", "import files a year, each a shipment Sila can check")}
 {tile("Up to BD 15m", "more duty a year, at the 13% rise Egypt reported; each 1% is BD 1.1m", SEA)}
 {tile("BD 4.6m", "Sila&#39;s revenue in 2035, from BD 0.7m in 2027")}
</div>
""", src="Imports: iGA, foreign trade (2024 preliminary; Q4 2025). Import files: estimated from the value of imports, as customs publishes no count by kind. Customs duty: 2025–26 state budget (Daily Tribune). Egypt: WCO News 99 (2022). Document work: World Bank, Doing Business 2020, Bahrain (2019 data). Revenue: slide 29.")

# ================================================================================================= 3 market
FLOW = [("package", "The supplier", "e-mails or WhatsApps the invoice and packing list; its chamber of commerce issues the certificate of origin"),
        ("ship", "The carrier", "issues the bill of lading to the shipper; under a credit the originals travel through the banks"),
        ("landmark", "The importer", "sends copies on to its bank for a credit or a collection"),
        ("file-check", "The clearing agent", "receives scans and attaches photos of them to the declaration in OFOQ")]
WHO = [("users", "3,500", "active OFOQ users: clearing agents, customs and agencies"),
       ("anchor", "1", "container terminal: Khalifa Bin Salman Port, run by APM Terminals"),
       ("landmark", "29", "retail banks licensed by the Central Bank of Bahrain"),
       ("flask-conical", "9", "kinds of restricted goods, each approved by its own authority")]

slide(f"""
{title("Bahraini imports: BD 5.9bn a year without a unified digital environment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("BD 5.9bn", "Imports, 2024", "Non-oil imports up 9% in Q4 2025", 46)}
 {stat("≈ 200k", "Import files a year", "Of about 1,700 declarations a day in OFOQ", 46)}
 {stat("60 hours", "Of document work per import", "3.4 hours in high-income OECD economies", 46)}
 {stat("BD 112m", "Customs duty a year", "2025–26 budget; plus 10% VAT on imports", 46)}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">How a shipment&#39;s documents travel today</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:16px;margin-top:{22 if k == 0 else 16}px">{bubble(i, 44)}<p style="font-size:19.5px;line-height:1.4;color:{BODY}"><b style="font-weight:600;color:{NAVY}">{a}</b> {b}</p></div>' for k, (i, a, b) in enumerate(FLOW))
    + f'<p style="font-size:20px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Each party holds its own copy. Nobody checks the copies against each other or against their source.</p></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Who works with the documents</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:18px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="Imports: iGA, foreign trade (2024 preliminary; Q4 2025). Import files: estimated from the value of imports; declarations: Webb Fontaine, OFOQ. Document work: World Bank, Doing Business 2020, Bahrain (2019 data). Customs duty: 2025–26 state budget (Daily Tribune). Terminal: APM Terminals Bahrain. Banks: CBB via Zawya (Apr 2025). Restricted goods: Bahrain Customs Affairs.")

# ================================================================================================= 4 today
P.JX = [120, 660, 1260, 1800]

TODAY_BEFORE = [("mail", "Documents travel by e-mail, WhatsApp and courier", "The supplier&#39;s invoice, the chamber&#39;s certificate of origin, the carrier&#39;s bill of lading, the bank&#39;s credit: each party has its own copy; nobody has the full set."),
                ("scan-line", "Nobody checks them against each other", "A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.")]
TODAY_AFTER = [("pen-tool", "The declaration is filled from scans", "The clearing agent keys the data into OFOQ from copies of the documents and attaches photos of them."),
               ("flask-conical", "The agencies see the goods only now", "An authority first sees a shipment when its declaration reaches it; inspection at the port, samples to the lab, and the goods wait."),
               ("file-x", "Value is checked on copies", "About BD 112m of duty a year, and 10% VAT, is assessed on those copies; GCC imports enter duty free on certificates nobody verifies with their issuer.")]
AT_SEA_EMPTY = (f'<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px">'
                f'{bubble("hourglass", 84, BAD, BAD_SOFT)}'
                f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-top:26px">Customs receives the declaration, not the documents</div>'
                f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:12px">Carriers file their cargo manifest on arrival; nothing reaches Bahrain before loading. The invoice, the bill of lading and the certificates reach customs as photos attached by the clearing agent, not from the parties that issued them.</p></div>')

slide(f"""
{title("Control after arrival: duty at risk for the budget, costs for business")}
{P.journey_axis()}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", TODAY_BEFORE, BAD, BAD_SOFT)}
{at(P.JX[1] + 20, 268, P.JX[2] - P.JX[1] - 40, f'<div style="height:560px;border-radius:20px;border:2px dashed {mix(BAD, .35)};background:{mix("#ffffff", .55)}">{AT_SEA_EMPTY}</div>')}
{journey_col(P.JX[2] + 20, P.JX[3], "After arrival", TODAY_AFTER, BAD, BAD_SOFT)}
{journey_band("hourglass", "Problems are found after landing, when they are slowest and dearest to fix. Demurrage runs from day 6: BD 10–20 a box a day.", BAD, BAD_SOFT)}
""", src="GCC Common Customs Law Art. 30, 36, 39 (cargo manifests on arrival); Bahrain Customs Affairs: commercial import and Decision No. 7 of 2018 (documents attached as photos); customs duty: 2025–26 state budget; Maersk Bahrain import tariff (23 Mar 2022).")

# ================================================================================================= 5 costs
TRADER = [("BD 20", "A clearance fee per shipment, by DHL Bahrain&#39;s published price; the data is keyed in from copies of the documents"),
          ("BD 10–20", "Demurrage per box per day after 5 free days; a missing certificate leaves the goods in port, at the importer&#39;s cost"),
          ("USD 100", "Per discrepant presentation at the bank, while the supplier&#39;s payment waits"),
          ("BD 61", "The carrier&#39;s destination document and admin fees, per bill of lading")]
STATE = [("BD 112m", "Customs duty a year, assessed on declared values from invoices nobody verifies with the exporter; 10% VAT rides on the same values"),
         ("≈ 20%", "Of imports from GCC states (UAE 13%, Saudi Arabia 7%), duty free on certificates nobody verifies with their issuer"),
         ("Up to BD 15m", "More duty a year at the 13% rise Egypt&#39;s single-window operator reported once documents came before the goods"),
         ("BD 1.1m", "A year for each 1% more customs duty collected")]


def cost_rows(rows):
    return "".join(f'<div style="display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:center;padding:14px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:34px;color:{BAD}">{a}</div><p style="font-size:18.5px;line-height:1.45;color:{BODY}">{b}</p></div>' for a, b in rows)


slide(f"""
{title("Scattered documents cost business and the budget")}
<div style="position:absolute;left:120px;top:196px;width:1680px;height:770px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("banknote", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">What business pays</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(TRADER)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">The bank, the clearing agent, customs and the agencies each ask for the same set of documents, separately.</p>
 </div>
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("landmark", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">What the state misses</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(STATE)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">None of it is checked before the goods land.</p>
 </div>
</div>
""", src="DHL Express Bahrain, customs services; Maersk Bahrain import tariff (23 Mar 2022); Arab Bank Bahrain corporate tariff; Hapag-Lloyd Bahrain local charges (Q3 2026); customs duty: 2025–26 state budget (Daily Tribune); imports by country: iGA (Q1 2026); Egypt: WCO News 99 (2022).")

# ================================================================================================= 6 the platform and its analytics
PLATFORM4 = [("users", "Every party in a unified environment", "Each sends its documents once; every party to the deal that needs them uses them."),
             ("shield-check", "Checked before arrival", "Documents checked against each other, the rules and import prices while the goods are at sea."),
             ("file-text", "Declaration and release", "The declaration is prepared from checked data; customs decides on release in OFOQ."),
             ("landmark", "Banks and payments", "Letters of credit and collections on the same set; each payment matched with the import.")]
DATA4 = [("gauge", "Trade analysis", "Prices, countries, routes and outliers for each deal and across all shipments in Sila."),
         ("radar", "Risk signals", "Fixed rules flag reused documents, prices far from import prices and unproven preferences; customs decides what to act on."),
         ("book-open", "Requirements by tariff code", "For each line, the approvals, bans and duty rate, each with its legal source."),
         ("database", "Reports and dashboards", "For customs, the agencies, ministries, banks and importers, from each shipment&#39;s data.")]


def sol_card(head, rows, bg="#fff", border=CARD_LINE, dot=SEA_SOFT):
    return (f'<div class="card" style="padding:34px 38px;height:560px;background:{bg};border-color:{border}"><div class="h3" style="font-size:27px">{head}</div>'
            + "".join(f'<div style="margin-top:{28 if k == 0 else 24}px">{item(i, h, t, SEA, dot, size=50, hs=21, ls=18)}</div>' for k, (i, h, t) in enumerate(rows)) + '</div>')


slide(f"""
{title("Sila brings business and the state into a unified digital environment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{sol_card("A unified environment", PLATFORM4)}
{sol_card("Analytics on checked data", DATA4, SEA_SOFT, mix(SEA, .2, SEA_SOFT), "#fff")}
</div>
{band(B + "Decisions stay with people:</b> Sila checks and reports; customs, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.", y=790)}
""", src="The Sila platform in the form proposed for Bahrain.")


def table(cols, rows, widths, x=120, y=196, w=1680, pad=15, fs=18):
    """a plain table: a header row, then one line per row, the first column the row's name"""
    grid = f"display:grid;grid-template-columns:{widths};gap:36px;align-items:center"
    head = (f'<div style="{grid};padding:15px 32px 13px;font-size:16.5px;font-weight:600;color:{MUTED};background:{SEA_SOFT}">'
            + "".join(f'<div>{c}</div>' for c in cols) + '</div>')
    body = "".join(f'<div style="{grid};padding:{pad}px 32px;border-top:1px solid {LINE}">'
                   f'<div style="font-size:{fs + 1}px;font-weight:600;color:{NAVY}">{r[0]}</div>'
                   + "".join(f'<p style="font-size:{fs}px;line-height:1.4;color:{BODY if k == 0 else NAVY};font-weight:{400 if k == 0 else 500}">{c}</p>' for k, c in enumerate(r[1:]))
                   + '</div>' for r in rows)
    return at(x, y, w, f'<div class="card" style="padding:0;overflow:hidden">{head}{body}</div>')


# ================================================================================================= 7 modules
MODULES = [("Shipment file", "Every party to the deal", "One set of documents per shipment; what is missing and who sends it"),
           ("Document requests", "Any party", "A document asked of the party that issues it, by a link"),
           ("Reading and checks", "The sender, then every party", "Data read from each upload; documents checked against each other, the rules and import prices"),
           ("Declaration sheet", "Clearing agent", "The declaration prepared from checked data, and the filing package for OFOQ"),
           ("Customs desk", "Customs Affairs", "Shipments before arrival ranked by risk; each post&#39;s monthly brief"),
           ("Inspection plan", "Health, Standards and Metrology", "Inspection and sampling set while the goods are at sea"),
           ("Bank set", "Banks", "Examination under a credit, presentation under a collection, on the same set"),
           ("Electronic bill of lading", "Carrier, banks, importer", "Title handed over electronically under Law 55 of 2018; the delivery order against it"),
           ("Analytics", "State bodies and business", "Prices, routes, parties and forecasts from real deals"),
           ("Records and verification", "Customs, banks, courts", "Every act signed, chained and sealed; any document verified by its number")]

slide(f"""
{title("Ten modules on one set of shipment data")}
{table(["Module", "Who uses it", "What it produces"], MODULES, "330px 330px 1fr", pad=19)}
""", src="The Sila platform: the modules in service, October 2026, in the form proposed for Bahrain.")

# ================================================================================================= 8 where Sila fits
FITS = [("Customs Affairs and OFOQ", "The single window for declarations, risk, payment and the agencies&#39; permits; clearing agents attach photos of the documents; OFOQ2 contracted to CrimsonLogic in 2021",
         "The declaration prepared from checked data, with the documents from the parties that issued them; its data on the WCO Data Model, once customs agrees"),
        ("The GCC links", "Declaration data between GCC customs administrations since 2 January 2026",
         "The traders&#39; source documents behind that data, for every origin and mode"),
        ("APM Terminals and the shipping agents", "Khalifa Bin Salman Port, about 430,000 TEU a year; the agents file the manifest and issue the delivery order",
         "The bill of lading and delivery order of each shipment, checked against the file"),
        ("Health, Standards and Metrology", "Permits and releases of regulated goods in OFOQ; Standards and Metrology checks regulated products at the port",
         "The certificates in the shipment&#39;s set before arrival, checked against the goods"),
        ("Clearing agents", "Licensed by customs (Resolution 1 of 2020); each keys the declaration into OFOQ",
         "Checked data to file from, with nothing keyed in from scans"),
        ("Banks", "29 retail banks; each examines credits and presents collections in its own system",
         "The same checked set for examination or presentation")]

slide(f"""
{title("Sila works beside Bahrain&#39;s systems")}
{table(["System", "What it does", "What Sila hands it"], FITS, "300px 1fr 560px", pad=13, fs=17)}
{at(120, 706, 1680, f'<div class="card dark" style="padding:24px 36px;display:grid;grid-template-columns:300px 1fr;gap:36px;align-items:center">'
    f'<div style="font-size:24px;font-weight:600;color:#fff">Sila&#39;s place</div>'
    f'<p style="font-size:19px;line-height:1.5;color:{PALE}">Sila brings a shipment&#39;s documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.</p></div>')}
""", src="Bahrain Customs Affairs (OFOQ, Decision No. 7 of 2018, Resolution No. 1 of 2020); Webb Fontaine; CrimsonLogic (OFOQ2, Nov 2021); GCC customs link (LexisNexis ME, 8 Jan 2026); Ministry of Transportation and Telecommunications, port figures (2024); US Commercial Service, Bahrain import requirements; CBB via Zawya (Apr 2025).")

# ================================================================================================= 9 how Sila runs
RUNS = [("server", "Bahrain&#39;s own rules", "Built to Decree-Law 54 of 2018 on electronic transactions and Law 55 of 2018 on transferable records; personal data under Law 30 of 2018; hosted in Bahrain."),
        ("languages", "Arabic first", "Every screen, e-mail and document in Arabic and English."),
        ("user-check", "Verified parties", "Each company is verified before it starts; each person signs in to their own account, with rights by role."),
        ("blocks", "No change to other systems", "OFOQ, the authorities, APM Terminals and the banks keep their systems; Sila hands them checked documents and data."),
        ("scale", "Fixed rules", "Uploads are read into fields by OCR; every check is a fixed rule with its legal source, and the sender confirms anything uncertain."),
        ("landmark", "Decisions stay with their owners", "Customs, the agencies and the banks decide in their own systems; Sila records each decision with that body&#39;s reference.")]

slide(f"""
{title("How Sila runs")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px 28px">
{"".join(f'<div class="card" style="padding:32px 34px;height:300px;display:flex;flex-direction:column">{bubble(i, 56)}<div class="h3" style="font-size:24px;margin-top:20px">{h}</div><p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:10px">{t}</p></div>' for i, h, t in RUNS)}
</div>
""", src="The Sila platform in the form proposed for Bahrain; Decree-Law No. 54 of 2018 (electronic communications and transactions); Law No. 55 of 2018 (electronic transferable records); Law No. 30 of 2018 (personal data protection).")

# ================================================================================================= 10 FOR THE STATE
divider("For the state", "More revenue, control before arrival and data for decisions",
        ["The state&#39;s path and Sila&#39;s place in it", "What customs, the banks and the agencies get", "Analytics for the state&#39;s decisions",
         "Revenue, planning and control"])

# ================================================================================================= 11 the state's path
P.EVENTS = [("2018", "Bahrain enacts Law 55 on electronic transferable records, the first country to adopt the UN model law", "Electronic bills of lading issued, transferred and surrendered in the shipment file"),
            ("Nov 2021", "Customs contracts OFOQ2, built to exchange data with the trade community&#39;s systems", "Each file&#39;s checked data on the WCO Data Model"),
            ("Apr 2025", "The transport ministry joins IPCSA, the port community systems body, to raise Bahrain&#39;s logistics ranking", "The delivery order and the release recorded in the shipment file"),
            ("2025–26", "Saudi Arabia (Oct 2025) and the UAE (Oct 2026) make cargo data before loading mandatory", "The same view before loading for Bahrain, on documents checked at their source"),
            ("Today", "Nobody verifies the documents with their issuers, so a forged invoice or certificate looks genuine", "Each document comes from the party responsible for it and is checked before the goods arrive")]

slide(f"""
{title("Sila continues the state&#39;s path to digital customs")}
{P.event_rows()}
""", src="UNCITRAL, status of the Model Law on Electronic Transferable Records (Bahrain, 2018); CrimsonLogic (OFOQ2, Nov 2021); Ministry of Transportation and Telecommunications (IPCSA, Apr 2025); ZATCA advance cargo information (Oct 2025); MSC advisory, UAE advance cargo manifest (Feb 2026).")

# ================================================================================================= 12 what the state gets
GOV_PAIRS = [("Customs: customs value", ("Value checked on copies, after arrival", "About BD 112m of duty a year, and 10% VAT, is assessed on photos of the documents; GCC imports enter duty free on certificates nobody verifies."),
                                        ("Undervaluation seen before release", "The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.")),
             ("Customs: release", ("Cargo data only on arrival", "Carriers file their cargo manifest on arrival; nothing reaches Bahrain before loading, as its neighbours now require."),
                                  ("Verified documents before loading", "Documents come from the parties to the deal and are checked before departure; the release decision stays with customs.")),
             ("The banks", ("Invoices nobody can trace", "Bahrain&#39;s 2018 FATF evaluation rated 8 of 11 outcomes only moderate; invoices nobody can trace are a known laundering channel."),
                           ("Every payment matched with the import", "The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.")),
             ("Health, Standards and Metrology", ("Approvals chased at the port", "A missing certificate is requested from abroad while the goods wait."),
                                                 ("Control planned before arrival", "Documents are visible while the goods are at sea; inspection and sampling are set in advance; the decision stays with the agency."))]


def gov_pairs(rh=132):
    out = [title("From checks after arrival to control before arrival"),
           at(120, 192, 830, f'<span style="font-size:22px;font-weight:600;color:{BAD}">Today</span>'),
           at(1010, 192, 790, f'<span style="font-size:22px;font-weight:600;color:{OK}">With Sila</span>')]
    y0, gap = 244, 16
    for k, (who, (h1, l1), (h2, l2)) in enumerate(GOV_PAIRS):
        y = y0 + k * (rh + gap)
        out.append(at(120, y, 830, f'<div class="card" style="height:{rh}px;padding:0 28px;display:flex;flex-direction:column;justify-content:center">'
                                   f'<div style="font-size:15px;font-weight:600;color:{MUTED}">{who}</div>'
                                   f'<div style="font-size:21px;font-weight:600;color:{NAVY};margin-top:2px">{h1}</div><p style="font-size:17.5px;line-height:1.4;color:{BODY};margin-top:4px">{l1}</p></div>'))
        out.append(at(965, y + rh // 2 - 15, 30, ic("arrow-right", 30, SEA, 2.2)))
        out.append(at(1010, y, 790, f'<div class="card" style="height:{rh}px;padding:0 28px;display:flex;flex-direction:column;justify-content:center;border-color:{mix(OK, .3, "#ffffff")}">'
                                    f'<div style="font-size:21px;font-weight:600;color:{NAVY}">{h2}</div><p style="font-size:17.5px;line-height:1.4;color:{BODY};margin-top:4px">{l2}</p></div>'))
    out.append(band(B + "No system changes:</b> OFOQ and the agencies&#39; systems stay as they are; every decision stays with customs, the banks and the agencies.", OK, OK_SOFT, y=y0 + len(GOV_PAIRS) * (rh + gap) + 14))
    return "\n".join(out)


slide(gov_pairs(), src="GCC Common Customs Law Art. 30, 36, 39; Bahrain Customs Affairs, Decision No. 7 of 2018; customs duty: 2025–26 state budget; imports by country: iGA (Q1 2026); ZATCA (Oct 2025); MSC advisory, UAE (Feb 2026); FATF–MENAFATF mutual evaluation of Bahrain (2018).")

# ================================================================================================= 13 customs' and the agencies' desks
GOV6 = [("eye", "Imports before arrival", "Ranked by risk, at each post"),
        ("coins", "Value and origin", "The duty and VAT at stake on each shipment"),
        ("flask-conical", "Control planned", "Inspection and sampling set before arrival"),
        ("file-search", "Verify any document", "By its number or the copy received"),
        ("chart-no-axes-column", "A monthly brief", "For the head of each customs post"),
        ("monitor", "No change to OFOQ", "Decisions stay in customs&#39; and the agencies&#39; systems")]

slide(f"""
{title("Customs and the agencies see each shipment in Sila and its risks in advance")}
{P.screen(120, 190, 975, "screen-customs-desk-bh.jpg", "Customs: shipments ranked by risk", "A reused invoice, a duty-free claim that fails, weights that disagree", 2310 / 1274)}
{P.screen(1135, 190, 665, "screen-agency-plan-bh.jpg", "Standards and Metrology: the inspection plan", "Port inspection set while the goods are at sea", 1540 / 1246)}
<div style="position:absolute;left:120px;top:842px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px;row-gap:22px">
{"".join(item(i, h, t, size=40, hs=18, ls=16) for i, h, t in GOV6)}
</div>
""", src="The Sila platform&#39;s pre-arrival desk and agency plan, shown on Bahraini sample shipments (companies invented).")

# ================================================================================================= 14 duty at risk
VALUE3 = [("Undervalued invoice", "The invoice price is compared with import prices of the same goods; the gap is shown with the duty and VAT at stake."),
          ("Unproven preference", "A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release."),
          ("Reused documents", "An invoice or bill of lading already presented on another shipment shows at once.")]
VALUE_GAIN = [("More duty collected", "Differences are found before release, not after it."),
              ("Fewer disputes", "Each document comes from the party to the deal responsible for it; nobody asks for the original a year later."),
              ("Customs decides", "The transaction value stays the basis of customs value (GCC Common Customs Law, WTO Valuation Agreement); the flag only points the officer to the shipment.")]


def flag_example():
    """a value flag as the officer's desk shows it: duty and VAT on the declared value and at Bahrain's import price"""
    bar = lambda label, v, w, color: (f'<div style="margin-top:14px"><div class="row" style="justify-content:space-between;font-size:17px;color:{BODY}">'
                                      f'<span>{label}</span><span style="font-weight:600;color:{NAVY}">{v}</span></div>'
                                      f'<div style="height:12px;border-radius:6px;background:{LINE};margin-top:6px"><div style="height:12px;border-radius:6px;width:{w}%;background:{color}"></div></div></div>')
    chip = lambda t: f'<span style="font-size:15.5px;color:{NAVY};border:1px solid {CARD_LINE};border-radius:8px;padding:6px 12px;background:#fff">{t}</span>'
    return (f'<p style="font-size:16px;color:{MUTED};margin-bottom:10px">Example: a shipment on the officer&#39;s desk</p>'
            f'<div class="card" style="padding:28px 30px">'
            f'<div style="font-size:15px;color:{MUTED};font-family:ui-monospace,monospace">SF-26-0412</div>'
            f'<div style="font-size:22px;font-weight:600;color:{NAVY};margin-top:2px">LED lighting · China → Khalifa Bin Salman Port</div>'
            f'<div style="font-size:16px;color:{MUTED};margin-top:2px">Arrives in 9 days</div>'
            f'<div class="row" style="justify-content:space-between;align-items:center;margin-top:18px;padding:14px 16px;border-radius:12px;background:{BAD_SOFT}">'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">Well below Bahrain&#39;s import price</span>'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">BD 3,840 at stake</span></div>'
            f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">The invoice prices these goods well below what Bahrain pays for the same product.</p>'
            + bar("Duty and VAT on the declared value", "BD 2,760", 42, MUTED) + bar("Duty and VAT at Bahrain&#39;s import price", "BD 6,600", 100, BAD)
            + f'<div class="row" style="gap:10px;margin-top:20px;flex-wrap:wrap">{chip("Checked before arrival")}{chip("Query to the importer")}{chip("Officer&#39;s decision")}</div>'
            f'</div>')


slide(f"""
{title("Duty shortfalls show before the goods are released")}
{at(120, 200, 820, "".join(f'<div class="card" style="padding:22px 30px;margin-bottom:{0 if k == 2 else 14}px"><div class="h3" style="font-size:24px">{h}</div>'
                          f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div>' for k, (h, t) in enumerate(VALUE3)))}
{at(1000, 176, 800, flag_example())}
{at(120, 708, 1680, f'<div class="card dark" style="padding:28px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:22px;font-weight:600;color:#fff">{h}</div><p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in VALUE_GAIN) + '</div>')}
""", src="Common Customs Law of the GCC States, Art. 15, 25–27 (customs value by the WTO Agreement on Customs Valuation); VAT on imports at 10% (Decree-Law No. 48 of 2018). The shipment is an example: BD 17,800 declared against BD 42,600 at Bahrain&#39;s import price, duty at 5%.")

# ================================================================================================= 15 analytics
ANALYTICS6 = [("coins", "Deal prices", "Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.", "Customs Affairs, Ministry of Industry and Commerce"),
              ("route", "Supply chains", "Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.", "Customs Affairs, Standards and Metrology"),
              ("network", "Links between parties", "Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.", "Customs Affairs, Ministry of Industry and Commerce, oversight bodies"),
              ("calendar-check", "Forecasts", "Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.", "Ministry of Finance and National Economy, Ministry of Health, the ports"),
              ("gauge", "Modelling measures", "How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.", "Ministry of Finance and National Economy, iGA"),
              ("landmark", "Payments for imports", "Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.", "Central Bank of Bahrain")]
HOW3 = [("Each deal&#39;s data", "The documents of each shipment in Sila, from the parties to the deal and checked before arrival."),
        ("Fixed rules and statistics", "Price bands by product and origin, outliers and forecasts from the shipments&#39; data; every figure shows how it was reached."),
        ("Access by mandate", "Each body sees the data its mandate covers; decisions stay with that body.")]


def analytics_card(icon, head, text, who):
    return (f'<div class="card" style="padding:24px 28px;height:252px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:14px">{bubble(icon, 44)}<div style="font-size:21px;font-weight:600;color:{NAVY}">{head}</div></div>'
            f'<p style="font-size:17.5px;line-height:1.42;color:{BODY};margin-top:12px">{text}</p>'
            f'<p style="font-size:15.5px;line-height:1.35;color:{SEA};font-weight:600;margin-top:auto;padding-top:10px;border-top:1px solid {LINE}">{who}</p></div>')


slide(f"""
{title("Import analytics: from a deal&#39;s price to a measure&#39;s effect")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px 28px">
{"".join(analytics_card(*a) for a in ANALYTICS6)}
</div>
{at(120, 754, 1680, f'<div class="card dark" style="padding:26px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:21px;font-weight:600;color:#fff">{h}</div><p style="font-size:17.5px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in HOW3) + '</div>')}
""", src="Sila&#39;s analytics on the documents of the shipments in Sila; the bodies named by their mandates.")

# ================================================================================================= 16 pre-clearance
NOW = [("server", "Clearance today", "Carriers file their cargo manifest on arrival and the clearing agent declares from photos of the documents; land imports may be pre-cleared, on the same unverified copies."),
       ("scale", "Control after arrival", "A wrong or missing certificate is fetched from abroad after arrival; storage and demurrage run meanwhile."),
       ("hourglass", "What pre-clearance still needs", "Documents it can trust: from the parties to the deal and checked before loading. Customs may then extend pre-arrival filing to sea and air, as its neighbours have.")]
BRINGS = [("users", "Every party to the deal", "Documents from the parties, in one set"),
          ("shield-check", "Checked before arrival", "Value, origin, documents against each other"),
          ("blocks", "Data for OFOQ&#39;s risk engine", "On the World Customs Organization&#39;s data model"),
          ("lock", "Government grade", "Signed records under Decree-Law 54/2018, audit, Arabic first")]

slide(f"""
{title("Pre-clearance for every mode needs reliable data")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "2012", "OFOQ, the single window for declarations, goes live")}
{tl_point(960, "2018", "Clearing agents attach photos of the documents to the declaration (Decision 7/2018)")}
{tl_point(1600, "2026", "Saudi Arabia and the UAE require cargo data before loading; Bahrain does not yet", NAVY, True)}
<div style="position:absolute;left:120px;top:392px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:28px 30px;height:256px"><div class="row" style="align-items:center;gap:14px">{bubble(i, 46)}<div class="h3" style="font-size:22px">{h}</div></div>'
         f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">{t}</p></div>' for i, h, t in NOW)}
</div>
{at(120, 676, 1680, f'<div class="card dark" style="padding:30px 36px"><div style="font-size:23px;font-weight:600;color:#fff">What Sila gives pre-clearance</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:20px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="Webb Fontaine (OFOQ, 2012); Bahrain Customs Affairs: pre-clearance system and Decision No. 7 of 2018; GCC Common Customs Law Art. 30, 39; ZATCA (Oct 2025); MSC advisory, UAE (Feb 2026); WCO Data Model; Decree-Law No. 54 of 2018.")

# ================================================================================================= 17 other countries
CASES = [("Egypt", "Documents filed before loading, mandatory for sea freight since October 2021", [("16–29 → 3–9 days", "Time to release, by the national single window&#39;s operator (WCO News 99)"), ("+13%", "Customs revenue, by the same operator"), ("26 agencies, 30 ports", "Linked to the single window, by CargoX")]),
         ("Singapore", "TradeNet, one window for every permit, since 1989", [("2–4 days → minutes", "Permit approval after TradeNet&#39;s launch (UNESCAP case study)"), ("99%", "Of permit applications processed within 10 minutes today (Singapore Customs)")]),
         ("Rwanda", "An electronic single window since 2012", [("11 days → 34 hours", "Import clearance time, 2012–2014 (ASYCUDA study)"), ("up to BD 6.8m", "Trade cost savings, by TradeMark Africa&#39;s estimate")])]


def case_card(name, what, nums):
    rows = "".join(f'<div style="padding:16px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:30px;color:{OK}">{a}</div>'
                   f'<p style="font-size:17px;line-height:1.4;color:{BODY};margin-top:6px">{b_}</p></div>' for a, b_ in nums)
    return (f'<div class="card" style="padding:28px 30px;height:570px"><div class="h3" style="font-size:26px">{name}</div>'
            f'<p style="font-size:17.5px;line-height:1.4;color:{MUTED};margin:6px 0 10px">{what}</p>{rows}</div>')


slide(f"""
{title("Other countries: faster release and more customs revenue")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(case_card(n, w, x) for n, w, x in CASES)}
</div>
{band(B + "In all three countries</b> the documents go to one window for every agency, and the release decision stays with customs.", y=806)}
""", src="Egypt: WCO News 99 (2022), CargoX; Singapore: Singapore Customs, UNESCAP/UNNExT case study on TradeNet; Rwanda: ASYCUDA study, TradeMark Africa (USD 18m). " + FX)

# ================================================================================================= 18 what the state gains
VALUE6 = [("coins", "Revenue", "Up to BD 15m", "more duty a year at the 13% rise Egypt reported, on about BD 112m; each 1% is BD 1.1m", "Shortfalls found before release, with the amount at stake"),
          ("gauge", "Analytics", "Each deal", "its contract prices, countries, routes and parties; fixed rules find outliers, each with its reason", "Decisions rest on data from real deals"),
          ("calendar-check", "Planning", "Before arrival", "duty on the shipments in Sila known while they are at sea; loads at ports, crossings and labs visible ahead", "Revenue and resources planned on actual data"),
          ("shield-check", "Control", "Before loading", "documents and values checked before the goods leave, as Saudi Arabia and the UAE now require", "Control before release without slowing it"),
          ("trending-up", "Trade", "34th of 139", "Bahrain in the World Bank&#39;s logistics index 2023, second in the GCC and its most improved", "Faster release without weaker control"),
          ("badge-check", "Trust", "8 of 11", "FATF outcomes rated only moderate in Bahrain&#39;s 2018 evaluation; Sila gives each importer a verified record", "Verified records for every party")]


def value_card(icon, area, big, what, sila, h=318):
    return (f'<div class="card" style="padding:26px 30px;height:{h}px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:14px">{bubble(icon, 44)}<div style="font-size:20px;font-weight:600;color:{NAVY}">{area}</div></div>'
            f'<div class="num" style="font-size:40px;color:{NAVY};margin-top:16px">{big}</div>'
            f'<p style="font-size:17px;line-height:1.4;color:{BODY};margin-top:6px">{what}</p>'
            f'<p style="font-size:17px;line-height:1.4;color:{NAVY};font-weight:500;margin-top:auto;padding-top:12px;border-top:1px solid {LINE}">{sila}</p></div>')


slide(f"""
{title("The state gains revenue, analytics and control over imports")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 28px">
{"".join(value_card(*v) for v in VALUE6)}
</div>
{band(B + "Decisions stay with the state:</b> customs, the Central Bank of Bahrain, the agencies and the government decide in their own systems; Sila records each decision with its reference.", OK, OK_SOFT, y=880)}
""", src="Customs duty: 2025–26 state budget (Daily Tribune); Egypt: WCO News 99 (2022); World Bank, Logistics Performance Index 2023 (GCC-Stat Weekly 241); ZATCA (Oct 2025); MSC advisory, UAE (Feb 2026); FATF–MENAFATF mutual evaluation of Bahrain (2018).")

# ================================================================================================= 19 FOR BUSINESS
divider("For importers and clearing agents", "Fast release, lower costs, no retyping and documents that customs and banks trust",
        ["What importers get", "What clearing agents get", "A unified environment for every party to the deal", "Errors found before the goods arrive", "Records everyone can rely on", "Weeks at sea become working time"])

# ================================================================================================= 20 what importers get
BIZ6 = [("timer", "Fast release", "60 hours", "of document work per import today, by the World Bank&#39;s last measure; in Sila the documents and approvals are complete before arrival", "Less storage and demurrage at the port"),
        ("banknote", "Filing cost", "BD 20", "a declaration, at today&#39;s published clearance fee; the data is already checked, nothing is keyed in", "The same fee, with the work done before arrival"),
        ("shield-check", "Fewer amendments", "First time", "codes, values, origin and quantities checked against the source documents before filing: fewer amendments, refunds and disputes", "Fewer disputes and fines after release"),
        ("gauge", "Analytics before the deal", "Before shipment", "requirements for the goods, the approvals to get and the rate of duty, and the supplier checked against registers and sanctions lists", "Supplier and price chosen on data"),
        ("landmark", "Banks and payments", "One set", "the bank works from the same checked documents under a credit or a collection; nothing is sent again", "Faster settlement of the deal"),
        ("calendar-check", "Approvals", "Before arrival", "the health and standards certificates are in the file before departure; today a missing one is found at the port", "No goods waiting in port for a document")]

slide(f"""
{title("Importers get fast release, lower costs and certainty")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 28px">
{"".join(value_card(*v) for v in BIZ6)}
</div>
{band(B + "What Sila charges:</b> nothing until the mandate; then a filing fee of BD 12 on each import, paid by the importer, and BD 20 for a declaration Sila files.", OK, OK_SOFT, y=880)}
""", src="World Bank, Doing Business 2020, Bahrain (2019 data); clearance fee: DHL Express Bahrain; Bahrain Customs Affairs, restricted imports; Sila&#39;s prices: slide 28.")

# ================================================================================================= 21 what clearing agents get
BROKER_TODAY = ["The clearing agent chases the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.",
                "The declaration is retyped into OFOQ from scans and photos.",
                "Errors show up after filing, as requests from customs and the agencies.",
                "Each client&#39;s papers sit across inboxes, chats and folders."]
BROKER_WITH = ["Each party sends its own documents into the file. Sila asks them, and chases whoever is late.",
               "The declaration&#39;s values come ready to copy, from documents their senders confirmed.",
               "Each document is checked as it arrives. What is wrong goes back to whoever sent it, before the clearing agent declares.",
               "Every client&#39;s files, papers and messages on one desk, for the whole team."]


def before_after(y=196, row=126):
    def col(head, lines, dark):
        fg = NAVY if dark else BODY
        rows = "".join(f'<div style="height:{row}px;display:flex;align-items:center;{"" if k == 0 else f"border-top:1px solid {LINE};"}">'
                       f'<p style="font-size:22px;line-height:1.4;color:{fg}">{t}</p></div>' for k, t in enumerate(lines))
        return (f'<div class="card{" dark" if dark else ""}" style="padding:26px 36px 8px">'
                f'<div style="font-size:24px;font-weight:600;color:{OK if dark else BAD};padding-bottom:12px">{head}</div>{rows}</div>')
    return at(120, y, 1680, f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px">{col("Today", BROKER_TODAY, False)}{col("With Sila", BROKER_WITH, True)}</div>')


slide(f"""
{title("Clearing agents stop chasing, retyping and correcting")}
{before_after()}
{band(B + "Free for clearing agents, for every client and every file.</b> The clearing agent files in OFOQ as today, and customs decides there.", y=880)}
""", src="Sila for clearing agents: the clearing agent&#39;s desk, the declaration sheet and the filing package, on the platform in service (October 2026), with OFOQ as the customs system.")

# ================================================================================================= 22 one environment
P.SENDS = [("package", "Supplier abroad", "Invoice, packing list, certificate of origin from its chamber"),
           ("ship", "Carrier or forwarder", "Bill of lading, air waybill or CMR; the delivery order"),
           ("landmark", "Bank", "The letter of credit; under a collection, presents the documents"),
           ("building-complex", "Importer", "Order, tariff codes, its approvals, its clearing agent&#39;s appointment")]
P.USES = [("file-check", "Clearing agent", "Prepares the declaration from checked documents before arrival"),
          ("shield-check", "Customs", "Sees the shipment and its risk signs before arrival; decides in OFOQ"),
          ("flask-conical", "Health, Standards and Metrology", "See the documents of regulated goods; plan control in advance"),
          ("landmark", "Bank", "Examines the documents under a credit, presents them under a collection; the decision is the bank&#39;s"),
          ("building-complex", "Importer", "Sees where each document is and what is missing")]
SYNERGY = [("file-check", "One set per shipment", "The declaration, the bank&#39;s examination and customs&#39; control rest on the same data."),
           ("globe", "Any mode, any country", "By sea, air and land, from any country."),
           ("banknote", "Any terms of payment", "Advance, open account, collection, credit; the bank joins when it is part of the deal.")]

slide(f"""
{title("Every party to the deal works in a unified environment")}
{P.ecosystem()}
<div style="position:absolute;left:120px;top:832px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:22px 26px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{item(i, h, t, SEA, "#fff", 44, 20, 17)}</div>' for i, h, t in SYNERGY)}
</div>
""", src="The Sila platform in service, October 2026: end-to-end deals by sea (credit and collection), air and road; requests for documents by link, release on consent, the declaration sheet and the bank&#39;s set.")

# ================================================================================================= 23 checks
CHECK3 = [("copy", "Documents against each other", ["Weight, packages and value in the invoice, packing list and transport document",
                                                   "Parties, ports and dates across every document of the shipment", "Amount, dates and documents against the terms of the credit"]),
          ("book-open", "Requirements for the goods", ["Tariff code, duty rate, bans and approvals for each line",
                                                       "Country of origin and the right to a GCC or Greater Arab Free Trade Area preference", "Price against import prices of the same goods"]),
          ("search", "Authenticity", ["An invoice or bill of lading already used on another shipment", "The export declaration of the country of dispatch against the invoice",
                                      "Parties to the deal against sanctions lists"])]

slide(f"""
{title("Errors and violations show before the goods arrive")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:34px 34px 30px"><div class="row" style="align-items:center;gap:16px">{bubble(i, 56)}<div class="h3" style="font-size:24px">{h}</div></div>'
         + "".join(tick(t, OK, 20, BODY, 22) for t in lines) + '</div>' for i, h, lines in CHECK3)}
</div>
{at(120, 640, 1680, '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">' + "".join(
    f'<div style="padding:0 6px">{item(i, h, t, size=52, hs=21, ls=18)}</div>' for i, h, t in [
        ("scan-search", "Each upload read into data", "OCR turns the documents into fields and the rules find what doesn&#39;t match; the sender confirms anything uncertain."),
        ("scale", "Rules written from the law", "The same documents give the same result; customs sees the result and the rule behind it."),
        ("refresh-cw", "Rules kept current", "Changes to the law and the tariff are tracked every week and become a new version of the rule.")]) + '</div>')}
{at(120, 800, 1680, f'<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:20px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{ic("circle-check", 30, OK)}'
    f'<p style="font-size:21px;color:{NAVY}">The sender sees the difference at once and sends a corrected document before the goods arrive; whoever had the earlier version sees what changed.</p></div>')}
""", src="Sila&#39;s rules: checks on the tariff, value, origin and the export declaration; for Bahrain, the GCC common customs tariff as Bahrain applies it, its import approvals and GCC and GAFTA origin rules.")

# ================================================================================================= 24 records
PROOF = [("shield-check", "For customs", "By a document&#39;s number or the copy received: who sent it, and whether it has changed since."),
         ("gavel", "For banks and courts", "The record shows who signed what, and when; electronic signatures as Decree-Law 54 of 2018 on electronic transactions provides."),
         ("user-check", "For every party", "Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.")]

slide(f"""
{title("Customs, banks and courts can rely on Sila&#39;s records")}
{P.chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:290px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:19px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 850, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.</p>')}
""", src="The Sila platform: evidence ledger, Merkle batches and their sealing, open verification, signatures and daily sanctions screening; Decree-Law No. 54 of 2018 on electronic communications and transactions.")

# ================================================================================================= 25 weeks at sea
WITH_BEFORE = [("list-checks", "Requirements known at order", "Bans, restrictions and approvals for each tariff code are known before shipment."),
               ("send", "Documents from each party", "The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives."),
               ("undo-2", "Errors fixed by their sender", "It sees the difference at once and sends a corrected document.")]
WITH_AT_SEA = [("shield-check", "Customs sees the shipment", "Documents, checks and risk signs; decisions in OFOQ."),
               ("flask-conical", "The agencies plan control", "Inspection or sampling set while the goods are at sea."),
               ("landmark", "The bank works from the same set", "Examination under a credit, presentation under a collection."),
               ("file-search", "What is missing is asked for early", "A certificate not in the file is sent by the supplier before arrival.")]
WITH_ARRIVAL = [("file-text", "The declaration is ready", "The clearing agent prepares it from checked documents, with no keying, and files it as the goods arrive."),
                ("badge-check", "Customs decides", "Every requirement is met before arrival, so customs can clear with the goods, not the paperwork; the decision stays with customs.")]

slide(f"""
{title("With Sila, the weeks at sea become working time")}
{P.journey_axis(sea_label="At sea: every party is already at work", sea_color=SEA)}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", WITH_BEFORE, OK, OK_SOFT)}
{journey_col(P.JX[1] + 20, P.JX[2] - 20, "At sea", WITH_AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(P.JX[2] + 20, P.JX[3], "On arrival", WITH_ARRIVAL, OK, OK_SOFT)}
{journey_band("globe", "In Egypt a shipment whose documents were filed before loading can take the green lane with immediate release. Time to release fell from 16–29 days to 3–9, the national single window&#39;s operator reported in WCO News.", OK, OK_SOFT)}
""", src="The Sila platform: the shipment, its checks, and the desks of customs, the agencies and banks; Egypt: CargoX ACI help centre; WCO News 99 (2022).")

# ================================================================================================= 26 ECONOMICS
divider("Economics", "What Sila charges and what it earns",
        ["Egypt: the reference for the price", "Two revenue streams, from the mandate to the declarations", "Revenue and growth, 2027–2035"])

# ================================================================================================= 27 Egypt
EG_BH = [("Egypt, sea freight: paid filings a year", 425, "≈ 425k", NAVY, FAINT),
         ("Bahrain, every mode: import files a year", 200, "≈ 200k", SEA, SEA)]
eg_bars = "".join(f'<div style="margin-top:{24 if k else 30}px"><div style="font-size:19px;color:{BODY}">{lab}</div><div class="row" style="align-items:center;gap:18px;margin-top:8px">'
                  f'<div style="width:{v / 425 * 560:.0f}px;height:46px;border-radius:10px;background:{c}"></div><span style="font-size:24px;font-weight:600;color:{tc}">{t}</span></div></div>'
                  for k, (lab, v, t, tc, c) in enumerate(EG_BH))
EG_PRICE = ["Each sea shipment&#39;s documents are filed and checked before loading; a filing costs BD 60–66, of which CargoX&#39;s share is BD 11.7–13.2.",
            "Sila&#39;s filing fee is set at that share, BD 12, and paid by the Bahraini importer; the fee is agreed with the state.",
            "Egypt&#39;s channel is linked to NAFEZA, its national single window: customs sees the shipment before it is loaded."]

slide(f"""
{title("Egypt: the reference for the price and its effect")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Oct 2021", "Filing before loading", "Sea; air from 1 January 2026", 48)}
 {stat("≈ 425k", "Paid sea filings a year", "Estimate from CargoX&#39;s reporting", 48)}
 {stat("BD 11.7–13.2", "CargoX&#39;s share of each filing", "Of BD 60–66 paid for a filing", 48)}
 {stat("16–29 → 3–9", "Days to release", "WCO News; customs revenue +13%", 48)}
</div>
{at(120, 470, 980, f'<div class="card" style="padding:30px 38px;height:470px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">Egypt and Bahrain: the scale</div>{eg_bars}'
    f'<p style="font-size:18px;line-height:1.45;color:{NAVY};margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Bahrain has about half as many import files, in every mode, as Egypt has paid sea filings.</p></div>')}
{at(1140, 470, 660, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column"><div style="font-size:25px;font-weight:600;color:#fff">What the price covers</div>'
    + "".join(f'<p style="font-size:19px;line-height:1.45;color:#dbe7f6;margin-top:{20 if k == 0 else 14}px">{t}</p>' for k, t in enumerate(EG_PRICE))
    + f'<p style="font-size:19px;line-height:1.45;color:#fff;font-weight:500;margin-top:auto;padding-top:20px;border-top:1px solid {RULE_DARK}">At that price, the filing fee on Bahrain&#39;s imports from outside the GCC is BD 1.9–2.1m a year.</p></div>')}
""", src="CargoX ACI, price list and help centre (USD 31–35 of USD 160–175); WCO News 99 (2022); Bahrain&#39;s import files: slide 3. " + FX)

# ================================================================================================= 28 revenue streams
STREAMS = [("Filing fee", "BD 12", "a filing",
            "Paid by the Bahraini importer on every import from outside the GCC, once a customs decision makes Sila the mandatory pre-arrival system: 2027, in full from 2028.",
            "CargoX&#39;s share of one Egyptian filing"),
           ("Declaration", "BD 20", "a declaration",
            "Prepared from checked data and filed by Sila, licensed as a clearing agent (2027): 5% of import declarations in 2027, half from 2028.",
            "today&#39;s published clearance fee, BD 20 a shipment"),
           ("Free", "BD 0", "",
            "Until the mandate, for everyone in Bahrain: importers, clearing agents, banks, customs and the agencies. The delivery order and the electronic bill of lading in the file stay free.", "")]
WORTH = [("Filing fee", "BD 1.9–2.1m", "a year, at CargoX&#39;s take in Egypt"),
         ("Declarations", "≈ BD 4m", "a year: what clearing agents earn on imports today, estimated (about 200k import declarations at BD 20)")]


def stream_table(x=120, y=196, w=1040, h=560):
    grid = "display:grid;grid-template-columns:190px 190px 1fr;gap:28px;align-items:center"
    rows = "".join(f'<div style="{grid};padding:24px 32px;{"" if k == 0 else f"border-top:1px solid {LINE};"}">'
                   f'<div style="font-size:22px;font-weight:600;color:{NAVY}">{name}</div>'
                   f'<div><div class="num" style="font-size:40px;color:{NAVY}">{price}</div><div style="font-size:16px;color:{MUTED};margin-top:2px">{unit}</div></div>'
                   f'<div><p style="font-size:18px;line-height:1.45;color:{BODY}">{what}</p>'
                   + (f'<p style="font-size:16px;line-height:1.4;color:{MUTED};margin-top:6px">Reference: {ref}</p>' if ref else '') + '</div></div>'
                   for k, (name, price, unit, what, ref) in enumerate(STREAMS))
    foot = (f'<div style="margin-top:auto;padding:18px 32px;border-top:1px solid {LINE};background:{SEA_SOFT}">'
            f'<p style="font-size:17px;line-height:1.45;color:{NAVY}">Other government contracts, from customs outward, are priced by each contract and not forecast. Delivery orders, port and terminal charges and demurrage belong to shipping agents, terminals and carriers, not Sila.</p></div>')
    return at(x, y, w, f'<div class="card" style="padding:0;overflow:hidden;height:{h}px;display:flex;flex-direction:column">{rows}{foot}</div>')


def worth_card(x=1200, y=196, w=600, h=560):
    blocks = "".join(f'<div style="{"" if k == 0 else f"margin-top:28px;padding-top:26px;border-top:1px solid {RULE_DARK};"}">'
                     f'<div style="font-size:19px;font-weight:600;color:#fff">{name}</div>'
                     f'<div class="num" style="font-size:48px;color:#fff;margin-top:10px">{v}</div>'
                     f'<p style="font-size:17.5px;line-height:1.45;color:{PALE};margin-top:8px">{t}</p></div>' for k, (name, v, t) in enumerate(WORTH))
    return at(x, y, w, f'<div class="card dark" style="height:{h}px;padding:34px 38px;display:flex;flex-direction:column">'
                       f'<div style="font-size:24px;font-weight:600;color:#fff;margin-bottom:24px">What each stream is worth</div>{blocks}</div>')


slide(f"""
{title("Two revenue streams, from the mandate to the declarations")}
{stream_table()}
{worth_card()}
""", src="Egypt: CargoX ACI, price list and help centre; clearance fee: DHL Express Bahrain; import files: slide 3; GCC-origin share of imports: iGA (Q1 2026). " + FX)

# ================================================================================================= 29 revenue and growth
YEARS = list(range(2027, 2036))
# research/models/bahrain-financials/plan.py prints these (BD m a year, nominal, revenue only)
FILING_R = [0.55, 1.64, 1.78, 1.84, 1.89, 1.95, 2.01, 2.07, 2.13]
DECL_SHARE = [.05] + [.50] * 8
DECL_R = [0.18, 2.00, 2.06, 2.12, 2.19, 2.25, 2.32, 2.39, 2.46]
TOTAL_R = [0.73, 3.64, 3.84, 3.96, 4.08, 4.20, 4.33, 4.46, 4.59]   # the model's totals, unrounded before adding
SUM_R = 33.829
CAGR = (TOTAL_R[-1] / TOTAL_R[0]) ** (1 / (len(YEARS) - 1)) - 1
C_FILE, C_DECL = "#5b8fd6", SEA
f2 = lambda v: f"{v:.2f}"


def growth_chart(x=120, y=430, lab=330, bh=210):
    cw = (1680 - lab) / len(YEARS)
    grid = f"display:grid;grid-template-columns:{lab}px repeat({len(YEARS)},{cw:.1f}px);align-items:center"
    vmax = max(TOTAL_R)
    sw = lambda c: f'<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:{c};margin-right:8px;vertical-align:-1px"></span>'
    legend = (f'<div style="font-size:16px;color:{MUTED};align-self:end;padding-bottom:4px;line-height:1.9">Revenue, BD m a year<br>'
              f'<span style="color:{BODY}">{sw(C_DECL)}Declarations</span><br><span style="color:{BODY}">{sw(C_FILE)}Filing fee</span></div>')
    bars = (f'<div style="{grid};align-items:end;height:{bh + 44}px">{legend}'
            + "".join(f'<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">'
                      f'<div style="font-size:18px;font-weight:600;color:{NAVY};margin-bottom:6px">{t:.1f}</div>'
                      f'<div style="width:56px;display:flex;flex-direction:column-reverse;gap:2px">'
                      f'<div style="height:{fv / vmax * bh:.0f}px;background:{C_FILE}"></div>'
                      f'<div style="height:{d / vmax * bh:.0f}px;background:{C_DECL};border-radius:4px 4px 0 0"></div></div></div>'
                      for fv, d, t in zip(FILING_R, DECL_R, TOTAL_R)) + '</div>')
    row = lambda name, cells, strong=False: (
        f'<div style="{grid};height:42px;border-top:{2 if strong else 1}px solid {NAVY if strong else LINE}">'
        f'<div style="font-size:{18 if strong else 17}px;font-weight:{600 if strong else 500};color:{NAVY}">{name}</div>'
        + "".join(f'<div style="text-align:center;font-size:{18 if strong else 17}px;font-weight:{600 if strong else 400};color:{NAVY if strong else BODY}">{c}</div>' for c in cells) + '</div>')
    head = f'<div style="{grid};height:34px"><div></div>' + "".join(f'<div style="text-align:center;font-size:17px;font-weight:600;color:{MUTED}">{yr}</div>' for yr in YEARS) + '</div>'
    return at(x, y, 1680, bars + head
              + row("Filing fee, BD m", [f2(v) for v in FILING_R])
              + row("Filed by Sila, of import declarations", [f"{sh * 100:g}%" for sh in DECL_SHARE])
              + row("Declarations, BD m", [f2(v) for v in DECL_R])
              + row("Total, BD m", [f2(v) for v in TOTAL_R], strong=True))


slide(f"""
{title("Revenue grows from BD 0.7m in 2027 to BD 4.6m in 2035")}
<div style="position:absolute;left:120px;top:190px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat(f"BD {TOTAL_R[3]:.1f}m", "Revenue in 2030", "Filing fee and half of import declarations", 44)}
 {stat(f"BD {TOTAL_R[-1]:.1f}m", "Revenue in 2035", f"Filing fee BD {FILING_R[-1]:.2f}m, declarations BD {DECL_R[-1]:.2f}m", 44)}
 {stat(f"BD {SUM_R:.1f}m", "Revenue, 2027–2035", "Before costs, nominal", 44)}
 {stat(f"{CAGR * 100:.0f}%", "Average growth a year", "2027 to 2035", 44)}
</div>
{growth_chart()}
{at(120, 918, 1680, f'<p style="font-size:16px;line-height:1.5;color:{BODY}">Free in Bahrain until the mandate. Filing fee: BD 12 on each import from outside the GCC, paid by the importer; it rises through 2027 and is charged in full from 2028, and the clearing agent who files keeps 10%. Declarations: 5% of import declarations in 2027 and half from 2028, at BD 20. Volume: 0.90 of a normal year in 2027, then +3% a year. Not included: exports, the delivery order and the electronic bill of lading (free in the file), and the other government contracts.</p>')}
""", src="Model: research/models/bahrain-financials/plan.py (the mandate at CargoX&#39;s share and Sila declaring, both from 2027); import files: slide 3. Nominal; BD 1 = USD 2.66.")

# ================================================================================================= render
EMPH = f".emph{{background:{SEA_SOFT};border-color:{mix(SEA, .22, SEA_SOFT)}}}"


def light(body):
    """no white or pale type on dark anywhere (the owner's father, 11 Nov): the dark boxes become light emphasised ones
    with dark type"""
    body = body.replace('class="card dark"', 'class="card emph"')
    body = re.sub(r'color:#fff(?![0-9a-fA-F])', f'color:{NAVY}', body)
    body = re.sub(f'stroke="{PALE}" stroke-width="(1.75|2.2)"', lambda m: f'stroke="{SEA}" stroke-width="{m.group(1)}"', body)
    for a, b_ in ((f"color:{PALE}", f"color:{BODY}"), ("color:#dbe7f6", f"color:{BODY}"), (RULE_DARK, LINE)):
        body = body.replace(a, b_)
    assert not re.search(r'class="[^"]*\bdark\b', body) and f"color:{PALE}" not in body and "color:#fff;" not in body, "white type left"
    return body


def html(title="Sila for Bahrain: the product and its economics"):
    out = []
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = (f'<div class="hero" style="background:linear-gradient(135deg, #ffffff 0%, {SEA_SOFT} 100%)"></div>' if hero == "light"
                else f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else "")
        foot = "" if hero else f'<div class="foot"><span>{"Source: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{light(body)}{foot}</section>')
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f"<style>{P.CSS}{EMPH}</style></head><body>" + "\n".join(out) + f"<script>{P.TYPESET}</script></body></html>")


if __name__ == "__main__":
    if P.AR:
        raise SystemExit("the Arabic Bahrain plan follows once the English is approved")
    with open(os.path.join(HERE, "plan-bh.html"), "w", encoding="utf-8") as f:
        f.write(html())
    print(len(SLIDES), "slides")
