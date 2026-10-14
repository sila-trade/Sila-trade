"""Sila business plan deck (October 2026): Kuwait today, the transformation by party, value and pricing against the
CargoX precedent, and the roadmap to the ~2030 customs decision.

Same reference style as build_deck.py (editorial blue, Blender glass heroes and plates, serif headlines), every slide on a
Blender render: heroes and plates from brand/blender/sila_assets.py (deck-heroes), the film's sea for the dividers.
Figures come from research/09 (sourced 30 Sep–1 Oct 2026), research/18 and research notes 13–14; each slide names them.

    python3 build_plan.py && NODE_PATH=$(npm root -g) DECK=plan node render.js --previews
"""
import html, os

HERE = os.path.dirname(os.path.abspath(__file__))
# the deck kit: styles and helpers shared with the strategy deck (everything before its first slide)
_src = open(os.path.join(HERE, "build_deck.py"), encoding="utf-8").read().split("# ================================================================================================ 01 COVER")[0]
exec(compile(_src, "build_deck.py", "exec"))

LABEL = "Sila · Business plan"

class Plan(Deck):  # noqa: F821 (from the kit)
    def html(self):
        out, total = [], len(self.slides)
        for i, s in enumerate(self.slides, 1):
            bg = s["bg"]
            if bg.endswith(".jpg") and not os.path.exists(os.path.join(HERE, IMG, bg)):
                bg = "pale"  # render not ready yet: plain gradient so the content still reads
            cls = bg if bg in ("light", "pale", "blue") else ""
            back = f'<img class="hero" src="{IMG}/{bg}" alt="">' if bg.endswith(".jpg") else ""
            chrome = ""
            if not s["bare"]:
                chrome = (f'<div class="hdr"><span>{LABEL}&nbsp;&nbsp;|&nbsp;&nbsp;{html.escape(s["section"])}</span>'
                          f'<span class="rule"></span>{dots(9, (i - 1) % 9)}</div><div class="pg">{i:02d} / {total:02d}</div>')
                if s["src"]:
                    chrome += f'<div class="src">Source: {s["src"]}</div>'
            wrap = " inv-txt" if s["inv"] else ""
            out.append(f'<section class="slide {cls}{wrap}">{back}{s["body"]}{chrome}</section>')
        return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sila — Business plan</title>'
                f"<style>{CSS}</style></head><body>" + "\n".join(out) + "</body></html>")

P = Plan()
R, L = "hero-plate-right.jpg", "hero-plate-left.jpg"

BANDS = ('<div style="position:absolute;left:0;right:0;top:0;height:140px;background:linear-gradient(180deg,rgba(236,242,250,.85),rgba(236,242,250,0))"></div>'
         '<div style="position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(0deg,rgba(236,242,250,.85),rgba(236,242,250,0))"></div>')

def stat(n, big, label, note=""):
    return (f'<div style="padding:26px 30px 24px" class="glass"><div class="num" style="font-size:22px">({n:02d})</div>'
            f'<div class="T" style="font-size:52px;margin-top:6px;text-transform:none">{big}</div>'
            f'<div class="lbl" style="margin-top:10px;font-size:20px">{label}</div>'
            + (f'<div style="font-size:16px;color:#5d7597;margin-top:6px;line-height:1.4">{note}</div>' if note else "") + "</div>")

def table(rows, head=None, widths=None, size=20):
    cols = "".join(f'<col style="width:{w}">' for w in widths) if widths else ""
    th = ("<tr>" + "".join(f'<td class="kick" style="font-size:13px;padding-top:0">{h}</td>' for h in head) + "</tr>") if head else ""
    body = "".join("<tr>" + "".join(f'<td class="{"k" if j == 0 else ""}">{c}</td>' for j, c in enumerate(r)) + "</tr>" for r in rows)
    return f'<table class="t" style="font-size:{size}px"><colgroup>{cols}</colgroup>{th}{body}</table>'

def lst(items, cls="", size=22):
    return f'<ul class="l {cls}">' + "".join(f'<li style="font-size:{size}px">{x}</li>' for x in items) + "</ul>"

