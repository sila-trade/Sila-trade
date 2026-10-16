"""Sila for customs brokers: every function a broker has in Sila, what each replaces, shown on the platform's own screens.

A sales deck for licensed customs brokerages. Each function slide shows the screen it describes, taken from the static
demo on its sample companies, with a few lines on what it does and what it replaces (chasing documents on WhatsApp and
e-mail, retyping scans into MicroClear, problems found at the counter). It claims only what the product does today
(web/src/app/broker, components/sila, lib/sila): the broker files in MicroClear from Sila's sheet, and customs and the
agencies decide in their own systems. No prices, no market strategy.

The design and helpers are the business plan's (build_plan.py), laid out as the deck for government (build_gov.py).
The screens are in assets/broker, taken at 1440 px wide and twice the pixels.

    python3 build_broker.py && NODE_PATH=$(npm root -g) DECK=broker node render.js --previews
"""
import os

from PIL import Image

import build_plan as P
from build_plan import (NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE,
                        RULE_DARK, at, ic, title, bubble, item, tick, mix)

SHOTS = "assets/broker"
SLIDES = []
DEMO = "The Sila demo, on its sample companies and files (16 Oct 2026)"


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def shot(name, x, y, w, caption="", h=None):
    """a screen from the demo, at its own proportions (or cut to h), with a line under it saying what it shows"""
    iw, ih = Image.open(os.path.join(P.HERE, SHOTS, name + ".jpg")).size
    full = round(w * ih / iw)
    box = (f'<div style="width:{w}px;height:{h or full}px;overflow:hidden;border-radius:14px;border:1px solid {CARD_LINE};background:#fff">'
           f'<img src="{SHOTS}/{name}.jpg" style="display:block;width:{w}px;height:{full}px" alt=""></div>')
    cap = f'<p style="font-size:17px;line-height:1.4;color:{MUTED};margin-top:12px">{caption}</p>' if caption else ""
    return at(x, y, w, box + cap)


def points(x, y, w, rows, gap=30, size=50, hs=23, ls=19):
    """a column of icon, head and one line"""
    return at(x, y, w, "".join(f'<div style="margin-bottom:{0 if k == len(rows) - 1 else gap}px">{item(i, h, t, size=size, hs=hs, ls=ls)}</div>'
                               for k, (i, h, t) in enumerate(rows)))


def grid(x, y, w, rows, cols=2, gap=(28, 48), size=46, hs=21, ls=18):
    """icon, head and one line, in columns"""
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;display:grid;grid-template-columns:repeat({cols},1fr);'
            f'row-gap:{gap[0]}px;column-gap:{gap[1]}px">' + "".join(item(i, h, t, size=size, hs=hs, ls=ls) for i, h, t in rows) + '</div>')


def band(icon, text, y, x=120, w=1680, color=SEA, bg=SEA_SOFT):
    return at(x, y, w, f'<div style="min-height:70px;border-radius:14px;background:{bg};border:1px solid {mix(color, .22, bg)};display:flex;'
                       f'align-items:center;gap:16px;padding:16px 26px">{ic(icon, 26, color)}<span style="font-size:20px;line-height:1.45;color:{NAVY}">{text}</span></div>')


