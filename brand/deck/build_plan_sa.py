"""Sila business plan for Saudi Arabia: the Russian plan's argument (build_plan_ru.py), rebuilt on Saudi figures, Saudi
institutions and the Saudi market, in English.

Same order of ideas, slide for slide, and the same kinds of numbers (the owner, 22 Nov: no figures of my own choosing,
the Russian plan's government side: duty collected, signals and risk profiles, analytics, forecasts, trust). Saudi
Arabia's form of the problem is in ZATCA's own reports (research/notes/16_ext_saudi_market.md §10): to keep release within
two hours ZATCA moved control after release (post-clearance audit), its risk engine releases on declared data, and it names
an understated transaction value and incorrect or fabricated documents as the forms of customs evasion.

Nothing is mandatory in Saudi Arabia (owner, 22 Nov): no ZATCA rule, no channel every import must use. From 2027
importers bring their shipments to Sila by choice and pay for their own, in riyals (the owner for Russia, 10 Nov: no
"free" anywhere): the check, and the declaration Sila files through its Saudi company licensed as a customs broker.
ZATCA and the agencies see the shipments in Sila before arrival in a pilot, with no change to FASAH and no cost to the
budget; whether its risk engine uses a checked set is ZATCA's decision. Prices on the Russian plan's rules: the check at
CargoX's share of an Egyptian filing (SAR 130), the declaration at the bottom of the market (SAR 300); volume: ZATCA's
6.18m import declarations of 2025; the share of them in Sila at half the Russian plan's declaration shares (owner,
22 Nov), and the forecast counts only the shipments Sila declares, each paying both fees. No government contracts.

Words: Saudi practice by its own names (ZATCA, FASAH, SABER, the SFDA, LOGISTI, the Ports Community System, letters of
credit), titles one clear claim in one line, no lists of parties where "every party" says it.

The design is build_plan.py's: its helpers, styles and slide frame, imported, as build_plan_ru.py does; no white type
on dark (the owner's father, 11 Nov). Figures and sources: research/notes/16_ext_saudi_market.md; the revenue:
research/models/saudi-financials/plan.py; the two product screens: screens_sa.cjs.

    python3 build_plan_sa.py && NODE_PATH=$(npm root -g) DECK=plan-sa node render.js --previews
"""
import os
import re
import build_plan as P
from build_plan import (at, title, bubble, item, tick, stat, tile, ic, mix, journey_col, journey_band, tl_point,
                        NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE, RULE_DARK, IMG)