# ================================================================================================ 01 COVER
P.add(f"""
{veil("90deg", .7, .35, 56)}
<div class="hdr"><span style="display:flex;align-items:center;gap:18px">{mark(34)}<span style="font-family:Cormorant;font-size:24px;letter-spacing:.32em;color:#0f2a57;font-weight:600">SILA</span><span style="font-family:Amiri;font-size:22px;color:#2f5fa7;letter-spacing:0">صلة</span></span>
 <span class="rule"></span><span>Business plan · October 2026</span>{dots(9, 0)}</div>
{at(150, 220, 1300, T("From documents<br>to the <em>customs system</em>", 118))}
{at(150, 720, 380, '<div class="lbl" style="font-size:22px">The plan:</div><div class="small" style="margin-top:8px">Kuwait’s trade and customs platform by the ~2030 customs decision</div>')}
{at(590, 720, 250, '<div class="lbl" style="font-size:22px">Prepared for:</div><div class="small" style="margin-top:8px">Founders, investors and strategic partners</div>')}
{at(150, 970, 900, '<div class="kick">Confidential draft &nbsp;·&nbsp; for discussion</div>')}
""", bg="cover-sea.jpg", bare=True)

# ================================================================================================ 02 SUMMARY
ex = [("Kuwait today", "KD 11.7bn of imports a year cross the border on e-mail, WhatsApp, paper and retyping. Customs sees most shipments only at the declaration, often after the goods arrive.",
       "Everyone pays for it: demurrage, counter fees, queries, rejections and duty lost to invoices nobody can verify."),
      ("The transformation", "One verified file per shipment. Every party sends its documents through Sila; customs and the agencies see the file before arrival.",
       "Free for brokers and government. Live today, Arabic-first, built to government grade."),
      ("The prize", "MicroClear’s 25-year contract ends around February 2030. Its operator earns KD 70–78m a year, and no successor tender exists.",
       "Whoever holds Kuwait’s verified trade data in 2030 is the natural next customs system.")]
P.add(f"""
{veil("90deg", .9, .8, 130)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Summary</div>
{at(150, 150, 1400, T("Executive <em>summary</em>", 96, "In one page"))}
{at(116, 360, 1690, '<div style="display:grid;grid-template-columns:1fr 1fr 1fr">' + cols3(ex, lambda i, e: f'<div class="num" style="font-size:44px">({i + 1:02d})</div><div class="lbl" style="margin-top:14px;font-size:25px">{e[0]}</div><p class="body" style="margin-top:14px">{e[1]}</p><p class="small" style="margin-top:14px;color:#5d7597">{e[2]}</p>') + '</div>')}
{at(150, 820, 1620, f'<div class="hair"></div><div style="display:flex;align-items:center;gap:30px;margin-top:30px">{mark(64)}<div><div class="kick">The plan</div><p class="T" style="font-size:38px;margin-top:10px;text-transform:none;line-height:1.15">Brokers bring the volume, the volume brings customs, customs accepts declarations from Sila, and <em>in 2030 Sila is Kuwait’s customs system.</em></p></div></div>')}
""", "Executive summary", bg=R, src="CSB imports 2024 via Al-Rai (18 Mar 2025); GCS revenue: Makhazen Annual Report 2025, note 3; MicroClear BOT of 9 Feb 2005 (research 09 §6.1).")

# ================================================================================================ PART 1 · KUWAIT TODAY
def divider(num, t, sub, names=("one", "two", "three", "four")):
    P.add(f"""
{veil("90deg", .9, .55, 72)}
<div class="hdr"><span>Part {names[int(num) - 1]}</span><span class="rule"></span>{dots(4, int(num) - 1)}</div>
{at(150, 250, 1100, f'<div class="num" style="font-size:180px;line-height:1;opacity:.75">({int(num):02d})</div>')}
{at(150, 470, 1150, T(t, 110))}
{at(150, 790, 900, f'<p class="body" style="font-size:27px">{sub}</p>')}
""", bg="sea-plate.jpg", bare=True)

divider("1", "Kuwait <em>today</em>", "How goods enter Kuwait now: the volumes, the process, what it costs every party, and the system at its centre.")

