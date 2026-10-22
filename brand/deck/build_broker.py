"""Sila for customs brokers: what a brokerage does in Sila, on the platform's own screens, and where the law puts it.

A deck for licensed customs brokerages, laid out as the deck for government (build_gov.py): each slide's point in its
title, one visual, short lines, a source line. It claims only what the platform does as it runs (web/src/lib/sila,
docs/adr 0014, 0024, 0027, 0028, docs/build/PRACTICE-REVIEW.md) and cites the law where it states it: the GCC Common
Customs Law (Kuwait Law 10/2003) for the broker's role, PAFN Resolution 6/2023 and PAI's KUCAS guidelines for the
agencies, UCP 600 and ICC DOCDEX for the weights rule, Law 20/2014 for signed records. The broker's role is customs:
documents reach the importer first and go on to the broker for the declaration; the licensed broker approves Sila's
declaration sheet and files it in MicroClear; customs and the agencies decide in their own systems. No prices, no
market strategy, no decorative icons.

The screens are the live product on a local server (the snapshot of the code at the commit in SNAPSHOT), its data made
through its own screens with the A–Z scenario's cast: assets/img/broker-*.jpg, taken at 1440 px wide and twice the
pixels, in English with British dates (dd/mm/yyyy) on Kuwait time.

    python3 build_broker.py && NODE_PATH=$(npm root -g) DECK=broker node render.js --previews
"""
import os

from PIL import Image

import build_plan as P
from build_plan import (NAVY, INK, BODY, MUTED, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE, IMG,
                        at, ic, title, mix)

SLIDES = []
BOLD = '<b style="font-weight:600">'
SNAPSHOT = "4712f51"
SCREENS = "The Sila platform as it runs, on sample files (23 Oct 2026)"
SCREENS_IN = "the" + SCREENS[3:]  # the same, after other sources
CCL = "GCC Common Customs Law (Kuwait Law 10/2003)"


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def item(head, line, hs=22, ls=18.5):
    """a short head and one line under it"""
    return (f'<div><div style="font-size:{hs}px;font-weight:600;line-height:1.3;color:{NAVY}">{head}</div>'
            f'<p style="font-size:{ls}px;line-height:1.45;color:{BODY};margin-top:4px">{line}</p></div>')


def points(x, y, w, rows, gap=30, hs=22, ls=18.5):
    """a column of heads, each with one line"""
    return at(x, y, w, "".join(f'<div style="margin-bottom:{0 if k == len(rows) - 1 else gap}px">{item(h, t, hs, ls)}</div>'
                               for k, (h, t) in enumerate(rows)))


def grid(x, y, w, rows, cols=2, gap=(26, 44), hs=21, ls=18):
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;display:grid;grid-template-columns:repeat({cols},1fr);'
            f'row-gap:{gap[0]}px;column-gap:{gap[1]}px">' + "".join(item(h, t, hs, ls) for h, t in rows) + '</div>')


def band(text, y, x=120, w=1680, color=SEA, bg=SEA_SOFT):
    return at(x, y, w, f'<div style="min-height:70px;border-radius:14px;background:{bg};border:1px solid {mix(color, .22, bg)};display:flex;'
                       f'align-items:center;padding:16px 26px"><span style="font-size:20px;line-height:1.45;color:{NAVY}">{text}</span></div>')


def shot(name, x, y, w, caption="", h=None, top=0):
    """a screen of the platform at its own proportions (or cut to h, from `top` px of the picture down)"""
    iw, ih = Image.open(os.path.join(P.HERE, IMG, name + ".jpg")).size
    full = round(w * ih / iw)
    box = (f'<div style="width:{w}px;height:{h or full}px;overflow:hidden;border-radius:14px;border:1px solid {CARD_LINE};background:#fff">'
           f'<img src="{IMG}/{name}.jpg" style="display:block;width:{w}px;height:{full}px;margin-top:-{round(top * w / iw)}px" alt=""></div>')
    cap = f'<p style="font-size:17px;line-height:1.4;color:{MUTED};margin-top:12px">{caption}</p>' if caption else ""
    return at(x, y, w, box + cap)


