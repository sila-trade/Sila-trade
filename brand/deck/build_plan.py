"""Sila business plan deck (October 2026).

One sans (Inter), sentence-case titles that state the point, light ice slides, diagrams for what can be shown, and a
Blender render (the crystal S) on the cover and the close. Every figure comes from the research notes and is sourced on
its slide: research/09 (financial potential, sourced 30 Sep–1 Oct 2026), research/18 (government value) and notes 13–14.

    python3 build_plan.py && NODE_PATH=$(npm root -g) DECK=plan node render.js --previews
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "assets/img"
ICONS = json.load(open(os.path.join(HERE, "assets", "lucide.json"), encoding="utf-8"))

NAVY, INK, MUTED, FAINT = "#0b1d3b", "#3b5275", "#5d7090", "#8a9ab3"
SEA, SEA_SOFT, LINE = "#2b5c9e", "#e6eef9", "#d9e4f2"
OK, BAD, WARN = "#1b7f6b", "#b83a48", "#a86a12"

CSS = f"""
@font-face{{font-family:"Inter";src:url(assets/fonts/inter-latin-wght-normal.woff2);font-weight:100 900}}
*{{box-sizing:border-box;margin:0;padding:0}}
@page{{size:1920px 1080px;margin:0}}
body{{background:#cfd8e6}}
.slide{{position:relative;width:1920px;height:1080px;overflow:hidden;font-family:Inter,sans-serif;color:{NAVY};
  background:linear-gradient(180deg,#f3f7fc 0%,#eaf1fa 100%);page-break-after:always;break-after:page}}
.hero{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
.h1{{position:absolute;left:120px;top:92px;width:1600px;font-size:52px;font-weight:600;line-height:1.14;letter-spacing:-.015em}}
.lead{{font-size:28px;line-height:1.42;color:{INK}}}
.body{{font-size:22px;line-height:1.45;color:{INK}}}
.small{{font-size:18px;line-height:1.45;color:{MUTED}}}
.label{{font-size:20px;font-weight:600;color:{NAVY}}}
.num{{font-weight:600;letter-spacing:-.025em;color:{NAVY};line-height:1}}
.card{{background:rgba(255,255,255,.92);border:1px solid {LINE};border-radius:20px;
  box-shadow:0 1px 2px rgba(11,29,59,.04),0 14px 34px -20px rgba(11,29,59,.22)}}
.foot{{position:absolute;left:120px;right:120px;bottom:42px;display:flex;justify-content:space-between;gap:40px;
  font-size:15px;line-height:1.4;color:{FAINT}}}
.row{{display:flex;align-items:flex-start;gap:12px}}
"""

def ic(name, size=28, color=SEA, sw=1.75):
    parts = "".join("<{} {}/>".format(t, " ".join(f'{k}="{v}"' for k, v in a.items() if k != "key")) for t, a in ICONS[name])
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" '
            f'stroke-linecap="round" stroke-linejoin="round" style="flex:none">{parts}</svg>')

def at(x, y, w, inner, style=""):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;{style}">{inner}</div>'

def title(t):
    return f'<div class="h1">{t}</div>'

def bubble(name, size=64, color=SEA, bg=SEA_SOFT):
    return f'<div style="width:{size}px;height:{size}px;border-radius:50%;background:{bg};display:flex;align-items:center;justify-content:center;flex:none">{ic(name, int(size * .5), color)}</div>'

def mark(h=44):
    return f'<img src="{IMG}/logo-emblem-mark.png" style="height:{h}px;width:auto" alt="">'

SLIDES = []

def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))

# ------------------------------------------------------------------------------------------------ cover
slide(f"""
{at(120, 110, 600, f'<div style="display:flex;align-items:center;gap:16px">{mark(52)}<span style="font-size:34px;font-weight:600;letter-spacing:-.01em">Sila</span></div>')}
{at(120, 400, 1000, '<div style="font-size:84px;font-weight:600;letter-spacing:-.025em;line-height:1.05">Business plan</div>'
    '<p class="lead" style="margin-top:28px;font-size:32px">One verified file for every import,<br>from the supplier to customs.</p>')}
{at(120, 950, 600, '<p class="small">October 2026 · Confidential</p>')}
""", hero="hero-emblem-right.jpg")

# ------------------------------------------------------------------------------------------------ executive summary
def tile(big, text, color=NAVY):
    return (f'<div class="card" style="padding:34px 32px;height:250px">'
            f'<div class="num" style="font-size:50px;color:{color}">{big}</div>'
            f'<p class="body" style="margin-top:22px">{text}</p></div>')

STEPS = [("2026–27", "Brokers file from Sila"), ("2027–28", "A customs pilot at one post"),
         ("2028–29", "Customs accepts declarations from Sila"), ("2030", "Sila as the customs system")]

def steps_strip(x, y, w):
    n = len(STEPS)
    seg = w / n
    dots = "".join(f'<div style="position:absolute;left:{i * seg:.0f}px;top:0;width:{seg - 24:.0f}px">'
                   f'<div style="width:18px;height:18px;border-radius:50%;background:{SEA if i < n - 1 else NAVY};box-shadow:0 0 0 6px {SEA_SOFT}"></div>'
                   f'<div class="label" style="margin-top:22px;font-size:19px;color:{SEA}">{STEPS[i][0]}</div>'
                   f'<div class="body" style="margin-top:6px;font-size:21px;color:{NAVY}">{STEPS[i][1]}</div></div>' for i in range(n))
    return at(x, y, w, f'<div style="position:relative;height:130px"><div style="position:absolute;left:9px;right:{seg - 24:.0f}px;top:8px;height:2px;background:{LINE}"></div>{dots}</div>')

slide(f"""
{title("Executive summary")}
{at(120, 196, 1560, '<p class="lead" style="font-size:30px;color:#26406a">Sila puts every import into one verified file. Each party sends its documents into it, and customs and the agencies see it before the goods arrive.</p>')}
<div style="position:absolute;left:120px;top:350px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {tile("KD 11.7bn", "of imports a year clear on documents sent by e-mail, WhatsApp and paper")}
 {tile("Before arrival", "customs and the agencies see each file in Sila; today most see it at the declaration", SEA)}
 {tile("KD 55 → 17", "delivery-order and port charges per sea import, through Sila at scale (2035)", OK)}
 {tile("KD 70–78m", "a year earned by MicroClear’s operator, whose 25-year contract ends around 2030")}
</div>
{steps_strip(120, 726, 1400)}
{at(1530, 706, 270, f'<div class="card" style="padding:24px 26px;background:{NAVY};border-color:{NAVY}"><div style="font-size:16px;color:#9dbde6">The ask</div><div class="num" style="font-size:40px;color:#fff;margin-top:8px">KD 2–3m</div><div style="font-size:16px;color:#c5d9f1;margin-top:10px;line-height:1.4">Seed, to the end-2028 gate</div></div>')}
""", src="Imports: CSB via Al-Rai (18 Mar 2025). Charges: research 09 §3, Aggressive case. GCS revenue: Makhazen Annual Report 2025, note 3. MicroClear BOT of 9 Feb 2005. Funding: research 09.")

# ------------------------------------------------------------------------------------------------ market
def stat(big, label, note, h=250):
    return (f'<div class="card" style="padding:36px 34px;height:{h}px"><div class="num" style="font-size:56px">{big}</div>'
            f'<div class="label" style="margin-top:20px">{label}</div><p class="small" style="margin-top:6px">{note}</p></div>')

slide(f"""
{title("Kuwait imports KD 11.7bn a year in about 490,000 brokered files")}
<div style="position:absolute;left:120px;top:370px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("KD 11.7bn", "Imports, 2024", "About KD 13.0bn in 2025", 214)}
 {stat("895,963", "Containers (TEU), 2024", "Shuwaikh 613k · Shuaiba 283k", 214)}
 {stat("≈ 490k", "Brokered import files a year", "Estimate: KGAC publishes no count", 214)}
 {stat("< 800", "Licensed customs brokers", "Industry estimate", 214)}
</div>
{at(120, 674, 1400, '<div class="row" style="align-items:center;gap:16px">' + ic("triangle-alert", 30, WARN) + '<p class="body">Since 28 February 2026 the closure of Hormuz has cut imports (−12.3% in Q1 2026). Volumes recover; the way goods are cleared does not change on its own.</p></div>')}
""", src="CSB via Al-Rai (18 Mar 2025), Times Kuwait, International Finance; KPA; research 09 §2.1–2.2; broker count: industry estimate.")

# ------------------------------------------------------------------------------------------------ today's process
def node(x, y, icon_name, name, sub, w=270, warn=False):
    border = f"border-color:{BAD}66" if warn else ""
    return at(x, y, w, f'<div class="card" style="padding:26px 26px;height:196px;{border}">{bubble(icon_name, 56, BAD if warn else SEA, "#fbecee" if warn else SEA_SOFT)}'
                       f'<div class="label" style="margin-top:18px;font-size:22px">{name}</div><p class="small" style="margin-top:6px;font-size:19px">{sub}</p></div>')

def arrow(x1, x2, y, text=""):
    mid = (x1 + x2) / 2
    lab = f'<text x="{mid}" y="{y - 14}" text-anchor="middle" font-family="Inter" font-size="16" fill="{MUTED}">{text}</text>' if text else ""
    return f'<line x1="{x1}" y1="{y}" x2="{x2 - 8}" y2="{y}" stroke="{FAINT}" stroke-width="2" stroke-dasharray="6 6" marker-end="url(#ah)"/>{lab}'

ARROW_DEFS = f'<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="{FAINT}"/></marker></defs>'

def pain(icon_name, text):
    return f'<div class="row" style="gap:14px">{ic(icon_name, 30, BAD)}<p class="body">{text}</p></div>'

slide(f"""
{title("Today, customs sees most imports only at the declaration")}
<svg width="1920" height="1080" style="position:absolute;left:0;top:0">{ARROW_DEFS}
 {"".join(arrow(120 + i * 348 + 292, 120 + (i + 1) * 348 - 4, 478) for i in range(4))}
</svg>
{node(120, 380, "package", "Supplier abroad", "Sends scans by e-mail", 288)}
{node(468, 380, "building-complex", "Importer", "Collects and forwards", 288)}
{node(816, 380, "file-text", "Customs broker", "Types it all again", 288)}
{node(1164, 380, "file-stack", "MicroClear", "The declaration", 288)}
{node(1512, 380, "shield-check", "Customs officer", "First sight of the file", 288, warn=True)}
<div style="position:absolute;left:120px;top:690px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:48px">
 {pain("message-circle", "Documents arrive in pieces, over e-mail and WhatsApp")}
 {pain("scan-line", "A scan can’t be verified: a forged or undervalued invoice looks real")}
 {pain("hourglass", "Queries start after arrival, while the containers wait at the port")}
</div>
""", src="KGAC import workflow (note 14); Customs Instruction 50/2003 Art. 17.")

# ------------------------------------------------------------------------------------------------ cost today
def cost(icon_name, big, label, note):
    return (f'<div class="card" style="padding:34px 32px;height:320px">{bubble(icon_name, 56, BAD, "#fbecee")}'
            f'<div class="num" style="font-size:52px;margin-top:26px">{big}</div>'
            f'<div class="label" style="margin-top:16px">{label}</div><p class="small" style="margin-top:6px">{note}</p></div>')

slide(f"""
{title("Every shipment pays for paper and waiting")}
<div style="position:absolute;left:120px;top:320px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {cost("file-text", "KD 40 + 13", "Delivery order at the counter", "Plus the manifest-automation charge, per order")}
 {cost("clock", "KD 10–20", "Demurrage per box per day", "After 5 free days; KD 40–80 a day after day 21")}
 {cost("users", "KD 30–100", "The broker’s fee", "Per sea declaration")}
 {cost("landmark", "KD 30", "Per discrepant presentation", "At the bank, and payment waits")}
</div>
{at(120, 704, 1680, '<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:22px">' + bubble("timer", 56, BAD, "#fbecee") + '<p class="body" style="color:' + NAVY + '">One box released ten days after its free time pays <b>KD 100–200</b> in demurrage alone, before any other charge.</p></div>')}
""", src="Maersk Kuwait import tariff; RCL (8 Dec 2023) and Emirates Line local charges; NBK fee structure; broker fees: research 09 §2.3.")

# ------------------------------------------------------------------------------------------------ the product
HUB = [("package", "Supplier", "Sends the invoice, packing list and certificates"),
       ("ship", "Line or forwarder", "Issues the bill and the delivery order into the file"),
       ("landmark", "Bank", "Receives the credit’s documents as they come in"),
       ("file-check", "Customs broker", "Gets the declaration sheet, ready before arrival"),
       ("shield-check", "Customs", "Reviews the file before the goods arrive"),
       ("flask-conical", "Agencies", "Plan documents, samples or inspection ahead")]

def hub():
    cx, cy = 960, 590
    pos = [(170, 330), (170, 560), (170, 790), (1290, 330), (1290, 560), (1290, 790)]
    lines = "".join(f'<line x1="{cx}" y1="{cy}" x2="{x + (460 if x < cx else 0)}" y2="{y + 50}" stroke="{LINE}" stroke-width="2"/>' for x, y in pos)
    cards = "".join(at(x, y, 460, f'<div class="card" style="padding:20px 24px;display:flex;gap:18px;align-items:center;height:118px">{bubble(i, 56)}'
                                   f'<div><div class="label">{n}</div><p class="small" style="margin-top:4px">{d}</p></div></div>')
                    for (x, y), (i, n, d) in zip(pos, HUB))
    centre = at(cx - 150, cy - 150, 300, f'<div style="width:300px;height:300px;border-radius:50%;background:{NAVY};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 14px {SEA_SOFT},0 30px 60px -30px rgba(11,29,59,.6)">'
                f'{ic("file-check", 64, "#fff", 1.5)}<div style="color:#fff;font-size:26px;font-weight:600;margin-top:16px;text-align:center;line-height:1.25">One file<br>per shipment</div></div>')
    return f'<svg width="1920" height="1080" style="position:absolute;left:0;top:0">{lines}</svg>{cards}{centre}'

slide(f"""
{title("Sila: one file per shipment, shared by every party")}
{hub()}
{at(120, 228, 1680, '<p class="body" style="color:' + MUTED + '">Live today, Arabic-first. Fixed rules check every document as it arrives: codes, weights, values, origin, the tariff and the agencies. MicroClear stays where it is.</p>')}
""", src="The Sila platform as deployed, October 2026 (research 07, 22).")

# ------------------------------------------------------------------------------------------------ value: the timeline
STAGES = ["Order", "Shipped", "Arrives", "Released"]
SX = [520, 900, 1280, 1660]

def bar(x1, x2, y, text, color, bg):
    return at(x1, y, x2 - x1, f'<div style="height:64px;border-radius:14px;background:{bg};border:1px solid {color}33;display:flex;align-items:center;gap:12px;padding:0 20px;font-size:19px;font-weight:500;color:{color}">{text}</div>')

def pin(x, y, text, color):
    return at(x - 130, y, 260, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center"><div style="width:16px;height:16px;border-radius:50%;background:{color};box-shadow:0 0 0 5px {color}22"></div><div style="font-size:17px;font-weight:600;color:{color};margin-top:12px;line-height:1.3">{text}</div></div>')

axis = "".join(at(x - 80, 300, 160, f'<div style="text-align:center"><div style="width:2px;height:16px;background:{FAINT};margin:0 auto"></div><div class="small" style="margin-top:8px;font-weight:600;color:{INK}">{s}</div></div>') for x, s in zip(SX, STAGES))
grid = "".join(f'<div style="position:absolute;left:{x}px;top:360px;width:1px;height:520px;background:{LINE}"></div>' for x in SX)

slide(f"""
{title("Documents are checked before shipping, not after landing")}
<div style="position:absolute;left:520px;right:260px;top:307px;height:2px;background:{FAINT}"></div>
{axis}{grid}
{at(120, 420, 340, '<div class="row" style="align-items:center;gap:14px">' + bubble("x", 44, BAD, "#fbecee") + '<div class="label" style="font-size:24px">Today</div></div>')}
{bar(520, 1350, 410, ic("message-circle", 22, BAD) + "Documents chased by e-mail and WhatsApp", BAD, "#fbecee")}
{bar(1290, 1660, 494, ic("hourglass", 22, BAD) + "Declaration, queries, demurrage", BAD, "#fbecee")}
{pin(1475, 582, "Customs first sees the file", BAD)}
<div style="position:absolute;left:120px;right:120px;top:690px;height:1px;background:{LINE}"></div>
{at(120, 730, 340, '<div class="row" style="align-items:center;gap:14px">' + bubble("check", 44, OK, "#e3f2ee") + '<div class="label" style="font-size:24px">With Sila</div></div>')}
{bar(520, 900, 720, ic("file-check", 22, OK) + "One checked file", OK, "#e3f2ee")}
{bar(900, 1280, 720, ic("shield-check", 22, SEA) + "Customs and agencies review", SEA, SEA_SOFT)}
{bar(900, 1280, 804, ic("file-check", 22, OK) + "Declaration prepared", OK, "#e3f2ee")}
{pin(1280, 896, "Filed on arrival", OK)}
""", src="KGAC import workflow (note 14); by sea MicroClear takes the declaration after arrival, against the delivery order (Customs Instruction 50/2003).")

# ------------------------------------------------------------------------------------------------ value: by party
PARTIES = [
    ("building-complex", "Importers", "Chase suppliers; learn what’s missing late", "Every document in one file, checked before the goods ship", "KD 600 a year; KD 3–4 per fast-lane file"),
    ("package", "Suppliers abroad", "Documents rejected after shipping; credits paid late", "One link per shipment; paid sooner under a credit", "Free"),
    ("ship", "Lines and agents", "Delivery orders at the counter, KD 40 + 13", "Bills and delivery orders issued into the file", "KD 3–4 per electronic delivery order"),
    ("file-check", "Customs brokers", "Everything retyped into MicroClear", "A checked declaration sheet, ready before arrival", "Free"),
    ("landmark", "Banks", "Scans nobody can verify; discrepancies found late", "Documents from the source, checked against the credit", "KD 2–3 per checked set"),
    ("shield-check", "Customs and agencies", "The goods seen only at the declaration", "Every file before arrival; values and origin checked", "Free"),
]

def party_card(i, name, today, sila, pays):
    paid = pays != "Free"
    return (f'<div class="card" style="padding:28px 30px;height:300px;display:flex;flex-direction:column">'
            f'<div class="row" style="align-items:center;gap:16px">{bubble(i, 52)}<div class="label" style="font-size:23px">{name}</div></div>'
            f'<div class="row" style="margin-top:22px">{ic("x", 22, BAD, 2.2)}<p class="small" style="color:{INK}">{today}</p></div>'
            f'<div class="row" style="margin-top:12px">{ic("check", 22, OK, 2.2)}<p class="small" style="color:{NAVY};font-weight:500">{sila}</p></div>'
            f'<div style="margin-top:auto;padding-top:16px;border-top:1px solid {LINE};font-size:17px;color:{SEA if paid else OK};font-weight:600">{pays}</div></div>')

slide(f"""
{title("What each party gains, and what it pays")}
<div style="position:absolute;left:120px;top:262px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(party_card(*p) for p in PARTIES)}
</div>
""", src="Prices: research 09 §3. Charges today: RCL and Emirates Line local charges. UCP 600 Art. 14 and 16.")

# ------------------------------------------------------------------------------------------------ pricing
PAID = [("Company plan, importer or forwarder", "KD 600 a year"), ("Fast-lane file, where release is faster", "KD 3–4"),
        ("Electronic delivery order", "KD 3–4"), ("Bank: checked document set", "KD 2–3"),
        ("Premium broker seats", "KD 10–15 a seat a month"), ("National single window, at the core", "45% of a KD 8 fee")]
FREE = ["Broker Desk", "Sila for Customs", "Agencies’ heads-up desk", "Suppliers’ links"]

def hbar(label, value, width, color):
    return (f'<div style="margin-top:22px"><div class="row" style="justify-content:space-between"><span class="small" style="color:{INK}">{label}</span><span class="label">{value}</span></div>'
            f'<div style="margin-top:10px;height:28px;border-radius:8px;background:{SEA_SOFT}"><div style="width:{width}%;height:100%;border-radius:8px;background:{color}"></div></div></div>')

slide(f"""
{title("Free where adoption matters, paid where Sila removes a cost")}
{at(120, 262, 500, '<div class="card" style="padding:32px;height:560px"><div class="label" style="font-size:24px;color:' + OK + '">Free</div>'
    + "".join(f'<div class="row" style="align-items:center;margin-top:26px">{ic("circle-check", 26, OK)}<span class="body" style="color:{NAVY}">{f}</span></div>' for f in FREE)
    + '<p class="small" style="margin-top:34px">Brokers bring the volume; customs and the agencies bring the reason to use it.</p></div>')}
{at(660, 262, 560, '<div class="card" style="padding:32px;height:560px"><div class="label" style="font-size:24px;color:' + SEA + '">Paid</div>'
    + "".join(f'<div class="row" style="justify-content:space-between;align-items:baseline;margin-top:22px;padding-bottom:16px;border-bottom:1px solid {LINE}"><span class="small" style="color:{INK};max-width:300px">{n}</span><span class="label" style="font-size:19px;text-align:right">{p}</span></div>' for n, p in PAID)
    + '</div>')}
{at(1260, 262, 540, '<div class="card" style="position:relative;padding:32px;height:560px"><div class="label" style="font-size:24px">One sea import</div><p class="small" style="margin-top:6px">Delivery-order, manifest and port charges, before the broker’s fee</p>'
    + hbar("Today: agent DO, manifest, port automation", "KD 55", 100, BAD)
    + hbar("Through Sila at scale (2035)", "KD 17", 31, OK)
    + '<p class="small" style="margin-top:22px">Fast lane 4, electronic DO 4, gate slot 1, national window fee 8.</p>'
    + '<div style="position:absolute;left:32px;bottom:32px"><div class="num" style="font-size:72px;color:' + OK + '">69%</div><p class="small" style="margin-top:8px">less per sea import</p></div></div>')}
""", src="research 09 §3: price list, anchors and the per-shipment comparison (Aggressive case, 2035).")

# ------------------------------------------------------------------------------------------------ precedent
slide(f"""
{title("Egypt shows that a mandate makes the business")}
<div style="position:absolute;left:120px;top:320px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Oct 2021", "Advance cargo information mandatory", "By sea; by air since 1 Jan 2026 (Customs Law 207)")}
 {stat("≈ 425k", "Paid filings a year", "Through CargoX, the mandated channel")}
 {stat("USD 31–35", "CargoX’s share per filing", "Of USD 160–175 per ACID, paid by the exporter")}
 {stat("29 → 6", "Days to release, as claimed", "Compliance cost from USD 600+ to about 165")}
</div>
{at(120, 650, 1680, '<div class="card" style="padding:30px 34px;display:flex;gap:22px;align-items:center">' + bubble("flag", 56, NAVY, SEA_SOFT)
    + '<p class="body" style="color:' + NAVY + '">Kuwait has no mandate. On voluntary terms Sila earns about <b>KD 2.4</b> per paying file; CargoX keeps <b>KD 9.5–10.8</b> per mandated filing. The roadmap therefore goes for customs acceptance, then the core.</p></div>')}
""", src="CargoX ACI page and price list; AEB 2024; German-Arab Chamber Egypt; research 01 §9, research 09 §1 and §6.2, research 18 §2.")

# ------------------------------------------------------------------------------------------------ MicroClear 2030
def tl_point(x, year, text, color=SEA, big=False):
    return at(x - 170, 300, 340, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center">'
              f'<div style="height:26px;display:flex;align-items:center"><div style="width:{26 if big else 18}px;height:{26 if big else 18}px;border-radius:50%;background:{color};box-shadow:0 0 0 7px {color}22"></div></div>'
              f'<div class="num" style="font-size:36px;margin-top:20px;color:{color}">{year}</div>'
              f'<p class="small" style="margin-top:8px;color:{INK}">{text}</p></div>')

slide(f"""
{title("MicroClear’s contract ends in 2030, with no successor tendered")}
<div style="position:absolute;left:290px;right:290px;top:312px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(290, "2005", "25-year build-operate-transfer signed, 9 February")}
{tl_point(960, "2026", "GCC customs link live; land pre‑clearance (Instruction 24/2026)")}
{tl_point(1630, "2030", "The contract ends; the system passes to customs", NAVY, True)}
<div style="position:absolute;left:120px;top:560px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
 {stat("KD 70–78m", "Operator revenue a year", "GCS, 2024 and 2025, yards and port work included", 214)}
 {stat("KD 64.5m", "Award to the operator, unpaid", "From 2022; KD 30.65m of guarantees outstanding", 214)}
 {stat("3 neighbours", "Run national windows", "Saudi FASAH, Bahrain OFOQ, the UAE’s ATLP", 214)}
</div>
""", src="Makhazen Annual Report 2025, notes 3, 15, 16, 26; research 09 §6.1; GCC customs link (Lexis, 8 Jan 2026); Customs Instruction 24/2026.")

# ------------------------------------------------------------------------------------------------ economics
CASES = [("Voluntary only", "No customs or port decision", 0.27, FAINT),
         ("With a customs pilot", "A pilot (2028) and a paid fast lane (2030)", 1.39, SEA),
         ("With the mandate and the core", "Accredited channel and port system (2029), the core (2031)", 7.10, NAVY)]

def vbar(i, name, cond, v, color):
    h = max(10, v / 7.1 * 400)
    return at(170 + i * 420, 270, 340, f'<div style="height:470px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start">'
              f'<div class="num" style="font-size:44px;color:{color};margin-bottom:14px">KD {v:.2f}m</div>'
              f'<div style="width:150px;height:{h:.0f}px;border-radius:12px 12px 4px 4px;background:{color}"></div></div>'
              f'<div class="label" style="margin-top:22px">{name}</div><p class="small" style="margin-top:4px">{cond}</p>')

slide(f"""
{title("The business pays with a government decision")}
{at(120, 210, 900, '<p class="small">Revenue in 2035, three cases</p>')}
{"".join(vbar(i, *c) for i, c in enumerate(CASES))}
<div style="position:absolute;left:120px;right:120px;top:740px;height:2px;background:{LINE}"></div>
{at(1390, 300, 410, '<div class="card" style="padding:30px 30px"><div class="label">What makes Kuwait pay</div>'
    '<div class="row" style="margin-top:20px">' + ic("check", 24, OK, 2.2) + '<p class="small" style="color:' + INK + '">A sole-channel mandate at KD 10 a file: EBITDA of KD 3.5m in 2035</p></div>'
    '<div class="row" style="margin-top:16px">' + ic("check", 24, OK, 2.2) + '<p class="small" style="color:' + INK + '">The core role at KD 4.5 or more a declaration to Sila</p></div>'
    '<p class="small" style="margin-top:22px">Without either, revenue stays below cost.</p></div>')}
""", src="research 09 §1 (headline numbers and what makes Kuwait profitable), §4–§6.")

# ------------------------------------------------------------------------------------------------ roadmap
ROAD = [("2026–27", "Brokers bring the volume", ["Free Broker Desk, every mode and origin", "Every party’s documents through Sila"]),
        ("2027–28", "Volume brings customs", ["Free officer tools at every post", "A pilot at one post, measured"]),
        ("2028–29", "Declarations accepted from Sila", ["An accredited channel into MicroClear", "Importers may declare directly"]),
        ("2030", "The customs system", ["MicroClear’s contract ends", "Declarations, duty and release in one system"])]

def road_card(i, years, name, items):
    last = i == len(ROAD) - 1
    return (f'<div class="card" style="padding:28px 28px;height:300px;{"background:" + NAVY + ";border-color:" + NAVY if last else ""}">'
            f'<div class="label" style="color:{"#9dbde6" if last else SEA};font-size:19px">{years}</div>'
            f'<div style="font-size:28px;font-weight:600;line-height:1.2;margin-top:12px;color:{"#fff" if last else NAVY}">{name}</div>'
            + "".join(f'<div class="row" style="margin-top:16px">{ic("check", 20, "#9dbde6" if last else OK, 2.2)}<p class="small" style="color:{"#dbe7f6" if last else INK}">{t}</p></div>' for t in items)
            + '</div>')

slide(f"""
{title("Four steps to the 2030 decision")}
<div style="position:absolute;left:120px;top:290px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
{"".join(road_card(i, *r) for i, r in enumerate(ROAD))}
</div>
{at(120, 650, 1680, '<div class="card" style="padding:26px 32px"><div class="label">Alongside: government contracts around customs</div>'
    '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin-top:18px">'
    + "".join(f'<div><div class="small" style="color:{NAVY};font-weight:600">{a}</div><div class="small" style="margin-top:4px">{b}</div></div>' for a, b in [
        ("Pre-arrival analytics", "Customs, by tender"), ("Single-window front end", "Customs, at the core decision"),
        ("Port community system", "Ports and terminals"), ("Agency release systems", "PAFN, PAI, PAAF"), ("GCC and Saudi data links", "Customs")])
    + '</div></div>')}
""", src="research 05 (north star), research 18 §4, Customs Instruction 24/2026, research 09 §6.1–6.5; Public Tenders Law 49/2016; PPP Law 116/2014.")

# ------------------------------------------------------------------------------------------------ next twelve months
NEXT = [("users", "Kuwait’s leading brokerages filing from Sila"), ("shield-check", "A customs pilot letter at one post, with a measured baseline"),
        ("landmark", "A bank design partner for credits and collections"), ("lock", "Kuwait hosting, ISO 27001 and the national cyber standard")]

slide(f"""
{title("The next twelve months")}
{at(120, 350, 980, "".join(f'<div class="row" style="align-items:center;gap:22px;margin-bottom:40px">{bubble(i, 64)}<p class="body" style="font-size:26px;color:{NAVY}">{t}</p></div>' for i, t in NEXT))}
{at(1220, 340, 580, '<div class="card" style="padding:40px 40px;background:' + NAVY + ';border-color:' + NAVY + '"><div style="font-size:20px;color:#9dbde6">The ask</div>'
    '<div class="num" style="font-size:72px;color:#fff;margin-top:14px">KD 2–3m</div><div style="font-size:24px;color:#dbe7f6;margin-top:10px">($6.5–10m) seed funding</div>'
    '<p style="font-size:19px;line-height:1.45;color:#c5d9f1;margin-top:26px">To the end-2028 gate: brokers on Sila and a customs pilot measured.</p>'
    '<p style="font-size:18px;color:#9dbde6;margin-top:30px;padding-top:22px;border-top:1px solid rgba(255,255,255,.14)">sila.team.kw@gmail.com</p></div>')}
""", src="research 09, recommendation (gates and funding).")

# ------------------------------------------------------------------------------------------------ render
def html():
    out, n = [], len(SLIDES)
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else ""
        foot = "" if hero else f'<div class="foot"><span>{"Source: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{body}{foot}</section>')
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sila business plan</title>'
            f"<style>{CSS}</style></head><body>" + "\n".join(out) + "</body></html>")

with open(os.path.join(HERE, "plan.html"), "w", encoding="utf-8") as f:
    f.write(html())
print("slides", len(SLIDES))