P.add(f"""
{veil("90deg", .84, .45, 64)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Trade</div>
{at(150, 150, 1200, T("The trade <em>in numbers</em>", 84, "Kuwait’s imports"))}
{at(150, 330, 960, '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px">'
    + stat(1, "KD 11.7bn", "Imports, 2024", "$38.0bn; about KD 13.0bn in 2025")
    + stat(2, "895,963", "Containers (TEU), 2024", "Shuwaikh 613k · Shuaiba 283k")
    + stat(3, "189.5k t", "Air cargo imports, 2024", "Kuwait International Airport")
    + stat(4, "≈ 490k", "Brokered import files a year", "Estimate: KGAC publishes no count")
    + stat(5, "< 800", "Licensed customs brokers", "300–800 broker offices (estimates)")
    + stat(6, "18", "Agencies inside MicroClear", "Cabinet Resolution 73/2015")
    + '</div>')}
{at(150, 880, 960, '<p class="small"><b style="color:#0f2a57">Since 28 Feb 2026</b> the closure of Hormuz has cut imports (−12.3% in Q1 2026). Trade will recover; the way it is cleared will not change on its own.</p>')}
""", "Kuwait today", bg="hero-globe-right.jpg", src="CSB via Al-Rai (18 Mar 2025), Times Kuwait and International Finance; KPA; research 09 §2.1–2.2; industry estimate of broker numbers (kitalent.com).")

def painline(x, y, w, n, text):
    return at(x, y, w, f'<div style="display:flex;gap:14px;align-items:flex-start"><span class="num" style="font-size:30px;color:#a8323f;line-height:1">({n:02d})</span><span class="small" style="color:#6e3b44">{text}</span></div>')

P.add(f"""
{veil("90deg", .9, .7, 90)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Today</div>
{at(150, 150, 1500, T("How an import clears <em>today</em>", 84, "The current process"))}
{at(150, 290, 1300, '<p class="body">The data reaches customs late, in pieces and as scans. Every step waits for the one before it.</p>')}
<svg width="1920" height="1080" style="position:absolute;left:0;top:0" aria-hidden="true">{arrow_defs}
 <g stroke="#5f82b6" stroke-width="1.5" fill="none" stroke-dasharray="6 7" marker-end="url(#ar)">
  <path d="M482 480 L 620 480"/><path d="M952 480 L 1090 480"/><path d="M1422 480 C 1500 480, 1560 520, 1600 580"/>
  <path d="M786 530 L 786 650"/><path d="M1256 530 L 1256 650"/><path d="M952 700 L 1090 700"/></g>
 <g font-family="Inter" font-size="17" fill="#5d7597"><text x="551" y="446" text-anchor="middle">e-mail,</text><text x="551" y="466" text-anchor="middle">WhatsApp</text><text x="1021" y="446" text-anchor="middle">forwards,</text><text x="1021" y="466" text-anchor="middle">chases</text>
  <text x="1480" y="506">types it in</text><text x="800" y="600">paper B/L, KD 40 + 13</text><text x="1270" y="600">at declaration</text></g></svg>
{chipnode(150, 440, "Exporter abroad", "sends PDFs and scans", "overview")}
{chipnode(620, 440, "Importer", "collects documents", "inbox")}
{chipnode(1090, 440, "Customs broker", "retypes everything", "drafts")}
{chipnode(1440, 590, "MicroClear", "customs system", "health")}
{chipnode(620, 660, "Shipping agent", "delivery order at the counter", "archive")}
{chipnode(1090, 660, "Customs officer", "first sees the file here", "verify", warn=True)}
{painline(150, 840, 380, 1, "Documents arrive in pieces, by e-mail and WhatsApp.")}
{painline(560, 840, 380, 2, "A scan can’t be verified: fakes and undervalued invoices look real.")}
{painline(980, 840, 380, 3, "Customs and 18 agencies see the goods only at the declaration.")}
{painline(1400, 840, 380, 4, "Containers wait while queries go back and forth.")}
""", "Kuwait today", bg=R, src="KGAC import workflow (note 14 [I5]); Customs Instruction 50/2003 Art. 17; delivery-order and manifest charges: RCL (8 Dec 2023), Emirates Line.")

