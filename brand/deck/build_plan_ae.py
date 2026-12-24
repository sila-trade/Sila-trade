"""Sila for the UAE: the product and its economics, in English.

The deck of 30 November 2026 ("the product and its economics", 29 slides) slide for slide, adjusted to the UAE and to the
scope agreed with the owner (docs/uae/SCOPE.md, 24-25 Dec 2026): all seven emirates from the start, one system for the
whole UAE; imports for home use, bonded transfers between emirates, re-exports with proof of exit and the deposit
refunded, and free-zone moves; what follows the declaration carried to the end (attestation, supporting documents, exit
proof, deposits); Sila as an accredited provider of the federal pre-loading filing (NAIC MPCI); customs and the agencies
free; whoever opens a shipment file pays for it. Three slides are added for that scope: what exists in the UAE beside
Sila (a functional matrix), the forwarders' pre-loading filing, and one file across emirates and free zones. The owner,
25 Dec 2026: the same audience as before (partners and investors), revenue included, the platform as it will be, UAE-wide,
no closing ask, no comparison with any other market of Sila's. No AI wording (the owner, 6 December): documents are read
into fields and every check and flag is a fixed rule.

Its layout is build_plan_bh.py's, whose helpers this file copies. Figures and sources are on each slide (research:
docs/uae/research/, sizing.md for the volumes and fees); the revenue: research/models/uae-financials/plan.py; the two
product screens: screens_ae.cjs.

    python3 build_plan_ae.py && NODE_PATH=$(npm root -g) DECK=plan-ae node render.js --previews
"""
import os
import re
import build_plan as P
from build_plan import (at, title, bubble, item, tick, stat, tile, ic, mix, journey_col, journey_band, tl_point,
                        NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE, RULE_DARK, IMG)

