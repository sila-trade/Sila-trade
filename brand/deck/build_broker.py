"""Sila for customs brokers: what a brokerage gains from Sila, on the platform's own screens.

A deck for licensed customs brokerages, laid out as the deck for government (build_gov.py): each slide's benefit in its
title, one visual, one value per line. It claims only what the platform does as it runs (web/src/lib/sila): documents
come from their issuers, signed and fingerprinted, and reach the broker through its client (by hand, or automatically
as they come in); fixed rules check each one and send what is wrong back to its sender; the brokerage's team prepares
the declaration sheet, its licensed broker approves it (signed), and the brokerage files it in the customs system itself
with Sila's filing package (Sila isn't connected to that system); customs and the agencies decide in their own systems.
The customs system is never named, no law is cited, and the only figure is the World Bank's. No prices, no market
strategy, no decorative icons.

The screens are the live product on a local server (the snapshot of the code at the commit in SNAPSHOT), its data made
through its own screens with the A–Z scenario's cast: assets/img/broker-*.jpg, taken at 1440 px wide and twice the
pixels, in English with British dates (dd/mm/yyyy) on Kuwait time.

    python3 build_broker.py && NODE_PATH=$(npm root -g) DECK=broker node render.js --previews
"""
import os

from PIL import Image

import build_plan as P
from build_plan import (NAVY, INK, BODY, MUTED, SEA, SEA_SOFT, LINE, OK, BAD, PALE, CARD_LINE, IMG, at, ic, title, mix)

SLIDES = []
BOLD = '<b style="font-weight:600">'
SNAPSHOT = "ca78f85"
SCREENS = "The Sila platform as it runs, with sample companies and files."
WORLD_BANK = "World Bank, Doing Business 2020: Kuwait, trading across borders (2019 data; documentary compliance to import: 96 hours)."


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


def band(text, y, x=120, w=1680, color=SEA, bg=SEA_SOFT, size=20):
    return at(x, y, w, f'<div style="min-height:70px;border-radius:14px;background:{bg};border:1px solid {mix(color, .22, bg)};display:flex;'
                       f'align-items:center;padding:16px 26px"><span style="font-size:{size}px;line-height:1.45;color:{NAVY}">{text}</span></div>')


def shot(name, x, y, w, caption="", h=None, top=0):
    """a screen of the platform at its own proportions (or cut to h, from `top` px of the picture down)"""
    iw, ih = Image.open(os.path.join(P.HERE, IMG, name + ".jpg")).size
    full = round(w * ih / iw)
    box = (f'<div style="width:{w}px;height:{h or full}px;overflow:hidden;border-radius:14px;border:1px solid {CARD_LINE};background:#fff">'
           f'<img src="{IMG}/{name}.jpg" style="display:block;width:{w}px;height:{full}px;margin-top:-{round(top * w / iw)}px" alt=""></div>')
    cap = f'<p style="font-size:17px;line-height:1.4;color:{MUTED};margin-top:12px">{caption}</p>' if caption else ""
    return at(x, y, w, box + cap)


def tall(name, w):
    """the height a screen takes at width w"""
    iw, ih = Image.open(os.path.join(P.HERE, IMG, name + ".jpg")).size
    return round(w * ih / iw)


def arrow(x, y, size=28):
    return at(x, y, size, ic("arrow-right", size, SEA, 2.2))