P.add(f"""
{veil("90deg", .88, .62, 80)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Cost</div>
{at(150, 150, 1300, T("What it <em>costs</em>", 84, "Per shipment, today"))}
{at(150, 330, 1080, table([
    ("Delivery order at the agent’s counter", "KD 40 per order, plus KD 13 manifest automation"),
    ("Demurrage after 5 free days", "KD 10–20 per box per day; KD 40–80 after day 21"),
    ("The broker’s fee", "KD 30–100 per sea declaration: KD 13–44m a year in all (estimate)"),
    ("A discrepancy at the bank", "KD 30 per discrepant presentation, and payment waits"),
    ("Duty lost to undervaluation", "Declared values checked against a scan, not the source"),
], head=("Item", "Today"), widths=("44%", "56%"), size=22))}
{at(1300, 360, 470, '<div class="glass" style="padding:36px 34px"><div class="kick">One container</div><div class="T" style="font-size:78px;margin-top:10px;text-transform:none">KD 100–200</div><p class="small" style="margin-top:12px">one box released ten days after its free time, in demurrage alone, before any other charge.</p></div>')}
""", "Kuwait today", bg=L, src="Maersk Kuwait import tariff; RCL and Emirates Line local charges; NBK fee structure; broker fee pool estimated in research 09 §2.3.")

P.add(f"""
{veil("270deg", .86, .5, 66)}{BANDS}
{at(1000, 150, 800, T("MicroClear and the <em>2030 decision</em>", 76, "The system at the centre"))}
{at(1000, 400, 780, lst([
    "<b>Contract:</b> build-operate-transfer signed 9 Feb 2005 for 25 years: it ends around February 2030, and the system passes to customs.",
    "<b>Who runs it:</b> GCS operates it (Makhazen); ICS owns the MicroClear software (Agility Global).",
    "<b>What it earns:</b> GCS revenue KD 70m (2024) and KD 78m (2025), yards and port work included.",
    "<b>Strained:</b> a KD 64.5m award to GCS (2022) still unpaid; KD 30.65m of guarantees.",
    "<b>No successor tender</b> has been published; tenders and PPPs take years.",
], size=21))}
{at(1000, 870, 780, '<div class="hair"></div><p class="small" style="margin-top:16px"><b style="color:#0f2a57">Around it, the region moves:</b> the GCC customs link went live on 2 Jan 2026; land imports may be declared before arrival (Instruction 24/2026); Saudi FASAH, Bahrain OFOQ and the UAE’s ATLP run national windows.</p>')}
""", "Kuwait today", bg="hero-hourglass-left.jpg", src="Makhazen Annual Report 2025, notes 3, 15, 16, 26; research 09 §6.1; GCC customs link (Lexis, 8 Jan 2026); Customs Instruction 24/2026.")

# ================================================================================================ PART 2 · TRANSFORMATION
divider("2", "The <em>transformation</em>", "One verified file per shipment. Every party works in it, and customs and the agencies see it before the goods arrive. One page per party.")

P.add(f"""
{veil("90deg", .86, .5, 64)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Sila</div>
{at(150, 150, 1000, T("One file <em>per shipment</em>", 76, "What Sila is, live today"))}
{at(150, 320, 860, lst([
    "<b>Kuwait’s checklist</b> for every mode and origin; each party sends its documents through Sila, by account or by link",
    "<b>AI reads uploads into fields</b>; fixed rules check codes, weights, values, origin, the 12-digit tariff and the agencies",
    "<b>The declaration sheet</b> for MicroClear: prepared before arrival, with the duty estimate and the filing package",
    "<b>Sila for Customs:</b> pre-arrival queue, scan-to-verify QR, value checks, monthly integrity brief",
    "<b>Agencies</b> (PAFN, PAI, PAAF) see regulated shipments before arrival; the release stays theirs",
    "<b>Banks:</b> letters of credit and collections, documents presented as they come in",
    "<b>eBL</b> with DCSA interoperability; a tamper-evident ledger; Arabic-first",
], size=21))}
{at(150, 900, 860, '<p class="small"><b style="color:#0f2a57">Free for brokers and government.</b> Complements MicroClear: brokers file from Sila’s sheet; decisions stay with whoever owns them.</p>')}
""", "The transformation", bg="hero-shield-right.jpg", src="The Sila platform as deployed, October 2026 (research 07, 22).")

GHOSTS = {"importers": "Importers", "exporters": "Suppliers", "carriers": "Carriers", "brokers": "Brokers", "banks": "Banks", "customs": "Customs", "agencies": "Agencies"}