HERE = os.path.dirname(os.path.abspath(__file__))
SLIDES = []
B = '<b style="font-weight:600">'
FX = "Dollar amounts in dirhams at USD 1 = AED 3.6725."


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
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY};max-width:1010px">A unified digital environment for the UAE&#39;s foreign trade, for business and the state, built on checked data</p>')
slide(f"""
{at(120, 64, 1180, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 summary
EXEC = [
    ("Sila is a trade and customs platform.", "It puts everyone around a shipment into a unified digital environment: importers, exporters, forwarders, shipping lines and agents, customs brokers, banks, the customs of every emirate and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it, across emirates and free zones, from loading to the last refund."),
    ("The problem.", "The UAE trades AED 3.8tn of non-oil goods a year through seven customs administrations, each with its own system, codes, licences and deadlines. Customs clears in seconds, but the paperwork around it takes days: three advance filings on sea cargo, none with the commercial documents behind them; bonded moves and refunds between emirates on e-mail and paper; AED 6.9bn of deposit refunds claimed in Dubai alone in six months, 38% of the claims handled by hand."),
    ("For the state.", "Undervalued invoices and unproven preferences found before release; exit proven on the file, so deposits are refunded on evidence; each emirate&#39;s customs and agencies see their shipments before arrival, free."),
    ("For business.", "One file for the whole shipment, across legs, emirates and free zones; documents from their senders, checked at sea; the declaration in each emirate&#39;s format with nothing retyped; the pre-loading filing from the same file; every deadline and deposit followed to its end."),
    ("The economics.", "Whoever opens a shipment file pays AED 100 for it, whatever its legs and regimes; forwarders pay USD 15 for each pre-loading filing Sila makes. Revenue grows from AED 9m in 2027 to AED 296m in 2035, on a quarter of the UAE&#39;s shipment files."),
]

slide(f"""
{title("Summary")}
{at(120, 188, 880, '<div class="txt">' + "".join(f'<p style="font-size:18.5px;line-height:1.48;margin-bottom:13px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:700px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("AED 3.8tn", "non-oil trade in 2025, of which AED 830bn re-exports")}
 {tile("≈ 8m", "commercial shipment files a year, each one Sila can carry")}
 {tile("AED 6.9bn", "of deposit refunds claimed in Dubai in six months of 2026", SEA)}
 {tile("AED 296m", "Sila&#39;s revenue in 2035, from AED 9m in 2027")}
</div>
""", src="Trade: WAM (non-oil foreign trade 2025). Shipment files: Sila&#39;s UAE market sizing, estimated from Dubai&#39;s commercial declarations, MOFA&#39;s attested invoices, chamber certificates and the modes, as no authority publishes a count (range 6–10m, parcels excluded). Refunds: Dubai Customs (H1 2026: 1.36m applications, 62% processed automatically). Advance filings: NAIC (MPCI), Dubai Customs (ACI at Jebel Ali), Gulftainer (Khor Fakkan). Revenue: slide 32.")

# ================================================================================================= 3 market
FLOW = [("package", "The supplier", "e-mails or WhatsApps the invoice and packing list; its chamber issues the certificate of origin"),
        ("ship", "The carrier and the forwarder", "issue the bills of lading; the forwarder files the pre-loading data through a provider of its own"),
        ("landmark", "The importer", "sends copies on to its bank for a credit or a collection, and has the invoice attested by MOFA"),
        ("file-check", "The customs broker", "receives scans and keys them into the emirate&#39;s own system: Mirsal 2, CustomsGX, SILS, Enjaz, Al Saqr or AlFajr")]
WHO = [("file-check", "1,800–3,000", "customs brokers, licensed emirate by emirate"),
       ("ship", "3,500–5,000", "forwarders and NVOCCs"),
       ("building-complex", "≈ 570k", "members of four chambers of commerce"),
       ("landmark", "AED 140.5bn", "of letters of credit outstanding at UAE banks")]

slide(f"""
{title("UAE trade: AED 3.8tn a year through seven customs administrations")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("AED 3.8tn", "Non-oil trade, 2025", "Imports above AED 2.1tn", 46)}
 {stat("≈ 8m", "Shipment files a year", "Sea 3.5m · air 2.5m · land 2.0m", 46)}
 {stat("7", "Customs administrations", "One per emirate, with the federal NAIC above them", 46)}
 {stat("AED 830bn", "Re-exports, 2025", "Up 15.7%; Saudi Arabia, Iraq and Oman first", 46)}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">How a shipment&#39;s documents travel today</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:16px;margin-top:{22 if k == 0 else 16}px">{bubble(i, 44)}<p style="font-size:19px;line-height:1.4;color:{BODY}"><b style="font-weight:600;color:{NAVY}">{a}</b> {b}</p></div>' for k, (i, a, b) in enumerate(FLOW))
    + f'<p style="font-size:20px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Each party holds its own copy. Nobody checks the copies against each other before the goods arrive.</p></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Who works with the documents</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:18px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="Trade and re-exports: WAM (2025); Khaleej Times (9M 2026 destinations). Shipment files by mode, brokers and forwarders: Sila&#39;s UAE market sizing (estimates; no authority publishes a count). Chambers: Dubai, Abu Dhabi, Sharjah and Ajman chambers (2025). Letters of credit: CBUAE statistical bulletin (Oct 2026). Customs systems: each emirate&#39;s customs.")

# ================================================================================================= 4 today
P.JX = [120, 660, 1260, 1800]

TODAY_BEFORE = [("mail", "Documents travel by e-mail, WhatsApp and courier", "The supplier&#39;s invoice, the chamber&#39;s certificate of origin, the carrier&#39;s bill of lading, the bank&#39;s credit: each party has its own copy; nobody has the full set."),
                ("scan-line", "Nobody checks them against each other", "A difference in weight, price or tariff code surfaces at customs, or as a hold on the pre-loading filing.")]
TODAY_AFTER = [("pen-tool", "The declaration is keyed from scans", "Into each emirate&#39;s own system; cargo landed in one emirate and cleared in another moves bonded, arranged by e-mail."),
               ("flask-conical", "The agencies see the goods only now", "Inspection at the port, samples to the lab, and the goods wait: Dubai Municipality alone inspected 579,913 consignments in 2025."),
               ("file-x", "After release, paper again", "Invoice attestation within 14 days, exit proof within 45, deposits refunded on paper: 38% of Dubai&#39;s refund claims handled by hand.")]
AT_SEA_EMPTY = (f'<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px">'
                f'{bubble("hourglass", 84, BAD, BAD_SOFT)}'
                f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-top:26px">Three filings, none with the documents</div>'
                f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:12px">The forwarder files pre-loading data with NAIC, Dubai Customs takes advance cargo information before arrival, Gulftainer its own within 2 hours of departure: each keyed separately, from the bill of lading only. The invoice, packing list and certificates still reach customs as copies uploaded by the broker.</p></div>')

slide(f"""
{title("Customs clears in seconds; the paperwork around it takes days")}
{P.journey_axis()}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", TODAY_BEFORE, BAD, BAD_SOFT)}
{at(P.JX[1] + 20, 268, P.JX[2] - P.JX[1] - 40, f'<div style="height:560px;border-radius:20px;border:2px dashed {mix(BAD, .35)};background:{mix("#ffffff", .55)}">{AT_SEA_EMPTY}</div>')}
{journey_col(P.JX[2] + 20, P.JX[3], "After arrival", TODAY_AFTER, BAD, BAD_SOFT)}
{journey_band("hourglass", "Problems are found after landing, when they are slowest and dearest to fix. At Khor Fakkan storage runs from the first day, AED 50–153 a day per 20-foot box; inland transfers rose from about 5 days to 12–15.", BAD, BAD_SOFT)}
""", src="NAIC, MPCI Business Specification (15 Mar 2025); Dubai Customs Notice 19/2026 (advance cargo information); Gulftainer (Khor Fakkan advance information); Dubai Municipality (2025); Dubai Customs (refunds, H1 2026); MOFA (eDAS attestation); Gulftainer and Maersk tariffs and updates (2026).")

# ================================================================================================= 5 costs
TRADER = [("AED 1,130–1,420", "Document and admin fees on one Jebel Ali FCL import: the carrier&#39;s delivery order, the digital DO, the pre-loading charge, customs, the broker and MOFA"),
          ("AED 50–153", "Storage per 20-foot box per day at Khor Fakkan, from the first day, billed at the top rate while container details are missing"),
          ("AED 500", "A fine for an invoice not attested within 14 days; customs fines run from twice the duty to the value of the goods"),
          ("65–80%", "Of documentary presentations refused by banks the first time, while the supplier&#39;s payment waits")]
STATE = [("AED 6.9bn", "Deposit refunds claimed in Dubai in six months of 2026, on 1.36m applications; 38% handled by hand"),
         ("5 years", "Of post-clearance audit, focused on value; a rejected preference certificate brings the 5% duty back"),
         ("15,866", "Seizures by federal customs in 2024, found at the border rather than before loading"),
         ("AED 46bn", "Of VAT and excise collected in 2025; import VAT rides on the same declared values as the duty")]


def cost_rows(rows, nw=270):
    return "".join(f'<div style="display:grid;grid-template-columns:{nw}px 1fr;gap:22px;align-items:center;padding:13px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:31px;color:{BAD}">{a}</div><p style="font-size:18px;line-height:1.42;color:{BODY}">{b}</p></div>' for a, b in rows)


slide(f"""
{title("Scattered documents cost business and the budget")}
<div style="position:absolute;left:120px;top:196px;width:1680px;height:770px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("banknote", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">What business pays</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(TRADER)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">The bank, the broker, customs and the agencies each ask for the same set of documents, separately.</p>
 </div>
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("landmark", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">What the state misses</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(STATE, 200)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">None of it is checked before the goods land.</p>
 </div>
</div>
""", src="Fee stack: Sila&#39;s UAE market sizing from published tariffs (Hapag-Lloyd, Milaha, Dubai Trade, RCL, CMA CGM, Abu Dhabi Customs, a Jebel Ali forwarder, MOFA); Gulftainer storage tariff; MOFA eDAS and Al Tamimi (attestation fine); GCC Common Customs Law Art. 145; ICC (refusals, global); Dubai Customs (refunds, H1 2026); post-clearance audit practice (PwC); ICP (seizures, 2024); Ministry of Finance (VAT and excise, 2025).")

# ================================================================================================= 6 the platform and its analytics
PLATFORM4 = [("users", "Every party in a unified environment", "Each sends its documents once; every party to the deal that needs them uses them, in every emirate."),
             ("shield-check", "Checked before loading and arrival", "Documents checked against each other, the rules and import prices while the goods are at sea."),
             ("file-text", "Declarations and release", "Each declaration prepared from checked data in its emirate&#39;s format; customs decides on release in its own system."),
             ("route", "Legs, refunds and deadlines", "Bonded moves, re-exports and free-zone moves on one file, with exit proof and each deposit to its refund.")]
DATA4 = [("gauge", "Trade analysis", "Prices, countries, routes and outliers for each deal and across all shipments in Sila."),
         ("radar", "Risk signals", "Fixed rules flag reused documents, prices far from import prices and unproven preferences; customs decides what to act on."),
         ("book-open", "Requirements by tariff code", "For each 12-digit line, the approvals, bans, duty and VAT, each with its legal source."),
         ("database", "Reports and dashboards", "For each emirate&#39;s customs, the agencies, ministries, banks and importers, from each shipment&#39;s data.")]


def sol_card(head, rows, bg="#fff", border=CARD_LINE, dot=SEA_SOFT):
    return (f'<div class="card" style="padding:34px 38px;height:560px;background:{bg};border-color:{border}"><div class="h3" style="font-size:27px">{head}</div>'
            + "".join(f'<div style="margin-top:{28 if k == 0 else 24}px">{item(i, h, t, SEA, dot, size=50, hs=21, ls=18)}</div>' for k, (i, h, t) in enumerate(rows)) + '</div>')


slide(f"""
{title("Sila brings business and the state into a unified digital environment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{sol_card("A unified environment", PLATFORM4)}
{sol_card("Analytics on checked data", DATA4, SEA_SOFT, mix(SEA, .2, SEA_SOFT), "#fff")}
</div>
{band(B + "Decisions stay with their owners:</b> Sila checks and reports; each emirate&#39;s customs, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.", y=790)}
""")


def table(cols, rows, widths, x=120, y=196, w=1680, pad=15, fs=18):
    """a plain table: a header row, then one line per row, the first column the row's name"""
    grid = f"display:grid;grid-template-columns:{widths};gap:36px;align-items:center"
    head = (f'<div style="{grid};padding:15px 32px 13px;font-size:16.5px;font-weight:600;color:{MUTED};background:{SEA_SOFT}">'
            + "".join(f'<div>{c}</div>' for c in cols) + '</div>')
    body = "".join(f'<div style="{grid};padding:{pad}px 32px;border-top:1px solid {LINE}">'
                   f'<div style="font-size:{fs + 1}px;font-weight:600;color:{NAVY}">{r[0]}</div>'
                   + "".join(f'<p style="font-size:{fs}px;line-height:1.38;color:{BODY if k == 0 else NAVY};font-weight:{400 if k == 0 else 500}">{c}</p>' for k, c in enumerate(r[1:]))
                   + '</div>' for r in rows)
    return at(x, y, w, f'<div class="card" style="padding:0;overflow:hidden">{head}{body}</div>')


# ================================================================================================= 7 modules
MODULES = [("Shipment file", "Every party to the deal", "One set of documents per shipment, across its legs and emirates; each document asked of its issuer by a link"),
           ("Reading and checks", "The sender, then every party", "Data read from each upload; documents checked against each other, the rules and import prices"),
           ("Pre-loading filing", "Forwarders and NVOCCs", "The federal MPCI filing made from the file&#39;s data, by Sila as an accredited provider"),
           ("Declaration sheet", "Brokers and importers", "Each declaration prepared from checked data in its emirate&#39;s format, with the filing package or upload file"),
           ("Bonded moves and re-exports", "Brokers, forwarders, free-zone companies", "Legs between emirates and free zones, re-exports linked to the import, proof of exit"),
           ("Deposits and deadlines", "Importers and brokers", "Attestation, supporting documents and exit proof on time; each deposit followed to its refund"),
           ("Customs desk", "Each emirate&#39;s customs", "Shipments before arrival ranked by risk, at its own posts; each post&#39;s monthly brief"),
           ("Inspection plan", "Municipalities, MOCCAE, MoIAT", "Inspection and sampling set while the goods are at sea"),
           ("Bank set", "Banks", "Examination under a credit, presentation under a collection, on the same set"),
           ("Bill of lading and delivery order", "Carriers, agents, importer", "Electronic title handed over; the delivery order against it, recorded on the file"),
           ("Analytics", "State bodies and business", "Prices, routes, parties and forecasts from real deals, across emirates"),
           ("Records and verification", "Customs, banks, courts", "Every act signed, chained and sealed; any document verified by its number")]

slide(f"""
{title("Twelve modules on one set of shipment data")}
{table(["Module", "Who uses it", "What it produces"], MODULES, "360px 360px 1fr", pad=12, fs=17)}
""")

# ================================================================================================= 8 where Sila fits
FITS = [("The seven customs administrations", "Mirsal 2 (Dubai), CustomsGX and ATLP (Abu Dhabi), SILS (Sharjah), Enjaz (Ajman), Al Saqr (Ras Al Khaimah), AlFajr (Fujairah) and Umm Al Quwain&#39;s: each runs declarations, risk, payment and release",
         "Each declaration prepared in its system&#39;s format, as an upload file where the system takes one, with the documents from the parties that issued them"),
        ("NAIC, under ICP", "The federal pre-loading filing (MPCI), mandatory since 1 October 2026 through accredited providers; it can stop a container being loaded",
         "The filing made from the shipment&#39;s file, by Sila as an accredited provider, with the commercial documents behind it"),
        ("Ports and their systems", "Dubai Trade, ATLP and Maqta, Gulftainer, Fujairah&#39;s MarHub: delivery orders, gate and terminal services",
         "The bill of lading and delivery order of each shipment, checked against the file"),
        ("The agencies and MOFA", "Municipalities&#39; food control, MOCCAE, MoIAT, EDE; MOFA&#39;s invoice attestation",
         "The certificates in the set before arrival; the attestation&#39;s deadline and reference on the file"),
        ("Customs brokers", "Licensed emirate by emirate; each keys declarations into that emirate&#39;s system",
         "Checked data to file from, on one desk across every emirate the broker works in"),
        ("Banks", "Each examines credits and presents collections in its own system, under CBUAE&#39;s guidance on trade-based money laundering",
         "The same checked set for examination or presentation")]

slide(f"""
{title("Sila works beside the UAE&#39;s systems")}
{table(["System", "What it does", "What Sila hands it"], FITS, "300px 1fr 600px", pad=12, fs=16.5)}
{at(120, 726, 1680, f'<div class="card dark" style="padding:22px 36px;display:grid;grid-template-columns:300px 1fr;gap:36px;align-items:center">'
    f'<div style="font-size:24px;font-weight:600;color:#fff">Sila&#39;s place</div>'
    f'<p style="font-size:19px;line-height:1.5;color:{PALE}">Sila brings a shipment&#39;s documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.</p></div>')}
""", src="Dubai Customs, Abu Dhabi Customs (CustomsGX, Dec 2026), Sharjah, Ajman, Ras Al Khaimah and Fujairah customs; NAIC, MPCI Business Specification (2025) and its accredited providers; Dubai Trade, AD Ports Group, Gulftainer, Fujairah Ports; MOFA (eDAS); CBUAE, guidance on trade-based money laundering (Nov 2025).")

# ================================================================================================= 9 what exists beside Sila
FULL, PART, NONE = 2, 1, 0


def mark_dot(v):
    if v == FULL:
        return f'<svg width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="9" fill="{OK}"/></svg>'
    if v == PART:
        return (f'<svg width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8.2" fill="#fff" stroke="{SEA}" stroke-width="1.8"/>'
                f'<path d="M11 2.8 A8.2 8.2 0 0 1 11 19.2 Z" fill="{SEA}"/></svg>')
    return f'<svg width="22" height="22" viewBox="0 0 22 22"><line x1="6" y1="11" x2="16" y2="11" stroke="{FAINT}" stroke-width="2"/></svg>'


MATRIX_COLS = ["Sila", "Customs systems", "Single windows and port systems", "Pre-loading providers", "Bank platforms", "eBL networks"]
MATRIX = [("One file for every party, across emirates", [2, 0, 0, 0, 0, 0]),
          ("Documents asked of their issuer by link", [2, 0, 0, 1, 0, 0]),
          ("Documents checked against each other, the rules and prices", [2, 1, 0, 0, 1, 0]),
          ("Declaration prepared in each emirate&#39;s format", [2, 1, 0, 0, 0, 0]),
          ("Pre-loading filing to NAIC", [2, 0, 0, 2, 0, 0]),
          ("Bonded moves, re-exports and deposits to refund", [2, 1, 1, 0, 0, 0]),
          ("Customs risk desk before arrival", [2, 2, 0, 0, 0, 0]),
          ("Agencies&#39; inspection planned at sea", [2, 1, 1, 0, 0, 0]),
          ("Credits and collections on the documents customs sees", [2, 0, 0, 0, 1, 0]),
          ("Electronic title and the delivery order", [2, 0, 1, 1, 0, 1]),
          ("Analytics for the state across emirates", [2, 1, 0, 0, 0, 0]),
          ("Signed records anyone can verify", [2, 0, 1, 1, 0, 1])]
WHO_IS = "Mirsal 2, CustomsGX", "ATLP, Dubai Trade", "CargoX, ODeX, Trade Tech, CrimsonLogic", "Komgo, haifin, banks&#39; portals", "WaveBL, IQAX, Bolero"


def matrix(x=120, y=180, w=1680, rh=53):
    grid = "display:grid;grid-template-columns:560px repeat(6,1fr);gap:12px;align-items:center"
    head = (f'<div style="{grid};padding:14px 28px 12px;background:{SEA_SOFT}"><div style="font-size:16px;font-weight:600;color:{MUTED}">Function</div>'
            + "".join(f'<div style="text-align:center"><div style="font-size:16px;font-weight:600;color:{NAVY if k == 0 else MUTED}">{c}</div>'
                      f'<div style="font-size:13px;line-height:1.3;color:{FAINT};margin-top:3px">{"" if k == 0 else WHO_IS[k - 1]}</div></div>'
                      for k, c in enumerate(MATRIX_COLS)) + '</div>')
    body = "".join(f'<div style="{grid};height:{rh}px;padding:0 28px;border-top:1px solid {LINE}">'
                   f'<div style="font-size:18px;color:{NAVY};font-weight:500">{f}</div>'
                   + "".join(f'<div style="display:flex;justify-content:center">{mark_dot(v)}</div>' for v in vals) + '</div>' for f, vals in MATRIX)
    return at(x, y, w, f'<div class="card" style="padding:0;overflow:hidden">{head}{body}</div>')


LEGEND = (f'<div class="row" style="gap:30px;align-items:center;font-size:17px;color:{BODY}">'
          f'<span class="row" style="gap:8px;align-items:center">{mark_dot(FULL)} Covers it</span>'
          f'<span class="row" style="gap:8px;align-items:center">{mark_dot(PART)} Partly, or for one emirate or one party</span>'
          f'<span class="row" style="gap:8px;align-items:center">{mark_dot(NONE)} Not covered</span></div>')

slide(f"""
{title("What the UAE has today: strong systems, each covering one step")}
{matrix()}
{at(120, 938, 1680, LEGEND)}
""", src="Sila&#39;s UAE competition review (Dec 2026): Dubai Customs and Dubai Trade; Abu Dhabi Customs, ATLP and CustomsGX; NAIC&#39;s accredited MPCI providers; Komgo, haifin and the banks&#39; trade portals; the DCSA interoperability annex (eBL platforms). Sila as the platform will run in the UAE.")

# ================================================================================================= 10 how Sila runs
RUNS = [("server", "The UAE&#39;s own rules", "Built to Federal Decree-Law 46 of 2021 on electronic transactions and trust services; personal data under Federal Decree-Law 45 of 2021."),
        ("map", "One platform, seven administrations", "Each emirate&#39;s customs sees the files at its own posts and no other; each party sees what its role needs."),
        ("user-check", "Verified parties", "Each company is verified before it starts; each person signs in to their own account, with rights by role; Arabic and English."),
        ("blocks", "No change to other systems", "The customs systems, NAIC, the ports, the agencies and the banks keep their systems; Sila hands them checked documents and data."),
        ("scale", "Fixed rules", "Uploads are read into fields; every check is a fixed rule with its legal source, and the sender confirms anything uncertain."),
        ("landmark", "Decisions stay with their owners", "Customs, the agencies, the banks and the carriers decide in their own systems; Sila records each decision with that body&#39;s reference.")]

slide(f"""
{title("How Sila runs")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px 28px">
{"".join(f'<div class="card" style="padding:32px 34px;height:300px;display:flex;flex-direction:column">{bubble(i, 56)}<div class="h3" style="font-size:24px;margin-top:20px">{h}</div><p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:10px">{t}</p></div>' for i, h, t in RUNS)}
</div>
""", src="Federal Decree-Law No. 46 of 2021 on electronic transactions and trust services; Federal Decree-Law No. 45 of 2021 on the protection of personal data.")

# ================================================================================================= 11 FOR THE STATE
divider("For the state", "Control before arrival, refunds on evidence and data for decisions",
        ["The state&#39;s path and Sila&#39;s place in it", "What each emirate&#39;s customs, the banks and the agencies get", "Analytics for the state&#39;s decisions",
         "Revenue, planning and control"])

# ================================================================================================= 12 the state's path
P.EVENTS = [("Apr 2016", "The UAE is the first Arab member to accept the WTO Trade Facilitation Agreement, whose Art. 7.1 asks for pre-arrival processing", "For sea, air and land, the documents before arrival, on the WCO Data Model"),
            ("2021", "ICP takes over the federal customs authority (Decree-Law 14 of 2021); operations stay with each emirate&#39;s customs", "One platform for all seven administrations, each seeing only its own files"),
            ("1 Oct 2026", "Pre-loading cargo information (MPCI) becomes mandatory for sea cargo, through accredited providers", "The filing made from the shipment&#39;s file, with its commercial documents behind it"),
            ("Nov 2026", "Dubai Customs starts advance cargo information at Jebel Ali, 2–48 hours before arrival", "The invoice, packing list and certificates checked before the bill reaches customs"),
            ("Dec 2026", "Abu Dhabi launches CustomsGX, which reads documents to pre-fill the declaration", "Documents from their issuers, checked, for every emirate&#39;s system"),
            ("Today", "Bonded moves, exit proof and deposit refunds between emirates still run on e-mail and paper", "One file across legs and emirates, from loading to the last refund")]

slide(f"""
{title("Sila continues the state&#39;s path to digital customs")}
{P.event_rows()}
""", src="WTO (UAE accepts the Trade Facilitation Agreement, 18 Apr 2016); Federal Decree-Law No. 14 of 2021; NAIC (MPCI mandatory from 1 Oct 2026); Dubai Customs Notice 19/2026; Abu Dhabi Customs (CustomsGX, Dec 2026); Dubai Customs (refunds, H1 2026).")

# ================================================================================================= 13 what the state gets
GOV_PAIRS = [("Customs: customs value", ("Value checked on copies, after release", "Import duty and 5% VAT are assessed on declared values from copies; post-clearance audit looks back five years."),
                                        ("Undervaluation seen before release", "The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.")),
             ("Customs: deposits and exit", ("Refunds chased on paper", "1.36m refund applications in Dubai in six months of 2026, AED 6.9bn; 38% handled by hand, exit proven by documents brought in later."),
                                            ("Exit proven on the file", "Exit documents come from the parties to the movement; the refund is recorded with customs&#39; own reference, and customs decides it.")),
             ("The banks", ("Invoices nobody can trace", "CBUAE asks banks to compare trade documents and spot over- and under-invoicing and transshipment, on copies they receive alone."),
                           ("Every payment matched with the import", "The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.")),
             ("The agencies", ("Approvals chased at the port", "A missing health certificate is requested from abroad while the goods wait; food is returned for it."),
                              ("Control planned before arrival", "Documents are visible while the goods are at sea; inspection and sampling are set in advance; the decision stays with the agency."))]


def gov_pairs(rh=132):
    out = [title("From checks after release to control before arrival"),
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
    out.append(band(B + "No system changes:</b> each emirate&#39;s customs system and the agencies&#39; systems stay as they are; every decision stays with customs, the banks and the agencies.", OK, OK_SOFT, y=y0 + len(GOV_PAIRS) * (rh + gap) + 14))
    return "\n".join(out)


slide(gov_pairs(), src="GCC Common Customs Law and its Rules of Implementation (valuation, audit); Dubai Customs (refunds, H1 2026); CBUAE, guidance on trade-based money laundering (Nov 2025); ADAFSA (shipments returned for missing health documentation, 2023).")

# ================================================================================================= 14 customs' and the agencies' desks
GOV6 = [("eye", "Imports before arrival", "Ranked by risk, at each emirate&#39;s own posts"),
        ("coins", "Value and origin", "The duty and VAT at stake on each shipment"),
        ("flask-conical", "Control planned", "Inspection and sampling set before arrival"),
        ("file-search", "Verify any document", "By its number or the copy received"),
        ("chart-no-axes-column", "A monthly brief", "For the head of each customs post"),
        ("monitor", "Free, with no change to systems", "Decisions stay in customs&#39; and the agencies&#39; systems")]

slide(f"""
{title("Customs and the agencies see each shipment in Sila and its risks in advance")}
{P.screen(120, 190, 975, "screen-customs-desk-ae.jpg", "Customs: shipments ranked by risk", "A reused invoice, a duty-free claim that fails, weights that disagree", 2310 / 1274)}
{P.screen(1135, 190, 665, "screen-agency-plan-ae.jpg", "Dubai Municipality: the inspection plan", "Port inspection set while the goods are at sea", 1540 / 1246)}
<div style="position:absolute;left:120px;top:842px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px;row-gap:22px">
{"".join(item(i, h, t, size=40, hs=18, ls=16) for i, h, t in GOV6)}
</div>
""", src="The shipments shown are examples; the companies are invented.")

# ================================================================================================= 15 duty at risk
VALUE3 = [("Undervalued invoice", "The invoice price is compared with import prices of the same goods; the gap is shown with the duty and VAT at stake."),
          ("Unproven preference", "A GCC, Greater Arab Free Trade Area or CEPA preference without a valid certificate of origin shows before release."),
          ("Reused documents", "An invoice or bill of lading already presented on another shipment, in any emirate, shows at once.")]
VALUE_GAIN = [("More duty and VAT collected", "Differences are found before release, not in an audit years after it."),
              ("Fewer disputes", "Each difference is raised with the importer before release, when it is cheapest to settle."),
              ("Customs decides", "The transaction value stays the basis of customs value (GCC Common Customs Law, the WTO Valuation Agreement); the flag only points the officer to the shipment.")]


def flag_example():
    """a value flag as the officer's desk shows it: duty and VAT on the declared value and at the UAE's import price"""
    bar = lambda label, v, w, color: (f'<div style="margin-top:14px"><div class="row" style="justify-content:space-between;font-size:17px;color:{BODY}">'
                                      f'<span>{label}</span><span style="font-weight:600;color:{NAVY}">{v}</span></div>'
                                      f'<div style="height:12px;border-radius:6px;background:{LINE};margin-top:6px"><div style="height:12px;border-radius:6px;width:{w}%;background:{color}"></div></div></div>')
    chip = lambda t: f'<span style="font-size:15.5px;color:{NAVY};border:1px solid {CARD_LINE};border-radius:8px;padding:6px 12px;background:#fff">{t}</span>'
    return (f'<p style="font-size:16px;color:{MUTED};margin-bottom:10px">Example: a shipment on the officer&#39;s desk</p>'
            f'<div class="card" style="padding:28px 30px">'
            f'<div style="font-size:15px;color:{MUTED};font-family:ui-monospace,monospace">SF-26-0412</div>'
            f'<div style="font-size:22px;font-weight:600;color:{NAVY};margin-top:2px">LED lighting · China → Jebel Ali Port</div>'
            f'<div style="font-size:16px;color:{MUTED};margin-top:2px">Arrives in 9 days</div>'
            f'<div class="row" style="justify-content:space-between;align-items:center;margin-top:18px;padding:14px 16px;border-radius:12px;background:{BAD_SOFT}">'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">Well below the UAE&#39;s import price</span>'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">AED 6,870 at stake</span></div>'
            f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">The invoice prices these goods well below what the UAE pays for the same product.</p>'
            + bar("Duty and VAT on the declared value", "AED 4,920", 42, MUTED) + bar("Duty and VAT at the UAE&#39;s import price", "AED 11,790", 100, BAD)
            + f'<div class="row" style="gap:10px;margin-top:20px;flex-wrap:wrap">{chip("Checked before arrival")}{chip("Query to the importer")}{chip("Officer&#39;s decision")}</div>'
            f'</div>')


slide(f"""
{title("Duty shortfalls show before the goods are released")}
{at(120, 200, 820, "".join(f'<div class="card" style="padding:22px 30px;margin-bottom:{0 if k == 2 else 14}px"><div class="h3" style="font-size:24px">{h}</div>'
                          f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div>' for k, (h, t) in enumerate(VALUE3)))}
{at(1000, 176, 800, flag_example())}
{at(120, 708, 1680, f'<div class="card dark" style="padding:28px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:22px;font-weight:600;color:#fff">{h}</div><p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in VALUE_GAIN) + '</div>')}
""", src="Common Customs Law of the GCC States (customs value by the WTO Agreement on Customs Valuation); VAT on imports at 5% (Federal Decree-Law No. 8 of 2017). The shipment is an example: AED 48,000 declared against AED 115,000 at the UAE&#39;s import price, duty at 5% and VAT at 5% on the value with duty.")

# ================================================================================================= 16 analytics
ANALYTICS6 = [("coins", "Deal prices", "Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.", "Each emirate&#39;s customs, ICP, Ministry of Economy"),
              ("route", "Supply chains", "Country of origin, country of dispatch and route of each shipment, across emirates and free zones; transshipment and re-export risk.", "Each emirate&#39;s customs, ICP, MoIAT"),
              ("network", "Links between parties", "Importers, suppliers, carriers and banks across all their deals and emirates; front companies and repeated schemes.", "Each emirate&#39;s customs, CBUAE, oversight bodies"),
              ("calendar-check", "Forecasts", "Duty and VAT on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.", "Ministry of Finance, the municipalities, ports"),
              ("gauge", "Modelling measures", "How a new duty, requirement or suspension affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment.", "Ministry of Economy, Federal Competitiveness and Statistics Centre"),
              ("landmark", "Payments for imports", "Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.", "Central Bank of the UAE")]
HOW3 = [("Each deal&#39;s data", "The documents of each shipment in Sila, from the parties to the deal and checked before arrival."),
        ("Fixed rules and statistics", "Price bands by product and origin, outliers and forecasts from the shipments&#39; data; every figure shows how it was reached."),
        ("Access by mandate", "Each body sees the data its mandate covers, each emirate its own; decisions stay with that body.")]


def analytics_card(icon, head, text, who):
    return (f'<div class="card" style="padding:24px 28px;height:252px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:14px">{bubble(icon, 44)}<div style="font-size:21px;font-weight:600;color:{NAVY}">{head}</div></div>'
            f'<p style="font-size:17.5px;line-height:1.42;color:{BODY};margin-top:12px">{text}</p>'
            f'<p style="font-size:15.5px;line-height:1.35;color:{SEA};font-weight:600;margin-top:auto;padding-top:10px;border-top:1px solid {LINE}">{who}</p></div>')


slide(f"""
{title("Trade analytics: from a deal&#39;s price to a measure&#39;s effect")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px 28px">
{"".join(analytics_card(*a) for a in ANALYTICS6)}
</div>
{at(120, 754, 1680, f'<div class="card dark" style="padding:26px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:21px;font-weight:600;color:#fff">{h}</div><p style="font-size:17.5px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in HOW3) + '</div>')}
""")

# ================================================================================================= 17 advance filing needs the documents
NOW = [("server", "Filing today", "Pre-loading data to NAIC, advance cargo information to Dubai Customs, Gulftainer&#39;s own before Khor Fakkan: each keyed from the bill of lading; mismatched house and master bills and tariff codes are the first cause of holds."),
       ("scale", "Control after release", "A wrong value or a rejected preference certificate surfaces in a post-clearance audit up to five years later, with the duty due back."),
       ("hourglass", "What advance filing still needs", "The invoice, packing list and certificates from their issuers, checked against the bill of lading before loading, so each filing rests on documents customs can rely on.")]
BRINGS = [("users", "Every party to the deal", "Documents from the parties, in one set"),
          ("shield-check", "Checked before loading", "Value, origin, documents against each other"),
          ("blocks", "Data for every system", "CUSCAR for NAIC, each emirate&#39;s declaration, the WCO Data Model"),
          ("lock", "Government grade", "Signed records under Decree-Law 46/2021, audit, Arabic and English")]

slide(f"""
{title("Three advance filings, none with the documents behind them")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "1 Oct 2026", "Pre-loading cargo information mandatory for sea cargo to the UAE (NAIC)")}
{tl_point(960, "Nov 2026", "Advance cargo information at Jebel Ali, 2–48 hours before arrival (Dubai Customs)")}
{tl_point(1600, "2026", "Advance information at Khor Fakkan within 2 hours of leaving the last port (Gulftainer)")}
<div style="position:absolute;left:120px;top:392px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:28px 30px;height:256px"><div class="row" style="align-items:center;gap:14px">{bubble(i, 46)}<div class="h3" style="font-size:22px">{h}</div></div>'
         f'<p style="font-size:17px;line-height:1.43;color:{BODY};margin-top:14px">{t}</p></div>' for i, h, t in NOW)}
</div>
{at(120, 676, 1680, f'<div class="card dark" style="padding:30px 36px"><div style="font-size:23px;font-weight:600;color:#fff">What Sila gives advance filing</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:20px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="NAIC, MPCI Business Specification (15 Mar 2025) and The National (1 Oct 2026); Dubai Customs Notice 19/2026; Gulftainer (Khor Fakkan advance information); ODeX (causes of requests for information); post-clearance audit practice (PwC); WCO Data Model; Federal Decree-Law No. 46 of 2021.")

# ================================================================================================= 18 other countries
CASES = [("Egypt", "Documents filed before loading, mandatory for sea freight since October 2021", [("16–29 → 3–9 days", "Time to release, by the national single window&#39;s operator (WCO News 99)"), ("+13%", "Customs revenue, by the same operator"), ("26 agencies, 30 ports", "Linked to the single window, by CargoX")]),
         ("Singapore", "TradeNet, one window for every permit, since 1989", [("2–4 days → minutes", "Permit approval after TradeNet&#39;s launch (UNESCAP case study)"), ("99%", "Of permit applications processed within 10 minutes (ERIA study, 2021)")]),
         ("Rwanda", "An electronic single window since 2012", [("11 days → 34 hours", "Import clearance time, 2012–2014 (ASYCUDA study)"), ("up to AED 66m", "Trade cost savings, by TradeMark Africa&#39;s estimate")])]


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

# ================================================================================================= 19 what the state gains
VALUE6 = [("coins", "Revenue", "AED 46bn", "of VAT and excise collected in 2025; import VAT and duty are assessed on the declared values Sila checks", "Shortfalls found before release, with the amount at stake"),
          ("undo-2", "Refunds", "AED 6.9bn", "of deposit refunds claimed in Dubai in six months of 2026, 38% of the claims handled by hand", "Exit proven on the file; refunds on evidence"),
          ("gauge", "Analytics", "Each deal", "its contract prices, countries, routes and parties, across emirates; fixed rules find outliers, each with its reason", "Decisions rest on data from real deals"),
          ("shield-check", "Control", "Before loading", "the commercial documents checked with the pre-loading data, not in an audit years after release", "Control before release without slowing it"),
          ("trending-up", "Trade", "7th of 139", "the UAE in the World Bank&#39;s logistics index 2023, first in the GCC", "Faster across emirates without weaker control"),
          ("badge-check", "Trust", "Feb 2024", "FATF takes the UAE off its grey list; CBUAE&#39;s 2025 guidance asks banks to check trade documents", "Verified records for every party")]


def value_card(icon, area, big, what, sila, h=318):
    return (f'<div class="card" style="padding:26px 30px;height:{h}px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:14px">{bubble(icon, 44)}<div style="font-size:20px;font-weight:600;color:{NAVY}">{area}</div></div>'
            f'<div class="num" style="font-size:40px;color:{NAVY};margin-top:16px">{big}</div>'
            f'<p style="font-size:17px;line-height:1.4;color:{BODY};margin-top:6px">{what}</p>'
            f'<p style="font-size:17px;line-height:1.4;color:{NAVY};font-weight:500;margin-top:auto;padding-top:12px;border-top:1px solid {LINE}">{sila}</p></div>')


slide(f"""
{title("The state gains control, refunds on evidence and data for decisions")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 28px">
{"".join(value_card(*v) for v in VALUE6)}
</div>
{band(B + "Decisions stay with the state:</b> each emirate&#39;s customs, ICP, the Central Bank of the UAE, the agencies and the government decide in their own systems; Sila records each decision with its reference.", OK, OK_SOFT, y=880)}
""", src="Ministry of Finance (VAT and excise, 2025); Dubai Customs (refunds, H1 2026); World Bank, Logistics Performance Index 2023; FATF (plenary, Feb 2024); CBUAE, guidance on trade-based money laundering (Nov 2025).")

# ================================================================================================= 20 FOR BUSINESS
divider("For importers, brokers and forwarders", "One file for the whole shipment, lower costs, no retyping and documents that customs and banks trust",
        ["What importers get", "What brokers get", "What forwarders get", "One file across emirates and free zones", "Errors found before the goods arrive",
         "Records everyone can rely on", "Weeks at sea become working time"])

# ================================================================================================= 21 what importers get
BIZ6 = [("timer", "Fast release", "No free days", "at Khor Fakkan, where storage runs from the first day; in Sila the documents and approvals are complete before arrival", "Less storage and demurrage at the port"),
        ("banknote", "One fee per shipment", "AED 100", "a shipment file, whatever its legs and regimes, against AED 1,130–1,420 of document and admin fees on one Jebel Ali import", "One fee, the work done before arrival"),
        ("shield-check", "Fewer amendments", "First time", "codes, values, origin and quantities checked against the source documents before filing: fewer amendments, refunds and disputes", "Fewer disputes and fines after release"),
        ("calendar-check", "Deadlines and deposits", "14 days", "to attest an invoice before a fine; exit proof due in 45; each deadline tracked and each deposit followed to its refund", "No fine for a missed date, no deposit left behind"),
        ("landmark", "Banks and payments", "One set", "the bank works from the same checked documents under a credit or a collection; nothing is sent again", "Faster settlement of the deal"),
        ("flask-conical", "Approvals", "Before arrival", "the municipality&#39;s, MOCCAE&#39;s and MoIAT&#39;s certificates in the file before departure; today a missing one is found at the port", "No goods waiting in port for a document")]

slide(f"""
{title("Importers get fast release, lower costs and certainty")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 28px">
{"".join(value_card(*v) for v in BIZ6)}
</div>
{band(B + "What Sila charges:</b> AED 100 for a shipment file, paid by whoever opens it: the importer, its broker or its forwarder.", OK, OK_SOFT, y=880)}
""", src="Gulftainer storage tariff (Khor Fakkan); fee stack: Sila&#39;s UAE market sizing from published tariffs; MOFA eDAS and Al Tamimi (attestation within 14 days); Dubai Customs (exit proof within 45 days); Dubai Municipality, MOCCAE, MoIAT (import approvals).")

# ================================================================================================= 22 what brokers get
BROKER_TODAY = ["The broker chases the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.",
                "The declaration is retyped into each emirate&#39;s system from scans and photos.",
                "Errors show up after filing, as requests from customs and the agencies, and amendments at a fee.",
                "Each client&#39;s papers, codes and licences sit across inboxes, chats, folders and seven portals."]
BROKER_WITH = ["Each party sends its own documents into the file. Sila asks them, and chases whoever is late.",
               "Each declaration&#39;s values come ready in its emirate&#39;s format, from documents their senders confirmed.",
               "Each document is checked as it arrives. What is wrong goes back to whoever sent it, before the broker declares.",
               "Every client&#39;s files, papers and messages on one desk, for the whole team, across every emirate."]


def before_after(y=196, row=126):
    def col(head, lines, dark):
        fg = NAVY if dark else BODY
        rows = "".join(f'<div style="height:{row}px;display:flex;align-items:center;{"" if k == 0 else f"border-top:1px solid {LINE};"}">'
                       f'<p style="font-size:22px;line-height:1.4;color:{fg}">{t}</p></div>' for k, t in enumerate(lines))
        return (f'<div class="card{" dark" if dark else ""}" style="padding:26px 36px 8px">'
                f'<div style="font-size:24px;font-weight:600;color:{OK if dark else BAD};padding-bottom:12px">{head}</div>{rows}</div>')
    return at(120, y, 1680, f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px">{col("Today", BROKER_TODAY, False)}{col("With Sila", BROKER_WITH, True)}</div>')


slide(f"""
{title("Brokers stop chasing, retyping and correcting")}
{before_after()}
{band(B + "The broker&#39;s desk is free;</b> a file costs AED 100 to whoever opens it. The broker files in each emirate&#39;s customs system as today, and customs decides there.", y=880)}
""", src="Sila for customs brokers: the broker&#39;s desk, the declaration sheet and the filing package; Abu Dhabi Customs (amendment and cancellation fees).")

# ================================================================================================= 23 what forwarders get
FWD_STATS = [("1 Oct 2026", "Pre-loading filing mandatory", "For every container to the UAE"),
             ("24 h · 6 h", "Before loading", "The house bill, then the master bill"),
             ("USD 17–35", "Carriers&#39; charge per bill", "For the same filing")]
FWD_STEPS = [("file-plus", "The bills from the file", "House and master bills, parties, codes, packages, containers and seals come from the shipment&#39;s own documents."),
             ("scan-line", "Checked before it goes", "Against the invoice and packing list, so mismatched bills and tariff codes are fixed before NAIC asks."),
             ("send", "Filed with NAIC", "Sila files as an accredited provider; NAIC&#39;s answers land on the file: assessed, a request for information, or do not load."),
             ("repeat", "One set for every filing", "The same data feeds Dubai&#39;s advance cargo information, each emirate&#39;s declaration and the delivery order.")]

slide(f"""
{title("Forwarders file the pre-loading data from the shipment&#39;s own file")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(stat(a, b, c, 46) for a, b, c in FWD_STATS)}
</div>
<div style="position:absolute;left:120px;top:440px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:30px 30px;height:330px;display:flex;flex-direction:column">{bubble(i, 52)}<div class="h3" style="font-size:22px;margin-top:20px">{h}</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:10px">{t}</p></div>' for i, h, t in FWD_STEPS)}
</div>
{band(B + "What Sila charges:</b> USD 15 for each pre-loading filing, paid by the forwarder that files, below the carriers&#39; USD 17–35. The liability stays with the filer, as the law sets it; Sila carries the filing and records NAIC&#39;s answer.", OK, OK_SOFT, y=812)}
""", src="NAIC, MPCI Business Specification (15 Mar 2025): UN/EDIFACT CUSCAR in, CONTRL and CUSRES out; accredited providers; RCL (USD 17 per bill, from 16 Oct 2026), CMA CGM (USD 35 per bill, from 15 Jan 2027); ODeX (causes of requests for information).")

# ================================================================================================= 24 one file across emirates and free zones
REGIMES = [("package", "Import for home use", "Goods landed at Jebel Ali, Khalifa or Khor Fakkan, or trucked in at Hatta or Ghuwaifat, cleared by the emirate whose post they enter.", "Every document, check and approval before arrival; the declaration in that emirate&#39;s format"),
           ("route", "Bonded moves between emirates", "Landed at Khor Fakkan, moved under seal and cleared at Jebel Ali or in Ras Al Khaimah; double-bonded through Sajaa without an importer code.", "One file with a leg per move: each declaration in its own emirate, seals and time limits, arrival proven"),
           ("plane", "Re-exports", "Foreign goods leaving the UAE from a free zone, a bonded store or after import, mostly to Saudi Arabia, Iraq and Oman; the deposit, usually 5%, refunded on exit.", "A file of its own, linked to the file that brought the goods in; exit proven and the refund recorded"),
           ("warehouse", "Free-zone moves", "Free zone to mainland, mainland to free zone, between free zones in one emirate or across two, and on to re-export.", "The free zone&#39;s and customs&#39; documents on one file, with duty and VAT due only where the goods enter the mainland")]

slide(f"""
{title("One file across emirates and free zones, from landing to the last refund")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:30px 30px;height:500px;display:flex;flex-direction:column">{bubble(i, 56)}<div class="h3" style="font-size:24px;margin-top:20px">{h}</div>'
         f'<p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:12px">{t}</p>'
         f'<p style="font-size:18px;line-height:1.45;color:{NAVY};font-weight:500;margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">{s}</p></div>' for i, h, t, s in REGIMES)}
</div>
{band(B + "One shipment, one file, one fee:</b> each leg&#39;s declaration goes to its own emirate&#39;s customs, which sees only its own files; every deadline and deposit stays on the file until it closes.", y=730)}
""", src="GCC Common Customs Law (transit, re-export, free zones, deposits); Dubai Customs (exit proof within 45 days; refunds); Sharjah Customs (importer codes; double-bonded moves through Sajaa); re-export destinations: Khaleej Times (9M 2026).")

# ================================================================================================= 25 one environment
P.SENDS = [("package", "Supplier abroad", "Invoice, packing list, certificate of origin from its chamber"),
           ("ship", "Carrier or forwarder", "Bills of lading, air waybill or CMR; the pre-loading filing; the delivery order"),
           ("landmark", "Bank", "The letter of credit; under a collection, presents the documents"),
           ("building-complex", "Importer", "Order, tariff codes, its codes in each emirate, its broker&#39;s appointment")]
P.USES = [("file-check", "Customs broker", "Prepares each declaration in its emirate&#39;s format, before arrival"),
          ("shield-check", "Each emirate&#39;s customs", "Sees the shipments at its posts and their risk signs before arrival; decides in its own system"),
          ("flask-conical", "The agencies", "Municipalities, MOCCAE and MoIAT see regulated goods and plan control in advance"),
          ("landmark", "Bank", "Examines the documents under a credit, presents them under a collection; the decision is the bank&#39;s"),
          ("building-complex", "Importer", "Sees each document, deadline and deposit, and what is missing")]
SYNERGY = [("file-check", "One set per shipment", "The declarations, the pre-loading filing, the bank&#39;s examination and customs&#39; control rest on the same data."),
           ("globe", "Any mode, any emirate", "By sea, air and land, from any country, through any emirate and free zone."),
           ("banknote", "Any terms of payment", "Advance, open account, collection, credit; the bank joins when it is part of the deal.")]

slide(f"""
{title("Every party to the deal works in a unified environment")}
{P.ecosystem()}
<div style="position:absolute;left:120px;top:832px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:22px 26px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{item(i, h, t, SEA, "#fff", 44, 20, 17)}</div>' for i, h, t in SYNERGY)}
</div>
""")

# ================================================================================================= 26 checks
CHECK3 = [("copy", "Documents against each other", ["Weight, packages and value in the invoice, packing list and bills of lading",
                                                   "Parties, ports, seals and dates across every document and leg", "Amount, dates and documents against the terms of the credit"]),
          ("book-open", "Requirements for the goods", ["The 12-digit tariff code, duty, VAT, bans and approvals for each line",
                                                       "Country of origin and the right to a GCC, GAFTA or CEPA preference", "Price against import prices of the same goods"]),
          ("search", "Reuse and screening", ["An invoice or bill of lading already used on another shipment, in any emirate", "The export declaration of the country of dispatch against the invoice",
                                             "Parties against sanctions lists, the UAE&#39;s own included, and suspended trade"])]

slide(f"""
{title("Errors and violations show before the goods arrive")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:34px 34px 30px"><div class="row" style="align-items:center;gap:16px">{bubble(i, 56)}<div class="h3" style="font-size:24px">{h}</div></div>'
         + "".join(tick(t, OK, 20, BODY, 22) for t in lines) + '</div>' for i, h, lines in CHECK3)}
</div>
{at(120, 640, 1680, '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">' + "".join(
    f'<div style="padding:0 6px">{item(i, h, t, size=52, hs=21, ls=18)}</div>' for i, h, t in [
        ("scan-search", "Each upload read into data", "Sila reads the documents into fields and the rules find what doesn&#39;t match; the sender confirms anything uncertain."),
        ("scale", "Rules written from the law", "The same documents give the same result; customs sees the result and the rule behind it."),
        ("refresh-cw", "Rules kept current", "Changes to the law, the tariff and each emirate&#39;s notices are tracked every week and become a new version of the rule.")]) + '</div>')}
{at(120, 800, 1680, f'<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:20px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{ic("circle-check", 30, OK)}'
    f'<p style="font-size:21px;color:{NAVY}">The sender sees the difference at once and sends a corrected document before the goods arrive; whoever had the earlier version sees what changed.</p></div>')}
""", src="The rules: the UAE&#39;s 12-digit customs tariff (Cabinet Resolution 119/2024), the GCC Common Customs Law, the UAE&#39;s import approvals, the GCC, GAFTA and CEPA rules of origin, the UAE&#39;s sanctions list and its suspension of trade with Iran (Aug 2026).")

# ================================================================================================= 27 records
PROOF = [("shield-check", "For customs", "By a document&#39;s number or the copy received: who sent it, and whether it has changed since."),
         ("gavel", "For banks and courts", "The record shows who signed what, and when; electronic signatures as Federal Decree-Law 46 of 2021 provides."),
         ("user-check", "For every party", "Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.")]

slide(f"""
{title("Customs, banks and courts can rely on Sila&#39;s records")}
{P.chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:290px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:19px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 850, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system, and a five-year audit finds it intact.</p>')}
""", src="Federal Decree-Law No. 46 of 2021 on electronic transactions and trust services.")

# ================================================================================================= 28 weeks at sea
WITH_BEFORE = [("list-checks", "Requirements known at order", "Bans, restrictions and approvals for each tariff code are known before shipment."),
               ("send", "Documents from each party", "The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives."),
               ("undo-2", "Errors fixed by their sender", "It sees the difference at once and sends a corrected document.")]
WITH_AT_SEA = [("file-plus", "The pre-loading filing is made", "From the file&#39;s data, before loading, with NAIC&#39;s answer on the file."),
               ("shield-check", "Customs sees the shipment", "Documents, checks and risk signs, at the emirate&#39;s own posts."),
               ("flask-conical", "The agencies plan control", "Inspection or sampling set while the goods are at sea."),
               ("landmark", "The bank works from the same set", "Examination under a credit, presentation under a collection.")]
WITH_ARRIVAL = [("file-text", "The declarations are ready", "In each emirate&#39;s format, from checked documents, filed as the goods arrive and for each leg."),
                ("badge-check", "To the last refund", "Attestation, exit proof and deposits tracked after release, each with its authority&#39;s reference.")]

slide(f"""
{title("With Sila, the weeks at sea become working time")}
{P.journey_axis(sea_label="At sea: every party is already at work", sea_color=SEA)}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", WITH_BEFORE, OK, OK_SOFT)}
{journey_col(P.JX[1] + 20, P.JX[2] - 20, "At sea", WITH_AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(P.JX[2] + 20, P.JX[3], "On arrival and after", WITH_ARRIVAL, OK, OK_SOFT)}
{journey_band("globe", "Dubai Customs already releases 98% of declarations automatically, in seconds. With Sila, what is still slow (documents, approvals, legs between emirates and refunds) moves into the weeks at sea.", OK, OK_SOFT)}
""", src="Dubai Customs (98% of declarations processed automatically); the Sila platform: the shipment file, its checks, the pre-loading filing and the desks of customs, the agencies and banks.")

# ================================================================================================= 29 ECONOMICS
divider("Economics", "What Sila charges and what it earns",
        ["The fees around a shipment", "Two revenue streams", "Revenue, 2027–2035"])

# ================================================================================================= 30 the fees around a shipment
STACK = [("Carrier&#39;s delivery order", 575, 575), ("Digital delivery order (Dubai Trade)", 100, 100), ("Pre-loading charge (carrier)", 62, 129),
         ("Customs fee", 70, 120), ("Customs broker", 175, 350), ("MOFA invoice attestation", 150, 150)]
POOLS = [("AED 1.4–2.8bn", "Customs brokers&#39; clearance fees"), ("AED 1.3–2.0bn", "Carriers&#39; delivery-order fees"),
         ("AED 0.5–0.7bn", "MOFA invoice attestation"), ("AED 0.3–0.7bn", "Carriers&#39; pre-loading charges"),
         ("≈ AED 0.2bn", "Dubai Trade&#39;s digital delivery orders")]


def fee_stack(x=120, y=196, w=960, h=690):
    vmax = 575
    rows = "".join(f'<div style="display:grid;grid-template-columns:330px 1fr 130px;gap:18px;align-items:center;margin-top:{30 if k else 34}px">'
                   f'<div style="font-size:19px;color:{BODY}">{n}</div>'
                   f'<div style="height:24px;border-radius:6px;background:{LINE}"><div style="height:24px;border-radius:6px;width:{hi / vmax * 100:.0f}%;background:{mix(BAD, .55, "#ffffff")}"></div></div>'
                   f'<div style="font-size:19px;font-weight:600;color:{NAVY};text-align:right">{lo if lo == hi else f"{lo}–{hi}"}</div></div>' for k, (n, lo, hi) in enumerate(STACK))
    sila = (f'<div style="display:grid;grid-template-columns:330px 1fr 130px;gap:18px;align-items:center;margin-top:30px;padding-top:26px;border-top:1px solid {LINE}">'
            f'<div style="font-size:19px;font-weight:600;color:{NAVY}">Sila&#39;s shipment file</div>'
            f'<div style="height:24px;border-radius:6px;background:{LINE}"><div style="height:24px;border-radius:6px;width:{100 / vmax * 100:.0f}%;background:{OK}"></div></div>'
            f'<div style="font-size:19px;font-weight:600;color:{OK};text-align:right">100</div></div>')
    return at(x, y, w, f'<div class="card" style="padding:32px 38px;height:{h}px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">One Jebel Ali FCL import, AED</div>'
                       f'<p class="small" style="margin-top:4px">Document and admin fees already paid on each shipment</p>{rows}'
                       f'<div style="display:grid;grid-template-columns:330px 1fr 130px;gap:18px;align-items:center;margin-top:30px">'
                       f'<div style="font-size:19px;font-weight:600;color:{NAVY}">Together</div><div></div><div style="font-size:19px;font-weight:600;color:{BAD};text-align:right">1,130–1,420</div></div>{sila}'
                       f'<p style="font-size:18px;line-height:1.45;color:{NAVY};font-weight:500;margin-top:auto;padding-top:16px">AED 100 is 7–9% of what the shipment already pays, and it covers the whole file.</p></div>')


slide(f"""
{title("AED 100 a file: under a tenth of the fees already paid on a shipment")}
{fee_stack()}
{at(1120, 196, 680, f'<div class="card" style="padding:32px 38px;height:690px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">The fees Sila&#39;s modules work beside</div>'
    f'<p class="small" style="margin-top:4px">A year, across the UAE, in a normal year</p>'
    + "".join(f'<div style="padding:15px 0;border-top:1px solid {LINE};margin-top:{14 if k == 0 else 0}px"><div class="num" style="font-size:30px">{a}</div><p style="font-size:18px;color:{BODY};margin-top:6px">{b_}</p></div>' for k, (a, b_) in enumerate(POOLS))
    + f'<p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:14px;border-top:1px solid {LINE}">AED 3.8–6.4bn a year, besides AED 140.5bn of letters of credit outstanding</p></div>')}
""", src="Sila&#39;s UAE market sizing: published tariffs (Hapag-Lloyd, Milaha, ESL, Dubai Trade, RCL, CMA CGM, Abu Dhabi Customs, a Jebel Ali forwarder, MOFA) and volumes (MOFA attestations Jan–May 2026; estimated bills of lading and shipment files; brokers&#39; fees on 8m files at AED 175–350). Letters of credit: CBUAE statistical bulletin (Oct 2026). " + FX)

# ================================================================================================= 31 revenue streams
STREAMS = [("file-check", "Shipment file", "AED 100", "a file, whatever its legs and regimes", "Paid by whoever opens the file: the importer, its broker or its forwarder. A re-export is a file of its own, linked to the import.", "AED 253m in 2035"),
           ("send", "Pre-loading filing", "USD 15", "a bill of lading (AED 55)", "Paid by the forwarder for each filing Sila makes with NAIC as an accredited provider, below the carriers&#39; USD 17–35.", "AED 44m in 2035")]


def stream_card(icon, name, price, unit, what, worth):
    return (f'<div class="card" style="padding:36px 40px;height:440px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:16px">{bubble(icon, 56)}<div class="h3" style="font-size:27px">{name}</div></div>'
            f'<div class="num" style="font-size:64px;color:{NAVY};margin-top:30px">{price}</div><div style="font-size:19px;color:{MUTED};margin-top:6px">{unit}</div>'
            f'<p style="font-size:21px;line-height:1.45;color:{BODY};margin-top:22px">{what}</p>'
            f'<p style="font-size:22px;font-weight:600;color:{NAVY};margin-top:auto;padding-top:18px;border-top:1px solid {LINE}">{worth}</p></div>')


slide(f"""
{title("Two revenue streams: the shipment file and the pre-loading filing")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:32px">
{"".join(stream_card(*x) for x in STREAMS)}
</div>
{band(B + "Free:</b> the desks of customs and the agencies in every emirate, joining, and the broker&#39;s desk. Inside the file fee: the declarations, the legs, the deadlines, proof of exit and every deposit to its refund.", y=680)}
{at(120, 800, 1680, f'<div class="card" style="padding:24px 34px;display:grid;grid-template-columns:repeat(3,1fr);gap:40px">'
    + "".join(f'<div><div class="num" style="font-size:32px">{a}</div><p style="font-size:17.5px;line-height:1.4;color:{BODY};margin-top:8px">{b_}</p></div>' for a, b_ in [
        ("≈ 8m", "shipment files a year in the UAE in a normal year (6–10m)"),
        ("≈ 2.0m", "house bills a year filed by forwarders and NVOCCs"),
        ("AED 0.9bn", "a year if every file and every forwarder&#39;s filing came to Sila")]) + '</div>')}
""", src="Shipment files and house bills: Sila&#39;s UAE market sizing (estimates; no authority publishes a count). Carriers&#39; charges: RCL and CMA CGM notices. " + FX)

# ================================================================================================= 32 revenue
YEARS = list(range(2027, 2036))
# research/models/uae-financials/plan.py prints these (AED m a year, nominal, revenue only)
FILE_R = [7.2, 24.0, 49.9, 77.9, 108.0, 140.4, 175.2, 212.6, 252.7]
MPCI_R = [2.0, 6.6, 11.5, 16.7, 22.3, 27.1, 32.2, 37.6, 43.5]
TOTAL_R = [9.2, 30.6, 61.4, 94.6, 130.3, 167.4, 207.4, 250.2, 296.2]   # the model's totals, unrounded before adding
SUM_R = 1247.2
SHARE = ["1%", "3%", "6%", "9%", "12%", "15%", "18%", "21%", "24%"]
C_FILE, C_MPCI = SEA, "#5b8fd6"


def growth_chart(x=120, y=400, lab=330, bh=320):
    cw = (1680 - lab) / len(YEARS)
    grid = f"display:grid;grid-template-columns:{lab}px repeat({len(YEARS)},{cw:.1f}px);align-items:center"
    vmax = max(TOTAL_R)
    sw = lambda c: f'<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:{c};margin-right:8px;vertical-align:-1px"></span>'
    legend = (f'<div style="font-size:17px;color:{MUTED};align-self:end;padding-bottom:4px;line-height:1.9">Revenue, AED m a year<br>'
              f'<span style="color:{BODY}">{sw(C_MPCI)}Pre-loading filings</span><br><span style="color:{BODY}">{sw(C_FILE)}Shipment files</span></div>')
    bars = (f'<div style="{grid};align-items:end;height:{bh + 44}px">{legend}'
            + "".join(f'<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">'
                      f'<div style="font-size:20px;font-weight:600;color:{NAVY};margin-bottom:8px">{t:.0f}</div>'
                      f'<div style="width:64px;display:flex;flex-direction:column-reverse;gap:2px">'
                      f'<div style="height:{fv / vmax * bh:.0f}px;background:{C_FILE}"></div>'
                      f'<div style="height:{max(2, m / vmax * bh):.0f}px;background:{C_MPCI};border-radius:4px 4px 0 0"></div></div></div>'
                      for fv, m, t in zip(FILE_R, MPCI_R, TOTAL_R)) + '</div>')
    head = f'<div style="{grid};height:40px;border-top:1px solid {LINE}"><div></div>' + "".join(f'<div style="text-align:center;font-size:18px;font-weight:600;color:{MUTED}">{yr}</div>' for yr in YEARS) + '</div>'
    share = (f'<div style="{grid};height:36px"><div style="font-size:16px;color:{MUTED}">Share of the UAE&#39;s shipment files</div>'
             + "".join(f'<div style="text-align:center;font-size:17px;color:{BODY}">{s}</div>' for s in SHARE) + '</div>')
    return at(x, y, 1680, bars + head + share)


slide(f"""
{title("Revenue grows from AED 9m in 2027 to AED 296m in 2035")}
<div style="position:absolute;left:120px;top:190px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat(f"AED {TOTAL_R[0]:.1f}m", "Revenue in 2027", "1% of the UAE&#39;s shipment files", 44)}
 {stat(f"AED {TOTAL_R[3]:.0f}m", "Revenue in 2030", "9% of files, 14% of forwarders&#39; filings", 44)}
 {stat(f"AED {TOTAL_R[-1]:.0f}m", "Revenue in 2035", "2.5m files a year in Sila", 44)}
 {stat(f"AED {SUM_R / 1000:.2f}bn", "Revenue, 2027–2035", "Before costs, nominal", 44)}
</div>
{growth_chart()}
""", src="Model: 8.0m shipment files in a normal year (estimate), at AED 100 a file, Sila&#39;s share rising from 1% in 2027 to 24% in 2035; 2.0m forwarders&#39; house bills, 2% to 30% of them filed through Sila at USD 15; volume 0.90 of a normal year in 2027 (the strait still restricted), then +4% a year. Nominal; USD 1 = AED 3.6725.")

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


def html(title="Sila for the UAE: the product and its economics"):
    out = []
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = (f'<div class="hero" style="background:linear-gradient(135deg, #ffffff 0%, {SEA_SOFT} 100%)"></div>' if hero == "light"
                else f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else "")
        foot = "" if hero else f'<div class="foot"><span>{"Source: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{light(body)}{foot}</section>')
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f"<style>{P.CSS}{EMPH}</style></head><body>" + "\n".join(out) + f"<script>{P.TYPESET}</script></body></html>")


if __name__ == "__main__":
    with open(os.path.join(HERE, "plan-ae.html"), "w", encoding="utf-8") as f:
        f.write(html())
    print(len(SLIDES), "slides")
