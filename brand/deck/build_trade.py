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
from build_plan import (IMG, NAVY, INK, BODY, MUTED, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, PALE, CARD_LINE, at, title, mix, ic,
                        journey_axis, journey_col, journey_band, JX)
from build_broker import BOLD, SCREENS, item, points, grid, band, shot, place, tall, column, strip, chip, down

SLIDES = []
TAGLINE = "Every shipment&#39;s documents in one place, checked while the goods travel"


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def card(head, lines, dark=False, pad="34px 40px", h=600):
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
# the opening: the problem and Sila's answer as the business plan frames them (one ecosystem around the shipment), then what it is
OPENING = [("Today, every shipment is worked by hand.",
            "The supplier, the forwarder, the shipping agent, the bank and the certificate issuers each send their piece by e-mail, WhatsApp "
            "or courier, and your broker checks it all line by line. It takes long hours, oversights slip through, and a wrong or missing "
            "document surfaces at customs while demurrage runs at KD 10–20 a container a day."),
           ("Sila is a trade and customs platform.",
            "It puts everyone around a shipment into one ecosystem: importers, exporters, forwarders, shipping agents, brokers, banks, customs "
            "and the approving agencies. You run your shipments yourself, or your broker runs them for you.")]
OVERVIEW = [("One file per shipment.",
             "By sea, air or land, from any origin and on any payment terms. Everyone on the shipment works from the same file, "
             "and each sees what its part needs."),
            ("Every document in one place.",
             "The commercial invoice, the packing list, the bill of lading, the certificate of origin and every certificate the goods "
             "need are submitted into the file once, by the party that issued them or on its behalf. Nobody forwards scans, and nobody retypes them."),
            ("Complete and correct before the goods arrive.",
             "Anything wrong or missing is flagged and put right while the goods are still on their way. No hours of review by hand, "
             "oversights caught before customs, and no goods waiting at the port for a missing paper.")]


def flow_card():
    label = lambda t: f'<div style="font-size:19px;font-weight:600;color:{MUTED};margin-bottom:14px">{t}</div>'
    box = lambda head, line, dark=False: (f'<div class="card{" dark" if dark else ""}" style="padding:22px 28px;text-align:center">'
                                          f'<div style="font-size:25px;font-weight:600;{"color:#fff" if dark else ""}">{head}</div>'
                                          f'<p style="font-size:19px;line-height:1.45;color:{PALE if dark else BODY};margin-top:4px">{line}</p></div>')
    three = lambda a, b, c: f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">{chip(a, h=68, fs=20)}{chip(b, h=68, fs=20)}{chip(c, h=68, fs=20)}</div>'
    return (f'<div class="card" style="padding:34px 36px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">'
            + label("Every party&#39;s documents")
            + three("Supplier", "Forwarder or carrier", "Shipping agent")
            + f'<div style="height:14px"></div>' + three("Certificate issuers", "Bank", "Insurer")
            + down(30, 14)
            + box("One file for the shipment", "Every document in, checked, and seen by each party it concerns", dark=True)
            + down(30, 14)
            + label("Used by every party that needs it")
            + three("You and your team", "Your customs broker", "Customs and the agencies") + '</div>')


slide(f"""
{title("Sila puts everyone around a shipment into one ecosystem")}
{at(120, 196, 880, '<div class="txt">' + "".join(f'<p style="font-size:21px;line-height:1.5;margin-bottom:22px">{BOLD}{h}</b> {t}</p>' for h, t in OPENING)
    + '<div style="height:26px"></div>'
    + "".join(f'<p style="font-size:21px;line-height:1.5;margin-bottom:22px">{BOLD}{h}</b> {t}</p>' for h, t in OVERVIEW) + '</div>')}
{at(1040, 226, 760, flow_card())}
""")

# ================================================================================================= 3 what changes
TODAY = ["You chase the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.",
         "Documents arrive as scans and photos, and each party retypes what it needs from them.",
         "A wrong or missing document shows up at the port, while the containers wait.",
         "Nobody sees where a shipment stands without calling round."]