def col(label, color, items, cls):
    return f'<div><div class="kick" style="color:{color};font-size:14px">{label}</div><ul class="l {cls}" style="margin-top:20px">{"".join(f"<li>{x}</li>" for x in items)}</ul></div>'

def party(key, name, ic, promise, today, with_sila, gains, pays, bg, src=""):
    section = name.replace("<em>", "").replace("</em>", "").replace("<br>", " ").replace("&amp;", "&")
    body = (veil("90deg", .9, .76, 112)
            + f'<div class="ghost" style="right:120px;top:770px;font-size:180px">{GHOSTS[key]}</div>'
            + at(150, 150, 620, f'{icon(ic, 96)}<div style="margin-top:18px">{T(name, 76)}</div>')
            + at(150, 470, 600, f'<p class="T" style="font-size:40px;text-transform:none;line-height:1.12">{promise}</p>')
            + at(150, 800, 600, f'<div class="hair"></div><div class="kick" style="margin-top:20px">What they pay</div><p class="body" style="margin-top:10px;color:#0f2a57">{pays}</p>')
            + at(830, 170, 950, '<div style="display:grid;grid-template-columns:1fr 1fr 1fr">'
                 f'<div style="padding-right:30px">{col("Today", "#a8323f", today, "x")}</div>'
                 f'<div style="padding:0 30px;border-left:1px solid rgba(15,42,87,.16)">{col("With Sila", "#2f5fa7", with_sila, "")}</div>'
                 f'<div style="padding-left:30px;border-left:1px solid rgba(15,42,87,.16)">{col("What they gain", "#15735f", gains, "v")}</div></div>'))
    P.add(body, section, bg=bg, src=src)

party("importers", "Importers", "inbox", "Every document in one file, <em>before the goods ship.</em>",
      ["Chase suppliers by e-mail and WhatsApp", "Learn what’s missing when the broker says so", "Demurrage once the 5 free days run out", "Pay the broker per declaration"],
      ["Each party is asked through one link and sends into the file", "Checks run before the goods ship", "The next step and who is late, always visible", "Duty estimated before arrival"],
      ["Fewer days at port: KD 10–20 per box per day", "Fewer queries and rejections", "One record for audit and finance"],
      "A company plan, KD 600 a year. A fast-lane fee of KD 3–4 per file, only where release is faster.", R,
      "Maersk Kuwait import tariff; pricing in research 09 §3.")

party("exporters", "Suppliers <em>abroad</em>", "overview", "One simple way to send documents <em>to Kuwait.</em>",
      ["PDFs and scans by e-mail", "Documents rejected late, after shipping", "Letter-of-credit discrepancies hold up payment"],
      ["One link per shipment; no account needed", "Sila reads each document; the supplier confirms", "Documents reach the bank as they are uploaded, presented with the last", "Checked against the credit before presentation"],
      ["Paid sooner, with fewer discrepancies", "Verified status that buyers and customs see"],
      "Nothing. CargoX charges exporters USD 15, then USD 10 a year, to verify; Sila does not.", L,
      "CargoX price list (research 09 §3); UCP 600 Art. 14 and 16.")

party("carriers", "Lines, agents <em>&amp; forwarders</em>", "archive", "Delivery orders <em>without the counter.</em>",
      ["Delivery order issued at the counter: KD 40 + KD 13", "Paper bills of lading checked by hand", "Consignees queue and call"],
      ["Bills of lading and eBLs issued in Sila", "The delivery order issued into the file", "The eBL surrendered digitally", "One arrival date update reaches everyone"],
      ["No counter, fewer calls", "A title trail customs and banks trust"],
      "An electronic delivery order, KD 3–4 (the consignee pays through the agent). A subscription, KD 250 a year.", R,
      "RCL and Emirates Line local charges; DCSA eBL 3.0; research 09 §3.")

