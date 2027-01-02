"""Sila for importers and logistics companies: what a shipment's parties gain from Sila, on the platform's own screens.

A short deck for importers and for the forwarders, carriers and shipping agents that move their goods, laid out as the
deck for customs brokers (build_broker.py), whose helpers it uses: each slide's benefit in its title, one visual, one
value per line. It claims only what the platform does as it runs (web/src/lib/sila): one file per shipment; each party
sends its own documents into it, from a link if it has no account (a supplier named without its e-mail sends nothing:
the importer sends its documents itself); fixed rules check each one and send what is wrong back to its sender; customs
and the agencies read the file before arrival where the importer consents, and decide in their own systems. Nothing
internal (no market, revenue or plan), no declaration filed by Sila, no law cited, one sourced figure (demurrage).

The screens are the broker deck's, those that show no broker's desk: assets/img/broker-{autofill,checks,corrected,
goods,agency,library,verify}.jpg and screen-agency-plan.jpg, taken on the platform as it runs with sample companies.

    python3 build_trade.py && NODE_PATH=$(npm root -g) DECK=trade node render.js --previews
"""
import os

import build_plan as P
from build_plan import (NAVY, INK, BODY, MUTED, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, PALE, CARD_LINE, at, title, mix,
                        journey_axis, journey_col, journey_band, JX)
from build_broker import BOLD, SCREENS, item, points, grid, band, shot, place, tall, column, strip, chip, down

SLIDES = []
TAGLINE = "Every shipment&#39;s documents in one place, checked while the goods travel"


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def card(head, lines, dark=False, pad="34px 40px", h=560):
    """a card with a title and one value per line, spread over its height"""
    fg, sub = ("#fff", PALE) if dark else (NAVY, BODY)
    rows = "".join(f'<div style="padding:20px 0;border-top:1px solid {mix(PALE, .25, NAVY) if dark else LINE}">'
                   f'<div style="font-size:24px;font-weight:600;line-height:1.3;color:{fg}">{a}</div>'
                   f'<p style="font-size:20px;line-height:1.45;color:{sub};margin-top:6px">{b}</p></div>' for a, b in lines)
    return (f'<div class="card{" dark" if dark else ""}" style="padding:{pad};height:{h}px;display:flex;flex-direction:column;justify-content:space-between">'
            f'<div style="font-size:28px;font-weight:600;color:{fg};padding-bottom:6px">{head}</div>{rows}</div>')