def strip(steps, y, h, x0=120, w=1680, gap=50, dark_last=True, hs=22, ls=17.5):
    """cards in a row, joined by arrows: a job with an order, without numbers"""
    bw = (w - gap * (len(steps) - 1)) / len(steps)
    out = []
    for i, (icon, head, line) in enumerate(steps):
        dark = dark_last and i == len(steps) - 1
        bx = x0 + i * (bw + gap)
        out.append(at(round(bx), y, round(bw), f'<div class="card{" dark" if dark else ""}" style="height:{h}px;padding:26px 26px;display:flex;flex-direction:column">'
                                               f'{ic(icon, 34, PALE if dark else SEA)}<div style="font-size:{hs}px;font-weight:600;line-height:1.3;margin-top:16px;color:{"#fff" if dark else NAVY}">{head}</div>'
                                               f'<p style="font-size:{ls}px;line-height:1.45;margin-top:6px;color:{PALE if dark else BODY}">{line}</p></div>'))
        if i < len(steps) - 1:
            out.append(at(round(bx + bw + (gap - 28) / 2), y + h // 2 - 14, 28, ic("arrow-right", 28, SEA, 2.2)))
    return "".join(out), bw


# ================================================================================================= cover
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Sila for customs brokers</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every client file, checked before you declare</p>'
              f'<p style="margin-top:18px;font-size:27px;line-height:1.45;color:{INK};max-width:900px">Your clients&#39; documents come into one file per shipment from the parties that issue them, '
              f'checked as they arrive, and become the declaration sheet you file in MicroClear from.</p>')
slide(at(120, 300, 1000, COVER_TEXT), hero="hero-emblem-right.jpg")

# ================================================================================================= what Sila is for a broker
FOR3 = [("inbox", "What reaches you", ["Each client&#39;s shipments, by a signed appointment",
                                       "Every document, from the party that issues it",
                                       "Problems already sent back to their sender"]),
        ("file-check", "What your office does", ["Works through the desk, one next step per file",
                                                 "Prepares the declaration from checked documents",
                                                 "A licensed broker approves it and signs"]),
        ("landmark", "What stays as it is", ["You file the declaration in MicroClear",
                                             "Customs and the agencies decide in their own systems",
                                             "Your clients choose and appoint their broker"])]
TERMS = [("monitor", "Nothing to install: a browser"), ("server", "MicroClear untouched"),
         ("languages", "Arabic and English"), ("globe", "Sea, air and land; any origin")]

slide(f"""
{title("One file per shipment, from the first document to MicroClear")}
{at(120, 188, 1560, f'<p style="font-size:25px;line-height:1.5;color:{INK}">Sila is a trade platform. The importer, the supplier, the forwarder and the shipping agent send each shipment&#39;s documents into one file, and fixed rules check them as they arrive. Your office works every client&#39;s file there and files the declaration in MicroClear from Sila&#39;s sheet.</p>')}
<div style="position:absolute;left:120px;top:330px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
{"".join(f'<div class="card" style="padding:36px 36px 34px;height:420px"><div class="row" style="align-items:center;gap:16px">{bubble(i, 60)}<div class="h3" style="font-size:26px">{h}</div></div>'
         + "".join(tick(t, OK, 22, BODY, 28) for t in lines) + '</div>' for i, h, lines in FOR3)}
</div>
{at(120, 790, 1680, f'<div class="card dark" style="padding:30px 40px;display:grid;grid-template-columns:repeat(4,1fr);gap:28px">'
    + "".join(f'<div class="row" style="align-items:center;gap:16px">{ic(i, 30, PALE)}<span style="font-size:21px;font-weight:600;line-height:1.3;color:#fff">{t}</span></div>' for i, t in TERMS)
    + '</div>')}
""", src="The Sila platform as built: the broker workspace.")

# ================================================================================================= the broker's day
DAY = [("layout-dashboard", "Open the desk", "What needs you across every client, the files to fix first."),
       ("inbox", "Answer", "A new client&#39;s appointment, a client&#39;s message, a question from customs."),
       ("mail", "Remind, don&#39;t chase", "Each party sees what it owes in Sila; one press reminds it."),
       ("file-pen-line", "Prepare and approve", "A colleague prepares the sheet; a licensed broker signs it."),
       ("landmark", "File in MicroClear", "Key it from the sheet, attach the package, record the number.")]
TODAY = ["Documents chased on WhatsApp and e-mail, one party at a time",
         "Values retyped from scans into MicroClear",
         "A weight or an HS code that disagrees, found at the customs counter",
         "The client&#39;s licence and registration asked for again"]
WITH = ["Each party sends its own documents into the file, through Sila",
        "Values copied from the sheet, each from its checked document",
        "A disagreement goes back to the sender as soon as the document arrives",
        "Company papers kept once on the client&#39;s account"]


def compare_card(head, rows, glyph, color, dark=False):
    fg = "#fff" if dark else NAVY
    return (f'<div class="card{" dark" if dark else ""}" style="padding:30px 36px;height:100%">'
            f'<div style="font-size:26px;font-weight:600;color:{fg}">{head}</div>'
            + "".join(f'<div class="row" style="margin-top:24px;gap:14px">{ic(glyph, 26, color, 2.2)}<p style="font-size:22px;line-height:1.4;color:{PALE if dark else BODY}">{r}</p></div>' for r in rows)
            + '</div>')


day, _ = strip(DAY, 200, 236)
slide(f"""
{title("A broker&#39;s day in Sila, from the desk to the MicroClear number")}
{day}
<div style="position:absolute;left:120px;top:500px;width:1680px;height:420px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 {compare_card("Today", TODAY, "x", BAD)}
 {compare_card("With Sila", WITH, "check", PALE, dark=True)}
</div>
""", src="The Sila platform as built: the broker&#39;s desk, the file, the declaration sheet.")

# ================================================================================================= the desk
DESK = [("list-checks", "Needs you", "Each file&#39;s next step that is yours, soonest arrival first, with its button to answer, prepare, approve or file."),
        ("list-ordered", "Clients that need you first", "Clients with files to fix or documents you owe lead; within each, files to fix come first."),
        ("calendar-clock", "Arriving and due", "Every client&#39;s arrivals by date, and what each party owes in the next two weeks."),
        ("file-plus", "Open a file, invite a client", "Open a file for a client who appointed you, or invite a new client by e-mail.")]

slide(f"""
{title("The desk puts every client&#39;s files in the order you work them")}
{shot("desk", 120, 200, 1060)}
{points(1240, 206, 560, DESK, gap=34)}
""", src=DEMO + ": the desk of Al-Mirqab Customs Brokerage.")

# ================================================================================================= appointments
APPOINT = [("handshake", "A signed appointment", "The importer signs it in Sila for a year, and chooses whether its files go to customs before arrival."),
           ("circle-check", "Accept or decline", "Accepted, the client and its shipments are on your desk. Declined, with a reason if you give one, the client is told."),
           ("user-plus", "Invite your clients", "By e-mail: they register their company and sign your appointment."),
           ("file-check", "On every file", "The appointment is attached to each of the client&#39;s files, with its dates on the client&#39;s profile.")]
slide(f"""
{title("Clients appoint you in Sila, and you accept or decline")}
{shot("appoint-sign", 120, 200, 430, "The importer signs your appointment")}
{shot("requests", 610, 200, 1190, "Your requests: the appointment, waiting for your answer")}
{grid(610, 530, 1190, APPOINT)}
""", src=DEMO + ": an importer signs the brokerage&#39;s appointment, then the brokerage&#39;s requests.")

# ================================================================================================= clients
CLIENT = [("file-text", "Every file and what it still needs", "From each party, with what is wrong where a check failed."),
          ("file-check", "Company papers kept once", "Registration, import licence, signatures and chamber membership, with expiry dates, read from the client&#39;s account on every file."),
          ("tags", "The HS codes used for the client", "So the same goods are declared the same way."),
          ("message-square", "Suppliers and the conversation", "The client&#39;s usual suppliers, and every message with the client, tied to its file.")]
slide(f"""
{title("Each client&#39;s files, papers and history in one profile")}
{shot("client", 120, 196, 1000, h=800)}
{points(1180, 206, 620, CLIENT, gap=36)}
""", src=DEMO + ": a client&#39;s profile.")

# ================================================================================================= documents arrive through Sila
ARRIVE = [("list-checks", "A checklist from Kuwait&#39;s rules", "Built for each file from the goods, the mode and the origin: who sends each document, and by when."),
          ("send", "From the party that issues it", "The importer, supplier, forwarder and shipping agent each send theirs, or from a link if they aren&#39;t registered."),
          ("mail", "Remind in one press", "Overdue documents are flagged; the reminder reaches the party by e-mail or notice."),
          ("ban", "No chasing on WhatsApp or e-mail", "E-mail only carries the notice and the link; the document comes into the file.")]
slide(f"""
{title("Each party sends its own documents into the file, through Sila")}
{shot("checklist", 120, 196, 1000, "Your view of a file: each party, what it owes and by when")}
{shot("asked", 1160, 196, 640, "The supplier&#39;s view: what it is asked for, and what each document needs")}
{grid(1160, 590, 640, ARRIVE[:2], cols=1, gap=(28, 0), size=44, hs=20, ls=17.5)}
{grid(120, 844, 1000, ARRIVE[2:], cols=2, gap=(28, 40), size=44, hs=20, ls=17.5)}
""", src=DEMO + ": a file collecting documents, as the broker and as the supplier see it.")

# ================================================================================================= checked on arrival
CHECKS = ["Weights and packages agree", "HS codes are in Kuwait&#39;s tariff", "Invoice adds up", "Licence holder is the consignee",
          "Documents not used on another file", "Documents match what the file declares", "Origin agrees and is certified",
          "Invoice on the deal&#39;s terms", "Documents signed by their senders"]
slide(f"""
{title("Each document is checked against the others and Kuwait&#39;s tariff")}
{shot("checks", 120, 196, 1000, "A road consignment note heavier than the invoice and packing list: returned to its sender")}
{at(1180, 206, 620, f'<div class="card" style="padding:30px 34px"><div class="h3" style="font-size:23px">The checks on every file</div>'
    + "".join(tick(t, OK, 19, BODY, 13) for t in CHECKS) + '</div>')}
{at(1180, 724, 620, item("undo-2", "Back to the sender, at once", "A failed check goes back to the document&#39;s sender with the reason, while it can still be fixed.", size=48, hs=21, ls=18))}
{at(1180, 864, 620, item("scale", "Fixed rules, shown in full", "Each check names its rule and the documents it compares; nothing is judged by AI.", size=48, hs=21, ls=18))}
""", src=DEMO + ": the documents and checks of a file with a problem to fix.")

# ================================================================================================= Autofill
AUTO = [("scan-line", "Read from the upload", "When the sender presses Autofill, Sila reads the document onto the form, shown beside it."),
        ("user-check", "Only the sender confirms", "Where Sila isn&#39;t sure of a field, the sender confirms it or corrects it; nobody else can."),
        ("signature", "Nothing sent until signed", "The sender signs, and the checks run at once."),
        ("copy", "No retyping on your side", "Documents reach you as data their senders confirmed; your own, such as the delivery order, take the same path.")]
slide(f"""
{title("Autofill reads each upload into fields, and its sender confirms them")}
{shot("invoice-read", 120, 196, 560, "The supplier sends its invoice: what Sila read, checked before signing")}
{shot("hansa-confirm", 740, 196, 1060, "A field Sila read with low confidence: for its sender to confirm")}
{grid(740, 664, 1060, AUTO, gap=(30, 44), size=46, hs=21, ls=18)}
""", src=DEMO + ": submitting a commercial invoice, and a certificate of origin to confirm. Sila&#39;s AI scope: AI only reads uploads into fields.")

# ================================================================================================= corrections, questions and messages
TALK = [("undo-2", "Send a document back", "With the reason: its sender sees it on their checklist and sends a corrected version, checked again."),
        ("message-square", "Messages tied to the file", "With the client, or the supplier, forwarder or shipping agent on the file; linked to the document, kept and never edited."),
        ("landmark", "Questions from customs and the agencies", "They reach you on the file. Answer in words, or pass the request to whoever issues the document."),
        ("eye", "Seen by the whole team", "Every message and answer sits on the file, not on one person&#39;s phone.")]
slide(f"""
{title("Corrections, questions and messages stay on the file")}
{shot("messages", 120, 196, 1000, "A conversation with a client about a document Sila found heavier than the packing list")}
{points(1180, 206, 620, TALK, gap=34)}
""", src=DEMO + ": the brokerage&#39;s messages, by file.")

# ================================================================================================= the declaration sheet
SHEET = [("file-text", "Grouped as on the customs declaration", "Declaration, parties, transport, goods, value and duty, certificates and permits."),
         ("file-search", "Each value names its source", "The checked document it came from sits beside it."),
         ("copy", "A copy button on every field", "Key MicroClear from the sheet, not from scans."),
         ("list-checks", "Three steps, one at a time", "Prepare, approve, file in MicroClear: the sheet shows which is next and who takes it.")]
slide(f"""
{title("The declaration sheet is built from the checked documents")}
{shot("sheet", 120, 196, 1000)}
{points(1180, 206, 620, SHEET, gap=36)}
""", src=DEMO + ": the declaration sheet of a file waiting for the licensed broker&#39;s approval.")

# ================================================================================================= codes, value, duty, agencies
GOODS = [("tags", "Codes against Kuwait&#39;s tariff", "Each line&#39;s 12-digit code with the tariff&#39;s description and rate; you confirm the codes once."),
         ("coins", "Customs value and a duty estimate", "The CIF value from the invoice, freight and insurance. MicroClear makes the final calculation."),
         ("flask-conical", "The agencies each line needs", "PAFN, PAI and the others the tariff names, and the plan an agency set, such as samples or an inspection, with its day."),
         ("scale", "Decided in their own systems", "Sila records each agency&#39;s decision with its reference; it never grants one.")]
slide(f"""
{title("HS codes, customs value, duty and agencies, before arrival")}
{shot("goods-duty", 120, 196, 1060, "Goods and duty on a file of spices, codes confirmed")}
{shot("agencies", 120, 690, 520, "The food authority&#39;s plan, set before arrival")}
{points(1240, 206, 560, GOODS, gap=40)}
""", src=DEMO + ": a file&#39;s goods, duty and agencies. Kuwait&#39;s customs tariff; PAFN Resolution 6/2023.")

# ================================================================================================= the licensed broker approves
APPROVE = [("users", "Anyone on the team prepares", "From the checked documents. What is still open is listed; preparing anyway is recorded on the file."),
           ("badge-check", "Only a licensed broker approves", "Each licensed broker&#39;s own licence is checked by Sila."),
           ("signature", "Approval is a signature", "Reviewed against the filing package, signed, and kept in the evidence ledger."),
           ("mail", "The approver is told", "When a colleague prepares a sheet, the licensed broker hears of it.")]
slide(f"""
{title("Your team prepares; a licensed broker approves and signs")}
{shot("approve-sign", 120, 196, 470, "The licensed broker signs the approval")}
{shot("approve-mona", 640, 196, 440, "A colleague without a licence prepared it: the approval waits for the licensed broker")}
{points(1160, 206, 640, APPROVE, gap=36)}
""", src=DEMO + ": the declaration sheet, as the licensed broker and as a colleague see it.")

# ================================================================================================= filed in MicroClear
FILE = [("file-stack", "One filing package to attach", "The check report, the values and the signed documents in one PDF, or each document on its own."),
        ("qr-code", "Officers scan its QR code", "To see the documents behind the declaration, as their senders signed them."),
        ("hash", "Record the MicroClear number", "The temporary declaration number goes on the file, for the client and your team."),
        ("database", "Declaration data on the WCO Data Model", "A download, for any customs system.")]
slide(f"""
{title("You file in MicroClear from the sheet, then record its number in Sila")}
{shot("package", 120, 196, 620, "The filing package&#39;s check report")}
{shot("filed-step", 790, 196, 400, "The steps, once the number is recorded")}
{points(1250, 206, 550, FILE, gap=36)}
{band("landmark", "Sila never files into MicroClear: you file there, as today, and customs decides there.", 884, x=790, w=1010)}
""", src=DEMO + ": the filing package and the declaration steps of a filed file.")

# ================================================================================================= every file, the team
OFFICE = [("search", "Every file, searchable", "By file, invoice, bill of lading, goods or company; past files under Archive."),
          ("history", "Each file&#39;s history", "Every step, who took it and when, kept with the file."),
          ("users", "Team members and roles", "Everyone works every client file; admins add and remove people; licensed brokers approve."),
          ("key-round", "API keys for your office software", "Read, or read and act, as a member of the team. A key never signs.")]
slide(f"""
{title("Every file, open or filed, and your whole team in one place")}
{shot("archive", 120, 196, 820, "All files, the archive open")}
{shot("team", 120, 556, 820, "The team: who prepares and who approves")}
{points(1020, 206, 780, OFFICE, gap=44)}
""", src=DEMO + ": all files and the team. API keys: the account page of the platform as built.")

# ================================================================================================= how a file flows
FLOW = [("handshake", "Appointed", "The importer signs your appointment."),
        ("file-plus", "Opened", "By the importer, or by you for a client; the checklist is built."),
        ("send", "Documents in", "Each party sends its own; Sila checks each as it arrives."),
        ("undo-2", "Fixed at the source", "A failed check goes back to its sender."),
        ("file-pen-line", "Prepared and approved", "A colleague prepares; a licensed broker signs."),
        ("landmark", "Filed in MicroClear", "From the sheet, with the filing package; the number recorded.")]
flow, bw = strip(FLOW, 206, 250, gap=40, hs=22, ls=18)
mid = 120 + 5 * (bw + 40) - 20
slide(f"""
{title("A file from opening to filed in MicroClear")}
{flow}
{at(120, 476, round(mid - 120 - 20), f'<div style="height:6px;border-radius:3px;background:{SEA}"></div><p style="font-size:17px;font-weight:600;color:{SEA};margin-top:10px">On Sila</p>')}
{at(round(mid + 20), 476, round(1800 - mid - 20), f'<div style="height:6px;border-radius:3px;background:{NAVY}"></div><p style="font-size:17px;font-weight:600;color:{NAVY};margin-top:10px">In MicroClear, as today</p>')}
<div style="position:absolute;left:120px;top:590px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:32px 36px;height:200px">{item("eye", "Before arrival, with the importer&#39;s consent", "Customs at the arrival post and the agencies that approve the goods see the file and its documents; their questions come to you on it.", size=52, hs=22, ls=19)}</div>
 <div class="card" style="padding:32px 36px;height:200px">{item("scale", "After filing, in the systems that own it", "Customs&#39; decision, the duty and the release follow in MicroClear, and each agency&#39;s release in its own system, as today.", size=52, hs=22, ls=19)}</div>
</div>
""", src="The Sila platform as built: the import procedure as far as Sila goes (lib/sila/procedure.ts).")

# ================================================================================================= what you need to start
START = [("user-plus", "Register the brokerage", "With its commercial registration, customs broker licence, signature authentication and chamber membership."),
         ("badge-check", "Sila verifies it", "Sila&#39;s reviewers check the papers; clients&#39; appointments reach you once it is verified."),
         ("users", "Add your team", "Each person sets their own sign-in; each licensed broker&#39;s licence is checked."),
         ("handshake", "Bring your clients", "Invite them by e-mail, or they appoint you from Sila.")]
NEED = ["A browser, on a computer or a phone", "Your office papers, as a PDF or photos", "Your clients&#39; e-mail addresses"]
SAME = [("landmark", "You file in MicroClear, as today"), ("scale", "Customs and the agencies decide in their own systems"),
        ("handshake", "Your clients choose and appoint their broker"), ("languages", "Every screen in Arabic and English")]
start, _ = strip(START, 206, 250, gap=44, dark_last=False)
slide(f"""
{title("What your office needs to start")}
{start}
{at(120, 512, 820, f'<div class="card" style="padding:32px 36px;height:330px"><div class="h3" style="font-size:24px">What you need</div>'
    + "".join(tick(t, SEA, 21, NAVY, 26) for t in NEED) + '</div>')}
{at(980, 512, 820, f'<div class="card dark" style="padding:32px 36px;height:330px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{ic(i, 30, PALE)}<span style="font-size:22px;font-weight:600;line-height:1.35;color:#fff">{t}</span></div>' for i, t in SAME)
    + '</div>')}
""", src="The Sila platform as built: registration, verification and the team.")

# ================================================================================================= close
slide(at(120, 300, 900, '<div style="font-size:96px;font-weight:600;line-height:1">Sila</div>'
                        f'<p style="margin-top:28px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Every client file, checked before you declare</p>'
                        f'<p style="margin-top:44px;font-size:26px;line-height:1.5;color:{INK}">sila.team.kw@gmail.com</p>'), hero="hero-emblem-brand-right.jpg")


if __name__ == "__main__":
    with open(os.path.join(P.HERE, "broker.html"), "w", encoding="utf-8") as f:
        f.write(P.html(SLIDES, "Sila for customs brokers"))
    print("slides", len(SLIDES))