party("brokers", "Customs <em>brokers</em>", "drafts", "The declaration, <em>pre-filled and checked.</em>",
      ["Documents arrive in pieces", "Everything retyped into MicroClear", "Rejections and queries after filing", "Time spent chasing clients"],
      ["Documents land checked, in one file per shipment", "The declaration sheet prepared before arrival", "Filed in MicroClear against the delivery order", "Customs has already seen the file"],
      ["Minutes per declaration, not hours", "Fewer rejections", "More clients per member of staff"],
      "Nothing: the Broker Desk is free. Premium seats for large brokerages, KD 10–15 a seat a month.", L,
      "KGAC import workflow (research 24 §2); research 09 §3.")

party("banks", "Banks", "billing", "Documents you can trust <em>before you pay.</em>",
      ["Paper presentations, examined by hand in 5 banking days", "Scans of bills and invoices nobody can verify", "Discrepancies found late"],
      ["The credit uploaded once; called documents arrive as they are made", "Presented automatically with the last one", "Sila’s pre-check against the credit", "Each decision recorded with the bank’s reference"],
      ["Fewer discrepancies", "Fraud harder: documents from the source"],
      "KD 2–3 per checked document set, a fraction of one KD 30 discrepancy fee.", R,
      "UCP 600 Art. 14 and 16; NBK fee structure; research 09 §3.")

party("customs", "Kuwait <em>customs</em>", "verify", "See the shipment <em>before it arrives.</em>",
      ["Most shipments seen only at the declaration", "Scans that can’t be verified", "Values checked against the scan"],
      ["A pre-arrival queue, days before arrival", "Scan-to-verify QR at inspection", "Values compared with Kuwait’s import prices, other shipments and the export declaration", "A monthly integrity brief per post"],
      ["Lanes set early", "Undervaluation caught, duty at stake shown", "Agencies coordinated"],
      "Nothing. A data agreement and an analytics desk come later, by tender.", L,
      "UN Comtrade import statistics; research 18 §3–4.")

party("agencies", "PAFN, PAI <em>&amp; PAAF</em>", "health", "Plan the tests <em>before the goods land.</em>",
      ["Goods seen only at the declaration", "Tests planned on arrival", "Certificates checked by hand"],
      ["A heads-up desk before arrival", "Certificates and permits in the file", "Documents, samples or inspection planned in advance", "The release stays in their own system"],
      ["Fewer goods held at port", "Tests booked on time"],
      "Nothing. Their own release systems can follow by contract.", R,
      "PAFN, PAI (KUCAS) and PAAF regulations in Sila’s regulatory corpus (research 25).")

P.add(f"""
{veil("90deg", .9, .8, 130)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Value</div>
{at(150, 150, 1300, T("Value at a <em>glance</em>", 84, "Who gains, who pays"))}
{at(150, 320, 1620, table([
    ("Importers", "Documents in one file, checked before shipping; fewer days at port", "KD 600 a year; KD 3–4 per fast-lane file"),
    ("Suppliers abroad", "One link per shipment; paid sooner under a credit", "Free"),
    ("Lines, agents, forwarders", "Delivery orders and eBLs without the counter", "KD 3–4 per electronic order; KD 250 a year"),
    ("Customs brokers", "A checked, pre-filled declaration; fewer rejections", "Free; premium seats optional"),
    ("Banks", "Documents from the source, pre-checked against the credit", "KD 2–3 per checked set"),
    ("Customs and agencies", "Every file before arrival; values and origin checked", "Free; contracts later"),
], head=("Party", "What they gain", "What they pay"), widths=("22%", "50%", "28%"), size=21))}
""", "Value", bg=L, src="research 09 §3; research 18.")

# ================================================================================================ PART 3 · PRICING AND PRECEDENT
divider("3", "Pricing and <em>precedent</em>", "Free where adoption matters, paid where Sila removes a cost, and the mandate that made CargoX’s business in Egypt.")

