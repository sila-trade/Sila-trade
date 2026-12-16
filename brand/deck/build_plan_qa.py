"""Sila for Qatar: the product and its economics, in English.

The Bahrain deck (build_plan_bh.py), itself the Kuwait deck of 30 November 2026 slide for slide, adjusted to Qatar (the
owner, 16 Dec 2026: "Build the Qatar deck like Bahrain's"). The same terms: a customs decision makes Sila the mandatory
pre-arrival system for imports from 2027; the Qatari importer pays the filing fee; Sila earns from the filing fee and
the declarations it files as a licensed clearance company; the delivery order and the electronic bill of lading are free
functions of the file. Qatar runs its own customs system (Al Nadeeb, with Malomatia), so there is no customs-system
stream. No AI wording (the owner, 6 December): documents are read by OCR, every check and flag is a fixed rule.

Figures and sources are on each slide; the revenue: research/models/qatar-financials/plan.py; the two product screens:
screens_qa.cjs.

    python3 build_plan_qa.py && NODE_PATH=$(npm root -g) DECK=plan-qa node render.js --previews
"""
import os
import re
import build_plan as P
from build_plan import (at, title, bubble, item, tick, stat, tile, ic, mix, journey_col, journey_band, tl_point,
                        NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE, RULE_DARK, IMG)