def down(size=26, m=10):
    return (f'<svg width="{size}" height="{size + 6}" viewBox="0 0 28 34" style="display:block;margin:{m}px auto"><path d="M14 2 V30 M5 21 L14 30 L23 21" '
            f'fill="none" stroke="{SEA}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def chip(name, dark=False, h=58, fs=18):
    return (f'<div style="height:{h}px;border-radius:12px;padding:0 16px;display:flex;align-items:center;justify-content:center;text-align:center;'
            f'{f"background:{NAVY};" if dark else f"background:#fff;border:1px solid {CARD_LINE};"}">'
            f'<span style="font-size:{fs}px;font-weight:600;line-height:1.25;color:{"#fff" if dark else NAVY}">{name}</span></div>')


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


def column(steps, dark_last=True, hs=21, ls=17.5):
    """cards one under another joined by arrows: a short job with an order, beside a screen"""
    out = []
    for i, (head, line) in enumerate(steps):
        dark = dark_last and i == len(steps) - 1
        out.append(f'<div class="card{" dark" if dark else ""}" style="padding:18px 24px">'
                   f'<div style="font-size:{hs}px;font-weight:600;line-height:1.3;color:{"#fff" if dark else NAVY}">{head}</div>'
                   f'<p style="font-size:{ls}px;line-height:1.45;margin-top:4px;color:{PALE if dark else BODY}">{line}</p></div>')
        if i < len(steps) - 1:
            out.append(down(22, 6))
    return "".join(out)


# ================================================================================================= 1 cover
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Sila for customs brokers</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every client file, checked before you declare</p>')
slide(at(120, 64, 1100, COVER_TEXT), hero="cover-film.jpg")

# ================================================================================================= 2 in one page
OVERVIEW = [("Sila is a trade and customs platform.",
             "Each shipment, by sea, air or land and from any origin, has one file, and every party to it sends its documents "
             "into that file, through Sila."),
            ("Each document is checked as it arrives.",
             "Fixed rules compare it with the other documents and Kuwait&#39;s tariff. What is wrong goes back to whoever sent it, "
             "while the goods are on their way."),
            ("You declare from checked data, and file as you do today.",
             "Your team prepares the declaration sheet from the checked documents and you sign it. You file it in the customs "
             "system; customs and the agencies decide in their own systems.")]


def flow_card():
    label = lambda t: f'<div style="font-size:19px;font-weight:600;color:{MUTED};margin-bottom:14px">{t}</div>'
    box = lambda head, line, dark=False: (f'<div class="card{" dark" if dark else ""}" style="padding:22px 28px;text-align:center">'
                                          f'<div style="font-size:25px;font-weight:600;{"color:#fff" if dark else ""}">{head}</div>'
                                          f'<p style="font-size:19px;line-height:1.45;color:{PALE if dark else BODY};margin-top:4px">{line}</p></div>')
    return (f'<div class="card" style="padding:34px 36px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">'
            + label("Each document from whoever issues it")
            + f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">{chip("Supplier", h=68, fs=20)}{chip("Forwarder", h=68, fs=20)}{chip("Shipping agent", h=68, fs=20)}</div>'
            + down(30, 14)
            + box("Your client", "Sees each document first, and sends it on")
            + down(30, 14)
            + box("Your office", "Your team prepares the declaration sheet; you sign it", dark=True)
            + down(30, 14)
            + f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">{chip("You file in the customs system", h=68, fs=20)}{chip("Customs decides", h=68, fs=20)}</div></div>')


slide(f"""
{title("Declare from documents checked at their source")}
{at(120, 286, 840, '<div class="txt">' + "".join(f'<p style="font-size:27px;line-height:1.5;margin-bottom:56px">{BOLD}{h}</b> {t}</p>' for h, t in OVERVIEW) + '</div>')}
{at(1040, 246, 760, flow_card())}
""")

# ================================================================================================= 3 what changes for you
VALUE = [("Chasing each party for its documents on WhatsApp and e-mail",
          "Each party sends its own into the file", "Sila asks each one for what it owes, by when, and reminds whoever is late."),
         ("Retyping the declaration from scans",
          "The declaration values, ready to copy", "From the documents their senders confirmed, grouped as on the customs declaration."),
         ("Finding errors after you file",
          "Errors caught before you declare", "Each document is checked as it arrives; what is wrong goes back to whoever sent it."),
         ("Customs queries the documents could have answered",
          "Customs sees the file before arrival", "With your client&#39;s consent, customs and the agencies read the documents they use, and ask you on the file."),
         ("Clients spread across chats, inboxes and folders",
          "Every client in one place", "Each client&#39;s files, papers and messages, on one desk for your whole team.")]


def value_table(y=196):
    cols = "560px 40px 1fr"
    head = (f'<div style="display:grid;grid-template-columns:{cols};gap:28px;font-size:18px;font-weight:600;color:{MUTED};padding:0 34px 12px">'
            '<div>What stops</div><div></div><div>What you get</div></div>')
    rows = "".join(f'<div style="display:grid;grid-template-columns:{cols};gap:28px;align-items:center;padding:0 34px;height:100px;{"" if k == 0 else f"border-top:1px solid {LINE};"}">'
                   f'<p style="font-size:20px;line-height:1.4;color:{MUTED}">{a}</p>'
                   f'<div>{ic("arrow-right", 28, SEA, 2.2)}</div>'
                   f'<div><div style="font-size:22px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div>'
                   f'<p style="font-size:18.5px;line-height:1.4;color:{BODY};margin-top:3px">{t}</p></div></div>' for k, (a, h, t) in enumerate(VALUE))
    return at(120, y, 1680, f'{head}<div class="card" style="padding:0;overflow:hidden">{rows}</div>')


slide(f"""
{title("Your clients&#39; files come to you complete and checked")}
{value_table()}
{at(120, 808, 1680, f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px">'
    f'<div class="card dark" style="padding:24px 34px;display:flex;align-items:center;gap:28px;height:128px">'
    f'<span style="font-size:60px;font-weight:600;line-height:1;color:#fff;flex:none">96 hours</span>'
    f'<p style="font-size:19px;line-height:1.45;color:{PALE}">to get, prepare and submit the documents for one import into Kuwait, in the World Bank&#39;s last measure</p></div>'
    f'<div class="card" style="padding:24px 34px;display:flex;align-items:center;height:128px">'
    f'<p style="font-size:22px;line-height:1.4;font-weight:600;color:{NAVY}">All of it free for brokers, for every client and every file.</p></div></div>')}
""", src=WORLD_BANK)

# ================================================================================================= 4 appointments
APPOINT = [("Signed in Sila", "Your client signs your appointment once, and for each shipment it asks you to clear, until either of you ends it."),
           ("Each shipment in brief", "Before you answer: the route and dates, the terms, the goods by tariff line, the approvals and the documents."),
           ("Accept or decline", "A new client, and each shipment. Declined, the client is told and chooses another broker.")]
SENT = [("Your office", "the documents you declare from, as each comes in"),
        ("Customs and the agencies", "the file and the documents each uses, before arrival"),
        ("Whoever had a document", "its corrected version, your client&#39;s bank included")]


def consent_card(y):
    rows = "".join(f'<div style="display:grid;grid-template-columns:250px 1fr;gap:20px;margin-top:8px">'
                   f'<span style="font-size:18.5px;font-weight:600;line-height:1.4;color:{NAVY}">{h}</span>'
                   f'<span style="font-size:18.5px;line-height:1.4;color:{BODY}">{t}</span></div>' for h, t in SENT)
    return at(120, y, 1060, f'<div class="card" style="padding:20px 28px;background:{SEA_SOFT};border-color:{mix(SEA, .22, SEA_SOFT)}">'
                            f'<div style="font-size:21px;font-weight:600;line-height:1.3;color:{NAVY}">Sent on by your client&#39;s consent, not by hand</div>'
                            f'<p style="font-size:17px;line-height:1.45;color:{MUTED};margin-top:4px">Its appointment consents to customs seeing its files; on each file, it can send documents on automatically.</p>{rows}</div>')


slide(f"""
{title("Clients appoint you in Sila, and their documents come to you")}
{shot("broker-requests", 120, 196, 1060)}
{grid(120, 196 + tall("broker-requests", 1060) + 30, 1060, APPOINT, cols=3, gap=(26, 40), hs=21, ls=18)}
{consent_card(772)}
{shot("broker-brief", 1240, 196, 560, "A client&#39;s shipment, in brief, before you answer")}
""", src=SCREENS)

# ================================================================================================= 5 the desk
DESK = [("Your next step on every file", "A client to answer, a declaration to prepare, approve or file, a question from customs: each opens where you act."),
        ("Every client at a glance", "Its open files, what each still needs and what is ready to declare, without opening one."),
        ("The weeks ahead", "Every client&#39;s arrivals by date, and what each party owes in the next two weeks."),
        ("New work from here", "Open a file for a client, or invite a new client by e-mail.")]
slide(f"""
{title("The desk shows what needs you across every client")}
{shot("broker-desk", 120, 196, 1060)}
{points(1240, 200, 560, DESK, gap=40)}
""", src=SCREENS)

# ================================================================================================= 6 a client's profile
CLIENT = [("Where each file stands", "What each party still owes, with any document out for correction marked, so you can answer your client at a glance."),
          ("The appointment and its consent", "Since when you act for it, and whether its files go to customs before arrival."),
          ("Company papers, never asked for twice", "Registration, import licence, signature authentication and chamber membership, with their dates, added to every new file."),
          ("Its HS codes, remembered", "The codes declared for this client before, so the same goods are declared the same way."),
          ("Messages, tied to the file", "Each one with the file it is about, seen by your whole team; no side chats to search.")]
slide(f"""
{title("Each client&#39;s files, papers and messages in one profile")}
{shot("broker-client", 120, 196, 900)}
{points(1090, 200, 710, CLIENT, gap=32)}
""", src=SCREENS)

# ================================================================================================= 7 signed and sealed
SEALED = [("Each party sends its own", "The supplier, the forwarder and the shipping agent each send their documents into the file, from a link if they have no account."),
          ("Signed and sealed", "Each document is signed by the person who sent it and sealed by its fingerprint: nobody can alter or adjust it between the parties."),
          ("A correction is a new version", "It comes from its sender again, and every version stays on the file."),
          ("Customs sees the same file before arrival", "With your client&#39;s consent, customs and the agencies read the signed documents while the goods travel, and ask you their questions on the file.")]
slide(f"""
{title("Every document arrives signed by its sender and sealed against change")}
{shot("broker-verify", 120, 196, 600, "A shipping agent&#39;s delivery order, checked by its fingerprint on Sila&#39;s verify page")}
{points(800, 200, 1000, SEALED, gap=32, hs=23, ls=19.5)}
{shot("broker-questions", 800, 676, 1000, "A question from customs about a client&#39;s invoice, on your desk")}
""", src=SCREENS)

# ================================================================================================= 8 checks
HOLD = ["A required document not in yet", "An invoice that doesn&#39;t add up", "A document already used on another file",
        "A consignee who isn&#39;t the import licence&#39;s holder", "A code not in Kuwait&#39;s tariff, or goods it prohibits", "A certificate out of date on arrival"]
FLAG = ["Weights a kilogram or more apart, or packages that differ", "An invoice that differs from the exporter&#39;s export declaration",
        "An origin the documents don&#39;t agree on", "Goods that differ from what the file declares", "A value Sila read that its sender hasn&#39;t confirmed"]


def rule_list(head, sub, rows, color):
    return (f'<div class="card" style="padding:24px 32px"><div class="h3" style="font-size:22px">{head}</div>'
            f'<p style="font-size:17px;line-height:1.45;color:{MUTED};margin-top:4px">{sub}</p>'
            + "".join(f'<div class="row" style="margin-top:10px;gap:12px;align-items:flex-start"><span style="width:8px;height:8px;border-radius:50%;background:{color};flex:none;margin-top:9px"></span>'
                      f'<p style="font-size:18px;line-height:1.4;color:{BODY}">{t}</p></div>' for t in rows) + '</div>')


slide(f"""
{title("Errors are caught before you declare, and put right by whoever sent them")}
{shot("broker-checks", 120, 196, 600)}
{shot("broker-corrected", 120, 196 + tall("broker-checks", 600) + 24, 600)}
{at(780, 196, 1020, rule_list("Holds your approval until put right", "Sent back to its sender with the reason; you approve once the corrected one is in.", HOLD, BAD))}
{at(780, 556, 1020, rule_list("Flagged for you to weigh", "Your call: approving past a flag is recorded on the file.", FLAG, SEA))}
{band("You don&#39;t chase the correction, and customs doesn&#39;t find the error after you file.", 902, x=780, w=1020)}
""", src=SCREENS)

# ================================================================================================= 9 Autofill
AUTO = [("The sender uploads its document", "The supplier, the forwarder or the shipping agent, on its request in Sila."),
        ("Autofill reads it into the form", "Each field Sila filled is tinted; a value read with low confidence is marked."),
        ("The sender checks and signs", "Against the document beside the form: it corrects what is wrong, and only it confirms a marked value."),
        ("You get the data", "On your declaration sheet as its sender confirmed it, with nothing to retype.")]
slide(f"""
{title("Documents reach you as data their senders confirmed, not scans to retype")}
{shot("broker-autofill", 120, 196, 740, "A supplier&#39;s commercial invoice, read by Autofill, before the supplier signs it")}
{at(940, 196, 860, column(AUTO))}
{band(BOLD + "Fixed rules, not AI judgement.</b> Sila&#39;s reading only fills the sender&#39;s form; every check is a fixed rule that gives the same answer every time.", 870, x=940, w=860, size=19)}
""", src=SCREENS)

# ================================================================================================= 10 the sheet and the filing package
SHEET = [("Every value ready to copy", "Grouped as on the customs declaration, each with a copy button: key the customs system from the sheet, not from scans."),
         ("Each value names its document", "The checked document it came from is beside it, if customs asks."),
         ("One filing package to attach", "The check report, the declaration values and the signed documents in one PDF, or each document on its own."),
         ("Verifiable by customs", "Its SHA-256 fingerprint shows the PDF is the one Sila made from the file, unchanged."),
         ("The declaration number on the file", "Record the temporary declaration number, for your client and your team.")]
slide(f"""
{title("Key the declaration from the sheet, and attach one filing package")}
{shot("broker-sheet", 120, 196, 880)}
{points(1070, 200, 730, SHEET, gap=28)}
{band("Sila isn&#39;t connected to the customs system: you file there, as today, and customs decides there.", 890, x=1070, w=730, size=19)}
""", src=SCREENS)

# ================================================================================================= 11 codes, value, duty, agencies
GOODS = [("Codes checked before you declare", "Each line&#39;s 12-digit code against Kuwait&#39;s tariff, with its description, its rate and the agencies it names; you confirm them."),
         ("A duty estimate for your client", "Tell your client what to pay before the goods land: the customs value (CIF: the invoice, the freight and any insurance premium) and the duty, at the Central Bank of Kuwait&#39;s rates. The customs system makes the final calculation."),
         ("The agencies&#39; plans, before arrival", "PAFN and PAI check the documents and set their inspection or sampling, with the day, while the goods travel: you know what happens on arrival, and when.")]
slide(f"""
{title("Know the codes, the duty and the agencies&#39; plans before the goods land")}
{shot("broker-goods", 120, 196, 1060)}
{shot("broker-agency", 120, 196 + tall("broker-goods", 1060) + 30, 532)}
{points(1240, 200, 560, GOODS, gap=36)}
""", src=SCREENS)

# ================================================================================================= 12 your team and every file
TEAM = [("Your team prepares", "Anyone in your office prepares the declaration from the checked documents; you hear when one waits for you."),
        ("You approve, with your signature", "Only your licensed brokers approve, each licence checked by Sila first; the signature stays on the file."),
        ("Who did what, on every file", "Every step, who took it and when, kept with the file."),
        ("Every file, searchable", "By file, invoice, bill of lading, goods or company; declared files under Archive."),
        ("Your office software", "API keys that act as the person who made them, read only or read and act. A key never signs.")]
slide(f"""
{title("Your team does the groundwork; you sign what is filed")}
{shot("broker-files", 120, 196, 860)}
{shot("broker-team", 120, 196 + tall("broker-files", 860) + 24, 860)}
{points(1060, 200, 740, TEAM, gap=34)}
""", src=SCREENS)

# ================================================================================================= 13 what you need to start
START = [("Register your brokerage", "With its commercial registration, customs broker licence, signature authentication and chamber of commerce membership."),
         ("Sila verifies it", "Each paper is checked with its issuer before your brokerage acts on a file."),
         ("Add your team", "Each person by e-mail. A licensed broker&#39;s own licence is checked before they approve."),
         ("Bring your clients", "Invite them by e-mail, or they appoint you from Sila.")]
start, _ = strip(START, 206, 230, gap=44, dark_last=False, hs=23, ls=18.5)
TERMS = [("Free for brokers", "No fee to register, to work your clients&#39; files or to add your team."),
         ("A browser, on a computer or a phone", "Nothing to install; your papers upload as PDFs or photos."),
         ("Arabic and English", "Every screen, for everyone on your team.")]
slide(f"""
{title("Start free, with your brokerage&#39;s papers")}
{start}
{shot("broker-papers", 120, 486, 1000, "Your brokerage&#39;s papers, verified by Sila")}
{at(1160, 486, 640, f'<div class="card dark" style="padding:34px 38px;height:{tall("broker-papers", 1000)}px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<div><div style="font-size:23px;font-weight:600;line-height:1.3;color:#fff">{h}</div><p style="font-size:18.5px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>'
              for h, t in TERMS) + '</div>')}
""", src=SCREENS)

# ================================================================================================= 14 close
slide(at(120, 300, 900, '<div style="font-size:96px;font-weight:600;line-height:1">Sila</div>'
                        f'<p style="margin-top:28px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every client file, checked before you declare</p>'
                        f'<p style="margin-top:44px;font-size:26px;line-height:1.5;color:{INK}">sila.team.kw@gmail.com</p>'), hero="hero-emblem-brand-right.jpg")


if __name__ == "__main__":
    with open(os.path.join(P.HERE, "broker.html"), "w", encoding="utf-8") as f:
        f.write(P.html(SLIDES, "Sila for customs brokers"))
    print("slides", len(SLIDES))