P.add(f"""
{veil("90deg", .9, .7, 90)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Price</div>
{at(150, 150, 1300, T("Pricing <em>strategy</em>", 84, "Value first, then a price below the cost it removes"))}
{at(150, 320, 1060, table([
    ("Broker Desk · Sila for Customs · supplier verification", "Free"),
    ("Company plan (importer or forwarder)", "KD 600 a year"),
    ("Premium broker seats", "KD 10–15 a seat a month"),
    ("Fast-lane file, where release is faster (the broker keeps 20%)", "KD 3–4 per file"),
    ("Electronic delivery order", "KD 3–4"),
    ("Bank: checked document set", "KD 2–3"),
    ("eBL receipt and surrender", "KD 0.5"),
    ("National single window, at the core", "45% of a KD 8 fee"),
], head=("Stream", "Price"), widths=("70%", "30%"), size=21))}
{at(1300, 340, 470, '<div class="glass" style="padding:32px 32px"><div class="kick">One sea import, at scale</div><div class="T" style="font-size:84px;margin-top:10px;text-transform:none">KD 17</div><p class="small" style="margin-top:10px">through Sila, against KD 55 today in delivery-order, manifest and port-automation charges, before the broker’s fee.</p></div>')}
""", "Pricing", bg=R, src="research 09 §3 (price list, anchors and the per-shipment comparison).")

P.add(f"""
{veil("270deg", .88, .55, 70)}{BANDS}
{at(1080, 150, 720, T("The precedent: <em>CargoX</em>", 76, "Egypt’s mandated channel"))}
{at(1080, 380, 700, lst([
    "<b>The mandate:</b> advance cargo information compulsory for sea since 1 Oct 2021 and for air since 1 Jan 2026 (Customs Law 207).",
    "<b>Who pays:</b> the exporter, about USD 165 a shipment (USD 150, plus USD 3 a document up to 15, plus USD 15 to verify).",
    "<b>Its share:</b> NAFEZA sets USD 160–175 per ACID; CargoX keeps about USD 31–35 on some 425k filings.",
    "<b>Results claimed:</b> release time from 29 to 6 days; compliance cost from USD 600+ to about 165; 14M+ documents.",
    "<b>Beyond Egypt:</b> the first certified pre-load provider in the UAE (Jul 2025); files declarations in Abu Dhabi.",
], size=21))}
{at(1080, 880, 700, '<div class="hair"></div><p class="small" style="margin-top:16px"><b style="color:#0f2a57">The lesson:</b> the mandate makes the business. CargoX keeps KD 9.5–10.8 per mandated filing; on voluntary terms Sila earns about KD 2.4.</p>')}
""", "Precedent", bg="hero-containers-left.jpg",
      src="CargoX ACI page and price list; AEB 2024; German-Arab Chamber Egypt; research 01 §9, research 09 §1 and §6.2, research 18 §2.")

P.add(f"""
{veil("90deg", .9, .8, 130)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Model</div>
{at(150, 150, 1300, T("The <em>economics</em>", 84, "Three cases to 2035"))}
{at(150, 320, 1620, table([
    ("What has to happen", "No customs or port decision", "A customs pilot (2028), a paid fast lane (2030)", "Accredited channel (2029), port system (2029), the core (2031)"),
    ("Revenue 2031", "KD 0.11m", "KD 0.59m", "KD 1.87m"),
    ("Revenue 2035", "KD 0.27m", "KD 1.39m", "KD 7.10m"),
    ("Share needing a government decision", "0%", "24%", "85%"),
], head=("", "Voluntary only", "With a customs pilot", "With the mandate and the core"), widths=("28%", "20%", "24%", "28%"), size=21))}
{at(150, 720, 1620, '<div class="hair"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:60px;margin-top:26px">'
    '<p class="small"><b style="color:#0f2a57">Kuwait pays on two conditions.</b> A sole-channel mandate at KD 10 a file gives EBITDA of KD 3.5m in 2035; the core role needs at least KD 4.5 a declaration to Sila.</p>'
    '<p class="small"><b style="color:#0f2a57">So the roadmap goes for both:</b> customs accepting declarations through Sila, and the customs system itself when MicroClear’s contract ends. GCS’s KD 70–78m a year shows the size of the core.</p></div>')}
""", "Economics", bg=L, src="research 09 §1 (headline numbers and what makes Kuwait profitable), §2.3, §6.")

# ================================================================================================ PART 4 · ROADMAP
divider("4", "The <em>roadmap</em>", "Brokers bring the volume; the volume brings customs; customs accepts declarations from Sila; in 2030 Sila is the customs system. Government contracts run alongside.")

def phase(n, years, title, items, x, w=390):
    return at(x, 330, w, f'<div class="num" style="font-size:40px">({n:02d})</div><div class="kick" style="margin-top:8px">{years}</div><div class="T" style="font-size:38px;margin-top:10px;text-transform:none;line-height:1.08;margin-bottom:18px">{title}</div>{lst(items, size=19)}')