HERE = os.path.dirname(os.path.abspath(__file__))
SLIDES = []
B = '<b style="font-weight:600">'
FX = "Dollar amounts in riyals at USD 1 = QAR 3.64."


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
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY};max-width:1010px">A unified digital environment for foreign trade, for business and the state, built on checked data</p>')
slide(f"""
{at(880, 64, 920, COVER_TEXT) if P.AR else at(120, 64, 1180, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 summary
EXEC = [
    ("Sila is a trade and customs platform.", "It puts everyone around a shipment into a unified digital environment: importers, exporters, forwarders, shipping agents, clearing agents, banks, customs and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it. Customs and the agencies see each import at or before departure, so they plan their inspections and tests before the goods arrive."),
    ("The problem.", "Qatar imports about QAR 138bn of goods a year, and the documents behind it travel as copies by e-mail, WhatsApp and courier. Imports take about 3 days to clear all border agencies, though customs releases most declarations within an hour of filing. QAR 4bn of customs revenue a year is assessed on copies uploaded by the declarant, and about 10% of imports enter duty free from GCC and Arab states on certificates presented as copies."),
    ("For the state.", "Up to QAR 520m more customs revenue a year at the 13% rise Egypt reported, at no cost to the budget: the importer pays. Customs and the agencies see every import before it lands: undervalued invoices and unbacked duty-free claims found before release, with the duty at stake; inspections planned while the goods are at sea; checked documents for the pre-clearance customs is urging; data from real deals for planning and trade policy. Every decision stays with customs."),
    ("For importers.", "Every document of a shipment in one file, from the party that issues it; errors fixed at sea; certificates in place before arrival; declarations right the first time."),
    ("For clearing agents.", "The documents arrive from their senders, checked, and the declaration&#39;s values come ready, with nothing retyped."),
    ("The economics.", "The importer pays 0.2% of each shipment&#39;s value, from QAR 50 to QAR 300, once a customs decision makes Sila mandatory in 2027, as CargoX is in Egypt, and QAR 193 for each declaration Sila files as a licensed clearance company. Revenue grows from QAR 71m in 2027 to QAR 148m in 2035."),
]

slide(f"""
{title("Summary")}
{at(120, 188, 880, '<div class="txt">' + "".join(f'<p style="font-size:19px;line-height:1.5;margin-bottom:14px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:700px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("QAR 138.5bn", "imports in 2025; QAR 130.3bn in 2024")}
 {tile("≈ 480k", "import files a year, each a shipment Sila can check")}
 {tile("Up to QAR 520m", "more customs revenue a year, at the 13% rise Egypt reported; each 1% is QAR 40m", SEA)}
 {tile("QAR 148m", "Sila&#39;s revenue in 2035, from QAR 71m in 2027")}
</div>
""", src="Imports: National Planning Council (2025; 2024 via QNA, 17 Aug 2025). Import files: estimate from customs&#39; 2025 declarations by port (General Authority of Customs, open data): 200,363 at the sea ports and 234,431 at Abu Samra of every kind, and the commercial share of the air cargo office&#39;s 2.7m, most of them courier entries; courier and postal parcels left out. Customs revenue: General Authority of Customs via QNA (26 Jan 2026). Release within an hour: 97% of declarations (General Authority of Customs, newsletter 61, Jun 2025). Egypt: WCO News 99 (2022). Clearance time: World Bank, Enterprise Survey of Qatar (Jun 2025–Jan 2026), B-READY trade indicator.")

# ================================================================================================= 3 market
FLOW = [("package", "The supplier", "e-mails or WhatsApps the invoice and packing list; its chamber of commerce issues the certificate of origin"),
        ("ship", "The carrier", "issues the bill of lading to the shipper; under a credit the originals travel through the banks"),
        ("landmark", "The importer", "sends copies on to its bank for a credit or a collection"),
        ("file-check", "The clearing agent", "receives scans and uploads them with the declaration in Al Nadeeb")]
WHO = [("users", "155", "licensed clearance companies, each filing in Al Nadeeb"),
       ("anchor", "1", "main container port: Hamad Port, run by QTerminals"),
       ("landmark", "15", "commercial banks under Qatar Central Bank"),
       ("flask-conical", "≈ 5,400", "restricted tariff items, each needing an agency&#39;s approval")]

slide(f"""
{title("Qatar&#39;s imports: QAR 138bn a year without a unified digital environment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("QAR 138.5bn", "Imports, 2025", "QAR 130.3bn in 2024", 46)}
 {stat("≈ 480k", "Import files a year", "Sea 185k · land 170k · air 125k", 46)}
 {stat("≈ 3 days", "For imports to clear all border agencies", "Customs releases most within an hour", 46)}
 {stat("QAR 4bn", "Customs revenue a year", "2025, from 6.8m declarations of every kind", 46)}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">How a shipment&#39;s documents travel today</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:16px;margin-top:{22 if k == 0 else 16}px">{bubble(i, 44)}<p style="font-size:19.5px;line-height:1.4;color:{BODY}"><b style="font-weight:600;color:{NAVY}">{a}</b> {b}</p></div>' for k, (i, a, b) in enumerate(FLOW))
    + f'<p style="font-size:20px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Each party holds its own copy. Nobody checks the copies against each other before the goods arrive.</p></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Who works with the documents</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:18px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="Imports: National Planning Council (2025; 2024 via QNA, 17 Aug 2025). Import files: estimate from customs&#39; 2025 declarations by port (General Authority of Customs, open data): 200,363 at the sea ports and 234,431 at Abu Samra of every kind, and the commercial share of the air cargo office&#39;s 2.7m, most of them courier entries; courier and postal parcels left out. Clearance time: World Bank, Enterprise Survey of Qatar (Jun 2025–Jan 2026), B-READY trade indicator. Release within an hour: 97% of declarations (General Authority of Customs, newsletter 61, Jun 2025). Customs revenue: General Authority of Customs via QNA (26 Jan 2026). Clearance companies: General Authority of Customs, open data (2025). Banks: Qatar Central Bank, Financial Stability Review 2025. Restricted items: the head of customs (The Peninsula, 14 Dec 2026).")

# ================================================================================================= 4 today
P.JX = [120, 660, 1260, 1800]

TODAY_BEFORE = [("mail", "Documents travel by e-mail, WhatsApp and courier", "The supplier&#39;s invoice, the chamber&#39;s certificate of origin, the carrier&#39;s bill of lading, the bank&#39;s credit: each party has its own copy; nobody has the full set."),
                ("scan-line", "Nobody checks them against each other", "A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.")]
TODAY_AFTER = [("pen-tool", "The declaration is filled from scans", "The clearing agent keys the data into Al Nadeeb from copies of the documents and uploads the copies with it."),
               ("flask-conical", "The agencies see the goods only now", "An authority first sees a shipment when its declaration reaches it; inspection at the port, samples to the lab, and the goods wait."),
               ("file-x", "Value is checked on copies", "About QAR 4bn of customs revenue a year is assessed on those copies; GCC and Arab imports enter duty free on certificates of origin presented as copies.")]
AT_SEA_EMPTY = (f'<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px">'
                f'{bubble("hourglass", 84, BAD, BAD_SOFT)}'
                f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-top:26px">Customs receives copies, not the issuers&#39; documents</div>'
                f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:12px">The manifest is filed 48 hours before a ship arrives, and pre-clearance is open to every mode. The invoice, the bill of lading and the certificates still reach customs as copies uploaded by the clearing agent, not from the parties that issued them.</p></div>')

slide(f"""
{title("Control after arrival: duty at risk for the budget, costs for business")}
{P.journey_axis()}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", TODAY_BEFORE, BAD, BAD_SOFT)}
{at(P.JX[1] + 20, 268, P.JX[2] - P.JX[1] - 40, f'<div style="height:560px;border-radius:20px;border:2px dashed {mix(BAD, .35)};background:{mix("#ffffff", .55)}">{AT_SEA_EMPTY}</div>')}
{journey_col(P.JX[2] + 20, P.JX[3], "After arrival", TODAY_AFTER, BAD, BAD_SOFT)}
{journey_band("hourglass", "Problems are found after landing, when they are slowest and dearest to fix. Demurrage runs once the carrier&#39;s free days end: QAR 100–210 a box a day.", BAD, BAD_SOFT)}
""", src="Customs Decision No. 4 of 2024 (manifests 48 hours before arrival) and No. 3 of 2025 (pre-clearance); General Authority of Customs, import procedures (the documents attached to a declaration); customs revenue: QNA (26 Jan 2026); Maersk and Hapag-Lloyd import tariffs for Qatar.")

# ================================================================================================= 5 costs
TRADER = [("QAR 193", "A formal customs entry per shipment, by DHL Qatar&#39;s published 2026 fee, plus QAR 250 to customs; the data is keyed in from copies"),
          ("QAR 100–210", "A carrier&#39;s demurrage per box per day once its free days end; a missing certificate leaves the goods in port, at the importer&#39;s cost"),
          ("QAR 365", "A bank&#39;s fee per discrepant presentation under a credit, while the supplier&#39;s payment waits")]
STATE = [("QAR 4bn", "Customs revenue a year, assessed on declared values from invoices that reach customs as copies"),
         ("≈ 10%", "Of imports from GCC and Arab states (QAR 14.5bn, 2025), duty free on certificates of origin presented as copies"),
         ("QAR 520m", "More customs revenue a year at the 13% rise Egypt&#39;s single-window operator reported once documents came before the goods"),
         ("QAR 40m", "A year for each 1% more customs revenue collected")]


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
""", src="DHL Express Qatar, rate guide 2026; customs fee: Minister of Finance Decision No. 13 of 2023; Maersk and Hapag-Lloyd import tariffs for Qatar; Al Rayan Bank, trade finance tariff 2026; customs revenue: QNA (26 Jan 2026); imports by country: National Planning Council (2025); Egypt: WCO News 99 (2022).")

# ================================================================================================= 6 the platform and its analytics
PLATFORM4 = [("users", "Every party in a unified environment", "Each sends its documents once; every party to the deal that needs them uses them."),
             ("shield-check", "Checked before arrival", "Documents checked against each other, the rules and import prices while the goods are at sea."),
             ("file-text", "Declaration and release", "The declaration is prepared from checked data; customs decides on release in Al Nadeeb."),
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
""")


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
           ("Declaration sheet", "Clearing agent", "The declaration prepared from checked data, and the filing package for Al Nadeeb"),
           ("Customs desk", "General Authority of Customs", "Shipments before arrival ranked by risk; each post&#39;s monthly brief"),
           ("Inspection plan", "Food safety and other agencies", "Inspection and sampling set while the goods are at sea"),
           ("Bank set", "Banks", "Examination under a credit, presentation under a collection, on the same set"),
           ("Electronic bill of lading", "Carrier, banks, importer", "Title handed over electronically; the delivery order against it"),
           ("Analytics", "State bodies and business", "Prices, routes, parties and forecasts from real deals"),
           ("Records and verification", "Customs, banks, courts", "Every act signed, chained and sealed; any document verified by its number")]

slide(f"""
{title("Ten modules on one set of shipment data")}
{table(["Module", "Who uses it", "What it produces"], MODULES, "330px 330px 1fr", pad=19)}
""")

# ================================================================================================= 8 where Sila fits
FITS = [("General Authority of Customs and Al Nadeeb", "The single window since 2013 for declarations, risk, payment and the agencies&#39; approvals; clearing agents upload copies of the documents; built with Malomatia, renewed for five years in 2024",
         "The declaration prepared from checked data, with the documents from the parties that issued them; its data on the WCO Data Model, once customs agrees"),
        ("The GCC links", "The GCC customs data platform: declaration data exchanged between GCC customs administrations, its first phase in January 2026, completion due by March 2027",
         "The traders&#39; source documents behind that data, for every origin and mode"),
        ("Mwani Qatar, QTerminals and the shipping lines", "Hamad Port, 1.43m TEU in 2025, a third of them imports; MWANINA books berths, gates and payments; the lines issue the delivery order",
         "The bill of lading and delivery order of each shipment, checked against the file"),
        ("Food safety and other agencies", "Food registered in Watheq, linked to Al Nadeeb since 2022; food control passed from the Ministry of Public Health to a new authority in November 2026",
         "The certificates in the shipment&#39;s set before arrival, checked against the goods"),
        ("Clearing agents", "155 licensed clearance companies; each keys the declaration into Al Nadeeb",
         "Checked data to file from, with nothing keyed in from scans"),
        ("Banks", "15 commercial banks; each examines credits and presents collections in its own system",
         "The same checked set for examination or presentation")]

slide(f"""
{title("Sila works beside Qatar&#39;s systems")}
{table(["System", "What it does", "What Sila hands it"], FITS, "300px 1fr 560px", pad=13, fs=17)}
{at(120, 706, 1680, f'<div class="card dark" style="padding:24px 36px;display:grid;grid-template-columns:300px 1fr;gap:36px;align-items:center">'
    f'<div style="font-size:24px;font-weight:600;color:#fff">Sila&#39;s place</div>'
    f'<p style="font-size:19px;line-height:1.5;color:{PALE}">Sila brings a shipment&#39;s documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.</p></div>')}
""", src="General Authority of Customs (Al Nadeeb; WCO News 73, Feb 2014); General Authority of Customs and Malomatia (Gulf Times, 24 Dec 2024); GCC customs data platform (KUNA, 2 Jan 2026; Al Eqtisadiah, Dec 2026); Mwani Qatar, Annual Report 2025; Ministry of Public Health and customs (QNA, 17 Nov 2026); Amiri Decision No. 41 of 2026 (General Authority for Food Safety); clearance companies: customs open data (2025); Qatar Central Bank, Financial Stability Review 2025.")

# ================================================================================================= 9 how Sila runs
RUNS = [("server", "Qatar&#39;s own rules", "Built to Decree-Law 16 of 2010 on electronic transactions; personal data under Law 13 of 2016."),
        ("languages", "Arabic first", "Every screen, e-mail and document in Arabic and English."),
        ("user-check", "Verified parties", "Each company is verified before it starts; each person signs in to their own account, with rights by role."),
        ("blocks", "No change to other systems", "Al Nadeeb, the authorities, Mwani Qatar and the banks keep their systems; Sila hands them checked documents and data."),
        ("scale", "Fixed rules", "Uploads are read into fields by OCR; every check is a fixed rule with its legal source, and the sender confirms anything uncertain."),
        ("landmark", "Decisions stay with their owners", "Customs, the agencies and the banks decide in their own systems; Sila records each decision with that body&#39;s reference.")]

slide(f"""
{title("How Sila runs")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px 28px">
{"".join(f'<div class="card" style="padding:32px 34px;height:300px;display:flex;flex-direction:column">{bubble(i, 56)}<div class="h3" style="font-size:24px;margin-top:20px">{h}</div><p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:10px">{t}</p></div>' for i, h, t in RUNS)}
</div>
""", src="Decree-Law No. 16 of 2010 (electronic transactions and commerce); Law No. 13 of 2016 (personal data privacy).")

# ================================================================================================= 10 FOR THE STATE
divider("For the state", "More revenue, control before arrival and data for decisions",
        ["The state&#39;s path and Sila&#39;s place in it", "What customs, the banks and the agencies get", "Analytics for the state&#39;s decisions",
         "Revenue, planning and control"])

# ================================================================================================= 11 the state's path
P.EVENTS = [("2017", "Qatar ratifies the WTO Trade Facilitation Agreement, whose Art. 7.1 asks for pre-arrival processing", "For sea and air, the documents before arrival, on the WCO Data Model"),
            ("Dec 2024", "Customs renews its partnership with Malomatia to develop Al Nadeeb, for five years", "Files ranked by what the checks found, with value and origin checked"),
            ("Feb 2025", "Customs opens pre-clearance to every mode: declare and pay once the goods have shipped (Decision 3/2025)", "The documents complete and checked when the manifest is filed"),
            ("Dec 2026", "As shipping routes change, customs urges importers and clearing agents to use advance clearance", "The same review, on documents checked against each other before arrival"),
            ("Today", "Documents reach customs as copies from the declarant; differences surface only at the declaration", "Each document comes from the party responsible for it and is checked before the goods arrive")]

slide(f"""
{title("Sila continues the state&#39;s path to digital customs")}
{P.event_rows()}
""", src="WTO Trade Policy Review of Qatar (2021): the Trade Facilitation Agreement ratified in June 2017 (Decree No. 81 of 2017); General Authority of Customs and Malomatia (Gulf Times, 24 Dec 2024); Customs Decision No. 3 of 2025 on pre-clearance; the head of customs (The Peninsula, 14 Dec 2026).")

# ================================================================================================= 12 what the state gets
GOV_PAIRS = [("Customs: customs value", ("Value checked on copies, after arrival", "About QAR 4bn of customs revenue a year is assessed on copies of the documents; GCC and Arab imports enter duty free on certificates of origin presented as copies."),
                                        ("Undervaluation seen before release", "The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.")),
             ("Customs: release", ("Pre-clearance without ready documents", "Pre-clearance is open to every mode, but it rests on copies the clearing agent gathers; customs still has to urge importers to use it."),
                                  ("Checked documents for pre-clearance", "Documents come from the parties to the deal and are checked before arrival; the release decision stays with customs.")),
             ("The banks", ("Invoices nobody can trace", "Qatar&#39;s 2023 FATF evaluation rated 7 of 11 outcomes moderate or low and questioned how it monitors trade-finance flows with Iran."),
                           ("Every payment matched with the import", "The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.")),
             ("Food safety and other agencies", ("Approvals chased at the port", "A missing certificate is requested from abroad while the goods wait."),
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
    out.append(band(B + "No system changes:</b> Al Nadeeb and the agencies&#39; systems stay as they are; every decision stays with customs, the banks and the agencies.", OK, OK_SOFT, y=y0 + len(GOV_PAIRS) * (rh + gap) + 14))
    return "\n".join(out)


slide(gov_pairs(), src="Customs Decision No. 3 of 2025 on pre-clearance; customs revenue: QNA (26 Jan 2026); imports by country: National Planning Council (2025); the head of customs (The Peninsula, 14 Dec 2026); FATF–MENAFATF mutual evaluation of Qatar (2023).")

# ================================================================================================= 13 customs' and the agencies' desks
GOV6 = [("eye", "Imports before arrival", "Ranked by risk, at each post"),
        ("coins", "Value and origin", "The duty at stake on each shipment"),
        ("flask-conical", "Control planned", "Inspection and sampling set before arrival"),
        ("file-search", "Verify any document", "By its number or the copy received"),
        ("chart-no-axes-column", "A monthly brief", "For the head of each customs post"),
        ("monitor", "No change to Al Nadeeb", "Decisions stay in customs&#39; and the agencies&#39; systems")]

slide(f"""
{title("Customs and the agencies see each shipment in Sila and its risks in advance")}
{P.screen(120, 190, 975, "screen-customs-desk-qa.jpg", "Customs: shipments ranked by risk", "A reused invoice, a duty-free claim that fails, weights that disagree", 2310 / 1274)}
{P.screen(1135, 190, 665, "screen-agency-plan-qa.jpg", "Food safety: the inspection plan", "Inspection and sampling set while the goods are at sea", 1540 / 1246)}
<div style="position:absolute;left:120px;top:842px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px;row-gap:22px">
{"".join(item(i, h, t, size=40, hs=18, ls=16) for i, h, t in GOV6)}
</div>
""", src="The shipments shown are examples; the companies are invented.")

# ================================================================================================= 14 duty at risk
VALUE3 = [("Undervalued invoice", "The invoice price is compared with import prices of the same goods; the gap is shown with the duty at stake."),
          ("Unproven preference", "A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release."),
          ("Reused documents", "An invoice or bill of lading already presented on another shipment shows at once.")]
VALUE_GAIN = [("More duty collected", "Differences are found before release, not after it."),
              ("Fewer disputes", "Each difference is raised with the importer before release, not in an audit afterwards."),
              ("Customs decides", "The transaction value stays the basis of customs value (Qatar&#39;s Customs Law and its executive regulations, the WTO Valuation Agreement); the flag only points the officer to the shipment.")]


def flag_example():
    """a value flag as the officer's desk shows it: duty on the declared value and at Qatar's import price"""
    bar = lambda label, v, w, color: (f'<div style="margin-top:14px"><div class="row" style="justify-content:space-between;font-size:17px;color:{BODY}">'
                                      f'<span>{label}</span><span style="font-weight:600;color:{NAVY}">{v}</span></div>'
                                      f'<div style="height:12px;border-radius:6px;background:{LINE};margin-top:6px"><div style="height:12px;border-radius:6px;width:{w}%;background:{color}"></div></div></div>')
    chip = lambda t: f'<span style="font-size:15.5px;color:{NAVY};border:1px solid {CARD_LINE};border-radius:8px;padding:6px 12px;background:#fff">{t}</span>'
    return (f'<p style="font-size:16px;color:{MUTED};margin-bottom:10px">Example: a shipment on the officer&#39;s desk</p>'
            f'<div class="card" style="padding:28px 30px">'
            f'<div style="font-size:15px;color:{MUTED};font-family:ui-monospace,monospace">SF-26-0412</div>'
            f'<div style="font-size:22px;font-weight:600;color:{NAVY};margin-top:2px">LED lighting · China → Hamad Port</div>'
            f'<div style="font-size:16px;color:{MUTED};margin-top:2px">Arrives in 9 days</div>'
            f'<div class="row" style="justify-content:space-between;align-items:center;margin-top:18px;padding:14px 16px;border-radius:12px;background:{BAD_SOFT}">'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">Well below Qatar&#39;s import price</span>'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">QAR 12,000 at stake</span></div>'
            f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">The invoice prices these goods well below what Qatar pays for the same product.</p>'
            + bar("Duty on the declared value", "QAR 8,600", 42, MUTED) + bar("Duty at Qatar&#39;s import price", "QAR 20,600", 100, BAD)
            + f'<div class="row" style="gap:10px;margin-top:20px;flex-wrap:wrap">{chip("Checked before arrival")}{chip("Query to the importer")}{chip("Officer&#39;s decision")}</div>'
            f'</div>')


slide(f"""
{title("Duty shortfalls show before the goods are released")}
{at(120, 200, 820, "".join(f'<div class="card" style="padding:22px 30px;margin-bottom:{0 if k == 2 else 14}px"><div class="h3" style="font-size:24px">{h}</div>'
                          f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div>' for k, (h, t) in enumerate(VALUE3)))}
{at(1000, 176, 800, flag_example())}
{at(120, 708, 1680, f'<div class="card dark" style="padding:28px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:22px;font-weight:600;color:#fff">{h}</div><p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in VALUE_GAIN) + '</div>')}
""", src="Customs Law No. 40 of 2002, Art. 24–25, and its executive regulations (customs value by the WTO Agreement on Customs Valuation); Qatar levies no VAT. The shipment is an example: QAR 172,000 declared against QAR 412,000 at Qatar&#39;s import price, duty at 5%.")

# ================================================================================================= 15 analytics
ANALYTICS6 = [("coins", "Deal prices", "Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.", "General Authority of Customs, Ministry of Commerce and Industry"),
              ("route", "Supply chains", "Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.", "General Authority of Customs, Qatar Standards"),
              ("network", "Links between parties", "Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.", "General Authority of Customs, Ministry of Commerce and Industry, oversight bodies"),
              ("calendar-check", "Forecasts", "Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.", "Ministry of Finance, General Authority for Food Safety, Mwani Qatar"),
              ("gauge", "Modelling measures", "How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.", "Ministry of Finance, National Planning Council"),
              ("landmark", "Payments for imports", "Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.", "Qatar Central Bank")]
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
""")

# ================================================================================================= 16 pre-clearance
NOW = [("server", "Clearance today", "The manifest is filed 48 hours before a ship arrives and the clearing agent declares from copies of the documents; pre-clearance is open to every mode, on the same copies."),
       ("scale", "Control after arrival", "A wrong or missing certificate is fetched from abroad after arrival; storage and demurrage run meanwhile."),
       ("hourglass", "What pre-clearance still needs", "Documents checked against each other and the rules before arrival, sent by the parties to the deal, so the declaration is filed as soon as the manifest is.")]
BRINGS = [("users", "Every party to the deal", "Documents from the parties, in one set"),
          ("shield-check", "Checked before arrival", "Value, origin, documents against each other"),
          ("blocks", "Data for Al Nadeeb&#39;s risk engine", "On the World Customs Organization&#39;s data model"),
          ("lock", "Government grade", "Signed records under Decree-Law 16/2010, audit, Arabic first")]

slide(f"""
{title("Pre-clearance for every mode needs reliable documents")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "2023", "The Customs Law allows clearance before arrival and accepts electronic documents as originals (Law No. 10 of 2023)")}
{tl_point(960, "2025", "Customs opens pre-clearance to every mode (Decision 3/2025)")}
{tl_point(1600, "2026", "Customs urges importers to use advance clearance as shipping routes change", NAVY, True)}
<div style="position:absolute;left:120px;top:392px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:28px 30px;height:256px"><div class="row" style="align-items:center;gap:14px">{bubble(i, 46)}<div class="h3" style="font-size:22px">{h}</div></div>'
         f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">{t}</p></div>' for i, h, t in NOW)}
</div>
{at(120, 676, 1680, f'<div class="card dark" style="padding:30px 36px"><div style="font-size:23px;font-weight:600;color:#fff">What Sila gives pre-clearance</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:20px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="Customs Decision No. 4 of 2024 (manifests) and No. 3 of 2025 (pre-clearance); Customs Law Art. 46 bis and 47 bis (Law No. 10 of 2023); the head of customs (The Peninsula, 14 Dec 2026); WCO Data Model; Decree-Law No. 16 of 2010.")

# ================================================================================================= 17 other countries
CASES = [("Egypt", "Documents filed before loading, mandatory for sea freight since October 2021", [("16–29 → 3–9 days", "Time to release, by the national single window&#39;s operator (WCO News 99)"), ("+13%", "Customs revenue, by the same operator"), ("26 agencies, 30 ports", "Linked to the single window, by CargoX")]),
         ("Singapore", "TradeNet, one window for every permit, since 1989", [("2–4 days → minutes", "Permit approval after TradeNet&#39;s launch (UNESCAP case study)"), ("99%", "Of permit applications processed within 10 minutes (ERIA study, 2021)")]),
         ("Rwanda", "An electronic single window since 2012", [("11 days → 34 hours", "Import clearance time, 2012–2014 (ASYCUDA study)"), ("up to QAR 66m", "Trade cost savings, by TradeMark Africa&#39;s estimate")])]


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
""", src="Egypt: WCO News 99 (2022), CargoX; Singapore: UNESCAP/UNNExT case study on TradeNet, ERIA (2021); Rwanda: ASYCUDA study, TradeMark Africa (USD 18m). " + FX)

# ================================================================================================= 18 what the state gains
VALUE6 = [("coins", "Revenue", "Up to QAR 520m", "more customs revenue a year at the 13% rise Egypt reported, on about QAR 4bn; each 1% is QAR 40m", "Shortfalls found before release, with the amount at stake"),
          ("gauge", "Analytics", "Each deal", "its contract prices, countries, routes and parties; fixed rules find outliers, each with its reason", "Decisions rest on data from real deals"),
          ("calendar-check", "Planning", "Before arrival", "duty on the shipments in Sila known while they are at sea; loads at ports, crossings and labs visible ahead", "Revenue and resources planned on actual data"),
          ("shield-check", "Control", "Before release", "value and origin checked while the goods are at sea, not on copies after they land", "Control before release without slowing it"),
          ("trending-up", "Trade", "34th of 139", "Qatar in the World Bank&#39;s logistics index 2023, tied with Bahrain; its customs ranked 43rd", "Faster release without weaker control"),
          ("badge-check", "Trust", "7 of 11", "FATF outcomes rated moderate or low in Qatar&#39;s 2023 evaluation; Sila gives each importer a verified record", "Verified records for every party")]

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
{band(B + "Decisions stay with the state:</b> customs, Qatar Central Bank, the agencies and the government decide in their own systems; Sila records each decision with its reference.", OK, OK_SOFT, y=880)}
""", src="Customs revenue: QNA (26 Jan 2026); Egypt: WCO News 99 (2022); World Bank, Logistics Performance Index 2023; FATF–MENAFATF mutual evaluation of Qatar (2023).")

# ================================================================================================= 19 FOR BUSINESS
divider("For importers and clearing agents", "Fast release, lower costs, no retyping and documents that customs and banks trust",
        ["What importers get", "What clearing agents get", "A unified environment for every party to the deal", "Errors found before the goods arrive", "Records everyone can rely on", "Weeks at sea become working time"])

# ================================================================================================= 20 what importers get
BIZ6 = [("timer", "Fast release", "≈ 3 days", "for imports to clear all border agencies, by the World Bank&#39;s 2025 survey; in Sila the documents and approvals are complete before arrival", "Less storage and demurrage at the port"),
        ("banknote", "Filing cost", "QAR 193", "a declaration filed by Sila, the same as DHL&#39;s published fee for a formal entry; the data is already checked, nothing is keyed in", "The same fee, with the work done before arrival"),
        ("shield-check", "Fewer amendments", "First time", "codes, values, origin and quantities checked against the source documents before filing: fewer amendments, refunds and disputes", "Fewer disputes and fines after release"),
        ("gauge", "Analytics before the deal", "Before shipment", "requirements for the goods, the approvals to get and the rate of duty, and the supplier checked against registers and sanctions lists", "Supplier and price chosen on data"),
        ("landmark", "Banks and payments", "One set", "the bank works from the same checked documents under a credit or a collection; nothing is sent again", "Faster settlement of the deal"),
        ("calendar-check", "Approvals", "Before arrival", "the food and product conformity certificates are in the file before departure; today a missing one is found at the port", "No goods waiting in port for a document")]

slide(f"""
{title("Importers get fast release, lower costs and certainty")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 28px">
{"".join(value_card(*v) for v in BIZ6)}
</div>
{band(B + "What Sila charges:</b> 0.2% of each shipment&#39;s value, from QAR 50 to QAR 300, paid by the importer from 2027, and QAR 193 for a declaration Sila files.", OK, OK_SOFT, y=880)}
""", src="World Bank, Enterprise Survey of Qatar (Jun 2025–Jan 2026), B-READY trade indicator; clearance fee: DHL Express Qatar, rate guide 2026; General Authority of Customs, restricted goods.")

# ================================================================================================= 21 what clearing agents get
BROKER_TODAY = ["The clearing agent chases the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.",
                "The declaration is retyped into Al Nadeeb from scans and photos.",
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
{band(B + "Free for clearing agents, for every client and every file.</b> The clearing agent files in Al Nadeeb as today, and customs decides there.", y=880)}
""")

# ================================================================================================= 22 one environment
P.SENDS = [("package", "Supplier abroad", "Invoice, packing list, certificate of origin from its chamber"),
           ("ship", "Carrier or forwarder", "Bill of lading, air waybill or CMR; the delivery order"),
           ("landmark", "Bank", "The letter of credit; under a collection, presents the documents"),
           ("building-complex", "Importer", "Order, tariff codes, its approvals, its clearing agent&#39;s appointment")]
P.USES = [("file-check", "Clearing agent", "Prepares the declaration from checked documents before arrival"),
          ("shield-check", "Customs", "Sees the shipment and its risk signs before arrival; decides in Al Nadeeb"),
          ("flask-conical", "Food safety and other agencies", "See the documents of regulated goods; plan control in advance"),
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
""")

# ================================================================================================= 23 checks
CHECK3 = [("copy", "Documents against each other", ["Weight, packages and value in the invoice, packing list and transport document",
                                                   "Parties, ports and dates across every document of the shipment", "Amount, dates and documents against the terms of the credit"]),
          ("book-open", "Requirements for the goods", ["Tariff code, duty rate, bans and approvals for each line",
                                                       "Country of origin and the right to a GCC or Greater Arab Free Trade Area preference", "Price against import prices of the same goods"]),
          ("search", "Reuse and screening", ["An invoice or bill of lading already used on another shipment", "The export declaration of the country of dispatch against the invoice",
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
""", src="The rules: the GCC Common Customs Tariff as Qatar applies it, Qatar&#39;s import approvals, and the GCC and GAFTA rules of origin.")

# ================================================================================================= 24 records
PROOF = [("shield-check", "For customs", "By a document&#39;s number or the copy received: who sent it, and whether it has changed since."),
         ("gavel", "For banks and courts", "The record shows who signed what, and when; electronic signatures as Decree-Law 16 of 2010 on electronic transactions provides."),
         ("user-check", "For every party", "Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.")]

slide(f"""
{title("Customs, banks and courts can rely on Sila&#39;s records")}
{P.chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:290px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:19px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 850, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.</p>')}
""", src="Decree-Law No. 16 of 2010 on electronic transactions and commerce.")

# ================================================================================================= 25 weeks at sea
WITH_BEFORE = [("list-checks", "Requirements known at order", "Bans, restrictions and approvals for each tariff code are known before shipment."),
               ("send", "Documents from each party", "The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives."),
               ("undo-2", "Errors fixed by their sender", "It sees the difference at once and sends a corrected document.")]
WITH_AT_SEA = [("shield-check", "Customs sees the shipment", "Documents, checks and risk signs; decisions in Al Nadeeb."),
               ("flask-conical", "The agencies plan control", "Inspection or sampling set while the goods are at sea."),
               ("landmark", "The bank works from the same set", "Examination under a credit, presentation under a collection."),
               ("file-search", "What is missing is asked for early", "A certificate not in the file is sent by the supplier before arrival.")]
WITH_ARRIVAL = [("file-text", "The declaration is ready", "The clearing agent prepares it from checked documents, with no keying, and files it before the goods arrive."),
                ("badge-check", "Customs decides", "Every requirement is met before arrival, so customs can clear with the goods, not the paperwork; the decision stays with customs.")]

slide(f"""
{title("With Sila, the weeks at sea become working time")}
{P.journey_axis(sea_label="At sea: every party is already at work", sea_color=SEA)}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", WITH_BEFORE, OK, OK_SOFT)}
{journey_col(P.JX[1] + 20, P.JX[2] - 20, "At sea", WITH_AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(P.JX[2] + 20, P.JX[3], "On arrival", WITH_ARRIVAL, OK, OK_SOFT)}
{journey_band("globe", "In Egypt the documents filed before loading are reviewed before the ship arrives, and green-lane shipments are released without inspection. Time to release fell from 16–29 days to 3–9, the national single window&#39;s operator reported in WCO News.", OK, OK_SOFT)}
""", src="Egypt: Customs Authority Instruction No. 78 of 2021 (release under advance cargo information); CargoX; WCO News 99 (2022).")

# ================================================================================================= 26 ECONOMICS
divider("Economics", "What Sila charges and what it earns",
        ["Egypt: the reference for the price", "Two revenue streams", "Revenue, 2027–2035"])

# ================================================================================================= 27 Egypt
EG_BH = [("Egypt, sea freight: filings a year", 600, "≈ 600k", NAVY, FAINT),
         ("Qatar, sea freight: import files a year", 185, "≈ 185k", SEA, SEA)]
eg_bars = "".join(f'<div style="margin-top:{24 if k else 30}px"><div style="font-size:19px;color:{BODY}">{lab}</div><div class="row" style="align-items:center;gap:18px;margin-top:8px">'
                  f'<div style="width:{v / 600 * 560:.0f}px;height:46px;border-radius:10px;background:{c}"></div><span style="font-size:24px;font-weight:600;color:{tc}">{t}</span></div></div>'
                  for k, (lab, v, t, tc, c) in enumerate(EG_BH))
EG_PRICE = ["Egypt made filing before loading mandatory; CargoX became the channel into its national single window.",
            "Sila&#39;s fee follows the shipment: 0.2% of its value, from QAR 50 to QAR 300, about QAR 155 on average, paid by the importer."]

slide(f"""
{title("Egypt: the reference for the price and its effect")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
 {stat("Oct 2021", "Filing before loading", "Mandatory for sea freight", 48)}
 {stat("QAR 113–127", "CargoX&#39;s share of each filing", "About USD 31–35", 48)}
 {stat("16–29 → 3–9", "Days to release", "Customs revenue +13%", 48)}
</div>
{at(120, 470, 980, f'<div class="card" style="padding:30px 38px;height:400px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">Egypt and Qatar: the scale</div>{eg_bars}'
    f'<p style="font-size:18px;line-height:1.45;color:{NAVY};margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">By sea, Qatar has about a third of Egypt&#39;s filings.</p></div>')}
{at(1140, 470, 660, f'<div class="card dark" style="padding:34px 38px;height:400px;display:flex;flex-direction:column"><div style="font-size:25px;font-weight:600;color:#fff">What the price rests on</div>'
    + "".join(f'<p style="font-size:20px;line-height:1.45;color:#dbe7f6;margin-top:{22 if k == 0 else 16}px">{t}</p>' for k, t in enumerate(EG_PRICE)) + '</div>')}
""", src="CargoX, advance cargo information and price list; WCO News 99 (2022); Egypt&#39;s sea filings: about 2.5 million release certificates under advance cargo information since late 2021 (Minister of Finance, Dec 2025); Qatar&#39;s sea import files: estimate from customs&#39; 2025 declarations at the sea ports (200,363 of every kind) and 456,842 import TEU at Hamad Port. " + FX)

# ================================================================================================= 28 revenue streams
STREAMS = [("file-check", "Filing fee", "0.2%", "of the shipment&#39;s value, from QAR 50 to QAR 300", "Paid by the importer on every import, from 2027, when Sila becomes the mandatory pre-arrival system.", "QAR 91.4m in 2035"),
           ("file-text", "Declarations", "QAR 193", "a declaration", "Filed by Sila as a licensed clearance company: half of import declarations from 2028.", "QAR 57.0m in 2035")]


def stream_card(icon, name, price, unit, what, worth):
    return (f'<div class="card" style="padding:36px 40px;height:440px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:16px">{bubble(icon, 56)}<div class="h3" style="font-size:27px">{name}</div></div>'
            f'<div class="num" style="font-size:64px;color:{NAVY};margin-top:30px">{price}</div><div style="font-size:19px;color:{MUTED};margin-top:{16 if P.AR else 6}px">{unit}</div>'
            f'<p style="font-size:21px;line-height:1.45;color:{BODY};margin-top:22px">{what}</p>'
            f'<p style="font-size:22px;font-weight:600;color:{NAVY};margin-top:auto;padding-top:18px;border-top:1px solid {LINE}">{worth}</p></div>')


slide(f"""
{title("Two revenue streams: the filing fee and the declarations")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:32px">
{"".join(stream_card(*x) for x in STREAMS)}
</div>
{band(B + "Free:</b> joining, the clearing agent&#39;s desk, the desks of customs and the agencies, the delivery order and the electronic bill of lading.", y=680)}
""", src="Egypt: CargoX price list; clearance fee: DHL Express Qatar, rate guide 2026; import files: estimate from customs&#39; 2025 declarations. " + FX)

# ================================================================================================= 29 revenue
YEARS = list(range(2027, 2036))
# research/models/qatar-financials/plan.py prints these (QAR m a year, nominal, revenue only)
FILING_R = [66.90, 74.34, 76.57, 78.86, 81.23, 83.67, 86.18, 88.76, 91.43]
DECL_R = [4.17, 46.32, 47.71, 49.14, 50.62, 52.13, 53.70, 55.31, 56.97]
TOTAL_R = [71.07, 120.66, 124.28, 128.01, 131.85, 135.80, 139.88, 144.07, 148.39]   # the model's totals, unrounded before adding
SUM_R = 1144.0
C_FILE, C_DECL = "#5b8fd6", SEA


def growth_chart(x=120, y=420, lab=330, bh=330):
    cw = (1680 - lab) / len(YEARS)
    grid = f"display:grid;grid-template-columns:{lab}px repeat({len(YEARS)},{cw:.1f}px);align-items:center"
    vmax = max(TOTAL_R)
    sw = lambda c: f'<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:{c};margin-right:8px;vertical-align:-1px"></span>'
    legend = (f'<div style="font-size:17px;color:{MUTED};align-self:end;padding-bottom:4px;line-height:1.9">Revenue, QAR m a year<br>'
              f'<span style="color:{BODY}">{sw(C_DECL)}Declarations</span><br><span style="color:{BODY}">{sw(C_FILE)}Filing fee</span></div>')
    bars = (f'<div style="{grid};align-items:end;height:{bh + 44}px">{legend}'
            + "".join(f'<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">'
                      f'<div style="font-size:20px;font-weight:600;color:{NAVY};margin-bottom:8px">{t:.1f}</div>'
                      f'<div style="width:64px;display:flex;flex-direction:column-reverse;gap:2px">'
                      f'<div style="height:{fv / vmax * bh:.0f}px;background:{C_FILE}"></div>'
                      f'<div style="height:{d / vmax * bh:.0f}px;background:{C_DECL};border-radius:4px 4px 0 0"></div></div></div>'
                      for fv, d, t in zip(FILING_R, DECL_R, TOTAL_R)) + '</div>')
    head = f'<div style="{grid};height:40px;border-top:1px solid {LINE}"><div></div>' + "".join(f'<div style="text-align:center;font-size:18px;font-weight:600;color:{MUTED}">{yr}</div>' for yr in YEARS) + '</div>'
    return at(x, y, 1680, bars + head)


slide(f"""
{title("Revenue grows from QAR 71m in 2027 to QAR 148m in 2035")}
<div style="position:absolute;left:120px;top:190px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat(f"QAR {TOTAL_R[0]:.0f}m", "Revenue in 2027", "The mandate&#39;s first year", 44)}
 {stat(f"QAR {TOTAL_R[3]:.0f}m", "Revenue in 2030", "Filing fees and declarations", 44)}
 {stat(f"QAR {TOTAL_R[-1]:.0f}m", "Revenue in 2035", "Growing with imports", 44)}
 {stat(f"QAR {SUM_R / 1000:.2f}bn", "Revenue, 2027–2035", "Before costs", 44)}
</div>
{growth_chart()}
""", src="Import files: estimate from customs&#39; 2025 declarations by port (sea, land, and the commercial share of air); average filing fee about QAR 155, estimated from the average file (about QAR 274,000) and a typical spread of shipment values; volume +3% a year from the 2025 base. Nominal; USD 1 = QAR 3.64.")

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


def html(title="Sila for Qatar: the product and its economics"):
    out = []
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = (f'<div class="hero" style="background:linear-gradient(135deg, #ffffff 0%, {SEA_SOFT} 100%)"></div>' if hero == "light"
                else f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else "")
        foot = "" if hero else f'<div class="foot"><span>{"Source: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{light(body)}{foot}</section>')
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f"<style>{P.CSS}{EMPH}</style></head><body>" + "\n".join(out) + ("" if P.AR else f"<script>{P.TYPESET}</script>") + "</body></html>")


if __name__ == "__main__":
    if P.AR:
        # the Arabic deck: every text from plan_qa_ar.py (the build stops on any it lacks), the layout mirrored
        import plan_qa_ar
        with open(os.path.join(HERE, "plan-qa-ar.html"), "w", encoding="utf-8") as f:
            f.write(P.arabic(html(), plan_qa_ar, "Sila for Qatar: the product and its economics"))
    else:
        with open(os.path.join(HERE, "plan-qa.html"), "w", encoding="utf-8") as f:
            f.write(html())
    print(len(SLIDES), "slides")