WITH = ["Every document is submitted into one file, by its party or on its behalf, and whoever is late is reminded.",
        "Each document arrives as confirmed data, and every party reads the same values.",
        "Each document is checked as it arrives, and put right while the goods travel.",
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
{band(BOLD + "Demurrage runs from the sixth day: KD 10–20 a container a day, KD 40–80 after day 21.</b> Four containers waiting five days cost KD 200–400. A file complete before arrival never waits for a missing paper.", 832, size=21)}
""", src="Maersk Kuwait import tariff; RCL (8 Dec 2023) and Emirates Line local charges.")

# ================================================================================================= 4 each party sends its own
SEND = [("You open the file", "The goods, the route, the terms and the parties, once. Sila lists the documents the shipment needs."),
        ("Sila asks each party", "By e-mail, with a link to its part of the file: no account needed, and nothing to install."),
        ("The sender uploads and confirms", "It uploads its document, confirms the details and signs."),
        ("Every party has it", "The moment it is sent, checked, and seen by each party it concerns.")]
slide(f"""
{title("Every party&#39;s documents go straight into the file")}
{shot("broker-autofill", 120, 196, 740, "A supplier&#39;s commercial invoice, before the supplier signs it")}
{at(940, 196, 860, column(SEND))}
{band(BOLD + "A supplier not on Sila?</b> Its documents are submitted for it, by you or your broker, and the file still holds everything the shipment needs.", 760, x=940, w=860, size=19)}
""", src=SCREENS)

# ================================================================================================= 5 checks
SENT_BACK = ["A required document not in yet", "An invoice that doesn&#39;t add up", "A document already used on another file",
             "A consignee who isn&#39;t the import licence&#39;s holder", "A code not in Kuwait&#39;s tariff, or goods it prohibits",
             "A certificate out of date on arrival"]
FLAGGED = ["Weights a kilogram or more apart, or packages that differ", "An invoice that differs from the exporter&#39;s export declaration",
           "An origin the documents don&#39;t agree on", "Goods that differ from what the file declares"]


# what the checks catch, by result (about 50 checks in engine.ts runChecks, by their kind in msg-catalogue "check.label")
CAUGHT = [("Documents that disagree", "Weights, totals, goods, origin, consignee."),
          ("Goods Kuwait&#39;s rules stop", "Tariff codes, bans, missing or expired certificates, approvals."),
          ("Documents that can&#39;t be relied on", "One already used on another file, one not signed by its sender, a certificate for other goods.")]


def rule_list(head, sub, rows, color):
    return (f'<div class="card" style="padding:24px 32px"><div class="h3" style="font-size:22px">{head}</div>'
            f'<p style="font-size:17px;line-height:1.45;color:{MUTED};margin-top:4px">{sub}</p>'
            + "".join(f'<div class="row" style="margin-top:10px;gap:12px;align-items:flex-start"><span style="width:8px;height:8px;border-radius:50%;background:{color};flex:none;margin-top:9px"></span>'
                      f'<p style="font-size:18px;line-height:1.4;color:{BODY}">{t}</p></div>' for t in rows) + '</div>')


slide(f"""
{title("Errors are caught at origin, and fixed before the goods arrive")}
{shot("broker-checks", 120, 196, 740, "The checks on a file, each with the documents it compared")}
{at(920, 200, 880, '<p style="font-size:24px;line-height:1.5;color:' + BODY + '">Every shipment&#39;s documents are checked against each other and against Kuwait&#39;s import rules, across about 50 checks. Sila catches:</p>')}
{points(920, 310, 880, CAUGHT, gap=40, hs=25, ls=21)}
{band(BOLD + "Whatever is wrong is put right while the goods are still on their way,</b> so it never reaches customs.", 678, x=920, w=880, size=21)}
""", src=SCREENS)

# ================================================================================================= 6 the weeks at sea
BEFORE = [("send", "Every document in one file", "Submitted once, checked as they come in."),
          ("undo-2", "Errors put right at origin", "While they can still be fixed."),
          ("ban", "Goods Kuwait won&#39;t admit show first", "A ban or suspension is flagged before loading, not after the voyage.")]
AT_SEA = [("flask-conical", "The agencies plan ahead", "With your consent, they read the documents and set any inspection or sampling, with its day."),
          ("file-search", "What they need comes from origin", "A missing certificate is asked of its issuer now, not fetched while the goods wait."),
          ("coins", "The duty is known", "The customs value and the estimated duty, from the checked invoice."),
          ("file-check", "Your broker has the documents", "As they come in, checked, with nothing to forward.")]
ARRIVAL = [("timer", "Ready to declare and clear quickly", "Every document in and checked; your broker declares as soon as the goods arrive."),
           ("hourglass", "Free time watched", "You and your broker are warned three days before it ends, and the day before."),
           ("badge-check", "Free to sell", "Shown once the goods are released, received and every hold is met.")]
slide(f"""
{title("The weeks at sea become working time")}
{journey_axis(sea_label="At sea: the file is completed and checked", sea_color=SEA)}
{journey_col(JX[0], JX[1] - 20, "Before departure", BEFORE, OK, OK_SOFT)}
{journey_col(JX[1] + 20, JX[2] - 20, "At sea", AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(JX[2] + 20, JX[3], "On arrival", ARRIVAL, OK, OK_SOFT)}
{journey_band("timer", "Problems are fixed at origin, while they are cheap to fix, not at the port.", OK, OK_SOFT)}
""")

# ================================================================================================= 7 know before you ship
KNOW = [("Codes checked against Kuwait&#39;s tariff", "Each line&#39;s 12-digit code with its description, its rate and the agencies it names. "
                                                    "A code not in the tariff, or goods it prohibits, is caught before you ship."),
        ("The duty, before the goods land", "The customs value and the estimated duty, at the Central Bank of Kuwait&#39;s rates. "
                                            "The customs system makes the final calculation."),
        ("The approvals each product needs", "The certificates and tests each agency asks of the goods, with the rule behind each, "
                                             "so you ask your supplier for them before it ships.")]
slide(f"""
{title("Know the codes, the duty and the approvals before you ship")}
{shot("broker-goods", 120, 196, 1060)}
{shot("broker-library", 120, 196 + tall("broker-goods", 1060) + 28, 1060, h=1000 - (196 + tall("broker-goods", 1060) + 28))}
{points(1240, 200, 560, KNOW, gap=40, hs=23, ls=19.5)}
{band(BOLD + "Kuwait&#39;s import rules in one place:</b> the tariff line by line, what each agency requires, and the customs circulars in force, kept current from the regulators&#39; published sources.", 760, x=1240, w=560, size=18)}
""", src=SCREENS)

# ================================================================================================= 9 logistics companies
YOU_SEND = [("Transport documents", "Bills of lading, sea and air waybills, road consignment notes and freight invoices, into the file they belong to."),
            ("Dates and releases", "Departure and arrival, a telex release, and where the original bills are: set once on the file, and every party sees them at once."),
            ("Delivery orders", "The importer asks for it on the file; the shipping agent issues it there.")]
YOU_GET = [("One request, one link", "Each file asks only what is yours to send, with the shipper&#39;s details to draft from. No account needed, or one account for all your files."),
           ("No more re-sending", "A document sent once reaches every party it concerns: no forwarding chains, no &ldquo;please resend&rdquo;."),
           ("Fewer calls", "Nobody calls to ask whether the goods have left, where the bills are or which invoice is the right one: the file shows it."),
           ("Every file you are on, in one place", "What is still owed on each shipment you handle, by whom and by when.")]
slide(f"""
{title("Send once, and every party has it")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{card("What you send", YOU_SEND)}{card("What you gain", YOU_GET, dark=True)}
</div>
{band("Every document you send is signed by the person who sent it, and anyone holding a copy can check on Sila that it is genuine and unchanged.", 812, size=21)}
""")

# ================================================================================================= 10 any payment terms
PAY = [("Open account and advance", "The documents go straight into the file, and you see each one as it arrives. "
        "Where there are original bills of lading, the file shows where they are until they reach you."),
       ("Documentary collections (URC 522)", "D/P and D/A. The documents travel through the remitting bank to yours; the file shows where they are at each step, "
        "and your bank releases them to you once you pay or accept the draft."),
       ("Letters of credit (UCP 600)", "Each document is checked against the terms of the credit before it is presented, so a discrepancy goes back to the "
        "beneficiary first. The banks examine the presentation as they always do, and their decision is recorded on the file."),
       ("A bank not on Sila", "The file still runs. You record the bank&#39;s release from its own notice, under its reference, and the notice stays on the file "
        "with every other document.")]
slide(f"""
{title("Open account, collections or credits: the bank only where one is involved")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{"".join(f'<div class="card" style="padding:38px 44px;height:290px"><div style="font-size:29px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div>'
         f'<p style="font-size:23px;line-height:1.5;color:{BODY};margin-top:14px">{t}</p></div>' for h, t in PAY)}
</div>
{band("Sila carries the documents and records each bank&#39;s decision under its own reference: every decision stays with the bank that makes it.", 850, size=21)}
""")

# ================================================================================================= 11 signed and proven
SEALED = [("Who submitted it, always shown", "Every document shows who submitted it; one submitted on another party&#39;s behalf says so."),
          ("Signed and sealed", "Signed by the person who sent it and sealed by its fingerprint: nobody can alter it between the parties."),
          ("A correction is a new version", "It is submitted again, and every version stays on the file."),
          ("Verified by anyone", "By its number or the copy received: who sent it, when, and whether it has changed since."),
          ("Only what its part needs", "Each party sees its own part of the file; customs and the agencies see it only with your consent."),
          ("Every step recorded", "Who did what on every file, and when.")]
slide(f"""
{title("Your documents are safe, and each party sees only its part")}
{shot("broker-verify", 120, 196, 600, "A shipping agent&#39;s delivery order, checked on Sila&#39;s verify page")}
{points(800, 200, 1000, SEALED, gap=30, hs=23, ls=19.5)}
""", src=SCREENS)

# ================================================================================================= 12 your team
TEAM = [("Every shipment at a glance", "What each file still needs, from whom and by when, and what is ready. The files that need you come first."),
        ("Arrivals by date", "Every shipment on its way, soonest first, with anything that stands before its clearance."),
        ("Your whole team", "Colleagues by e-mail, each with their role, on the same files. Every step on every file records who took it and when."),
        ("Any file, found at once", "By file, invoice, bill of lading, container, goods or company. Finished files stay in the archive with every document and every version."),
        ("Your broker on the file", "Your customs broker works from the same documents as you, with nothing to forward."),
        ("Arabic and English", "Every screen in both languages, for every colleague and every partner.")]
slide(f"""
{title("Every shipment, every arrival, every step, in one view for your team")}
<div style="position:absolute;left:120px;top:200px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:34px 38px;height:285px"><div style="font-size:27px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div>'
         f'<p style="font-size:21px;line-height:1.5;color:{BODY};margin-top:14px">{t}</p></div>' for h, t in TEAM)}
</div>
{band("In a browser on a computer or a phone, with nothing to install.", 850, size=21)}
""")

# ================================================================================================= 13 Arkan Labs
# Arkan Labs is the company; people in its ecosystem (most not employed by it) are shown inside it, as Arkan Labs publishes them (arkanlabs.ae/team, the
# pirumbirum/arkanlabs repository, public/team.html). Sila is one of the platforms of its ecosystem, as its own site lists it
PEOPLE = [("vasif", "Vasif Voziakov", "A background in investment and capital allocation, spanning deal origination, investment analysis and structuring."),
          ("omar", "Omar Amiri", "A legal and commercial specialist, with experience at the DIFC Courts and at Clyde &amp; Co across multi-jurisdictional litigation."),
          ("turki", "Turki Al Noumas", "Head of Kuwait, leading Arkan Labs&#39; work with government, partners and clients. A civil engineer and PMP, he worked on "
           "Kuwait University&#39;s multibillion-dollar construction programme at Turner Construction, co-founded the Kuwaiti construction firm ProMaCCon, "
           "and managed Kuwait–UK trading and energy projects."),
          ("joel", "Joel Niklaus", "Formerly a Research Scientist at Harvey, with earlier work at Google X and Thomson Reuters Labs. PhD, with research at "
           "Stanford&#39;s NLP Group and benchmarks published at ACL, NeurIPS and EMNLP."),
          ("sohila", "Sohila Zadran", "A former lecturer at Stanford and a neuroscientist with a PhD, with executive experience at McKinsey and BCG Digital "
           "Ventures; a Partner at Archangel-1."),
          ("joshua", "Joshua Mitts", "The David J. Greenwald Professor of Law at Columbia University and a former associate at Sullivan &amp; Cromwell. "
           "PhD, Columbia; JD, Yale."),
          ("stan", "Stan Khodakov", "A lawyer with more than 25 years in corporate, M&amp;A and compliance work and international arbitration, including KYC, "
           "AML and sanctions frameworks. Formerly with a Swiss law firm in Zurich.")]
WORKED = ["difc", "clyde", "harvey", "thomson", "stanford", "mckinsey", "bcg", "ey", "columbia", "sullivan", "turner", "kbtec"]
# each logo's height on the row, so the wide ones don't outweigh the rest (the pictures' own proportions)
LOGO_H = {"turner": 24, "kbtec": 34, "harvey": 30, "sullivan": 16, "mckinsey": 30, "bcg": 26, "clyde": 32, "ey": 38, "stanford": 40, "columbia": 38, "difc": 36, "thomson": 34}
COLS = 3 if len(PEOPLE) <= 6 else 4


def person(key, name, line):
    return (f'<div style="display:flex;gap:16px;align-items:flex-start">'
            f'<img src="{IMG}/team/{key}.webp" style="width:72px;height:72px;border-radius:50%;flex:none;object-fit:cover;border:1px solid {CARD_LINE}" alt="">'
            f'<div><div style="font-size:20px;font-weight:600;line-height:1.3;color:{NAVY}">{name}</div>'
            f'<p style="font-size:15px;line-height:1.42;color:{BODY};margin-top:5px">{line}</p></div></div>')


ARKAN = (f'<div style="border-radius:22px;overflow:hidden;border:1px solid {CARD_LINE};background:#fff;height:836px;display:flex;flex-direction:column">'
         # the company
         f'<div style="background:{NAVY};padding:22px 44px;display:flex;gap:36px;align-items:center">'
         f'<img src="{IMG}/team/arkan-crescent.webp" style="width:120px;height:120px;flex:none" alt="">'
         f'<div><div style="font-size:36px;font-weight:600;color:#fff">Arkan Labs</div>'
         f'<p style="font-size:17.5px;line-height:1.45;color:{PALE};margin-top:8px">A technology lab in the Dubai International Financial Centre; '
         f'<i style="font-style:normal">arkān</i> is Arabic for pillars. Its ecosystem brings together researchers who have published at ACL, NeurIPS and EMNLP and taught at Stanford '
         f'and Columbia; engineers who have built software and automation for banks, a stock exchange, retailers and consumer brands; and lawyers and '
         f'investors experienced in complex litigation, transactions and investments across markets. Sila is one of the platforms of its ecosystem.</p></div></div>'
         # the people inside it
         f'<div style="padding:24px 44px 22px;flex:1;display:flex;flex-direction:column">'
         f'<div style="font-size:19px;font-weight:600;color:{NAVY};margin-bottom:18px">Some of the people in the Arkan Labs ecosystem</div>'
         f'<div style="display:grid;grid-template-columns:repeat({COLS},1fr);column-gap:32px;row-gap:24px">' + "".join(person(*p) for p in PEOPLE) + '</div>'
         f'<div style="margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">'
         f'<div style="font-size:16px;font-weight:600;color:{MUTED};margin-bottom:12px">Where they have worked</div>'
         f'<div style="display:flex;align-items:center;justify-content:space-between">'
         + "".join(f'<img src="{IMG}/team/{k}.webp" style="height:{LOGO_H.get(k, 34)}px;width:auto;filter:brightness(0);opacity:.5" alt="">' for k in WORKED)
         + '</div></div></div></div>')
slide(f"""
{title("Arkan Labs, the company behind Sila")}
{at(120, 176, 1680, ARKAN)}
""", src="Arkan Labs, arkanlabs.ae/team.")

# ================================================================================================= 13 start
START = [("Register your company", "Its details and its papers, uploaded as PDFs or photos."),
         ("Sila verifies it", "Your company is verified once, before its first file."),
         ("Add your team", "Each person by e-mail."),
         ("Open your first file", "Sila requests every document the shipment needs.")]
start, _ = strip(START, 206, 180, gap=44, dark_last=False, hs=23, ls=18.5)
NEEDED = [("Commercial registration", "Ministry of Commerce and Industry"),
          ("Import licence", "Ministry of Commerce and Industry"),
          ("Signature authentication", "Kuwait Chamber of Commerce and Industry"),
          ("Statement of legal address", "Your company, under its stamp")]
TERMS = [("KD 10 per shipment", "Everything on the file included, and your first files free."),
         ("Your partners answer from a link", "Suppliers and logistics partners send what is asked of them, with no account needed."),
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
{title("Start with your company&#39;s papers")}
{start}
{needed_card(436, 470)}
{at(1160, 436, 640, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<div><div style="font-size:23px;font-weight:600;line-height:1.3;color:#fff">{h}</div><p style="font-size:18.5px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>'
              for h, t in TERMS) + '</div>')}
""")

# ================================================================================================= conclusion
GAINS = [("clock", "Hours back on every shipment", "No chasing documents, no retyping them, no reviewing them line by line."),
         ("shield-check", "Fewer errors reaching customs", "Mistakes are found and put right while the goods are still on their way."),
         ("timer", "Fewer days at the port", "Goods ready to declare when they land, and the carrier&#39;s free time watched."),
         ("list-checks", "Every shipment in view", "What is in, what is still owed, by whom and by when, for your whole team."),
         ("users", "Your broker on the same file", "Working from the same documents as you, or running the shipment for you."),
         ("coins", "KD 10 per shipment", "Everything on the file included, with nothing to install or integrate.")]
slide(f"""
{title("What changes for your company")}
<div style="position:absolute;left:120px;top:206px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 40px;height:330px;display:flex;flex-direction:column;gap:18px">{ic(i, 40, SEA, 1.8)}'
         f'<div style="font-size:28px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div>'
         f'<p style="font-size:22px;line-height:1.5;color:{BODY}">{t}</p></div>' for i, h, t in GAINS)}
</div>
""")

# ================================================================================================= 14 close
slide(place(120, 300, 900, '<div style="font-size:96px;font-weight:600;line-height:1">Sila</div>'
                        f'<p style="margin-top:28px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">{TAGLINE}</p>'
                        f'<p style="margin-top:44px;font-size:26px;line-height:1.5;color:{INK}">sila-trading.com<br>sila.team.kw@gmail.com</p>'), hero="hero-emblem-brand-right.jpg")


# the order told: the weeks at sea after what to know before shipping; Arkan Labs after how to start, before the close
ORDER = [0, 1, 2, 3, 4, 6, 5, 7, 8, 9, 10, 12, 13, 11, 14]
assert sorted(ORDER) == list(range(len(SLIDES)))
SLIDES[:] = [SLIDES[i] for i in ORDER]

if __name__ == "__main__":
    doc = P.html(SLIDES, "Sila for importers and logistics companies")
    with open(os.path.join(P.HERE, "trade.html"), "w", encoding="utf-8") as f:
        f.write(doc)
    print("slides", len(SLIDES))