def arrow(x, y, size=28):
    return at(x, y, size, ic("arrow-right", size, SEA, 2.2))


def down(size=26):
    return (f'<svg width="{size}" height="{size + 6}" viewBox="0 0 28 34" style="display:block;margin:10px auto"><path d="M14 2 V30 M5 21 L14 30 L23 21" '
            f'fill="none" stroke="{SEA}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def chip(name, dark=False):
    return (f'<div style="height:58px;border-radius:12px;padding:0 16px;display:flex;align-items:center;justify-content:center;text-align:center;'
            f'{f"background:{NAVY};" if dark else f"background:#fff;border:1px solid {CARD_LINE};"}">'
            f'<span style="font-size:18px;font-weight:600;line-height:1.25;color:{"#fff" if dark else NAVY}">{name}</span></div>')


def strip(steps, y, h, x0=120, w=1680, gap=50, dark_last=True, hs=22, ls=17.5):
    """cards in a row joined by arrows: a job with an order"""
    bw = (w - gap * (len(steps) - 1)) / len(steps)
    out = []
    for i, (head, line) in enumerate(steps):
        dark = dark_last and i == len(steps) - 1
        bx = x0 + i * (bw + gap)
        out.append(at(round(bx), y, round(bw), f'<div class="card{" dark" if dark else ""}" style="height:{h}px;padding:26px 24px;display:flex;flex-direction:column">'
                                               f'<div style="font-size:{hs}px;font-weight:600;line-height:1.3;color:{"#fff" if dark else NAVY}">{head}</div>'
                                               f'<p style="font-size:{ls}px;line-height:1.45;margin-top:8px;color:{PALE if dark else BODY}">{line}</p></div>'))
        if i < len(steps) - 1:
            out.append(arrow(round(bx + bw + (gap - 28) / 2), y + h // 2 - 14))
    return "".join(out), bw


# ================================================================================================= 1 cover
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Sila for customs brokers</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every client file, checked before you declare</p>')
slide(at(120, 64, 1100, COVER_TEXT), hero="cover-film.jpg")

# ================================================================================================= 2 in one page
OVERVIEW = [("Sila is a trade and customs platform, free for brokers.",
             "Every party to a shipment sends its documents into one file, through Sila, and fixed rules check each one as it arrives."),
            ("Today, declarations are keyed from scans.",
             "Documents come by e-mail and WhatsApp and are retyped into MicroClear. In the World Bank&#39;s last measure, an import&#39;s "
             "paperwork in Kuwait took 96 hours. A registered declaration can&#39;t be changed, only corrected on a written request before inspection (Art. 49)."),
            ("With Sila, you declare from checked data.",
             "Each value on the declaration sheet comes from a document its issuer signed, checked against the others and Kuwait&#39;s "
             "tariff; what is wrong goes back to its sender while the goods are on their way."),
            ("Your role stays as the law sets it.",
             "You prepare, sign and submit the declaration for your client, in MicroClear (Arts. 108, 110). Customs and the "
             "agencies decide in their own systems.")]


TERMS = ["A browser; nothing to install", "MicroClear unchanged", "Arabic and English", "Sea, air and land; any origin"]


def flow_card():
    label = lambda t: f'<div style="font-size:17px;font-weight:600;color:{MUTED};margin-bottom:12px">{t}</div>'
    return (f'<div class="card" style="padding:28px 30px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">'
            + label("Each document from its issuer")
            + f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">{chip("Supplier")}{chip("Forwarder")}{chip("Shipping agent")}</div>'
            + down()
            + f'<div class="card" style="padding:18px 24px;text-align:center"><div style="font-size:22px;font-weight:600">Your client</div>'
              f'<p style="font-size:17px;line-height:1.45;color:{BODY};margin-top:4px">Sees each document first, and sends it on</p></div>'
            + down()
            + f'<div class="card dark" style="padding:18px 24px;text-align:center"><div style="font-size:22px;font-weight:600;color:#fff">Your office</div>'
              f'<p style="font-size:17px;line-height:1.45;color:{PALE};margin-top:4px">The declaration sheet, approved by your licensed broker</p></div>'
            + down()
            + f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">{chip("MicroClear: you file")}{chip("Customs decides")}</div></div>')


slide(f"""
{title("Declare from documents checked at their source")}
{at(120, 196, 880, '<div class="txt">' + "".join(f'<p style="font-size:20.5px;margin-bottom:22px">{BOLD}{h}</b> {t}</p>' for h, t in OVERVIEW) + '</div>')}
{at(1080, 196, 720, flow_card())}
{at(120, 800, 1680, f'<div class="card dark" style="padding:28px 40px;display:grid;grid-template-columns:repeat(4,1fr);gap:28px">'
    + "".join(f'<span style="font-size:21px;font-weight:600;line-height:1.3;color:#fff">{t}</span>' for t in TERMS) + '</div>')}
""", src=f"World Bank, Doing Business 2020, Kuwait (2019 data; documentary compliance to import: 96 hours, USD 332); {CCL} Arts. 49, 108, 110; the Sila platform as it runs.")

# ================================================================================================= 3 the law
LAW = [("Art. 48", "The Director General sets the documents a declaration needs",
        "Each file&#39;s checklist lists those documents, and what each agency&#39;s regulation asks for the goods, with its article"),
       ("Art. 108", "A customs broker prepares, signs and submits declarations, and completes customs procedures, for others",
        "Sila prepares the declaration sheet from the checked documents; your licensed broker approves it, signed; you submit it in MicroClear"),
       ("Art. 110", "Declarations are accepted from the owners of the goods or their authorised representatives, and from licensed brokers",
        "Only a licensed broker on your team approves a declaration; Sila&#39;s reviewers check each one&#39;s licence"),
       ("Art. 111", "A delivery order endorsed to the broker authorises the clearance",
        "Your client signs your appointment for each shipment in Sila; the delivery order comes into the file"),
       ("Art. 112", "The broker answers for its own acts and its employees&#39;",
        "Anyone on your team prepares; every step on the file names who took it and when"),
       ("Art. 115", "The broker keeps a register of the transactions it completes for others",
        "Every file you worked stays on Sila with its documents and history, searchable")]


def law_table(y=192):
    cols = "170px 1fr 1fr"
    head = (f'<div style="display:grid;grid-template-columns:{cols};gap:28px;font-size:17px;font-weight:600;color:{MUTED};padding:0 30px 10px">'
            + "".join(f"<div>{t}</div>" for t in ("The law", "What it says", "In Sila")) + "</div>")
    rows = "".join(f'<div style="display:grid;grid-template-columns:{cols};gap:28px;align-items:center;padding:0 30px;height:84px;border-top:1px solid {LINE}">'
                   f'<div style="font-size:20px;font-weight:600;color:{NAVY}">{a}</div>'
                   f'<p style="font-size:18px;line-height:1.4;color:{BODY}">{b_}</p>'
                   f'<p style="font-size:18px;line-height:1.4;color:{NAVY}">{c}</p></div>' for a, b_, c in LAW)
    return at(120, y, 1680, f'{head}<div class="card" style="padding:0;overflow:hidden">{rows}</div>')


slide(f"""
{title("Your role, as the GCC Common Customs Law sets it")}
{law_table()}
{band(BOLD + "Your client&#39;s own dealings stay its own:</b> Sila sends you what the declaration uses, never its bank&#39;s papers, the deal&#39;s own papers or the carrier&#39;s letter of indemnity.", 776)}
""", src=f"{CCL} Arts. 48, 108, 110, 111, 112, 115 (the GCC Secretariat&#39;s English reference text; the Arabic is authentic); the Sila platform as it runs.")


# ================================================================================================= 4 appointments
APPOINT = [("Signed by your client", "The importer signs your appointment in Sila, and for each shipment you clear for it (Arts. 110–111). You stay its broker until either of you ends it."),
           ("Accept or decline", "A new client, and each shipment. Declined, with a reason if you give one, the client is told and chooses another broker."),
           ("The shipment in brief", "Before you answer: the route and dates, the terms, the goods by tariff line, the approvals they need and the documents you get."),
           ("Its consent for customs", "The importer says in the appointment whether its files go to customs and the agencies before arrival.")]
slide(f"""
{title("Clients appoint you in Sila, shipment by shipment")}
{shot("broker-requests", 120, 196, 1060)}
{grid(120, 616, 1060, APPOINT, gap=(30, 48), hs=21, ls=18)}
{shot("broker-brief", 1240, 196, 560, "A client&#39;s shipment, in brief, before you answer")}
""", src=f"{CCL} Arts. 110–111; {SCREENS_IN}: the brokerage&#39;s requests: a new client&#39;s appointment and a client&#39;s shipment.")

# ================================================================================================= 5 the desk
DESK = [("Needs you", "Each file&#39;s step that is yours, with its button: answer, prepare, approve, file."),
        ("Clients", "Each client&#39;s open files, what they still need, and what is ready to declare."),
        ("Arriving and due", "Every client&#39;s arrivals by date, and what each party owes in the next two weeks."),
        ("Open a file, invite a client", "Open a file for a client who appointed you, or invite a new one by e-mail.")]
slide(f"""
{title("The desk shows what needs you across every client")}
{shot("broker-desk", 120, 196, 1060)}
{points(1240, 200, 560, DESK, gap=36)}
""", src=f"{SCREENS}: the desk of the brokerage&#39;s licensed broker.")

# ================================================================================================= 6 a client's profile
CLIENT = [("Every open file and what it still needs", "From each party, with any document out for correction marked."),
          ("The appointment and its consent", "Since when you are its broker, and whether its files go to customs before arrival."),
          ("Company papers kept once", "Registration, import licence, signature authentication and chamber membership, with their dates, added to every new file."),
          ("Usual suppliers and HS codes", "The codes used for this client, so the same goods are declared the same way."),
          ("Messages with the client", "Each one tied to the file it is about.")]
slide(f"""
{title("Each client&#39;s files, papers and messages in one profile")}
{shot("broker-client", 120, 196, 900)}
{points(1090, 200, 710, CLIENT, gap=32)}
""", src=f"{SCREENS}: a client&#39;s profile.")

# ================================================================================================= 7 documents reach you
ROUTE = [("Each party sends its own", "The supplier, the forwarder and the shipping agent each send their documents into the file, from a link if they have no account."),
         ("Your client sees them first", "It sends each one on as it comes in, automatically by fixed rules, or by hand."),
         ("You get what you declare from", "What the declaration, the agencies&#39; applications and collecting the goods take: not the bank&#39;s papers, the proforma or the bookings."),
         ("You pass them to customs", "Where the appointment consents, you send customs at the post and the agencies what your client sent you.")]
slide(f"""
{title("Documents come from their issuers, through your client, to you")}
{shot("broker-file", 120, 196, 640)}
{points(860, 200, 940, ROUTE, gap=40, hs=23, ls=19.5)}
""", src=f"{SCREENS}: a file still collecting documents, as the broker sees it: one in, with the client to send on.")

# ================================================================================================= 8 checks
HOLD = ["A required document not in yet, or not sent to you", "An invoice that doesn&#39;t add up", "A document already used on another file",
        "A consignee who isn&#39;t the import licence&#39;s holder", "A code not in Kuwait&#39;s tariff, or goods it prohibits", "A certificate out of date on arrival"]
FLAG = ["Weights a kilogram or more apart, or packages that differ", "An invoice that differs from the exporter&#39;s export declaration",
        "An origin the documents don&#39;t agree on", "Goods that differ from what the file declares", "A value Sila read that its sender hasn&#39;t confirmed"]


def rule_list(head, sub, rows, color):
    return (f'<div class="card" style="padding:26px 32px"><div class="h3" style="font-size:22px">{head}</div>'
            f'<p style="font-size:17px;line-height:1.45;color:{MUTED};margin-top:4px">{sub}</p>'
            + "".join(f'<div class="row" style="margin-top:11px;gap:12px;align-items:flex-start"><span style="width:8px;height:8px;border-radius:50%;background:{color};flex:none;margin-top:9px"></span>'
                      f'<p style="font-size:18px;line-height:1.4;color:{BODY}">{t}</p></div>' for t in rows) + '</div>')


slide(f"""
{title("Each document is checked against the others and Kuwait&#39;s tariff")}
{shot("broker-checks", 120, 196, 600)}
{shot("broker-still-open", 120, 808, 600)}
{at(780, 196, 1020, rule_list("Holds the approval until put right", "Missing documents and plain errors. What failed goes back to its sender with the reason.", HOLD, BAD))}
{at(780, 560, 1020, rule_list("Flagged for the licensed broker to weigh", "Approved past a flag, the file records it, and customs reads it there.", FLAG, SEA))}
""", src="Kuwait&#39;s customs tariff; GCC Common Customs Law Arts. 27, 48; UCP 600 Art. 14(d) and ICC DOCDEX decision 241 (weights that differ only by rounding agree); " + SCREENS_IN + ": a file&#39;s checks, and a file with a document sent back.")

# ================================================================================================= 9 Autofill
AUTO = [("Read from the upload", "When its sender presses Autofill, Sila reads the document into the form."),
        ("Checked by the sender", "Each field Sila filled stays tinted for the sender to check against the document before it signs."),
        ("Where Sila isn&#39;t sure, it says so", "A value read with low confidence is marked, and only its sender confirms or corrects it."),
        ("No retyping on your side", "Each document reaches you as the data its sender confirmed, ready for the declaration sheet."),
        ("Fixed rules, not AI judgement", "Reading uploads is the only job AI has in Sila; every check is a fixed rule.")]
slide(f"""
{title("Each document reaches you as data its sender confirmed")}
{shot("broker-autofill", 120, 196, 740)}
{points(940, 200, 860, AUTO, gap=30)}
""", src=f"{SCREENS}: a supplier&#39;s commercial invoice on its request link, read by Autofill, before the supplier signs it; Sila&#39;s AI scope.")

# ================================================================================================= 10 questions and messages
TALK = [("Send a document back", "With the reason: its sender sees it on its request and sends a corrected version, checked again."),
        ("Questions from customs and the agencies", "They reach you and your client on the file. Answer in words, or pass the request to whoever issues the document."),
        ("Your answer goes to the officer", "A document you send in answer goes to the one who asked, where the appointment consents."),
        ("Messages tied to the file", "With your client, about the file they concern, kept with it and seen by your whole team.")]
slide(f"""
{title("Corrections, questions and messages stay on the file")}
{shot("broker-questions", 120, 196, 1060)}
{shot("broker-messages", 120, 424, 1060)}
{points(1240, 200, 560, TALK, gap=32)}
""", src=f"{SCREENS}: the brokerage&#39;s questions from government, and its messages with a client.")

# ================================================================================================= 11 the declaration sheet
SHEET = [("Grouped as on the customs declaration", "Declaration, parties, transport, goods and packages, value and duty, certificates and permits."),
         ("Each value names its source", "The checked document it came from is named beside it."),
         ("A copy button on every value", "Key MicroClear from the sheet, not from scans."),
         ("The steps beside it", "Prepare, approve, file in MicroClear: who took each, and what is next."),
         ("Items by tariff line", "Each line&#39;s code, origin, packages, tariff quantity, weights, value and rate.")]
slide(f"""
{title("The declaration sheet is built from the checked documents")}
{shot("broker-sheet", 120, 196, 1060)}
{points(1240, 200, 560, SHEET, gap=30)}
""", src=f"{SCREENS}: the declaration sheet of a file prepared by the clerk, as the licensed broker sees it.")

# ================================================================================================= 12 codes, value, duty, agencies
GOODS = [("Codes against Kuwait&#39;s tariff", "Each line&#39;s 12-digit code with the tariff&#39;s description and rate, and the agencies it names; you confirm the codes."),
         ("Customs value and a duty estimate", "CIF: the invoice, the freight invoice and the premium an insurance document states, at the Central Bank of Kuwait&#39;s rates. MicroClear makes the final calculation."),
         ("The agencies&#39; plans before arrival", "PAFN and PAI check the documents and plan their inspection or samples, with the day, while the goods travel."),
         ("Decided in their own systems", "An agency&#39;s release stays in its system; it may note the outcome on the file with that system&#39;s reference.")]
slide(f"""
{title("HS codes, customs value, duty and the agencies, before arrival")}
{shot("broker-goods", 120, 196, 1060)}
{shot("broker-agency", 120, 630, 640)}
{points(1240, 200, 560, GOODS, gap=32)}
""", src="Kuwait&#39;s customs tariff; GCC Common Customs Law, implementing rules on customs value (freight and insurance to the place of import); WTO Customs Valuation Agreement Art. 8; PAFN Resolution 6/2023 (precautionary measures Arts. 57–58); " + SCREENS_IN + ".")

# ================================================================================================= 13 prepare and approve
APPROVE = [("Anyone on the team prepares", "From the checked documents. What is still open is listed; preparing anyway is recorded on the file."),
           ("Only a licensed broker approves", "Each one&#39;s own licence is checked by Sila&#39;s reviewers before they can approve."),
           ("The approval is a signature", "Reviewed against the filing package and signed; the signature is kept as evidence on the file."),
           ("The licensed broker is told", "When a colleague prepares a declaration, the brokerage&#39;s licensed brokers hear of it.")]
slide(f"""
{title("Your team prepares; a licensed broker approves and signs")}
{shot("broker-steps", 120, 196, 500, "A clerk prepared it: it waits for the licensed broker")}
{shot("broker-sign", 680, 196, 440, "The licensed broker&#39;s signature")}
{points(1200, 200, 600, APPROVE, gap=34)}
""", src=f"{CCL} Art. 112; Law 20/2014 on electronic transactions Arts. 3, 14; {SCREENS_IN}: the declaration sheet, as the clerk and as the licensed broker see it.")

# ================================================================================================= 14 filed in MicroClear
FILE = [("One filing package to attach", "The check report, the declaration values and the signed documents in one PDF, or each document on its own."),
        ("Verifiable by customs", "A copy by its fingerprint: who sent it, when, and whether it changed since; a document&#39;s number: who sent it through Sila."),
        ("Record MicroClear&#39;s number", "The temporary declaration number goes on the file, for your client and your team."),
        ("Declaration data on the WCO Data Model", "The file&#39;s declaration data as a download, for any customs system."),
        ("After filing, by choice", "What customs decided, as MicroClear shows it, may be noted on the file with MicroClear&#39;s reference.")]
slide(f"""
{title("You file in MicroClear from the sheet, with Sila&#39;s filing package")}
{shot("broker-package", 120, 196, 660)}
{points(860, 200, 940, FILE, gap=30, hs=23, ls=19)}
{band("Sila never files in MicroClear: you file there, as today, and customs decides there.", 860, x=860, w=940)}
""", src=f"WCO Data Model; {SCREENS_IN}: the filing package of a declaration the licensed broker approved.")

# ================================================================================================= 15 every file and the team
OFFICE = [("Every file, searchable", "By file, invoice, bill of lading, goods or company; declared files under Archive."),
          ("Each file&#39;s history", "Every step, who took it and when, kept with the file."),
          ("Your team and its roles", "Everyone works every client file; admins add and remove people; licensed brokers approve."),
          ("API keys for your office software", "Each key acts as the person who made it, read only or read and act. A key never signs.")]
slide(f"""
{title("Every file, open or declared, and your whole team in one place")}
{shot("broker-files", 120, 196, 900)}
{shot("broker-team", 120, 600, 900)}
{points(1090, 200, 710, OFFICE, gap=40)}
""", src=f"{SCREENS}: all files, and the team; API keys from each person&#39;s account page.")

# ================================================================================================= 16 a file from appointment to MicroClear
FLOW = [("Appointed", "Your client signs your appointment for the shipment."),
        ("Documents in", "Each party sends its own; your client sends them on to you."),
        ("Checked", "Each one as it arrives; what is wrong goes back to its sender."),
        ("Prepared", "Anyone on your team, from the checked documents."),
        ("Approved", "A licensed broker reviews and signs."),
        ("Filed in MicroClear", "By you, from the sheet, with the filing package.")]
flow, bw = strip(FLOW, 220, 236, gap=40, hs=24, ls=19)
mid = 120 + 5 * (bw + 40) - 20
slide(f"""
{title("A file from your appointment to MicroClear")}
{flow}
{at(120, 478, round(mid - 120 - 20), f'<div style="height:6px;border-radius:3px;background:{SEA}"></div><p style="font-size:17px;font-weight:600;color:{SEA};margin-top:10px">On Sila</p>')}
{at(round(mid + 20), 478, round(1800 - mid - 20), f'<div style="height:6px;border-radius:3px;background:{NAVY}"></div><p style="font-size:17px;font-weight:600;color:{NAVY};margin-top:10px">In MicroClear, as today</p>')}
<div style="position:absolute;left:120px;top:620px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:34px 38px;height:210px">{item("Before arrival, with your client&#39;s consent", "Customs at the arrival post and the agencies its goods need see the file and the documents they use, and ask their questions on it, while the goods are on their way.", 24, 20.5)}</div>
 <div class="card" style="padding:34px 38px;height:210px">{item("After filing, in the systems that decide", "Customs&#39; decision, the duty and the release follow in MicroClear; each agency&#39;s release in its own system, as today.", 24, 20.5)}</div>
</div>
""", src="The Sila platform as built: the import procedure as far as Sila goes; customs and the agencies decide in their own systems.")

# ================================================================================================= 17 what you need to start
START = [("Register the brokerage", "With its commercial registration, customs broker licence, signature authentication and chamber membership."),
         ("Sila verifies it", "Sila&#39;s reviewers check the papers with their issuers; you act on files once it is verified."),
         ("Add your team", "Each person sets their own sign-in; each licensed broker&#39;s licence is checked."),
         ("Bring your clients", "Invite them by e-mail, or they appoint you from Sila.")]
NEED = ["A browser, on a computer or a phone", "Your office&#39;s papers, as a PDF or photos", "Your clients&#39; e-mail addresses"]
SAME = ["Free for brokers", "You file in MicroClear, as today", "Customs and the agencies decide in their own systems",
        "Your clients choose and appoint their broker", "Every screen in Arabic and English"]
start, _ = strip(START, 206, 210, gap=44, dark_last=False)
slide(f"""
{title("What your office needs to start")}
{start}
{at(120, 468, 820, f'<div class="card" style="padding:32px 36px;height:330px"><div class="h3" style="font-size:24px">What you need</div>'
    + "".join(f'<p style="font-size:21px;line-height:1.4;color:{NAVY};margin-top:20px">{t}</p>' for t in NEED) + '</div>')}
{at(980, 468, 820, f'<div class="card dark" style="padding:32px 36px;height:330px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<p style="font-size:22px;font-weight:600;line-height:1.35;color:#fff">{t}</p>' for t in SAME) + '</div>')}
""", src="The Sila platform as built: registration, verification and the team.")

# ================================================================================================= 18 close
slide(at(120, 300, 900, '<div style="font-size:96px;font-weight:600;line-height:1">Sila</div>'
                        f'<p style="margin-top:28px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every client file, checked before you declare</p>'
                        f'<p style="margin-top:44px;font-size:26px;line-height:1.5;color:{INK}">sila.team.kw@gmail.com</p>'), hero="hero-emblem-brand-right.jpg")


if __name__ == "__main__":
    with open(os.path.join(P.HERE, "broker.html"), "w", encoding="utf-8") as f:
        f.write(P.html(SLIDES, "Sila for customs brokers"))
    print("slides", len(SLIDES))
