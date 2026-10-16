"""Sila for government: what Sila gives customs, the authorities that approve imports, and the state.

A deck to be passed around inside government, so each slide stands on its own: its point in the title, one visual, short
lines. It claims only what the platform does today (research 06, 18, 20, 22, 25 and the platform as deployed) and cites
primary sources: laws, regulations and official statistics. It complements the systems government runs: decisions stay
in MicroClear and in each authority's own system. No market strategy, no fees, no rivals.

The design, helpers and Arabic pipeline are the business plan's (build_plan.py); slides the two decks share keep the same
words, so their Arabic is the plan's. The rest of the Arabic is in gov_ar.py.

    python3 build_gov.py && NODE_PATH=$(npm root -g) DECK=gov node render.js --previews
    DECK_LANG=ar python3 build_gov.py && NODE_PATH=$(npm root -g) DECK=gov-ar node render.js --previews
"""
import os

import build_plan as P
from build_plan import (AR, NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE,
                        RULE_DARK, IMG, at, ic, title, bubble, item, tick, svg, mix, ARROW_DEFS)

SLIDES = []
BOLD = '<b style="font-weight:600">'


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def plan_slide(head):
    """a business plan slide as it is, found by its title"""
    for body, src, hero in P.SLIDES:
        if f'<div class="h1">{head}</div>' in body:
            return body
    raise SystemExit(f"no plan slide titled {head!r}")


def place(x, y, w, inner):
    """a block that stays where the picture leaves room, in Arabic too (the picture isn't mirrored)"""
    return at(1920 - x - w if AR else x, y, w, inner)


def divider(hero, x, head, line, points):
    """a section's opening: the Blender picture, the section's name, its promise and what it holds"""
    rows = "".join(f'<div class="row" style="align-items:center;gap:16px;margin-top:18px">{bubble(i, 48, SEA, "#ffffff")}'
                   f'<span style="font-size:23px;font-weight:500;color:{NAVY}">{t}</span></div>' for i, t in points)
    slide(place(x, 300, 1800 - x if x > 900 else 860, f'<div style="font-size:76px;font-weight:600;line-height:1.08;color:{NAVY}">{head}</div>'
                             f'<p style="margin-top:26px;font-size:30px;line-height:1.35;color:{INK}">{line}</p>'
                             f'<div style="margin-top:40px">{rows}</div>'), hero=hero)


def shot(name, x, y, w, ratio, caption=""):
    """a screen from the platform as it runs (in Arabic, the same screen taken in Arabic)"""
    src = name.replace(".jpg", "-ar.jpg") if AR else name
    cap = f'<p style="font-size:17px;line-height:1.4;color:{MUTED};margin-top:14px">{caption}</p>' if caption else ""
    return at(x, y, w, f'<img src="{IMG}/{src}" style="display:block;width:{w}px;height:{round(w / ratio)}px;border-radius:14px;'
                       f'border:1px solid {CARD_LINE}" alt="">{cap}')


def card(icon, head, text, h=None, pad="30px 32px"):
    return (f'<div class="card" style="padding:{pad};{f"height:{h}px;" if h else ""}display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:16px">{bubble(icon, 52)}<div class="h3" style="font-size:23px">{head}</div></div>'
            f'<p style="font-size:19px;line-height:1.5;color:{BODY};margin-top:16px">{text}</p></div>')


def band(icon, text, color=SEA, bg=SEA_SOFT, y=None, x=120, w=1680):
    inner = (f'<div style="min-height:70px;border-radius:14px;background:{bg};border:1px solid {mix(color, .22, bg)};display:flex;'
             f'align-items:center;gap:16px;padding:16px 26px">{ic(icon, 26, color)}<span style="font-size:20px;line-height:1.45;color:{NAVY}">{text}</span></div>')
    return at(x, y, w, inner) if y is not None else inner


# ================================================================================================= 1 cover
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Sila for government</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every import, checked before it arrives</p>'
              f'<p style="margin-top:14px;font-size:27px;line-height:1.45;color:{INK};max-width:860px">Customs and the authorities that approve imports see each shipment&#39;s documents, checked at their source, before the goods land.</p>')