HERE = os.path.dirname(os.path.abspath(__file__))
SLIDES = []
B = '<b style="font-weight:600">'
USD = "Riyal amounts in US dollars at the peg, SAR 3.75 to the dollar."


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
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Business plan</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY};max-width:1010px">One digital environment for foreign trade, for business and the state, built on data and artificial intelligence</p>')
slide(f"""
{at(120, 64, 1180, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 summary
EXEC = [
    ("Sila: the digital environment for foreign trade.", "Business, banks and the state work in one environment from the same verified data. Artificial intelligence analyses every deal in it: for business, analytics on markets, prices and suppliers and answers to its questions; for customs and the agencies, signs of violations and proposed risk profiles; for the state, analytics for its decisions. Decisions stay with people and with the bodies that own them."),
    ("The problem.", "Saudi Arabia imports about SAR 950bn a year, and the documents behind it travel as copies by e-mail. Customs receives them only as uploads with the declaration. To keep release within two hours, ZATCA checks value after release, by audit, when the goods are often already sold."),
    ("The value.", "On every shipment in Sila the state gets duty shortfalls found before release, control before arrival and data for planning and trade policy, with no new rule and at no cost to the budget. Business gets fast release, fewer requests and duty claims, and documents that customs and banks trust."),
    ("The strategy.", "Nothing is mandatory: from 2027 importers bring their shipments to Sila by choice and pay for their own. The documents come from the parties to the deal and are checked before arrival, Sila files the declaration as a licensed customs broker, and ZATCA sees these shipments before arrival with no change to FASAH. The goal: one digital environment for foreign trade, where business and the state work from the same data."),
]

slide(f"""
{title("Summary")}
{at(120, 192, 880, '<div class="txt">' + "".join(f'<p style="font-size:20px;line-height:1.55;margin-bottom:18px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:700px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("SAR 950bn", "imports in 2025, a record")}
 {tile("6.18m", "import declarations a year; importers choose Sila for 8% of them in 2030")}
 {tile("SAR 243m", "to the budget for each 1% more customs duty collected", SEA)}
 {tile("SAR 213m", "Sila&#39;s revenue in 2030; SAR 412m in 2035")}
</div>
""", src="Imports: GASTAT (Argaam, Arab News, 2026). Import declarations: ZATCA annual report 2025. Customs duty: SAR 24.3bn in 2025, Ministry of Finance actuals (Argaam). Revenue: the slide &#8220;Revenue forecast&#8221;.")

# ================================================================================================= 3 market
FLOW = [("package", "The supplier", "e-mails the invoice and packing list; its chamber of commerce attests the invoice and certificate of origin"),
        ("ship", "The carrier", "issues the bill of lading to the shipper; under a credit the originals travel through the banks"),
        ("landmark", "The importer", "sends copies on to its bank for a credit or a collection"),
        ("file-check", "The customs broker", "receives scans and uploads them to FASAH with the declaration")]
WHO = [("file-check", "4,230", "customs clearance licences issued by ZATCA"),
       ("badge-check", "755", "authorized economic operators: half of the Kingdom&#39;s trade"),
       ("server", "149", "import and export services on FASAH"),
       ("flask-conical", "26", "government agencies take part in clearance")]

slide(f"""
{title("Saudi imports: SAR 950bn a year without one digital environment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("SAR 949.8bn", "Imports, 2025", "Up 9%, a record, by GASTAT&#39;s figures", 46)}
 {stat("6.18m", "Import declarations, 2025", "And 760,000 export declarations, by ZATCA", 46)}
 {stat("8.32m TEU", "Containers at Saudi ports, 2025", "Up 10.6%; 3.24m TEU of imports", 46)}
 {stat("28%", "Of imports from China", "SAR 261bn in 2025", 46)}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">How a shipment&#39;s documents travel today</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:16px;margin-top:{22 if k == 0 else 16}px">{bubble(i, 44)}<p style="font-size:19.5px;line-height:1.4;color:{BODY}"><b style="font-weight:600;color:{NAVY}">{a}</b> {b}</p></div>' for k, (i, a, b) in enumerate(FLOW))
    + f'<p style="font-size:20px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Each party holds its own copy. Nobody checks the copies against each other or against their source.</p></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Who works with the documents</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:18px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="Imports: GASTAT (Argaam, 2026). Declarations and authorized economic operators: ZATCA annual report 2025. Containers: Mawani (Argaam, Arab News). Brokers: ZATCA (Argaam, 2022). FASAH: WCO report on clearance within two hours (ZATCA). Agencies: ZATCA (2025).")

# ================================================================================================= 4 today
P.JX = [120, 660, 1260, 1800]

TODAY_BEFORE = [("mail", "Documents travel by e-mail and courier", "The supplier&#39;s invoice, the chamber&#39;s certificate of origin, the carrier&#39;s bill of lading, the bank&#39;s credit: each party has its own copy; nobody has the full set."),
                ("scan-line", "Nobody checks them against each other", "A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.")]
TODAY_AFTER = [("pen-tool", "The declaration is filled from scans", "The broker keys the data in from copies of the documents and uploads the copies to FASAH."),
               ("hourglass", "Customs and the agencies ask for documents", "Each of the 26 agencies answers within two hours: release, inspection, or a request for more documentation. Until then the goods wait."),
               ("file-x", "Value is checked after release", "ZATCA moved control from before release to after it: its audit finds left-out costs and understated invoices months later, and the dispute goes to the customs committees.")]
AT_SEA_EMPTY = (f'<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px">'
                f'{bubble("hourglass", 84, BAD, BAD_SOFT)}'
                f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-top:26px">Customs receives the declaration, not the documents</div>'
                f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:12px">At the seaports the manifest and the declaration have been filed in advance since 29 October 2025. The invoice, the bill of lading and the certificates reach customs as copies uploaded by the declarant, not from the parties that issued them.</p></div>')

slide(f"""
{title("Control after release: duty lost to the budget, costs for business")}
{P.journey_axis()}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", TODAY_BEFORE, BAD, BAD_SOFT)}
{at(P.JX[1] + 20, 268, P.JX[2] - P.JX[1] - 40, f'<div style="height:560px;border-radius:20px;border:2px dashed {mix(BAD, .35)};background:{mix("#ffffff", .55)}">{AT_SEA_EMPTY}</div>')}
{journey_col(P.JX[2] + 20, P.JX[3], "After arrival", TODAY_AFTER, BAD, BAD_SOFT)}
{journey_band("file-x", "Customs evasion, in ZATCA&#39;s own list: an understated transaction value in the declaration, incorrect documents submitted with it, and fabricated documents to avoid duty.", BAD, BAD_SOFT)}
""", src="ZATCA: annual report 2023 (post-clearance audit, the risk engine) and 2025 (forms of customs evasion), advance submission at the seaports (29 Oct 2025), clearance within two hours and its extension to 26 agencies; customs committees: GSTC, decisions of 2025.")

# ================================================================================================= 5 costs
TRADER = [("SAR 300–800", "A declaration through a customs broker, by open price guides; the data is keyed in from copies of the documents"),
          ("72 hours", "Before arrival: complete documents are the condition for two-hour clearance; a missing certificate leaves the goods in port, at the importer&#39;s cost"),
          ("4,200+", "Final decisions of the customs committees in 2025, among them duty differences claimed after audit for understated invoices"),
          ("Fines", "For late or missing advance submission of the manifest and the declaration at the seaports, since 29 October 2025")]
STATE = [("SAR 243m", "A year for each 1% more customs duty collected, on SAR 24.3bn of duty in 2025"),
         ("SAR 277bn", "Budget deficit in 2025; the IMF calls for 3.3% of non-oil GDP more over 2026–30, mainly from non-oil revenue"),
         ("SAR 847,592", "Of duty in one case, found by audit after release: freight and packing left out of the declared value"),
         ("80,000+", "Smuggling attempts stopped at the ports in 2024; risk targeting works from the declared data")]


def cost_rows(rows):
    return "".join(f'<div style="display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:center;padding:14px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:34px;color:{BAD}">{a}</div><p style="font-size:18.5px;line-height:1.45;color:{BODY}">{b}</p></div>' for a, b in rows)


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
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(STATE)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">Underpaid duty is found after release, often when the goods are already sold.</p>
 </div>
</div>
""", src="Broker prices: open price guides (msct.sa, KDL, 2025–26); ZATCA: advance submission rules (2025), clearance within two hours, smuggling (Customs Day 2025); customs committees: GSTC, decisions of 2025 (the case: GCC Common Customs Law art. 26); duty and deficit: Ministry of Finance, 2025 actuals (Argaam, Enterprise); IMF, 2025 Article IV concluding statement.")

# ================================================================================================= 6 the platform and AI
PLATFORM4 = [("users", "Every party in one environment", "Each sends its documents once; every party to the deal that needs them uses them."),
             ("shield-check", "Checked before arrival", "Documents checked against each other, the rules and import prices while the goods are at sea."),
             ("file-text", "Declaration and release", "The declaration is prepared from checked data; ZATCA decides on release in FASAH."),
             ("landmark", "Banks and payments", "Letters of credit and collections on the same set; each payment matched with the import.")]
AI4 = [("gauge", "Trade analysis", "Prices, countries, routes and outliers for each deal and across all shipments in Sila."),
       ("radar", "Risk profiles", "AI finds new patterns of violations and proposes risk profiles; ZATCA decides whether to apply them."),
       ("message-circle", "Answers to questions", "Parties and officers ask about a shipment, a requirement or the law and get an answer with its source."),
       ("database", "Reports and dashboards", "For ZATCA, the agencies, ministries, banks and importers, from each shipment&#39;s data.")]


def sol_card(head, rows, bg="#fff", border=CARD_LINE, dot=SEA_SOFT):
    return (f'<div class="card" style="padding:34px 38px;height:560px;background:{bg};border-color:{border}"><div class="h3" style="font-size:27px">{head}</div>'
            + "".join(f'<div style="margin-top:{28 if k == 0 else 24}px">{item(i, h, t, SEA, dot, size=50, hs=21, ls=18)}</div>' for k, (i, h, t) in enumerate(rows)) + '</div>')


slide(f"""
{title("Sila brings business and the state into one digital environment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{sol_card("One environment", PLATFORM4)}
{sol_card("Analytics built on artificial intelligence", AI4, SEA_SOFT, mix(SEA, .2, SEA_SOFT), "#fff")}
</div>
{band(B + "Decisions stay with people:</b> AI analyses and proposes; ZATCA, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.", y=790)}
""", src="The Sila platform in the form proposed for Saudi Arabia.")

# ================================================================================================= FOR THE STATE
divider("For the state", "More revenue, control before arrival and data for decisions, at no cost to the budget",
        ["The state&#39;s path and Sila&#39;s place in it", "What ZATCA, SAMA and the agencies get", "Analytics for the state&#39;s decisions",
         "Revenue, planning and control", "From 2027: importers choose Sila, ZATCA runs a pilot"])

# ================================================================================================= the state's path
P.EVENTS = [("2017 → 2023", "Clearance falls from 12 days to two hours; the risk engine releases automatically every shipment with no risk alert", "Documents that can be trusted: the condition for automatic release"),
            ("2023", "Post-clearance audit: ZATCA moves control from before release to after it, to keep release fast", "Value and origin checked before arrival, without slowing release"),
            ("October 2025", "SABER: the shipment certificate is applied for before the customs declaration", "Requirements known at order; certificates in the file before departure"),
            ("29 Oct 2025", "Advance submission of the manifest and the declaration becomes mandatory at the seaports", "Behind the advance declaration, documents from the parties to the deal, checked"),
            ("Today", "Understated values, incorrect and fabricated documents: ZATCA&#39;s own list of customs evasion", "Each document comes from the party responsible for it and is checked before the goods arrive")]

slide(f"""
{title("Sila continues the state&#39;s path to digital customs")}
{P.event_rows()}
""", src="ZATCA: clearance within two hours (January 2023), annual reports 2023 (risk engine, post-clearance audit) and 2025 (forms of customs evasion), advance submission at the seaports (29 Oct 2025, decision 1283-99-1446); WCO report on the initiative; SABER shipment certificates (SASO; GTAI).")

# ================================================================================================= what the state gets
GOV_PAIRS = [("ZATCA: customs value", ("Undervaluation found after release", "The audit finds left-out costs and understated invoices months later; the dispute goes to the customs committees."),
                                      ("Undervaluation seen before release", "The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.")),
             ("ZATCA: release", ("Automatic release on declared data", "The risk engine releases shipments with no alert; the documents behind them are copies uploaded by the declarant."),
                                ("Verified documents for automatic release", "Documents come from the parties to the deal and are checked before arrival; the release decision stays with ZATCA.")),
             ("SAMA and the banks", ("Payment not tied to the import", "A bank pays an advance or a credit on documents it cannot match with the goods that arrived."),
                                    ("Every payment matched with the import", "The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.")),
             ("SASO and the SFDA", ("Approvals chased at the port", "A missing certificate is requested from abroad while the goods wait."),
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
    out.append(band(B + "The budget doesn&#39;t pay:</b> the importer pays for the check. ZATCA&#39;s and the agencies&#39; systems don&#39;t change; every decision stays with customs, the banks and the agencies.", OK, OK_SOFT, y=y0 + len(GOV_PAIRS) * (rh + gap) + 14))
    return "\n".join(out)


slide(gov_pairs(), src="ZATCA: annual reports 2023 and 2025 (post-clearance audit, risk engine), Import Instructions; customs committees: GSTC, decisions of 2025; SABER (SASO).")

# ================================================================================================= customs' and the agencies' desks
GOV6 = [("eye", "Imports before arrival", "Ranked by risk, at each port and crossing"),
        ("coins", "Value and origin", "The duty at stake on each shipment"),
        ("flask-conical", "Control planned", "Inspection and sampling set before arrival"),
        ("file-search", "Verify any document", "By its number or the copy received"),
        ("chart-no-axes-column", "A monthly brief", "For the head of each customs port"),
        ("monitor", "No change to FASAH", "Decisions stay in ZATCA&#39;s and the agencies&#39; systems")]

slide(f"""
{title("Customs and the agencies see each shipment in Sila and its risks in advance")}
{P.screen(120, 190, 975, "screen-customs-desk-sa.jpg", "ZATCA: shipments ranked by risk", "A reused invoice, a duty-free claim that fails, weights that disagree", 2310 / 1274)}
{P.screen(1135, 190, 665, "screen-agency-plan-sa.jpg", "SASO: the inspection plan", "Port inspection set while the goods are at sea", 1540 / 1246)}
<div style="position:absolute;left:120px;top:842px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px;row-gap:22px">
{"".join(item(i, h, t, size=40, hs=18, ls=16) for i, h, t in GOV6)}
</div>
""", src="The Sila platform&#39;s pre-arrival desk and agency plan, shown on Saudi sample shipments (companies invented); the screens as they read for Saudi Arabia.")

# ================================================================================================= duty at risk
VALUE3 = [("Undervalued invoice", "The invoice price is compared with import prices of the same goods; the gap is shown with the duty at stake."),
          ("Unproven preference", "A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release."),
          ("Reused documents", "An invoice or bill of lading already presented on another shipment shows at once.")]
VALUE_GAIN = [("More duty collected", "Differences are found before release, not after it."),
              ("Fewer disputes", "Each document comes from the party to the deal responsible for it; nobody asks for the original a year later."),
              ("Customs decides", "The transaction value stays the basis of customs value (GCC Common Customs Law, WTO Valuation Agreement); the flag only points the officer to the shipment.")]


def flag_example():
    """a value flag as the officer's desk shows it: duty and VAT on the declared value and at import prices"""
    bar = lambda label, v, w, color: (f'<div style="margin-top:14px"><div class="row" style="justify-content:space-between;font-size:17px;color:{BODY}">'
                                      f'<span>{label}</span><span style="font-weight:600;color:{NAVY}">{v}</span></div>'
                                      f'<div style="height:12px;border-radius:6px;background:{LINE};margin-top:6px"><div style="height:12px;border-radius:6px;width:{w}%;background:{color}"></div></div></div>')
    chip = lambda t: f'<span style="font-size:15.5px;color:{NAVY};border:1px solid {CARD_LINE};border-radius:8px;padding:6px 12px;background:#fff">{t}</span>'
    return (f'<p style="font-size:16px;color:{MUTED};margin-bottom:10px">Example: a shipment on the officer&#39;s desk</p>'
            f'<div class="card" style="padding:28px 30px">'
            f'<div style="font-size:15px;color:{MUTED};font-family:ui-monospace,monospace">SF-26-0412</div>'
            f'<div style="font-size:22px;font-weight:600;color:{NAVY};margin-top:2px">LED luminaires · China → Jeddah Islamic Port</div>'
            f'<div style="font-size:16px;color:{MUTED};margin-top:2px">Arrives in 9 days</div>'
            f'<div class="row" style="justify-content:space-between;align-items:center;margin-top:18px;padding:14px 16px;border-radius:12px;background:{BAD_SOFT}">'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">Price far below import prices</span>'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">SAR 114,000 at stake</span></div>'
            f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">The invoice price is far below the average price of the same goods imported into Saudi Arabia.</p>'
            + bar("Duty and VAT on the declared value", "SAR 83,000", 42, MUTED) + bar("Duty and VAT at import prices", "SAR 197,000", 100, BAD)
            + f'<div class="row" style="gap:10px;margin-top:20px;flex-wrap:wrap">{chip("Checked before arrival")}{chip("Query to the importer")}{chip("Officer&#39;s decision")}</div>'
            f'</div>')


slide(f"""
{title("Duty shortfalls show before the goods are released")}
{at(120, 200, 820, "".join(f'<div class="card" style="padding:22px 30px;margin-bottom:{0 if k == 2 else 14}px"><div class="h3" style="font-size:24px">{h}</div>'
                          f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div>' for k, (h, t) in enumerate(VALUE3)))}
{at(1000, 176, 800, flag_example())}
{at(120, 708, 1680, f'<div class="card dark" style="padding:28px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:22px;font-weight:600;color:#fff">{h}</div><p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in VALUE_GAIN) + '</div>')}
""", src="Common Customs Law of the GCC States (customs value by the WTO Agreement on Customs Valuation); VAT on imports at 15%. The shipment is illustrative: SAR 400,000 declared against SAR 950,000 at import prices, duty at 5%.")

# ================================================================================================= analytics
ANALYTICS6 = [("coins", "Deal prices", "Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.", "ZATCA, General Authority for Foreign Trade"),
              ("route", "Supply chains", "Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.", "ZATCA, Ministry of Industry, Local Content Authority"),
              ("network", "Links between parties", "Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.", "ZATCA, Ministry of Commerce, oversight bodies"),
              ("calendar-check", "Forecasts", "Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.", "Ministry of Finance, Food Security Authority, Mawani"),
              ("gauge", "Modelling measures", "How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.", "Ministry of Economy and Planning, GASTAT"),
              ("landmark", "Payments for imports", "Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.", "SAMA")]
HOW3 = [("Each deal&#39;s data", "The documents of each shipment in Sila, from the parties to the deal and checked before arrival. ZATCA already shares 5,500+ data reports a year with 100+ bodies."),
        ("Artificial intelligence", "Finds patterns and outliers, builds forecasts and scenarios, answers the agencies&#39; questions with a reference to the data."),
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
""", src="Sila&#39;s analytics on the documents of the shipments in Sila; the bodies named by their mandates and among those ZATCA shares data with (ZATCA annual report 2025).")

# ================================================================================================= automated release
NOW = [("server", "Release today", "The risk engine scores importers, exporters, brokers and declarations, with AI and network analysis, and releases automatically every shipment with no alert. It scores declared data and uploaded copies."),
       ("scale", "Control after release", "Value is audited after release; disputes go to the customs committees: 4,200+ final decisions in 2025. In one, freight and packing left out of the value cost SAR 847,592 of duty."),
       ("hourglass", "What full automation still needs", "Documents it can trust: from the parties to the deal and checked before arrival. ZATCA already has the systems to release automatically.")]
BRINGS = [("users", "Every party to the deal", "Documents from the parties, in one set"),
          ("shield-check", "Checked before arrival", "Value, origin, documents against each other"),
          ("blocks", "Data for ZATCA&#39;s risk engine", "On the World Customs Organization&#39;s data model"),
          ("lock", "Government grade", "Hosted in the Kingdom, NCA controls, audit, Arabic first")]

slide(f"""
{title("Fully automated release needs reliable data")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "2017", "Clearance takes up to 12 days, 8 on average")}
{tl_point(960, "2023", "Clearance within two hours; shipments with no risk alert released automatically")}
{tl_point(1600, "2030", "The national strategy&#39;s goal: among the top 10 of the World Bank&#39;s logistics index", NAVY, True)}
<div style="position:absolute;left:120px;top:392px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:28px 30px;height:256px"><div class="row" style="align-items:center;gap:14px">{bubble(i, 46)}<div class="h3" style="font-size:22px">{h}</div></div>'
         f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">{t}</p></div>' for i, h, t in NOW)}
</div>
{at(120, 676, 1680, f'<div class="card dark" style="padding:30px 36px"><div style="font-size:23px;font-weight:600;color:#fff">What Sila gives automated release</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:20px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="ZATCA: clearance within two hours (2023), annual reports 2023 and 2025 (risk engine, AI); customs committees: GSTC, decisions of 2025; WCO report on the initiative; National Transport and Logistics Strategy (mot.gov.sa); National Cybersecurity Authority controls.")

# ================================================================================================= other countries
CASES = [("Egypt", "Documents filed before loading, mandatory for sea freight since October 2021", [("16–29 → 3–9 days", "Time to release, by the national single window&#39;s operator (WCO News 99)"), ("+13%", "Customs revenue, by the same operator"), ("26 agencies, 30 ports", "Linked to the single window, by CargoX")]),
         ("Singapore", "TradeNet, one window for every permit, since 1989", [("2–4 days → minutes", "Permit approval after TradeNet&#39;s launch (UNESCAP case study)"), ("99%", "Of permit applications processed within 10 minutes today (Singapore Customs)")]),
         ("Rwanda", "An electronic single window since 2012", [("11 days → 34 hours", "Import clearance time, 2012–2014 (ASYCUDA study)"), ("up to USD 18m", "Trade cost savings, by TradeMark Africa&#39;s estimate")])]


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
""", src="Egypt: WCO News 99 (2022), CargoX; Singapore: Singapore Customs, UNESCAP/UNNExT case study on TradeNet; Rwanda: ASYCUDA study, TradeMark Africa.")

# ================================================================================================= what the state gains
VALUE6 = [("coins", "Revenue", "SAR 243m", "a year for each 1% more customs duty collected; non-oil revenue is the budget&#39;s priority after a SAR 277bn deficit in 2025", "Shortfalls found before release, with the amount at stake"),
          ("gauge", "Analytics", "494,000", "shipments in Sila in 2030, each with its contract prices, countries, routes and parties; AI finds outliers and answers the agencies&#39; questions", "Decisions rest on data from real deals"),
          ("calendar-check", "Planning", "Before arrival", "duty on the shipments in Sila known while they are at sea; loads at ports, crossings and labs visible ahead", "Revenue and resources planned on actual data"),
          ("shield-check", "Control", "Before release", "value and origin checked while the goods are at sea, not by audit after release; release still within two hours", "Control before release without slowing it"),
          ("trending-up", "Trade", "Top 10", "the national strategy&#39;s target in the World Bank&#39;s logistics index by 2030; Saudi Arabia was 38th in 2023", "Faster release without weaker control"),
          ("badge-check", "Trust", "50%", "of the Kingdom&#39;s trade comes from its 755 authorized economic operators; Sila gives each importer in it a verified record", "Verified records beyond the authorized operators")]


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
{band(B + "No new rule and no cost to the budget:</b> importers choose Sila and pay for their own shipments. Every decision stays with ZATCA, SAMA, the agencies and the government.", OK, OK_SOFT, y=880)}
""", src="Duty and deficit: Ministry of Finance, 2025 actuals (Argaam, Enterprise); ZATCA annual reports 2023 and 2025 (post-clearance audit, authorized economic operators); National Transport and Logistics Strategy; World Bank LPI 2023.")

# ================================================================================================= launch
STEPS3 = [("Importers choose Sila", "From 2027 an importer brings its shipments to Sila and pays for its own: SAR 130 for the check, SAR 300 for the declaration Sila files."),
          ("A pilot with ZATCA", "Officers see the shipments in Sila before arrival, with their documents, checks and risk signs; FASAH doesn&#39;t change and the budget doesn&#39;t pay."),
          ("ZATCA decides", "Whether its risk engine takes a checked set into account is ZATCA&#39;s decision; release and every other decision stay in FASAH.")]
MEASURE = ["Time from arrival to release", "Share of shipments cleared within two hours", "Duty at stake found before release", "Requests for more documents per declaration"]
WHY = [("Two-hour clearance", "needs every document and certificate in place on arrival; in Sila they are complete while the goods are at sea"),
       ("Advance submission", "mandatory at the seaports since 29 October 2025 and fined when late (ZATCA decision 1283-99-1446)"),
       ("Duty claims after audit", "4,200+ customs committee decisions in 2025; in Sila differences are fixed before release")]


def steps_strip(y=200, h=220, gap=44):
    bw = (1680 - gap * (len(STEPS3) - 1)) / len(STEPS3)
    out = []
    for i, (head, line) in enumerate(STEPS3):
        bx = 120 + i * (bw + gap)
        out.append(at(round(bx), y, round(bw), f'<div class="card{" dark" if i == 2 else ""}" style="height:{h}px;padding:30px 32px;display:flex;flex-direction:column">'
                                               f'<div style="font-size:24px;font-weight:600;color:{"#fff" if i == 2 else NAVY}">{head}</div>'
                                               f'<p style="font-size:19px;line-height:1.5;color:{PALE if i == 2 else BODY};margin-top:8px">{line}</p></div>'))
        if i < len(STEPS3) - 1:
            out.append(at(round(bx + bw + 8), y + h // 2 - 14, 28, ic("arrow-right", 28, SEA, 2.2)))
    return "".join(out)


slide(f"""
{title("Launch in 2027: importers choose Sila, ZATCA runs a pilot")}
{steps_strip()}
{at(120, 476, 820, f'<div class="card" style="padding:32px 36px;height:330px"><div class="h3" style="font-size:24px">What the pilot measures, against other shipments</div>'
    + "".join(f'<p style="font-size:21px;line-height:1.4;color:{NAVY};margin-top:18px">{t}</p>' for t in MEASURE) + '</div>')}
{at(980, 476, 820, f'<div class="card dark" style="padding:32px 36px;height:330px;display:flex;flex-direction:column"><div style="font-size:24px;font-weight:600;color:#fff">Why importers choose Sila</div>'
    + "".join(f'<p style="font-size:19px;line-height:1.45;color:{PALE};margin-top:16px"><b style="font-weight:600;color:#fff">{h}:</b> {t}</p>' for h, t in WHY)
    + '</div>')}
{band(B + "No new rule:</b> FASAH and the agencies&#39; systems don&#39;t change, and the importer decides shipment by shipment. In Egypt the channel came by law; in Saudi Arabia Sila grows by importers&#39; choice.", y=846)}
""", src="ZATCA: clearance within two hours, advance submission at the seaports (decision 1283-99-1446); customs committees: GSTC, decisions of 2025; Egypt: customs law 207/2020, CargoX ACI.")

# ================================================================================================= FOR BUSINESS
divider("For business", "Fast release, lower costs and documents that customs and banks trust",
        ["What business gets", "One environment for every party to the deal", "Errors found before the goods arrive", "Records everyone can rely on", "Weeks at sea become working time"])

# ================================================================================================= what business gets
BIZ6 = [("timer", "Fast release", "2 hours", "ZATCA&#39;s clearance time once every requirement is met; in Sila the documents and approvals are complete before arrival", "Less storage and demurrage at the port"),
        ("banknote", "Filing cost", "SAR 300", "a declaration, the bottom of today&#39;s open prices (SAR 300–800); the data is already checked, nothing is keyed in", "A lower cost on each shipment"),
        ("shield-check", "Fewer duty claims", "4,200+", "final decisions of the customs committees in 2025, among them duty claimed after audit; in Sila differences are fixed before release", "Fewer disputes and fines after release"),
        ("gauge", "Analytics before the deal", "Before shipment", "requirements for the goods, import prices of the same goods, and the supplier checked against registers and sanctions lists; AI answers questions", "Supplier and price chosen on data"),
        ("landmark", "Banks and payments", "One set", "the bank works from the same checked documents under a credit or a collection; nothing is sent again", "Faster settlement of the deal"),
        ("calendar-check", "Advance submission", "On time", "mandatory at the seaports and fined when late; in Sila the documents and the SABER and SFDA certificates are complete before the deadline", "No goods waiting in port for a document")]

slide(f"""
{title("Business gets fast release, lower costs and certainty")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 28px">
{"".join(value_card(*v) for v in BIZ6)}
</div>
{band(B + "The importer pays only for its own shipments:</b> SAR 130 to check a shipment, and SAR 300 for the declaration Sila files.", OK, OK_SOFT, y=880)}
""", src="ZATCA: clearance within two hours, advance submission at the seaports (2025); customs committees: GSTC, decisions of 2025; broker prices: open price guides (msct.sa, KDL, 2025–26); SABER (SASO), SFDA.")

# ================================================================================================= one environment
P.SENDS = [("package", "Supplier abroad", "Invoice, packing list, certificate of origin attested by its chamber"),
           ("ship", "Carrier or forwarder", "Bill of lading, air waybill or CMR; the delivery order"),
           ("landmark", "Bank", "The letter of credit; under a collection, presents the documents"),
           ("building-complex", "Importer", "Order, tariff codes, SABER and SFDA approvals, its broker&#39;s appointment")]
P.USES = [("file-check", "Customs broker", "Prepares the declaration from checked documents before arrival"),
          ("shield-check", "ZATCA", "Sees the shipment and its risk signs before arrival; decides in FASAH"),
          ("flask-conical", "SASO and the SFDA", "See the documents of regulated goods; plan control in advance"),
          ("landmark", "Bank", "Examines the documents under a credit or a collection; the decision is the bank&#39;s"),
          ("building-complex", "Importer", "Sees where each document is and what is missing")]
SYNERGY = [("file-check", "One set per shipment", "The declaration, the bank&#39;s examination and customs&#39; control rest on the same data."),
           ("globe", "Any mode, any country", "By sea, air, road and rail, from any country."),
           ("banknote", "Any terms of payment", "Advance, open account, collection, credit; the bank joins when it is part of the deal.")]

slide(f"""
{title("Every party to the deal works in one environment")}
{P.ecosystem()}
<div style="position:absolute;left:120px;top:832px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:22px 26px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{item(i, h, t, SEA, "#fff", 44, 20, 17)}</div>' for i, h, t in SYNERGY)}
</div>
""", src="The Sila platform in service, October 2026: end-to-end deals by sea (credit and collection), air and road; requests for documents by link, release on consent, the declaration sheet and the bank&#39;s set.")

# ================================================================================================= checks
CHECK3 = [("copy", "Documents against each other", ["Weight, packages and value in the invoice, packing list and transport document",
                                                   "Parties, ports and dates across every document of the shipment", "Amount, dates and documents against the terms of the credit"]),
          ("book-open", "Requirements for the goods", ["Tariff code, duty rate, bans and SABER or SFDA requirements for each line",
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
        ("scan-search", "AI reads the documents", "It turns them into data and finds what doesn&#39;t match; the sender confirms anything uncertain."),
        ("scale", "Rules written from the law", "The same documents give the same result; customs sees the result and the rule behind it."),
        ("refresh-cw", "Rules kept current", "Changes to the law and the tariff are tracked every week and become a new version of the rule.")]) + '</div>')}
{at(120, 800, 1680, f'<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:20px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{ic("circle-check", 30, OK)}'
    f'<p style="font-size:21px;color:{NAVY}">The sender sees the difference at once and sends a corrected document before the goods arrive; whoever had the earlier version sees what changed.</p></div>')}
""", src="Sila&#39;s rules core: checks on the tariff, value, origin and the export declaration (research 15, 18 §7–9, 25); for Saudi Arabia, the Integrated Customs Tariff, SABER and SFDA requirements and GCC and GAFTA origin rules.")

# ================================================================================================= records
PROOF = [("shield-check", "For customs", "By a document&#39;s number or the copy received: who sent it, and whether it has changed since."),
         ("gavel", "For banks and courts", "The record shows who signed what, and when; electronic signatures as the Electronic Transactions Law provides."),
         ("user-check", "For every party", "Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.")]

slide(f"""
{title("Customs, banks and courts can rely on Sila&#39;s records")}
{P.chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:290px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:19px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 850, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.</p>')}
""", src="The Sila platform: evidence ledger, Merkle batches and their sealing, open verification, signatures and daily sanctions screening (docs/build/STATUS.md; ADR 0009, 0011, 0013); Saudi Electronic Transactions Law.")

# ================================================================================================= weeks at sea
WITH_BEFORE = [("list-checks", "Requirements known at order", "Bans, restrictions and approvals for each tariff code are known before shipment."),
               ("send", "Documents from each party", "The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives."),
               ("undo-2", "Errors fixed by their sender", "It sees the difference at once and sends a corrected document.")]
WITH_AT_SEA = [("shield-check", "ZATCA sees the shipment", "Documents, checks and risk signs; decisions in FASAH."),
               ("flask-conical", "The agencies plan control", "Inspection or sampling set while the goods are at sea."),
               ("landmark", "The bank works from the same set", "Examination under a credit, presentation under a collection."),
               ("file-search", "What is missing is asked for early", "A certificate not in the file is sent by the supplier before arrival.")]
WITH_ARRIVAL = [("file-text", "The declaration is ready", "The broker prepares it from checked documents, with no keying, and files it in advance."),
                ("badge-check", "ZATCA decides", "Every requirement is met before arrival, so clearance takes two hours; the decision stays with customs.")]

slide(f"""
{title("With Sila, the weeks at sea become working time")}
{P.journey_axis(sea_label="At sea: every party is already at work", sea_color=SEA)}
{journey_col(P.JX[0], P.JX[1] - 20, "Before shipment", WITH_BEFORE, OK, OK_SOFT)}
{journey_col(P.JX[1] + 20, P.JX[2] - 20, "At sea", WITH_AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(P.JX[2] + 20, P.JX[3], "On arrival", WITH_ARRIVAL, OK, OK_SOFT)}
{journey_band("globe", "In Egypt a shipment whose documents were filed before loading can take the green lane with immediate release. Time to release fell from 16–29 days to 3–9, the national single window&#39;s operator reported in WCO News.", OK, OK_SOFT)}
""", src="The Sila platform: the shipment, its checks, and the desks of customs, the agencies and banks; Egypt: CargoX ACI help centre (note 04); WCO News 99 (2022).")

# ================================================================================================= BUSINESS MODEL
divider("Business model", "Two fees, paid by the importer for its own shipments: the check and the declaration",
        ["Egypt: the price and the value of documents before arrival", "Competitors and adjacent systems", "Revenue, prices and forecast"])

# ================================================================================================= Egypt
EG_SA = [("Egypt, sea freight: paid filings a year, under the law", 425, "≈ 425k", NAVY, FAINT),
         ("Saudi Arabia: shipments in Sila in 2030, 8% by importers&#39; choice", 494.4, "≈ 494k", SEA, SEA),
         ("Saudi Arabia, every mode: import declarations a year", 6180, "6.18m", NAVY, FAINT)]
eg_bars = "".join(f'<div style="margin-top:{24 if k else 30}px"><div style="font-size:19px;color:{BODY}">{lab}</div><div class="row" style="align-items:center;gap:18px;margin-top:8px">'
                  f'<div style="width:{max(v / 6180 * 560, 40):.0f}px;height:46px;border-radius:10px;background:{c}"></div><span style="font-size:24px;font-weight:600;color:{tc}">{t}</span></div></div>'
                  for k, (lab, v, t, tc, c) in enumerate(EG_SA))
EG_WORKED = ["In Egypt a law requires every sea shipment&#39;s documents to go through an approved channel before loading; the foreign exporter pays.",
             "In Saudi Arabia nothing is mandatory: importers choose Sila for their own shipments and pay in riyals.",
             "Egypt&#39;s channel is linked to NAFEZA, its national single window; in Saudi Arabia ZATCA sees the shipments in Sila with no change to FASAH."]

slide(f"""
{title("Egypt shows what documents before arrival are worth")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Oct 2021", "Filing before loading mandatory", "Sea; air from 1 January 2026", 48)}
 {stat("≈ 425k", "Paid sea filings a year", "Estimate from CargoX&#39;s reporting", 48)}
 {stat("USD 31–35", "CargoX&#39;s share of each filing", "Of USD 160–175 paid for a filing", 48)}
 {stat("16–29 → 3–9", "Days to release", "WCO News; customs revenue +13%", 48)}
</div>
{at(120, 470, 980, f'<div class="card" style="padding:30px 38px;height:470px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">Egypt and Saudi Arabia: the scale</div>{eg_bars}'
    f'<p style="font-size:18px;line-height:1.45;color:{NAVY};margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">At 8% of Saudi import declarations in 2030, Sila carries about as many shipments as Egypt&#39;s law brings CargoX.</p></div>')}
{at(1140, 470, 660, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column"><div style="font-size:25px;font-weight:600;color:#fff">What differs in Saudi Arabia</div>'
    + "".join(f'<p style="font-size:19px;line-height:1.45;color:#dbe7f6;margin-top:{20 if k == 0 else 14}px">{t}</p>' for k, t in enumerate(EG_WORKED))
    + f'<p style="font-size:19px;line-height:1.45;color:#fff;font-weight:500;margin-top:auto;padding-top:20px;border-top:1px solid {RULE_DARK}">Sila&#39;s check, SAR 130, equals CargoX&#39;s share of one filing; Sila grows only as fast as importers choose it.</p></div>')}
""", src="CargoX ACI, price list and help centre (note 04 §4); WCO News 99 (2022); Saudi import declarations: ZATCA annual report 2025; shipments in Sila: the slide &#8220;Revenue forecast&#8221;. " + USD)

# ================================================================================================= competitors
# one idea: nobody in Saudi Arabia today delivers the deal's documents to customs from the parties to it, before the goods
# arrive; each system covers a part, and Sila works alongside them
COMP = [("ZATCA and FASAH", "The single window: the declaration and uploaded documents, linked to 26 agencies; run by Tabadul, part of Elm",
         "Receives documents from the declarant, not from the parties that issued them"),
        ("LOGISTI", "Transport and logistics services, with the Ports Community System (Ministry of Transport and Logistic Services)",
         "Carries the transport and port steps, not the deal&#39;s commercial documents"),
        ("SABER and the SFDA", "Product registration and conformity, and shipment certificates for regulated goods",
         "Each covers its own approval, not the shipment&#39;s whole set"),
        ("Customs brokers", "4,230 clearance licences; SAR 300–800 a declaration by open price guides",
         "Work from copies the client sends; no checked data before arrival"),
        ("Trade document platforms", "Banks&#39; portals for credits and guarantees; CargoX, the mandatory channel in Egypt; international eBL platforms",
         "Each covers one instrument or one market; none is linked to Saudi customs")]


def comp_table(x=120, y=196, w=1680):
    grid = "display:grid;grid-template-columns:330px 1fr 520px;gap:40px;align-items:center"
    head = (f'<div style="{grid};padding:16px 32px 14px;font-size:16.5px;font-weight:600;color:{MUTED};background:{SEA_SOFT}">'
            '<div>Who</div><div>What it does</div><div>Where it stops</div></div>')
    rows = "".join(f'<div style="{grid};padding:17px 32px;border-top:1px solid {LINE}">'
                   f'<div style="font-size:20px;font-weight:600;color:{NAVY}">{who}</div>'
                   f'<p style="font-size:18px;line-height:1.4;color:{BODY}">{has}</p>'
                   f'<p style="font-size:18px;line-height:1.4;color:{NAVY};font-weight:500">{lacks}</p></div>'
                   for who, has, lacks in COMP)
    return at(x, y, w, f'<div class="card" style="padding:0;overflow:hidden">{head}{rows}</div>')


slide(f"""
{title("No system connects the parties to a deal with the state")}
{comp_table()}
{at(120, 752, 1680, f'<div class="card dark" style="padding:28px 36px;display:grid;grid-template-columns:330px 1fr;gap:40px;align-items:center">'
    f'<div style="font-size:24px;font-weight:600;color:#fff">Sila&#39;s position</div>'
    f'<p style="font-size:19.5px;line-height:1.5;color:{PALE}">In Sila a shipment&#39;s documents come from the supplier, carrier and bank and are checked before the goods arrive; customs sees the result, and the declaration is prepared from checked data. Sila does not replace FASAH, LOGISTI, SABER or the brokers&#39; software: it hands them checked documents and data.</p></div>')}
""", src="ZATCA and the WCO (FASAH, Tabadul); Ministry of Transport and Logistic Services (LOGISTI 2, LEAP 2024); SASO (SABER); brokers: ZATCA (Argaam, 2022) and open price guides; Al Rajhi Bank and Tabadul (electronic guarantees); CargoX (research 09 §8.3); research/notes/16 §9.")

# ================================================================================================= revenue streams
# the forecast's own numbers (research/models/saudi-financials/plan.py), SAR m
STREAMS = [("Pre-arrival check", "The importer, on each shipment it brings to Sila", "SAR 130 a shipment", "2% in 2027, 8% in 2030, 15.5% in 2035", (16.068, 64.272, 124.527)),
           ("Declarations", "The importer, for the declaration Sila files", "SAR 300 a declaration", "The same shipments", (37.08, 148.32, 287.37))]
SHOW = ("2027", "2030", "2035")


def stream_rows(x0=120, y0=200):
    grid = "display:grid;grid-template-columns:470px 290px 400px 1fr;gap:34px;align-items:center"
    yrs = lambda vals, strong=False: '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center">' + "".join(
        f'<div style="font-size:{24 if strong else 22}px;font-weight:600;color:{NAVY if strong else SEA}">{v:,.0f}</div>' for v in vals) + '</div>'
    head = (f'<div style="{grid};font-size:17px;font-weight:600;color:{MUTED};padding-bottom:12px;border-bottom:2px solid {LINE}">'
            '<div>Stream and who pays</div><div>Price</div><div>Share of import declarations</div>'
            '<div><div style="text-align:center">Sila&#39;s revenue, SAR m</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;margin-top:4px">'
            + "".join(f'<div>{y}</div>' for y in SHOW) + '</div></div></div>')
    rows = "".join(f'<div style="{grid};height:118px;border-bottom:1px solid {LINE}">'
                   f'<div><div style="font-size:23px;font-weight:600;color:{NAVY}">{name}</div><p style="font-size:18px;color:{BODY};margin-top:4px">{who}</p></div>'
                   f'<div style="font-size:21px;font-weight:600;color:{NAVY}">{price}</div>'
                   f'<p style="font-size:19px;line-height:1.4;color:{BODY}">{share}</p>{yrs(vals)}</div>' for name, who, price, share, vals in STREAMS)
    total = (f'<div style="{grid};height:74px"><div style="font-size:21px;font-weight:600;color:{NAVY}">Total</div><div></div><div></div>'
             + yrs([sum(v[i] for *_, v in STREAMS) for i in range(3)], True) + '</div>')
    return at(x0, y0, 1680, head + rows + total)


slide(f"""
{title("Both fees grow with the importers who choose Sila")}
{stream_rows()}
{at(120, 600, 1680, f'<div style="border-radius:14px;background:#fff;border:1px solid {CARD_LINE};display:flex;align-items:center;gap:16px;padding:18px 26px">'
    f'{ic("chart-no-axes-column", 26, SEA)}<span style="font-size:19px;line-height:1.45;color:{NAVY}"><b style="font-weight:600">What grows.</b> Nothing is mandatory, and companies may file their own declarations: revenue grows only with the share of import declarations whose importers choose Sila, 2% in 2027 and 15.5% in 2035. Each shipment pays SAR 430: SAR 130 for the check and SAR 300 for the declaration, the market&#39;s lowest price. The whole filing market: 6.18m × SAR 300–800 = SAR 1.9–4.9bn a year.</span></div>')}
{at(120, 740, 1680, f'<div class="card" style="padding:22px 30px;display:flex;align-items:center;gap:22px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{bubble("ban", 50, SEA, "#fff")}'
    f'<div><div style="font-size:21px;font-weight:600;color:{NAVY}">What Sila doesn&#39;t charge</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:4px">Storage, port and terminal charges, demurrage and customs duties stay with the warehouses, terminals, lines and the state. Sila works with their documents but collects none of these charges.</p></div></div>')}
""", src="Model: research/models/saudi-financials/plan.py; import declarations: 6.18m in 2025 (ZATCA annual report 2025); broker prices SAR 300–800 (open price guides, 2025–26).")

# ================================================================================================= prices
PRICE3 = [("From 2027", "Pre-arrival check", ["SAR 130 for each shipment the importer brings to Sila", "One rate for every shipment, any mode and any origin"],
           "Who pays", ["The importer, in riyals", "In Egypt the exporter pays; SAR 130 equals CargoX&#39;s share of one filing"]),
          ("From 2027", "Declarations", ["SAR 300 a declaration", "The bottom of today&#39;s open prices: SAR 300–800", "Filed by Sila&#39;s Saudi company, licensed by ZATCA as a customs broker"],
           "Who pays", ["The importer, for the declaration Sila files", "The data is already checked: nothing keyed in from scans"]),
          ("For these fees", "What the importer gets", ["Fewer requests for documents from customs and the agencies", "Fewer duty claims and disputes after release"],
           "And", ["Differences fixed before the goods arrive", "The declaration ready before arrival"])]


def price_cards(x0=120, y0=230, h=540, gap=32):
    w = (1680 - gap * 2) / 3
    out = []
    for i, (when, name, lines, ref, refs) in enumerate(PRICE3):
        last = i == 2
        fg, sub, rule, lab = ("#fff", "#dbe7f6", RULE_DARK, PALE) if last else (NAVY, BODY, LINE, MUTED)
        out.append(at(round(x0 + i * (w + gap)), y0, round(w),
                      f'<div class="card{" dark" if last else ""}" style="height:{h}px;padding:32px 32px;display:flex;flex-direction:column">'
                      f'<div style="font-size:18px;font-weight:600;color:{PALE if last else SEA}">{when}</div>'
                      f'<div style="font-size:30px;font-weight:600;color:{fg};margin-top:8px">{name}</div>'
                      + "".join(tick(t, PALE if last else OK, 20, sub, 18) for t in lines)
                      + f'<div style="margin-top:auto;padding-top:20px;border-top:1px solid {rule}"><div style="font-size:17px;font-weight:600;color:{lab}">{ref}</div>'
                      + "".join(f'<p style="font-size:19px;line-height:1.4;color:{fg};margin-top:8px">{r}</p>' for r in refs) + '</div></div>'))
    return "".join(out)


slide(f"""
{title("The importer pays for the check and the declaration; the budget pays nothing")}
{price_cards()}
""", src="Egypt: CargoX, price list and help centre (note 04 §4); broker prices: open price guides (msct.sa, KDL, 2025–26).")

# ================================================================================================= revenue forecast
# research/models/saudi-financials/plan.py prints these (SAR m, 2026 prices, revenue only): volume x share x price
YEARS = list(range(2027, 2036))
DECLS = 6.18  # m import declarations a year (ZATCA, 2025)
DECLARED = [.02, .04, .06, .08, .11, .125, .135, .145, .155]  # half the Russian plan's declaration shares (owner, 22 Nov)
FILED = DECLARED  # nothing is mandatory (owner, 22 Nov): only the shipments Sila declares are counted, each pays both fees
FILING_R = [DECLS * s * 130 for s in FILED]        # SAR m
DECL_R = [DECLS * s * 300 for s in DECLARED]
TOTAL_R = [a + b_ for a, b_ in zip(FILING_R, DECL_R)]
assert abs(TOTAL_R[3] - 212.592) < 1e-6 and abs(TOTAL_R[-1] - 411.897) < 1e-6 and abs(sum(TOTAL_R) - 2311.938) < 1e-6
f0 = lambda v: f"{v:,.0f}"
pc = lambda v: f"{v * 100:g}%"


def formula(head, terms, note):
    """one stream's calculation: its terms with × between them, then what it uses"""
    cells = "".join((f'<span style="font-size:22px;color:{SEA};font-weight:600;padding:0 10px">×</span>' if k else "")
                    + f'<span style="display:inline-block;background:#fff;border:1px solid {CARD_LINE};border-radius:10px;padding:8px 14px"><b style="font-size:20px;color:{NAVY};font-weight:600">{a}</b>'
                      f'<span style="display:block;font-size:14.5px;color:{MUTED};margin-top:2px">{b_}</span></span>' for k, (a, b_) in enumerate(terms))
    return (f'<div class="card" style="padding:22px 26px;height:206px;display:flex;flex-direction:column;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">'
            f'<div style="font-size:21px;font-weight:600;color:{NAVY}">{head}</div><div class="row" style="align-items:center;flex-wrap:wrap;margin-top:12px">{cells}</div>'
            f'<p style="font-size:16.5px;line-height:1.4;color:{BODY};margin-top:auto">{note}</p></div>')


def plan_table(x=120, y=430, lab=330, bh=150):
    cw = (1680 - lab) / len(YEARS)
    grid = f"display:grid;grid-template-columns:{lab}px repeat({len(YEARS)},{cw:.1f}px);align-items:center"
    row = lambda name, cells, strong=False: (
        f'<div style="{grid};height:46px;border-top:{2 if strong else 1}px solid {LINE if not strong else NAVY}">'
        f'<div style="font-size:{18 if strong else 17}px;font-weight:{600 if strong else 500};color:{NAVY}">{name}</div>'
        + "".join(f'<div style="text-align:center;font-size:{19 if strong else 17.5}px;font-weight:{600 if strong else 400};color:{NAVY if strong else BODY}">{c}</div>' for c in cells) + '</div>')
    vmax = max(TOTAL_R)
    bars = (f'<div style="{grid};align-items:end;height:{bh + 40}px">'
            f'<div style="font-size:16px;color:{MUTED};align-self:end;padding-bottom:6px">Revenue, SAR m a year</div>'
            + "".join(f'<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">'
                      f'<div style="width:46px;display:flex;flex-direction:column-reverse">'
                      f'<div style="height:{a / vmax * bh:.0f}px;background:#5481c2"></div><div style="height:{b_ / vmax * bh:.0f}px;background:{SEA};border-radius:4px 4px 0 0"></div></div></div>'
                      for a, b_ in zip(FILING_R, DECL_R)) + '</div>')
    head = f'<div style="{grid};height:34px"><div></div>' + "".join(f'<div style="text-align:center;font-size:17px;font-weight:600;color:{MUTED}">{yr}</div>' for yr in YEARS) + '</div>'
    swatch = lambda c: f'<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:{c};margin-right:8px;vertical-align:-1px"></span>'
    body = (bars + head
            + row("Share of declarations in Sila", [pc(s) for s in FILED])
            + row(swatch("#5481c2") + "Check fee", [f0(v) for v in FILING_R])
            + row(swatch(SEA) + "Declarations", [f0(v) for v in DECL_R])
            + row("Total, SAR m", [f0(v) for v in TOTAL_R], strong=True))
    return at(x, y, 1680, body)


slide(f"""
{title("Revenue forecast: SAR 213m in 2030, SAR 412m in 2035")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{formula("Pre-arrival check", [("6.18m", "import declarations a year"), ("share", "whose importers choose Sila"), ("SAR 130", "a shipment")],
         "Nothing is mandatory: 2% of import declarations in 2027, 8% in 2030, 15.5% in 2035.")}
{formula("Declarations", [("6.18m", "import declarations a year"), ("the same share", "filed by Sila"), ("SAR 300", "a declaration")],
         "Only the shipments Sila declares are counted; importers who pay only for the check are not.")}
</div>
{plan_table()}
{at(120, 942, 1680, f'<p style="font-size:16px;line-height:1.5;color:{BODY}">Revenue before costs, in 2026 prices, with import declarations held at 2025&#39;s level; SAR {f0(sum(TOTAL_R))}m over 2027–2035 (about USD {sum(TOTAL_R) / 3.75 / 1000:.1f}bn). Revenue from banks and from other countries&#39; imports is not included.</p>')}
""", src="Model: research/models/saudi-financials/plan.py; volumes and prices: research/notes/16_ext_saudi_market.md. " + USD)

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


def html(title="Sila business plan for Saudi Arabia"):
    out = []
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = (f'<div class="hero" style="background:linear-gradient(135deg, #ffffff 0%, {SEA_SOFT} 100%)"></div>' if hero == "light"
                else f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else "")
        foot = "" if hero else f'<div class="foot"><span>{"Source: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{light(body)}{foot}</section>')
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f"<style>{P.CSS}{EMPH}</style></head><body>" + "\n".join(out) + f"<script>{P.TYPESET}</script></body></html>")


if __name__ == "__main__":
    with open(os.path.join(HERE, "plan-sa.html"), "w", encoding="utf-8") as f:
        f.write(html())
    print(len(SLIDES), "slides")