# ================================================================================================= 1 cover
slide(place(120, 64, 1100, '<div style="font-size:84px;font-weight:600;line-height:1.05">Sila for importers and logistics companies</div>'
                           f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">{TAGLINE}</p>'), hero="cover-film.jpg")

# ================================================================================================= 2 in one page
OVERVIEW = [("One file per shipment.",
             "By sea, air or land, from any origin and on any payment terms: every party to the shipment works from the same file, "
             "and each sees what its part needs."),
            ("Each party sends its own documents.",
             "The supplier, the forwarder, the shipping agent, the certificate issuers and the bank send theirs into the file, "
             "through Sila. Nobody forwards scans, and nobody retypes them."),
            ("Checked as they arrive.",
             "Fixed rules compare each document with the others and Kuwait&#39;s import rules. What is wrong goes back to whoever "
             "sent it while the goods are still on their way, so they clear when they arrive.")]


def flow_card():
    label = lambda t: f'<div style="font-size:19px;font-weight:600;color:{MUTED};margin-bottom:14px">{t}</div>'
    box = lambda head, line, dark=False: (f'<div class="card{" dark" if dark else ""}" style="padding:22px 28px;text-align:center">'
                                          f'<div style="font-size:25px;font-weight:600;{"color:#fff" if dark else ""}">{head}</div>'
                                          f'<p style="font-size:19px;line-height:1.45;color:{PALE if dark else BODY};margin-top:4px">{line}</p></div>')
    three = lambda a, b, c: f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">{chip(a, h=68, fs=20)}{chip(b, h=68, fs=20)}{chip(c, h=68, fs=20)}</div>'
    return (f'<div class="card" style="padding:34px 36px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">'
            + label("Each document from whoever issues it")
            + three("Supplier", "Forwarder or carrier", "Shipping agent")
            + f'<div style="height:14px"></div>' + three("Certificate issuers", "Bank", "Insurer")
            + down(30, 14)
            + box("One file for the shipment", "Every document in, checked, and seen by each party it concerns", dark=True)
            + down(30, 14)
            + label("Used by every party that needs it")
            + three("You and your team", "Your customs broker", "Customs and the agencies") + '</div>')


slide(f"""
{title("One file per shipment, with every party on it")}
{at(120, 286, 840, '<div class="txt">' + "".join(f'<p style="font-size:27px;line-height:1.5;margin-bottom:56px">{BOLD}{h}</b> {t}</p>' for h, t in OVERVIEW) + '</div>')}
{at(1040, 226, 760, flow_card())}
""")

# ================================================================================================= 3 what changes
TODAY = ["You chase the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.",
         "Documents arrive as scans and photos, and each party retypes what it needs from them.",
         "A wrong or missing document shows up at the port, while the containers wait.",
         "Nobody sees where a shipment stands without calling round."]
WITH = ["Each party sends its own documents into the file. Sila asks them, and reminds whoever is late.",
        "Each document arrives as data its sender confirmed, and every party reads the same values.",
        "Each document is checked as it arrives, and put right by its sender while the goods travel.",
        "Every shipment shows what is in, what is still owed, by whom and by when."]


def before_after(y=190, row=118):
    def col(head, lines, dark):
        fg, sub = ("#fff", PALE) if dark else (NAVY, BODY)
        rows = "".join(f'<div style="height:{row}px;display:flex;align-items:center;{"" if k == 0 else f"border-top:1px solid {mix(PALE, .25, NAVY) if dark else LINE};"}">'
                       f'<p style="font-size:22px;line-height:1.4;color:{fg if dark else sub}">{t}</p></div>' for k, t in enumerate(lines))
        return (f'<div class="card{" dark" if dark else ""}" style="padding:26px 36px 8px">'
                f'<div style="font-size:24px;font-weight:600;color:{fg};padding-bottom:14px">{head}</div>{rows}</div>')
    return at(120, y, 1680, f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px">{col("Today", TODAY, False)}{col("With Sila", WITH, True)}</div>')


slide(f"""
{title("Stop chasing documents, and stop paying for the days they cost")}
{before_after()}
{band(BOLD + "Demurrage runs from the sixth day: KD 10–20 a container a day, KD 40–80 after day 21.</b> A file that is complete before arrival doesn&#39;t wait at the port.", 832, size=21)}
""", src="Maersk Kuwait import tariff; RCL (8 Dec 2023) and Emirates Line local charges.")

# ================================================================================================= 4 each party sends its own
SEND = [("You open the file", "The goods, the route, the terms and the parties, once. Sila lists the documents the shipment needs."),
        ("Sila asks each party", "By e-mail, with a link to its part of the file: no account needed, and nothing to install."),
        ("The sender uploads and confirms", "Autofill reads its document into the form; it checks each value against the document and signs."),
        ("Every party has it", "The moment it is sent, checked, and seen by each party it concerns.")]
slide(f"""
{title("Your partners send their documents straight into the file")}
{shot("broker-autofill", 120, 196, 740, "A supplier&#39;s commercial invoice, read by Autofill, before the supplier signs it")}
{at(940, 196, 860, column(SEND))}
{band(BOLD + "A supplier that won&#39;t use Sila?</b> Name it without its e-mail and send its documents yourself: Sila asks it nothing, and the file still holds everything the shipment needs.", 844, x=940, w=860, size=19)}
""", src=SCREENS)

# ================================================================================================= 5 checks
SENT_BACK = ["A required document not in yet", "An invoice that doesn&#39;t add up", "A document already used on another file",
             "A consignee who isn&#39;t the import licence&#39;s holder", "A code not in Kuwait&#39;s tariff, or goods it prohibits",
             "A certificate out of date on arrival"]
FLAGGED = ["Weights a kilogram or more apart, or packages that differ", "An invoice that differs from the exporter&#39;s export declaration",
           "An origin the documents don&#39;t agree on", "Goods that differ from what the file declares"]


def rule_list(head, sub, rows, color):
    return (f'<div class="card" style="padding:24px 32px"><div class="h3" style="font-size:22px">{head}</div>'
            f'<p style="font-size:17px;line-height:1.45;color:{MUTED};margin-top:4px">{sub}</p>'
            + "".join(f'<div class="row" style="margin-top:10px;gap:12px;align-items:flex-start"><span style="width:8px;height:8px;border-radius:50%;background:{color};flex:none;margin-top:9px"></span>'
                      f'<p style="font-size:18px;line-height:1.4;color:{BODY}">{t}</p></div>' for t in rows) + '</div>')


slide(f"""
{title("Errors are caught as documents arrive, and corrected by whoever sent them")}
{shot("broker-checks", 120, 196, 600, "The checks on a file, each with the documents it compared")}
{shot("broker-corrected", 120, 196 + tall("broker-checks", 600) + 76, 600, "A document its sender is correcting: nothing for you to do", h=tall("broker-corrected", 600) - round(148 * 600 / 1488), top=148)}
{at(780, 196, 1020, rule_list("Sent back to be put right", "To the document&#39;s sender, with the reason, while the goods are on their way.", SENT_BACK, BAD))}
{at(780, 556, 1020, rule_list("Flagged for you and your broker", "Shown on the file with the documents that disagree, for you to weigh.", FLAGGED, SEA))}
{band(BOLD + "Fixed rules, not AI judgement:</b> every check gives the same answer every time, and names the documents it compared.", 902, x=780, w=1020, size=19)}
""", src=SCREENS)

# ================================================================================================= 6 the weeks at sea
BEFORE = [("send", "Each party sends its own documents", "Into one file, checked as they come in."),
          ("undo-2", "Errors go back to their sender", "While the supplier can still fix them."),
          ("ban", "Goods Kuwait won&#39;t admit show first", "A ban or suspension is flagged before loading, not after the voyage.")]
AT_SEA = [("flask-conical", "The agencies plan ahead", "With your consent, they read the documents and set any inspection or sampling, with its day."),
          ("file-search", "What they need comes from origin", "A missing certificate is asked of its issuer now, not fetched while the goods wait."),
          ("coins", "The duty is known", "The customs value and the estimated duty, from the checked invoice."),
          ("file-check", "The delivery order is in hand", "Asked of the shipping agent on the file, and issued there.")]
ARRIVAL = [("timer", "Ready to clear", "Every document in and checked; your broker declares as soon as the goods arrive."),
           ("badge-check", "No surprises at the port", "The goods leave on the plan made before arrival.")]
slide(f"""
{title("The weeks at sea become working time")}
{journey_axis(sea_label="At sea: the file is completed and checked", sea_color=SEA)}
{journey_col(JX[0], JX[1] - 20, "Before departure", BEFORE, OK, OK_SOFT)}
{journey_col(JX[1] + 20, JX[2] - 20, "At sea", AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(JX[2] + 20, JX[3], "On arrival", ARRIVAL, OK, OK_SOFT)}
{journey_band("timer", "Problems are fixed while they are cheap to fix: at origin, before the goods reach the port.", OK, OK_SOFT)}
""")

# ================================================================================================= 7 know before you ship
KNOW = [("Codes checked against Kuwait&#39;s tariff", "Each line&#39;s 12-digit code with its description, its rate and the agencies it names. "
                                                    "A code not in the tariff, or goods it prohibits, is caught before you ship."),
        ("The duty, before the goods land", "The customs value and the estimated duty, at the Central Bank of Kuwait&#39;s rates. "
                                            "The customs system makes the final calculation."),
        ("The approvals each product needs", "The certificates and tests each agency asks of the goods, with the rule behind each, "
                                             "so you ask your supplier for them before it ships.")]
slide(f"""
{title("Know the rules, the duty and the approvals before you buy")}
{shot("broker-goods", 120, 196, 1060)}
{shot("broker-library", 120, 196 + tall("broker-goods", 1060) + 30, 700, h=1000 - (196 + tall("broker-goods", 1060) + 30))}
{points(1240, 200, 560, KNOW, gap=44, hs=23, ls=19.5)}
{band(BOLD + "Kuwait&#39;s import rules in one place:</b> the tariff line by line, what each agency requires, and the customs circulars in force, kept current from the regulators&#39; published sources.", 902, x=860, w=940, size=18)}
""", src=SCREENS)

# ================================================================================================= 8 customs and the agencies
EARLY = [("Shared with your consent", "You choose to share a file with customs and the agencies before the goods arrive."),
         ("They read it while the goods travel", "The signed documents and the checks on them, with nothing sent by hand."),
         ("Inspections set in advance", "Any inspection or sampling is set with its day and place, so you and your broker know what happens at arrival, and when."),
         ("Their questions on the file", "Asked and answered where the documents are; every decision stays in their own systems.")]
slide(f"""
{title("Customs and the agencies plan your shipment before it arrives")}
{shot("screen-agency-plan", 120, 196, 760, "An agency&#39;s plan for a shipment still at sea")}
{shot("broker-agency", 940, 196, 860, "The same plan, as the importer sees it on its file")}
{points(940, 196 + tall("broker-agency", 860) + 40, 860, EARLY, gap=22, hs=21, ls=18)}
""", src=SCREENS)

# ================================================================================================= 9 logistics companies
YOU_SEND = [("Transport documents", "Bills of lading, sea and air waybills, road consignment notes and freight invoices, into the file they belong to."),
            ("Dates and releases", "Departure and arrival, a telex release, and where the original bills are: every party sees them at once."),
            ("Delivery orders", "The importer asks for it on the file; the shipping agent issues it there.")]
YOU_GET = [("One request, one link", "Each file asks only what is yours to send, with the shipper&#39;s details to draft from. No account needed, or one account for all your files."),
           ("No more re-sending", "A document sent once reaches every party it concerns: no forwarding chains, no &ldquo;please resend&rdquo;."),
           ("Free for logistics companies", "Forwarders, carriers and shipping agents work on Sila at no cost.")]
slide(f"""
{title("Forwarders, carriers and shipping agents: send once, and every party has it")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{card("What you send", YOU_SEND)}{card("What you gain", YOU_GET, dark=True)}
</div>
{band("Every document you send is signed by the person who sent it, and anyone holding a copy can check on Sila that it is genuine and unchanged.", 812, size=21)}
""")

# ================================================================================================= 10 any payment terms
PAY = [("Open account and advance", "The documents go straight from the supplier and the forwarder into the file."),
       ("Documentary collections", "D/P and D/A: the documents wait at the bank, the file shows where they are, and the bank releases them to you once you pay or accept."),
       ("Letters of credit", "The documents are checked against the credit before they are presented; the bank examines them as it always does."),
       ("A bank not on Sila", "You record its release from the bank&#39;s own notice, under its reference.")]
slide(f"""
{title("Any payment terms, with the bank only where one is involved")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{"".join(f'<div class="card" style="padding:34px 40px;height:270px"><div style="font-size:27px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div>'
         f'<p style="font-size:21px;line-height:1.5;color:{BODY};margin-top:12px">{t}</p></div>' for h, t in PAY)}
</div>
{band("Sila carries the documents and records each bank&#39;s decision under its own reference: every decision stays with the bank that makes it.", 812, size=21)}
""")

# ================================================================================================= 11 signed and proven
SEALED = [("Sent by whoever issued it", "Each party sends its own documents; a copy sent on someone else&#39;s behalf says so."),
          ("Signed and sealed", "Signed by the person who sent it and sealed by its fingerprint: nobody can alter it between the parties."),
          ("A correction is a new version", "It comes from its sender again, and every version stays on the file."),
          ("Verified by anyone", "By its number or the copy received: who sent it, when, and whether it has changed since.")]
slide(f"""
{title("Every document arrives signed by its sender and sealed against change")}
{shot("broker-verify", 120, 196, 600, "A shipping agent&#39;s delivery order, checked on Sila&#39;s verify page")}
{points(800, 210, 1000, SEALED, gap=40, hs=24, ls=20)}
""", src=SCREENS)

# ================================================================================================= 12 your team
TEAM = [("Every shipment at a glance", "What each file still needs, from whom and by when, and what is ready."),
        ("Arrivals by date", "Every shipment on its way, soonest first, with anything that stands before its clearance."),
        ("Your whole team", "Colleagues by e-mail, each with their role; every step on every file records who took it and when."),
        ("Any file, found at once", "By file, invoice, bill of lading, container, goods or company; finished files stay in the archive."),
        ("Your broker on the file", "Appoint your customs broker once; it sees the checked documents as they come in."),
        ("Your own software", "API keys that read your files, or act, as the person who made them.")]
slide(f"""
{title("Your whole team works from the same files")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:32px 36px;height:270px"><div style="font-size:26px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div>'
         f'<p style="font-size:20px;line-height:1.5;color:{BODY};margin-top:12px">{t}</p></div>' for h, t in TEAM)}
</div>
{band(BOLD + "Arabic and English</b> on every screen, in a browser on a computer or a phone, with nothing to install.", 812, size=21)}
""")

# ================================================================================================= 13 start
START = [("Register your company", "Its details and its papers, uploaded as PDFs or photos."),
         ("Sila verifies it", "Each paper is checked with its issuer before your company works on a file."),
         ("Add your team", "Each person by e-mail."),
         ("Open your first file", "Sila asks your supplier and logistics partners for their documents.")]
start, _ = strip(START, 206, 180, gap=44, dark_last=False, hs=23, ls=18.5)
NEEDED = [("Commercial registration", "Ministry of Commerce and Industry"),
          ("Import licence", "Ministry of Commerce and Industry"),
          ("Signature authentication", "Kuwait Chamber of Commerce and Industry"),
          ("Statement of legal address", "Your company, under its stamp")]
TERMS = [("Your first files free", "Then one fee for each file you open; everything on the file is included."),
         ("Free for everyone you invite", "Suppliers, forwarders, carriers, shipping agents and banks pay nothing."),
         ("Nothing to integrate", "Your systems and your partners&#39; stay as they are.")]


def needed_card(y, h):
    head = (f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;font-size:17px;font-weight:600;color:{MUTED};'
            f'padding-bottom:10px;border-bottom:2px solid {LINE}"><span>Paper</span><span>Issued by</span></div>')
    rows = "".join(f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:13px 0;border-bottom:1px solid {LINE}">'
                   f'<span style="font-size:20px;font-weight:600;line-height:1.35;color:{NAVY}">{p}</span>'
                   f'<span style="font-size:20px;line-height:1.35;color:{BODY}">{by}</span></div>' for p, by in NEEDED)
    return at(120, y, 1000, f'<div class="card" style="padding:28px 36px;height:{h}px">'
                            f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-bottom:16px">What an importer needs</div>{head}{rows}'
                            f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:22px">Forwarders and carriers give their commercial registration and '
                            f'signature authentication; a shipping agent also its port licence and the carrier&#39;s appointment. Or answer from a request&#39;s link, with no account.</p></div>')


slide(f"""
{title("Start with your company&#39;s papers, and your first files free")}
{start}
{needed_card(436, 470)}
{at(1160, 436, 640, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<div><div style="font-size:23px;font-weight:600;line-height:1.3;color:#fff">{h}</div><p style="font-size:18.5px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>'
              for h, t in TERMS) + '</div>')}
""")

# ================================================================================================= 14 close
slide(place(120, 300, 900, '<div style="font-size:96px;font-weight:600;line-height:1">Sila</div>'
                        f'<p style="margin-top:28px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">{TAGLINE}</p>'
                        f'<p style="margin-top:44px;font-size:26px;line-height:1.5;color:{INK}">sila.team.kw@gmail.com</p>'), hero="hero-emblem-brand-right.jpg")


if __name__ == "__main__":
    doc = P.html(SLIDES, "Sila for importers and logistics companies")
    with open(os.path.join(P.HERE, "trade.html"), "w", encoding="utf-8") as f:
        f.write(doc)
    print("slides", len(SLIDES))