slide(f"""
{at(880, 64, 920, COVER_TEXT) if AR else at(120, 64, 1100, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 in one page
# The deck in one slide: what Sila is, the ecosystem around each import, what it solves for government, and the three
# sections that follow (customs, the approving authorities, government as a whole)
OVERVIEW = [("Sila is a trade and customs platform.",
             "Everyone around an import works in one file per shipment: the importer, the supplier abroad, forwarders and carriers, "
             "shipping agents, the customs broker and the banks. Each sends its own documents once, and fixed rules check each one "
             "against the others, Kuwait&#39;s tariff and the law as it comes in."),
            ("Today, government sees an import after it lands.",
             "The sea manifest is due 36 hours after the ship arrives, and the approving authorities see a shipment only when its "
             "declaration reaches them. KD 240m of duty a year is assessed on scans nobody verified at their source."),
            ("With Sila, the weeks at sea become working time.",
             "Customs and the authorities see each file before the goods arrive, already checked: risks ranked with the duty at "
             "stake, inspections and lab tests planned, problems fixed at origin."),
            ("On government&#39;s terms.",
             "Free for government, with nothing to install or integrate. Every decision stays in MicroClear and in each authority&#39;s "
             "own system; Sila carries the request and records the decision with its reference.")]
TRADE6 = [("building-complex", "Importer"), ("package", "Supplier abroad"), ("ship", "Forwarder or carrier"),
          ("anchor", "Shipping agent"), ("file-check", "Customs broker"), ("landmark", "Banks")]
GOV2 = [("shield-check", "Customs"), ("flask-conical", "The approving authorities")]
SECTIONS3 = [("shield-check", "For customs", "Every arriving import at the post, ranked, with the duty at stake"),
             ("flask-conical", "For the approving authorities", "Their own shipments before arrival, the plan set at sea"),
             ("landmark", "For government as a whole", "Duty protected, verified companies, every document provable")]


def down():
    """an arrow down the page (the same in Arabic)"""
    return (f'<svg width="28" height="34" viewBox="0 0 28 34" style="display:block;margin:12px auto"><path d="M14 2 V30 M5 21 L14 30 L23 21" '
            f'fill="none" stroke="{SEA}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def chip(icon, name, dark=False):
    return (f'<div style="height:62px;border-radius:12px;padding:0 16px;display:flex;align-items:center;gap:12px;'
            f'{f"background:{NAVY};" if dark else f"background:#fff;border:1px solid {CARD_LINE};"}">'
            f'{bubble(icon, 38, PALE if dark else SEA, mix("#ffffff", .1, NAVY) if dark else SEA_SOFT)}'
            f'<span style="font-size:18px;font-weight:600;line-height:1.25;color:{"#fff" if dark else NAVY}">{name}</span></div>')


def ecosystem_card():
    label = lambda t: f'<div style="font-size:17px;font-weight:600;color:{MUTED};margin-bottom:12px">{t}</div>'
    return (f'<div class="card" style="padding:28px 30px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">'
            + label("Sent once, by its source")
            + f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">{"".join(chip(i, n) for i, n in TRADE6)}</div>'
            + down()
            + f'<div class="card dark" style="padding:22px 26px;text-align:center"><div style="font-size:26px;font-weight:600;color:#fff">One file per shipment</div>'
              f'<p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:8px">Each document checked as it comes in</p></div>'
            + down()
            + label("Before the goods arrive")
            + f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">{"".join(chip(i, n) for i, n in GOV2)}</div></div>')


slide(f"""
{title("Every import checked, and in government&#39;s hands before it arrives")}
{at(120, 196, 860, '<div class="txt">' + "".join(f'<p>{BOLD}{h}</b> {t}</p>' for h, t in OVERVIEW) + '</div>')}
{at(1040, 196, 760, ecosystem_card())}
<div style="position:absolute;left:120px;top:808px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:24px 28px">{item(i, h, t, SEA, SEA_SOFT, 50, 22, 18)}</div>' for i, h, t in SECTIONS3)}
</div>
""", src="GCC Common Customs Law Art. 30(e); Cabinet Resolution 73/2015 (the single window); customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); the Sila platform as deployed, October 2026.")


def pairs(head, rows, band_icon, band_text, src, band_color=OK, band_bg=OK_SOFT):
    """a party's import today, row by row, beside what it has with Sila"""
    out = [title(head),
           at(120, 192, 810, f'<div class="row" style="align-items:center;gap:12px">{ic("hourglass", 26, BAD)}<span style="font-size:22px;font-weight:600;color:{BAD}">Today</span></div>'),
           at(990, 192, 810, f'<div class="row" style="align-items:center;gap:12px">{ic("circle-check", 26, OK)}<span style="font-size:22px;font-weight:600;color:{OK}">With Sila</span></div>')]
    y0, rh, gap = 244, 132, 16
    for k, ((i1, h1, l1), (i2, h2, l2)) in enumerate(rows):
        y = y0 + k * (rh + gap)
        out.append(at(120, y, 810, f'<div class="card" style="height:{rh}px;padding:0 28px;display:flex;align-items:center">{item(i1, h1, l1, BAD, BAD_SOFT, 50, 21, 18)}</div>'))
        out.append(at(945, y + rh // 2 - 15, 30, ic("arrow-right", 30, SEA, 2.2)))
        out.append(at(990, y, 810, f'<div class="card" style="height:{rh}px;padding:0 28px;display:flex;align-items:center;border-color:{mix(OK, .3, "#ffffff")}">{item(i2, h2, l2, OK, OK_SOFT, 50, 21, 18)}</div>'))
    out.append(band(band_icon, band_text, band_color, band_bg, y=y0 + len(rows) * (rh + gap) + 14))
    slide("\n".join(out), src=src)


# ================================================================================================= customs
divider("hero-shield-right.jpg", 120, "For customs", "Every arriving import, checked and ranked before it lands",
        [("list-checks", "The pre-arrival desk at every post"), ("coins", "Value and origin, with the duty at stake"),
         ("qr-code", "Tools for every officer"), ("server", "Beside MicroClear, not instead of it")])

pairs("Customs sees each import before it lands, already checked", [
    (("ship", "36 hours after the ship arrives", "The sea manifest is due then; no rule asks for sea or air data before."),
     ("eye", "From the day the file opens", "The post sees each import with its arrival date, and its documents as they come in.")),
    (("copy", "Scans, unchecked at their source", "The broker retypes them into MicroClear; a forged certificate looks genuine."),
     ("shield-check", "Checked against their source", "Every document checked against the others, the tariff and the law, from the party that issued it.")),
    (("coins", "Duty assessed on those scans", "KD 240m a year; a duty-free claim is taken on its certificate&#39;s face."),
     ("scale", "The duty at stake, in dinars", "Undervaluation and false origin claims priced before arrival, on each file and in the monthly brief.")),
    (("hourglass", "Problems found while the goods wait", "A missing or wrong certificate is fetched from abroad; demurrage runs from day 6."),
     ("undo-2", "Fixed at origin", "Errors go back to their sender before the goods leave; the declaration is ready on arrival."))],
    "globe", "In Egypt, once documents came before the goods, release fell from 16–29 days to 3–9, its single-window operator reported in WCO News.",
    "GCC Common Customs Law Art. 30(e) (the manifest within 36 hours of the ship entering port); customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); Maersk Kuwait import tariff; Egypt: WCO News 99 (2022); the customs desk as deployed.")

DESK = [("eye", "Before the goods land", "A file shared with customs reaches the post as it opens, with its arrival date and its documents as they come in."),
        ("list-ordered", "Ranked by what needs attention", "Files with problems come first, each with the reason and the duty at stake."),
        ("scale", "Signals, not decisions", "Each signal names what was found and the rule behind it; the officer decides."),
        ("users", "Every post, every officer", "Every officer sees every file; the list opens on their own post."),
        ("circle-check", "Reviewed, or asked", "One press marks a file reviewed before arrival, or asks the trader for a document.")]

slide(f"""
{title("Every arriving import at the post, ranked by what needs attention")}
{shot("screen-customs-desk.jpg", 120, 200, 1060, 2311 / 1274, "The pre-arrival desk: a reused invoice, a duty-free claim that fails, weights that disagree")}
{at(1240, 204, 560, "".join(f'<div style="margin-bottom:{0 if k == len(DESK) - 1 else 26}px">{item(a, b, c, size=50, hs=23, ls=19)}</div>' for k, (a, b, c) in enumerate(DESK)))}
""", src="The Sila platform as it runs, on its sample files (15 Oct 2026): the customs desk.")

slide(plan_slide("Each document is checked against the others and the law").replace(P.tick("A credit's amounts, dates and the documents it calls for", OK, 20, BODY, 22), ""),
      src="Kuwait&#39;s customs tariff; the GCC Common Customs Law and Unified Economic Agreement; UN Comtrade; the rules core of the Sila platform as deployed.")

VALUE3 = [("scale", "Value against Kuwait&#39;s own imports",
           "Each invoice line is compared with what Kuwait pays for the same product from the same country, in its own trade statistics.",
           "Under 70%: worth a check. Under half: look closely."),
          ("file-search", "Value against the export declaration",
           "Where the exporter&#39;s export declaration is on file, each product&#39;s quantity and value are compared with the invoice. Customs can ask for it from the file.",
           "An invoice under 95% of the export value is flagged."),
          ("badge-check", "Duty-free origin, backed or not",
           "GCC and Arab goods enter free only on a genuine certificate: the right form, from that country, naming a producer registered there to make goods, not in a free zone.",
           "A claim that fails shows the duty it would waive.")]

slide(f"""
{title("Undervaluation and false origin claims, priced in dinars before arrival")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">
{"".join(f'<div class="card" style="padding:34px 34px 30px;height:500px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:26px;margin-top:22px">{h}</div>'
         f'<p style="font-size:21px;line-height:1.5;color:{BODY};margin-top:12px">{t}</p>'
         f'<p style="font-size:20px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:18px;border-top:1px solid {LINE}">{r}</p></div>' for i, h, t, r in VALUE3)}
</div>
{at(120, 740, 1680, f'<div class="card dark" style="padding:30px 38px;display:grid;grid-template-columns:1fr 1fr;gap:44px">'
    f'<div class="row" style="gap:18px;align-items:flex-start">{ic("coins", 32, PALE)}<div><div style="font-size:22px;font-weight:600;color:#fff">The duty at stake</div>'
    f'<p style="font-size:18.5px;line-height:1.45;color:{PALE};margin-top:6px">The gap, times the quantity, times the line&#39;s duty rate: on each file, on the desk&#39;s total and in the monthly brief.</p></div></div>'
    f'<div class="row" style="gap:18px;align-items:flex-start">{ic("scale", 32, PALE)}<div><div style="font-size:22px;font-weight:600;color:#fff">A pointer, never a customs value</div>'
    f'<p style="font-size:18.5px;line-height:1.45;color:{PALE};margin-top:6px">The transaction value stays the basis, as the WTO Valuation Agreement sets it; the officer decides, and traders never see the benchmark.</p></div></div></div>')}
""", src="UN Comtrade, Kuwait&#39;s imports (CIF) by product and partner, 2023–2024; GCC Common Customs Law (Law 10/2003) Art. 1(32), 15, 85 and 88; GCC Unified Economic Agreement; GAFTA rules of origin; WTO Customs Valuation Agreement.")

TOOLS = [("qr-code", "Scan to verify", "Scan a document&#39;s QR code: who issued it, and whether it has changed since."),
         ("search", "Look up any shipment", "By declaration, bill of lading, air waybill, road note, container or plate number."),
         ("message-square", "Ask, and it is on the checklist", "A question or a document asked for lands on the importer&#39;s checklist, naming who issues it."),
         ("chart-no-axes-column", "A monthly integrity brief", "For the head of each post, kept as a sealed PDF: files, problems found, signals and the duty at stake."),
         ("users", "Posts, officers and heads", "The head of each post sets its notice period and signs its rules; each opening of a file is logged."),
         ("database", "Data on the WCO Data Model", "Each file downloads as an import declaration on the WCO Data Model, with its documents&#39; fingerprints.")]

slide(f"""
{title("Tools for every officer, with nothing to install")}
<div style="position:absolute;left:120px;top:206px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:350px;gap:32px">
{"".join(f'<div class="card" style="padding:36px 36px;display:flex;flex-direction:column">{bubble(i, 64)}<div class="h3" style="font-size:27px;margin-top:26px">{h}</div>'
         f'<p style="font-size:21.5px;line-height:1.5;color:{BODY};margin-top:12px">{t}</p></div>' for i, h, t in TOOLS)}
</div>
""", src="The Sila platform as deployed: look-up and verify, questions, the integrity brief, post settings and the access log, the WCO dataset; WCO Data Model.")

FLOW = [("send", "The parties send", "Each document comes from its source, into one file per shipment."),
        ("shield-check", "Sila checks; customs reviews", "Rules check each document; the post sees the file before arrival."),
        ("file-check", "The broker files in MicroClear", "From the checked sheet, as licensed brokers file today."),
        ("landmark", "Customs decides in MicroClear", "Risk, lane, duty and release, as today.")]
FIT3 = [("monitor", "Nothing to integrate", "Officers sign in to Sila in a browser; MicroClear is untouched."),
        ("file-check", "The broker&#39;s role stays", "Licensed brokers file the declaration, from data already checked."),
        ("database", "When customs chooses", "The pre-arrival data, on the WCO Data Model, can feed MicroClear&#39;s risk engine under a data agreement.")]


def flow(y=236, h=200):
    gap, x0, w = 56, 120, 1680
    bw = (w - gap * (len(FLOW) - 1)) / len(FLOW)
    out = []
    for i, (icon, head, line) in enumerate(FLOW):
        bx = x0 + i * (bw + gap)
        mc = i >= 2
        out.append(at(round(bx), y, round(bw), f'<div class="card{" dark" if i == 3 else ""}" style="height:{h}px;padding:26px 28px;display:flex;flex-direction:column">'
                                               f'{ic(icon, 34, PALE if i == 3 else SEA)}<div style="font-size:22px;font-weight:600;margin-top:16px;color:{"#fff" if i == 3 else NAVY}">{head}</div>'
                                               f'<p style="font-size:17.5px;line-height:1.45;margin-top:6px;color:{PALE if i == 3 else BODY}">{line}</p></div>'))
        if i < len(FLOW) - 1:
            out.append(at(round(bx + bw + 14), y + h // 2 - 14, 28, ic("arrow-right", 28, SEA, 2.2)))
    # under the flow: what Sila holds, and what stays in MicroClear
    mid = x0 + 2 * (bw + gap) - gap / 2
    out.append(at(x0, y + h + 18, round(mid - x0 - gap / 2), f'<div style="height:6px;border-radius:3px;background:{SEA}"></div><p style="font-size:17px;font-weight:600;color:{SEA};margin-top:10px">On Sila</p>'))
    out.append(at(round(mid + gap / 2), y + h + 18, round(x0 + w - mid - gap / 2), f'<div style="height:6px;border-radius:3px;background:{NAVY}"></div><p style="font-size:17px;font-weight:600;color:{NAVY};margin-top:10px">In MicroClear, as today</p>'))
    out.append(at(x0, y + h + 96, w, band("undo-2", "The broker records the declaration number, duty and release on the file, so every party sees where the goods stand.")))
    return "".join(out)


slide(f"""
{title("Sila works beside MicroClear, and every decision stays in it")}
{flow()}
<div style="position:absolute;left:120px;top:684px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">
{"".join(card(i, h, t, 236) for i, h, t in FIT3)}
</div>
""", src="Cabinet Resolution 73/2015 (the single window); KGAC&#39;s import procedure in MicroClear; WCO Data Model; the Sila platform as deployed.")

# ================================================================================================= the approving authorities
divider("hero-globe-right.jpg", 120, "For the approving authorities", "Each authority sees its own shipments before arrival, checked against its own regulation",
        [("flask-conical", "The plan, set before the goods land"), ("book-open", "Every authority Kuwait&#39;s tariff names"),
         ("scale", "Decisions stay in each authority&#39;s system")])

pairs("Each authority sees its own imports early, checked to its regulation", [
    (("inbox", "On filing", "An authority first sees a shipment when its declaration reaches it through the single window."),
     ("tags", "From the day the file opens", "Its own shipments, named by Kuwait&#39;s tariff, before the goods leave.")),
    (("flask-conical", "Planned after landing", "Inspection is set and samples go to the lab once the goods are in port; they wait for the results."),
     ("flask-conical", "Planned at sea", "Inspection, samples and lab tests set before arrival, each with the article behind it.")),
    (("file-x", "Certificates checked at the counter", "A missing or wrong certificate is fetched from abroad while the goods wait; food can be seized for it."),
     ("file-check", "Checked against its regulation", "Health, halal and conformity documents checked article by article; what is missing is asked from origin.")),
    (("ban", "Measures found at the port", "A product suspended, or sampled for a hazard, is caught only when it lands."),
     ("ban", "Measures before loading", "A suspension or sampling order shows on every consignment it covers, before the goods leave."))],
    "scale", "Each authority decides in its own system: inspections, samples, warehouse release and outcomes are recorded on the file with its reference.",
    "Cabinet Resolution 73/2015 (the single window); PAFN: Ministerial Resolution 6/2023 (documents Art. 15–27, path Art. 32, samples Art. 34–37, Art. 54, measures Art. 57–58); PAI: KUCAS guidelines; the agency desks as deployed.",
    SEA, SEA_SOFT)

AGENCY = [("tags", "Its shipments, from the tariff", "Each tariff line names the authorities whose approval it needs; their files reach them before arrival."),
          ("file-search", "Documents against its regulation", "Food: health and halal certificates, batches and expiry. Industry: the conformity report and its evaluation."),
          ("flask-conical", "The plan, from its own rules", "Inspection, samples and lab tests, each with the article behind it; where the law leaves a choice, the inspector makes it."),
          ("ban", "Measures on every file they cover", "A product suspended, or sampled for a hazard, shows on every consignment it covers."),
          ("scale", "Decisions stay in its own system", "Warehouse releases and outcomes are decided there and recorded on the file with the authority&#39;s reference.")]

slide(f"""
{title("Each authority sets its plan before the goods arrive")}
{at(120, 206, 760, "".join(f'<div style="margin-bottom:{0 if k == len(AGENCY) - 1 else 26}px">{item(a, b, c, size=50, hs=23, ls=19)}</div>' for k, (a, b, c) in enumerate(AGENCY)))}
{shot("screen-agency-plan.jpg", 940, 200, 860, 1541 / 1246, "Industry authority: port inspection set for a shipment still at sea")}
""", src="PAFN: Ministerial Resolution 6/2023 (documents Art. 15–27, path Art. 32, samples Art. 34–37, measures Art. 57–58); PAI: KUCAS guidelines; the agency desks of the Sila platform as deployed.")

BODIES16 = [("Ministry of Commerce and Industry", "MOCI"), ("Public Authority for Food and Nutrition", "PAFN"),
            ("Public Authority for Agriculture Affairs and Fish Resources", "PAAF"), ("Ministry of Health", "MOH"),
            ("Public Authority for Industry", "PAI"), ("Ministry of Information", ""), ("Ministry of Interior", ""),
            ("Central Bank of Kuwait", "CBK"), ("Ministry of Communications", ""), ("Ministry of Defence", ""),
            ("Directorate General of Civil Aviation", "DGCA"), ("Kuwait Fire Force", "KFF"), ("Kuwait Petroleum Corporation", "KPC"),
            ("National Council for Culture, Arts and Letters", "NCCAL"), ("Communication and Information Technology Regulatory Authority", "CITRA"),
            ("Environment Public Authority", "EPA")]
DESKS = {"PAFN", "PAI"}
JOIN = [("book-open", "Its regulation, read into Sila", "Article by article, with its source and date."),
        ("scale", "Its rules, written from it", "Fixed rules, each citing its article; nothing judged by AI."),
        ("monitor", "A desk for its officers", "At no cost to it, with nothing to install."),
        ("landmark", "Its decisions in its own system", "Recorded on the file with its reference.")]


def body_rows():
    rows = []
    for name, abbr in BODIES16:
        live = abbr in DESKS
        rows.append(f'<div style="height:60px;border-radius:12px;padding:0 20px;display:flex;align-items:center;gap:14px;'
                    f'{f"background:{NAVY};color:#fff" if live else f"background:#fff;border:1px solid {CARD_LINE};color:{NAVY}"}">'
                    f'{ic("flask-conical" if live else "check", 20, PALE if live else SEA, 2)}'
                    f'<span style="font-size:17px;font-weight:{600 if live else 500};line-height:1.25">{name}</span></div>')
    return (f'<div style="display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:repeat(8,60px);gap:12px 16px">{"".join(rows)}</div>'
            f'<div style="display:flex;gap:36px;margin-top:22px;font-size:17px;color:{BODY}">'
            f'<div class="row" style="align-items:center;gap:10px"><span style="width:18px;height:18px;border-radius:5px;background:{NAVY}"></span>A desk of its own today</div>'
            f'<div class="row" style="align-items:center;gap:10px"><span style="width:18px;height:18px;border-radius:5px;background:#fff;border:1px solid {CARD_LINE}"></span>Named on every file whose goods it approves</div></div>')


def join_card():
    rows = []
    for k, (i, h, t) in enumerate(JOIN):
        last = k == len(JOIN) - 1
        rail = "" if last else f'<div style="position:absolute;left:23px;top:52px;bottom:-14px;width:2px;background:{RULE_DARK}"></div>'
        rows.append(f'<div style="position:relative;display:flex;gap:18px;padding-bottom:{0 if last else 36}px">{rail}'
                    f'<div style="width:48px;height:48px;border-radius:50%;background:{mix("#ffffff", .1, NAVY)};display:flex;align-items:center;justify-content:center;flex:none">{ic(i, 24, PALE)}</div>'
                    f'<div style="padding-top:2px"><div style="font-size:21px;font-weight:600;color:#fff;line-height:1.3">{h}</div>'
                    f'<p style="font-size:17.5px;line-height:1.45;color:{PALE};margin-top:5px">{t}</p></div></div>')
    return (f'<div class="card dark" style="padding:32px 34px;height:620px;display:flex;flex-direction:column">'
            f'<div style="font-size:23px;font-weight:600;color:#fff">How an authority joins</div><div style="margin-top:28px;flex:1">{"".join(rows)}</div></div>')


slide(f"""
{title("16 authorities approve imports; each can see its own early")}
{at(120, 206, 1060, body_rows())}
{at(1240, 206, 560, join_card())}
{band("book-open", "Sila holds 34 laws and regulations article by article, about 2,300 provisions, and reads the government sources it cites every week.", y=870)}
""", src="Kuwait&#39;s customs tariff (the approving bodies by number); Cabinet Resolution 73/2015; PAFN Resolution 6/2023; PAI&#39;s KUCAS guidelines; the regulatory corpus of the Sila platform (Oct 2026).")

# ================================================================================================= the state
divider("hero-containers-left.jpg", 1110, "For government as a whole", "The duty owed, from companies it can trust, on documents that can be proven",
        [("coins", "Duty protected before it is assessed"), ("user-check", "Only verified companies act"),
         ("link", "Every document and act provable"), ("globe", "Kuwait&#39;s agenda and commitments"),
         ("lock", "Government grade, starting with one post")])

pairs("Duty and trade integrity, protected before the goods arrive", [
    (("coins", "KD 240m on unverified scans", "Customs revenue a year, assessed on documents nobody verified at their source."),
     ("file-search", "Values traced to their source", "Each declared value read against the exporter&#39;s own signed invoice and export declaration.")),
    (("badge-check", "KD 2.6bn on a certificate&#39;s face", "Imports a year from GCC and Arab states, duty free on the certificate presented."),
     ("badge-check", "Duty-free entry, backed or not", "A claim stands only on a genuine certificate naming a registered producer; one that fails shows the duty it would waive.")),
    (("scale", "4 of 11 FATF outcomes rated low", "In Kuwait&#39;s 2024 evaluation; unverified invoices are a laundering channel."),
     ("user-check", "Only verified companies act", "Screened against sanctions lists and registries at registration and watched every day; no document is used twice.")),
    (("hourglass", "No data before arrival", "Pre-arrival processing, which Kuwait has committed to, needs the documents before the goods land."),
     ("database", "Advance data, on the WCO Data Model", "Each file&#39;s data is ready before arrival, laid out as the WTO and the WCO expect."))],
    "globe", "Egypt&#39;s customs revenue rose 13% once documents came before the goods, as its single-window operator reported in WCO News.",
    "Customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); imports by partner: UN Comtrade, Kuwait 2024; FATF mutual evaluation of Kuwait (2024); WTO TFA Art. 7.1; WCO SAFE Framework; Egypt: WCO News 99 (2022).")

proof = plan_slide("Every document and every act on Sila can be proven")
proof = proof.replace(" The evidence outlives any one system, so it can carry into the customs system of 2030.", " The evidence outlives any one system.")
slide(proof, src="The Sila platform as deployed: the evidence ledger, open verification, signatures, company screening and the daily registry watch; Law 20/2014 on electronic transactions.")

AGENDA = P.EVENTS[:5]


def agenda_rows(y0=196):
    out = [at(120, y0, 1680, f'<div style="display:grid;grid-template-columns:190px 1fr 56px 1fr;gap:20px;font-size:17px;font-weight:600;color:{MUTED};padding-bottom:12px;border-bottom:2px solid {LINE}">'
                             f'<div>When</div><div>What is happening</div><div></div><div>What Sila builds for it</div></div>')]
    for i, (d, what, sila) in enumerate(AGENDA):
        last = i == len(AGENDA) - 1
        out.append(at(120, y0 + 50 + i * 116, 1680,
                      f'<div class="{"card dark" if last else "card"}" style="display:grid;grid-template-columns:190px 1fr 56px 1fr;gap:20px;align-items:center;padding:0 28px;height:102px">'
                      f'<div style="font-size:20px;font-weight:600;color:{PALE if last else SEA}">{d}</div>'
                      f'<p style="font-size:20px;line-height:1.4;color:{"#fff" if last else BODY}">{what}</p>'
                      f'<div>{ic("arrow-right", 28, PALE if last else SEA, 2.2)}</div>'
                      f'<p style="font-size:20px;line-height:1.4;font-weight:600;color:{"#fff" if last else NAVY}">{sila}</p></div>'))
    return "".join(out)


slide(f"""
{title("Built for Kuwait&#39;s customs agenda and its international commitments")}
{agenda_rows()}
{band("globe", BOLD + "Kuwait&#39;s commitments:</b> pre-arrival processing (WTO Trade Facilitation Agreement, Art. 7.1) and advance electronic information (WCO SAFE Framework). Sila&#39;s data is laid out on the WCO Data Model.", y=840)}
""", src="GCC customs link (2 Jan 2026); KGAC Instruction 24/2026 (13 May 2026); KGAC at the WCO Council (Times Kuwait, 28 Jun 2026); the Saudi–Kuwait land link; WTO TFA Art. 7.1; WCO SAFE Framework.")

# ================================================================================================= government grade
GRADE = [("scale", "Decisions stay with their owner", "Sila never grants what customs or an authority decides; it carries the request and records the decision with its reference."),
         ("book-open", "Fixed rules, not AI judgement", "Every check is a fixed rule citing its article. AI only reads uploads into fields, and the sender confirms what it read."),
         ("eye-off", "Each sees what it needs", "Customs and each authority see the documents they use, and every party only what its role needs."),
         ("history", "Every opening logged", "Who opened which file, and when, in an access log the trader can see too."),
         ("file-pen-line", "Signed and provable", "Binding acts are signed; every record is fingerprinted and chained to those before it."),
         ("badge-check", "Rules signed by the post", "The head of each post approves the rules its files run under."),
         ("languages", "Arabic first", "Every screen and every rule in Arabic and English."),
         ("lock", "Built for a host in Kuwait", "Security controls and audit to government grade.")]

slide(f"""
{title("Built to government grade from the first day")}
<div style="position:absolute;left:120px;top:206px;width:1680px;display:grid;grid-template-columns:1fr 1fr;column-gap:80px;row-gap:44px">
{"".join(item(i, h, t, size=58, hs=24, ls=20) for i, h, t in GRADE)}
</div>
""", src="The Sila platform as deployed: authorisation per action, the access log, signatures and the evidence ledger, post rule sign-off; Sila&#39;s AI scope; Law 20/2014 on electronic transactions.")

# ================================================================================================= how to start
START = [("mail", "A letter names one post", "Customs, and any authority that wishes, names a post to start with."),
         ("user-plus", "Its officers sign in", "Sila adds the head of the post, who adds the officers."),
         ("file-check", "Brokers share their files", "Brokers on Sila share their files for that post with it before arrival."),
         ("chart-no-axes-column", "The results are measured", "At the post, against the months before.")]
MEASURE = ["Days from arrival to release", "Questions per declaration", "Documents rejected at the counter", "Duty at stake found before arrival"]


def start_strip(y=206, h=210, gap=44):
    bw = (1680 - gap * (len(START) - 1)) / len(START)
    out = []
    for i, (icon, head, line) in enumerate(START):
        bx = 120 + i * (bw + gap)
        out.append(at(round(bx), y, round(bw), f'<div class="card" style="height:{h}px;padding:28px 28px;display:flex;flex-direction:column">'
                                               f'{bubble(icon, 52)}<div style="font-size:22px;font-weight:600;margin-top:18px">{head}</div>'
                                               f'<p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:6px">{line}</p></div>'))
        if i < len(START) - 1:
            out.append(at(round(bx + bw + 8), y + h // 2 - 14, 28, ic("arrow-right", 28, SEA, 2.2)))
    return "".join(out)


slide(f"""
{title("Start with one post: free, with nothing to integrate")}
{start_strip()}
{at(120, 470, 820, f'<div class="card" style="padding:32px 36px;height:400px"><div class="h3" style="font-size:24px">What the post measures</div>'
    + "".join(tick(t, SEA, 21, NAVY, 24, "chart-no-axes-column") for t in MEASURE) + '</div>')}
{at(980, 470, 820, f'<div class="card dark" style="padding:32px 36px;height:400px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{ic(i, 32, PALE)}<span style="font-size:22px;font-weight:600;line-height:1.35;color:#fff">{t}</span></div>' for i, t in [
        ("badge-check", "No cost to customs or the authorities"), ("server", "MicroClear and each authority&#39;s system untouched"),
        ("scale", "Every decision stays with customs and the authorities"), ("users", "Any post or authority can join on the same terms")])
    + '</div>')}
""", src="The Sila platform as deployed: posts, officers and heads; pre-arrival sharing on by default; the integrity brief.")

# ================================================================================================= close
slide(place(120, 300, 900, '<div style="font-size:96px;font-weight:600;line-height:1">Sila</div>'
                           f'<p style="margin-top:28px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every import, checked before it arrives</p>'
                           f'<p style="margin-top:44px;font-size:26px;line-height:1.5;color:{INK}">sila.team.kw@gmail.com</p>'), hero="hero-emblem-brand-right.jpg")


if __name__ == "__main__":
    doc = P.html(SLIDES, "Sila for government")
    if AR:
        import gov_ar
        doc = P.arabic(doc, gov_ar, "Sila for government")
    with open(os.path.join(P.HERE, "gov-ar.html" if AR else "gov.html"), "w", encoding="utf-8") as f:
        f.write(doc)
    print("slides", len(SLIDES))