P.add(f"""
{veil("90deg", .9, .8, 130)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Roadmap</div>
{at(150, 150, 1500, T("Four steps to <em>2030</em>", 84, "Roadmap"))}
<div style="position:absolute;left:150px;right:150px;top:315px;height:1px;background:rgba(15,42,87,.22)"></div>
{phase(1, "2026 – 2027", "Brokers bring the volume", ["Free Broker Desk, every mode and origin", "Every party’s documents through Sila", "The leading brokerages’ files on Sila"], 150)}
{phase(2, "2027 – 2028", "Volume brings customs", ["Free officer tools at every post", "A pilot letter at one post, measured", "A data agreement: pre-arrival data into MicroClear’s risk engine"], 570)}
{phase(3, "2028 – 2029", "Declarations accepted from Sila", ["Customs accepts declarations filed through Sila as an accredited channel", "Importers declare directly; the broker step becomes optional", "Precedents: land pre-clearance (24/2026), Abu Dhabi"], 990)}
{phase(4, "2030", "The customs system", ["MicroClear’s contract ends around February 2030", "Sila as Kuwait’s customs and single-window platform", "Declarations, duty and release in one system"], 1410, 360)}
{at(150, 860, 1620, '<div class="glass" style="padding:22px 30px;display:flex;gap:30px;align-items:baseline"><span class="kick" style="flex:none">In parallel</span><span class="small" style="color:#0f2a57">Government technology contracts around customs: the agencies’ release systems, the port community system, the GCC and Saudi data links, analytics for customs, under Tenders Law 49/2016 and PPP Law 116/2014.</span></div>')}
""", "Roadmap", bg=R, src="research 05 (north star), research 18 §4 (L1–L3), Customs Instruction 24/2026, research 09 §6.1 and §6.3.")

P.add(f"""
{veil("90deg", .9, .8, 130)}
<div class="ghost" style="left:110px;top:150px;font-size:300px">Contracts</div>
{at(150, 150, 1500, T("Government contracts <em>in parallel</em>", 68, "The second track"))}
{at(150, 320, 1620, table([
    ("Pre-arrival programme and analytics", "Customs (KGAC)", "Sila for Customs is built and free to officers", "Tender, Law 49/2016"),
    ("Single-window front end: trader portal, permits", "Customs (KGAC)", "The document and permit layer is built", "Consortium bid at the core decision"),
    ("Port community system: delivery orders, gate slots", "Ports (KPA), terminals", "Delivery orders are issued in Sila", "Designation or tender"),
    ("Agency release systems", "PAFN, PAI, PAAF", "The heads-up desk is built", "Direct award or tender"),
    ("GCC and Saudi data links", "Customs (KGAC)", "WCO dataset per file", "Integration contract"),
], head=("Contract", "Buyer", "Why Sila", "Route"), widths=("34%", "18%", "26%", "22%"), size=20))}
{at(150, 880, 1620, '<p class="small">Bid for the window, not the engine, unless the terms clear KD 4.5 a declaration to Sila; partner with a Kuwaiti group or sponsor for the build.</p>')}
""", "Roadmap", bg=L, src="research 09 §6.3–6.5 and recommendation; Public Tenders Law 49/2016; PPP Law 116/2014.")

P.add(f"""
{veil("90deg", .74, .4, 60)}
{at(150, 170, 1050, T("The next <em>twelve months</em>", 96, "What we do now"))}
{at(150, 430, 900, lst([
    "Kuwait’s leading brokerages filing from Sila",
    "A customs pilot letter at one post, with a measured baseline",
    "A bank design partner for credits and collections",
    "Kuwait hosting, ISO 27001 and the national cyber standard",
    "Seed funding of KD 2–3m ($6.5–10m) to the end-2028 gate",
], size=24))}
{at(150, 900, 1000, '<div class="kick">Sila · sila.team.kw@gmail.com</div>')}
""", "Next steps", bg="hero-emblem-right.jpg", src="research 09 recommendation (gates and funding).")

with open(os.path.join(HERE, "plan.html"), "w", encoding="utf-8") as f:
    f.write(P.html())
print("slides", len(P.slides))
