"""Sila business plan (October 2026): a presentation that reads on its own.

Every slide carries one visual (a diagram, chart or table) and the text that explains it, so the plan can be sent rather
than presented. One sans (Inter), sentence-case titles that state the point, light ice slides, line icons, and the
Blender crystal S on the cover. Every figure comes from the research notes and is sourced on its slide: research/09
(financial potential, sourced 30 Sep–1 Oct 2026), research/18 (government value), research/05 (north star), notes 13–14
(Kuwait) and the platform as built (docs/build/STATUS.md).

    python3 build_plan.py && NODE_PATH=$(npm root -g) DECK=plan node render.js --previews
"""
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "assets/img"
ICONS = json.load(open(os.path.join(HERE, "assets", "lucide.json"), encoding="utf-8"))

NAVY, INK, BODY, MUTED, FAINT = "#0b1d3b", "#3b5275", "#2c4266", "#5d7090", "#8a9ab3"
SEA, SEA_SOFT, LINE = "#2b5c9e", "#e6eef9", "#d9e4f2"
OK, OK_SOFT, BAD, BAD_SOFT, WARN = "#1b7f6b", "#e3f2ee", "#b83a48", "#fbecee", "#a86a12"

CSS = """
@font-face{font-family:"Inter";src:url(assets/fonts/inter-latin-400-static.ttf) format("truetype");font-weight:400}@font-face{font-family:"Inter";src:url(assets/fonts/inter-latin-500-static.ttf) format("truetype");font-weight:500}@font-face{font-family:"Inter";src:url(assets/fonts/inter-latin-600-static.ttf) format("truetype");font-weight:600}
*{box-sizing:border-box;margin:0;padding:0}
@page{size:1920px 1080px;margin:0}
body{background:#cfd8e6}
.slide{position:relative;width:1920px;height:1080px;overflow:hidden;font-family:Inter,sans-serif;color:%(NAVY)s;
  background:linear-gradient(180deg,#f3f7fc 0%%,#eaf1fa 100%%);page-break-after:always;break-after:page}
.hero{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover}
.h1{position:absolute;left:120px;top:84px;width:1680px;font-size:50px;font-weight:600;line-height:1.14;}
.txt p{font-size:22px;line-height:1.5;color:%(BODY)s;margin:0 0 18px}
.txt p:last-child{margin-bottom:0}
.txt b{font-weight:600;color:%(NAVY)s}
.sm p{font-size:20px;line-height:1.5}
.h3{font-size:22px;font-weight:600;color:%(NAVY)s;line-height:1.3}
.small{font-size:18px;line-height:1.45;color:%(MUTED)s}
.label{font-size:20px;font-weight:600;color:%(NAVY)s}
.num{font-weight:600;color:%(NAVY)s;line-height:1}
.card{background:rgba(255,255,255,.94);border:1px solid %(LINE)s;border-radius:20px;
  box-shadow:0 1px 2px rgba(11,29,59,.04),0 14px 34px -20px rgba(11,29,59,.22)}
.foot{position:absolute;left:120px;right:120px;bottom:38px;display:flex;justify-content:space-between;gap:40px;
  font-size:15px;line-height:1.4;color:%(FAINT)s}
.row{display:flex;align-items:flex-start;gap:12px}
table.t{border-collapse:collapse;width:100%%}
table.t th{text-align:left;font-size:18px;font-weight:600;color:%(MUTED)s;padding:0 18px 12px 0;border-bottom:2px solid %(LINE)s}
table.t td{vertical-align:top;font-size:19px;line-height:1.4;color:%(BODY)s;padding:16px 22px 16px 0;border-bottom:1px solid %(LINE)s}
table.t td:first-child{font-weight:600;color:%(NAVY)s}
table.tall td{padding-top:24px;padding-bottom:24px;font-size:20px}
""" % dict(NAVY=NAVY, BODY=BODY, MUTED=MUTED, FAINT=FAINT, LINE=LINE)


def ic(name, size=28, color=SEA, sw=1.75):
    parts = "".join("<{} {}/>".format(t, " ".join(f'{k}="{v}"' for k, v in a.items() if k != "key")) for t, a in ICONS[name])
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" '
            f'stroke-linecap="round" stroke-linejoin="round" style="flex:none">{parts}</svg>')


def at(x, y, w, inner, style=""):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;{style}">{inner}</div>'


def title(t):
    return f'<div class="h1">{t}</div>'


def bubble(name, size=64, color=SEA, bg=SEA_SOFT):
    return (f'<div style="width:{size}px;height:{size}px;border-radius:50%;background:{bg};display:flex;align-items:center;'
            f'justify-content:center;flex:none">{ic(name, int(size * .5), color)}</div>')


def txt(*paras, cls="txt"):
    return f'<div class="{cls}">' + "".join(f"<p>{p}</p>" for p in paras) + "</div>"


def block(head, *paras, icon=None, color=SEA, bg=SEA_SOFT, size=20):
    top = (f'<div class="row" style="align-items:center;gap:14px;margin-bottom:12px">{bubble(icon, 48, color, bg)}<div class="h3">{head}</div></div>'
           if icon else f'<div class="h3" style="margin-bottom:10px">{head}</div>')
    body = "".join(f'<p style="font-size:{size}px;line-height:1.5;color:{BODY};margin-top:8px">{p}</p>' for p in paras)
    return top + body


def mark(h=44):
    return f'<img src="{IMG}/logo-emblem-mark.png" style="height:{h}px;width:auto" alt="">'


def svg(inner):
    return f'<svg width="1920" height="1080" style="position:absolute;left:0;top:0;overflow:visible">{inner}</svg>'


ARROW_DEFS = (f'<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
              f'<path d="M0 0 L10 5 L0 10 z" fill="{FAINT}"/></marker>'
              f'<marker id="ahs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
              f'<path d="M0 0 L10 5 L0 10 z" fill="{SEA}"/></marker></defs>')


def arrow(x1, y1, x2, y2, color=FAINT, dash=True, m="ah"):
    d = ' stroke-dasharray="6 6"' if dash else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="2"{d} marker-end="url(#{m})"/>'


SLIDES = []


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


# ================================================================================================= cover
slide(f"""
{at(120, 110, 600, f'<div style="display:flex;align-items:center;gap:16px">{mark(52)}<span style="font-size:34px;font-weight:600;">Sila</span></div>')}
{at(120, 400, 1000, '<div style="font-size:84px;font-weight:600;line-height:1.05">Business plan</div>'
    '<p style="margin-top:28px;font-size:32px;line-height:1.42;color:' + INK + '">One verified file for every import,<br>from the supplier to customs.</p>')}
{at(120, 950, 600, '<p class="small">October 2026 · Confidential</p>')}
""", hero="hero-emblem-right.jpg")

# ================================================================================================= executive summary
def tile(big, text, color=NAVY, h=176):
    return (f'<div class="card" style="padding:26px 28px;height:{h}px"><div class="num" style="font-size:42px;color:{color}">{big}</div>'
            f'<p class="small" style="margin-top:14px;color:{BODY}">{text}</p></div>')


STAGES4 = [("2026–27", "Documents", "Brokers prepare files in Sila"), ("2027–28", "Data", "A customs pilot at one post"),
           ("2028–29", "Flow", "Delivery orders and release"), ("2030", "Core", "The national single window")]


def stage_strip(x, y, w):
    n, seg = len(STAGES4), w / len(STAGES4)
    dots = "".join(f'<div style="position:absolute;left:{i * seg:.0f}px;top:0;width:{seg - 24:.0f}px">'
                   f'<div style="width:18px;height:18px;border-radius:50%;background:{SEA if i < n - 1 else NAVY};box-shadow:0 0 0 6px {SEA_SOFT}"></div>'
                   f'<div style="margin-top:18px;font-size:18px;font-weight:600;color:{SEA}">{STAGES4[i][0]}</div>'
                   f'<div style="margin-top:4px;font-size:21px;line-height:1.35;color:{NAVY}"><b style="font-weight:600">{STAGES4[i][1]}.</b> {STAGES4[i][2]}</div></div>'
                   for i in range(n))
    return at(x, y, w, f'<div style="position:relative;height:110px"><div style="position:absolute;left:9px;right:{seg - 24:.0f}px;top:8px;height:2px;background:{LINE}"></div>{dots}</div>')


slide(f"""
{title("Executive summary")}
{at(120, 186, 860, txt(
    "<b>Sila is a trade and customs platform.</b> Every import gets one file. The supplier, forwarder, shipping agent, bank and broker send their documents into it, fixed rules check each one as it arrives, and customs and the agencies see the file before the goods do.",
    "<b>The problem.</b> Kuwait imports KD 11.7bn a year through about 490,000 brokered files, still assembled from e-mail, WhatsApp and paper. Customs sees most of them only at the declaration, after arrival. Traders pay for it in delivery-order charges, demurrage and bank discrepancy fees; the state loses duty to undervalued invoices and false origin claims.",
    "<b>The product is live</b> end to end, from a company's registration to the licensed broker's declaration sheet. It is free for brokers and for customs. Importers, shipping agents and banks pay small fees where Sila removes a larger cost, rising in stages: least before a customs agreement, more once release is faster, the filing fee only as the sole channel.",
    "<b>The opportunity.</b> Kuwait's customs system is a 25-year concession that ends around 2030, with no successor tendered. Sila grows from documents to data, flow and the core to be the obvious platform at that decision. We are raising a <b>KD 2–3m seed</b> to the end-2028 gate: brokers on Sila and a measured customs pilot.",
))}
<div style="position:absolute;left:1040px;top:196px;width:760px;display:grid;grid-template-columns:1fr 1fr;gap:22px">
 {tile("KD 11.7bn", "of imports a year clear on documents sent by e-mail, WhatsApp and paper")}
 {tile("≈ 490k", "brokered import files a year, every one through a licensed broker")}
 {tile("Before arrival", "customs and the agencies see each file in Sila, not at the declaration", SEA)}
 {tile("KD 55 → 17", "delivery-order, manifest and port charges per sea import through Sila (2035)", OK)}
</div>
{at(1040, 610, 760, f'<div class="card" style="padding:26px 30px;background:{NAVY};border-color:{NAVY};display:flex;align-items:center;justify-content:space-between;gap:24px">'
    '<div><div style="font-size:17px;color:#9dbde6">The ask</div><div class="num" style="font-size:46px;color:#fff;margin-top:8px">KD 2–3m seed</div></div>'
    '<div style="font-size:18px;line-height:1.45;color:#c5d9f1;max-width:330px">($6.5–10m) to the end-2028 gate: brokers on Sila and a customs pilot with a fast lane</div></div>')}
{stage_strip(120, 872, 1680)}
""", src="Imports: CSB via Al-Rai (18 Mar 2025). Files: research 09 §2.2. Charges: research 09 §3 (Aggressive case, 2035). MicroClear BOT of 9 Feb 2005: note 14 §1.1. Funding: research 09 §1.")

# ================================================================================================= market
def stat(big, label, note, h=230, size=52):
    return (f'<div class="card" style="padding:30px 32px;height:{h}px"><div class="num" style="font-size:{size}px">{big}</div>'
            f'<div class="label" style="margin-top:18px">{label}</div><p class="small" style="margin-top:6px">{note}</p></div>')


MODES = [("Sea", 215, SEA, "ship"), ("Air", 250, "#5b86c4", "plane"), ("Land", 190, "#9ab6dd", "truck")]
mode_total = sum(m[1] for m in MODES)
mode_bar = "".join(f'<div style="width:{v / mode_total * 100:.2f}%;height:56px;background:{c};display:flex;align-items:center;gap:10px;padding:0 18px;color:#fff;font-size:19px;font-weight:600">{ic(i, 24, "#fff")}{n} {v}k</div>' for n, v, c, i in MODES)

slide(f"""
{title("Kuwait imports KD 11.7bn a year in about 490,000 brokered files")}
{at(120, 196, 640, txt(
    "Kuwait imported <b>KD 11.7bn</b> of goods in 2024 and about KD 13.0bn in 2025. Its two container ports handled 895,963 TEU in 2024, and 189,500 tonnes of air cargo landed.",
    "Every formal declaration is filed in MicroClear by a licensed customs broker. KGAC publishes no declaration count. Triangulated from containers, air tonnage and truck counts, about <b>490,000 brokered import files</b> a year carry a full document set.",
    "The work runs through an estimated 300 to 800 broker offices, 14 shipping agents approved by KPA, the banks that open letters of credit, and thousands of active importers.",
    "The closure of Hormuz on 28 February 2026 cut imports by 12.3% in the first quarter and moved traffic overland through Saudi Arabia. Volumes recover; the way goods are cleared does not change on its own.",
))}
<div style="position:absolute;left:840px;top:200px;width:960px;display:grid;grid-template-columns:1fr 1fr;gap:24px">
 {stat("KD 11.7bn", "Imports, 2024", "About KD 13.0bn in 2025", 214)}
 {stat("895,963", "Containers (TEU), 2024", "Shuwaikh 613k · Shuaiba 283k", 214)}
 {stat("≈ 490k", "Brokered import files a year", "Estimate: KGAC publishes no count", 214)}
 {stat("300–800", "Customs broker offices", "Industry estimate", 214)}
</div>
{at(840, 700, 960, f'<div class="label">Import declarations a year, by mode</div><p class="small" style="margin-top:4px">Estimate, a normal year</p>'
    f'<div style="display:flex;margin-top:18px;border-radius:12px;overflow:hidden">{mode_bar}</div>'
    '<p class="small" style="margin-top:14px">Couriers file most air parcels by direct link, so about 55% of formal air imports go through a broker.</p>')}
""", src="CSB via Al-Rai (18 Mar 2025), Times Kuwait and International Finance; KPA; research 09 §2.1–2.2 and report 2; note 14 §1.3, §2.3.")

# ================================================================================================= money pools
POOLS = [("GCS, MicroClear's operator: revenue with yards, handling and port work", 70, 78, NAVY),
         ("Customs brokers' fees", 13, 44, NAVY),
         ("Shipping agents' delivery-order fees", 8.8, 8.8, NAVY),
         ("Manifest automation charge", 2.9, 2.9, NAVY),
         ("Sila's documents, data and flow, at full capture", 5.9, 5.9, SEA),
         ("The national core fee pool, at KD 6 a declaration", 5.3, 5.3, SEA)]


def pool_rows():
    out, y, scale = [], 270, 900 / 80
    for i, (name, lo, hi, color) in enumerate(POOLS):
        if i == 4:
            out.append(at(120, y - 6, 1000, f'<div class="h3" style="color:{SEA}">The digital pools Sila can price</div>'))
            y += 46
        v = f"KD {lo:g}–{hi:g}m" if hi != lo else f"KD {lo:g}m"
        ext = f'<div style="position:absolute;left:{lo * scale:.0f}px;width:{(hi - lo) * scale:.0f}px;top:0;height:30px;background:{color};opacity:.35;border-radius:0 8px 8px 0"></div>' if hi > lo else ""
        out.append(at(120, y, 1040, f'<div style="font-size:19px;color:{BODY}">{name}</div>'
                       f'<div style="position:relative;margin-top:10px;height:30px"><div style="position:absolute;left:0;width:{lo * scale:.0f}px;top:0;height:30px;background:{color};border-radius:8px {0 if hi > lo else 8}px {0 if hi > lo else 8}px 8px"></div>{ext}'
                       f'<div style="position:absolute;left:{hi * scale + 14:.0f}px;top:2px;font-size:19px;font-weight:600;color:{color}">{v}</div></div>'))
        y += 108
    return "".join(out)


slide(f"""
{title("Most of the money in clearance pays for physical work")}
{at(120, 216, 1000, '<div class="h3">Paid today, KD a year</div>')}
{pool_rows()}
{at(1240, 216, 560, txt(
    "The large pools pay for physical or licensed work: brokers' declarations, shipping agents' orders, and GCS's inspection yards, handling and port operations. Sila does none of that work and does not price against it.",
    "The purely digital pools Sila can price come to about <b>KD 11m a year</b>: KD 5.9m for documents, data and flow at Sila's prices if every file used it, and a KD 5.3m core fee pool shared with the state and the operator of the customs engine.",
    "In its most favourable case Sila reaches KD 7.1m of that by 2035. Its own value lies in the verified data every file leaves behind, which is what customs, banks and a future single window need.",
))}
""", src="research 09 §2.3: Makhazen Annual Report 2025 note 3; broker fees, delivery-order and manifest charges (RCL 2023, Emirates Line); Sila's prices × volumes; core pool at KD 6 per declaration.")

# ================================================================================================= today's process
def node(x, y, icon_name, name, sub, w=288, warn=False):
    border = f"border-color:{BAD}66" if warn else ""
    return at(x, y, w, f'<div class="card" style="padding:24px 26px;height:180px;{border}">{bubble(icon_name, 52, BAD if warn else SEA, BAD_SOFT if warn else SEA_SOFT)}'
                       f'<div class="label" style="margin-top:16px;font-size:21px">{name}</div><p class="small" style="margin-top:4px;font-size:19px">{sub}</p></div>')


slide(f"""
{title("Today, customs sees most imports only at the declaration")}
{svg(ARROW_DEFS + "".join(arrow(120 + i * 348 + 292, 310, 120 + (i + 1) * 348 - 4, 310) for i in range(4)))}
{node(120, 220, "package", "Supplier abroad", "Sends scans by e-mail")}
{node(468, 220, "building-complex", "Importer", "Collects and forwards")}
{node(816, 220, "file-text", "Customs broker", "Types it all again")}
{node(1164, 220, "file-stack", "MicroClear", "The declaration")}
{node(1512, 220, "shield-check", "Customs officer", "First sight of the file", warn=True)}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
 <div class="card" style="padding:32px 34px;height:380px">{block("Documents arrive in pieces", "The supplier e-mails scans to the importer, who forwards them to the broker. Corrections go back and forth over e-mail and WhatsApp, and nobody holds the complete, final set until the goods have landed.", icon="message-circle", color=BAD, bg=BAD_SOFT, size=21)}</div>
 <div class="card" style="padding:32px 34px;height:380px">{block("A scan cannot be verified", "A forged certificate or an undervalued invoice looks the same as a genuine one. The broker retypes every field into MicroClear, and errors surface later as queries at the counter.", icon="scan-line", color=BAD, bg=BAD_SOFT, size=21)}</div>
 <div class="card" style="padding:32px 34px;height:380px">{block("Customs looks after arrival", "Kuwait has no pre-arrival rule for sea or air imports: the sea manifest is due 36 hours after the ship enters port, and land pre-clearance began only in May 2026. Queries start while the containers wait.", icon="hourglass", color=BAD, bg=BAD_SOFT, size=21)}</div>
</div>
""", src="KGAC import workflow and MicroClear (note 14 §1); GCC Common Customs Law Art. 30(e); Customs Instruction 24/2026 (13 May 2026); Instruction 50/2003 Art. 17.")

# ================================================================================================= cost today
def cost(icon_name, big, label, note):
    return (f'<div class="card" style="padding:30px 30px;height:300px">{bubble(icon_name, 52, BAD, BAD_SOFT)}'
            f'<div class="num" style="font-size:48px;margin-top:22px">{big}</div>'
            f'<div class="label" style="margin-top:14px">{label}</div><p class="small" style="margin-top:6px">{note}</p></div>')


slide(f"""
{title("Every shipment pays for paper and waiting")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {cost("file-text", "KD 40 + 13", "Delivery order at the counter", "Plus the manifest-automation charge, per order")}
 {cost("clock", "KD 10–20", "Demurrage per box per day", "After 5 free days; KD 40–80 a day after day 21")}
 {cost("users", "KD 30–100", "The broker's fee", "Per sea declaration")}
 {cost("landmark", "KD 30", "Per discrepant presentation", "At the bank, and payment to the supplier waits")}
</div>
<div style="position:absolute;left:120px;top:560px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:56px">
 <div class="card" style="padding:34px 36px">{block("What the trader pays", "One box released ten days after its free time pays <b>KD 100–200</b> in demurrage alone. A discrepancy found by the bank costs KD 30 and holds the supplier's payment. The delivery order is collected at the agent's counter for KD 40, plus KD 13 for manifest automation, before the broker's fee.", icon="timer", color=BAD, bg=BAD_SOFT)}</div>
 <div class="card" style="padding:34px 36px">{block("What the state loses", "Duty is charged on value. An invoice below the real price, or a GCC or Arab certificate of origin that does not qualify for duty-free entry, lowers the duty collected. Neither shows on a scan, and today customs compares documents by hand, after arrival.", icon="coins", color=BAD, bg=BAD_SOFT)}</div>
</div>
""", src="Maersk Kuwait import tariff; RCL (8 Dec 2023) and Emirates Line local charges; NBK fee structure; broker fees: research 09 §2.3; duty and origin: research 18 §4.")

# ================================================================================================= why now
EVENTS = [("9 Feb 2005", "MicroClear's 25-year build-operate-transfer contract is signed", SEA),
          ("2 Jan 2026", "The GCC customs link goes live", SEA),
          ("28 Feb 2026", "Hormuz closes; imports fall 12.3% in the first quarter", BAD),
          ("13 May 2026", "Land pre-clearance begins (Instruction 24/2026)", SEA),
          ("June 2026", "KGAC puts pre-clearance and risk targeting at the top of its agenda", SEA),
          ("End 2026", "The Saudi–Kuwait land data link is due", SEA),
          ("About Feb 2030", "MicroClear's contract ends; the system passes to KGAC", NAVY)]


def events():
    x0, step, ly = 200, 253, 470
    out = [f'<div style="position:absolute;left:{x0}px;top:{ly - 1}px;width:{step}px;height:2px;background-image:linear-gradient(90deg,{FAINT} 50%,transparent 0);background-size:12px 2px"></div>',
           f'<div style="position:absolute;left:{x0 + step}px;top:{ly - 1}px;width:{step * 5}px;height:2px;background:linear-gradient(90deg,{LINE},{SEA})"></div>']
    for i, (d, t, c) in enumerate(EVENTS):
        x = x0 + i * step
        big = i == len(EVENTS) - 1
        s = 24 if big else 16
        out.append(f'<div style="position:absolute;left:{x - s / 2:.0f}px;top:{ly - s / 2:.0f}px;width:{s}px;height:{s}px;border-radius:50%;background:{c};box-shadow:0 0 0 6px {c}22"></div>')
        lab = (f'<div style="font-size:19px;font-weight:600;color:{c}">{d}</div>'
               f'<div style="font-size:18px;line-height:1.4;color:{BODY};margin-top:6px">{t}</div>')
        if i % 2 == 0:
            out.append(at(x - 118, 206, 236, f'<div style="height:230px;display:flex;flex-direction:column;justify-content:flex-end;text-align:center">{lab}</div>'))
        else:
            out.append(at(x - 118, 504, 236, f'<div style="text-align:center">{lab}</div>'))
    return "".join(out)


slide(f"""
{title("Kuwait is moving to pre-arrival, and the customs contract is ending")}
{events()}
<div style="position:absolute;left:120px;top:690px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:56px">
 <div class="card" style="padding:32px 36px">{block("Customs is moving to pre-arrival", "KGAC already pre-clears land imports and has named pre-clearance, risk targeting and information-sharing as its reform agenda. Sea and air, where most of the value arrives, still have no pre-arrival rule, and the GCC links carry only GCC-origin data.", icon="shield-check")}</div>
 <div class="card" style="padding:32px 36px">{block("The layers around customs are empty", "KPA has no port community system and Kuwait has no national layer for verifying trade documents. The customs system's contract ends around 2030 with no successor tendered: the platform that already carries the trade's documents is best placed for that decision.", icon="layers")}</div>
</div>
""", src="note 14 §0–1 and §2: MicroClear BOT (9 Feb 2005), GCC customs link (2 Jan 2026), Instruction 24/2026, KGAC at the WCO Council (Times Kuwait, 28 Jun 2026), KPA; CSB Q1 2026 via International Finance.")

# ================================================================================================= the product: hub
HUB8 = [("building-complex", "Importer"), ("package", "Supplier"), ("ship", "Forwarder or line"), ("anchor", "Shipping agent"),
        ("landmark", "Bank"), ("flask-conical", "Agencies"), ("shield-check", "Customs"), ("file-check", "Customs broker")]


def hub8(cx=540, cy=610, r=310):
    lines, nodes = [], []
    for i, (icon_name, name) in enumerate(HUB8):
        a = -math.pi / 2 + i * 2 * math.pi / len(HUB8)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        lines.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.0f}" y2="{y:.0f}" stroke="{LINE}" stroke-width="2"/>')
        nodes.append(at(x - 100, y - 38, 200, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center">'
                                                 f'<div style="box-shadow:0 0 0 8px #f3f7fc;border-radius:50%;background:#fff">{bubble(icon_name, 76)}</div>'
                                                 f'<div style="margin-top:10px;font-size:19px;font-weight:600;color:{NAVY}">{name}</div></div>'))
    centre = at(cx - 130, cy - 130, 260, f'<div style="width:260px;height:260px;border-radius:50%;background:{NAVY};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 14px {SEA_SOFT},0 30px 60px -30px rgba(11,29,59,.6)">'
                f'{ic("file-check", 58, "#fff", 1.5)}<div style="color:#fff;font-size:24px;font-weight:600;margin-top:14px;text-align:center;line-height:1.25">One file<br>per shipment</div></div>')
    return svg("".join(lines)) + "".join(nodes) + centre


slide(f"""
{title("Sila: one file per shipment, shared by every party")}
{hub8()}
{at(1080, 210, 720, txt(
    "<b>Each import is one file</b>, opened by the importer or its broker. What is chosen at opening (the mode, the origin, the goods from Kuwait's tariff, the terms and the payment) sets the checklist: which documents the file needs, and who owes each one.",
    "<b>Every party sends its documents into the file.</b> A supplier, forwarder, shipping agent or bank that is not on Sila works from a request link. E-mail only carries notices and links, never documents.",
    "<b>Documents reach the importer first</b> and go on to the parties that need them, by hand or automatically. Each party sees only what its role needs.",
    "<b>Sila stops at the declaration.</b> The licensed broker files it in MicroClear; customs, the agencies and the banks decide in their own systems, and Sila records each decision with that body's reference.",
))}
""", src="The Sila platform as deployed, October 2026 (research 07, 22; docs/build/STATUS.md).")

# ================================================================================================= how a shipment runs
FLOW = [("file-plus", "The importer opens the file", "Mode, origin, goods from the tariff, terms and payment set the checklist."),
        ("package", "The supplier sends its documents", "From its link. Autofill reads each upload; the supplier confirms every field."),
        ("ship", "The bill is issued", "The forwarder or line issues a paper bill, sea waybill or eBL into the file."),
        ("landmark", "The bank receives its documents", "Under a credit, the documents it calls for. It decides in its own systems."),
        ("flask-conical", "The agencies plan", "PAI and PAFN see regulated goods and plan their checks before arrival."),
        ("anchor", "The delivery order", "The shipping agent sends it into the file once its charges are paid."),
        ("file-check", "The declaration", "The licensed broker approves the sheet and files it in MicroClear.")]


def flow_strip():
    w, x0 = 240, 120
    line = f'<div style="position:absolute;left:{x0 + 36}px;top:{222 + 36}px;width:{w * 6}px;height:2px;background:{LINE}"></div>'
    cols = "".join(at(x0 + k * w, 222, w - 24, f'<div style="box-shadow:0 0 0 10px #f1f6fc;border-radius:50%;width:72px;background:#fff">{bubble(i_, 72, NAVY if k == 6 else SEA)}</div>'
                                                f'<div class="h3" style="margin-top:22px;font-size:21px">{h}</div><p style="margin-top:8px;font-size:18px;line-height:1.45;color:{BODY}">{t}</p>')
                   for k, (i_, h, t) in enumerate(FLOW))
    return line + cols


slide(f"""
{title("How a shipment runs on Sila")}
{flow_strip()}
{at(120, 580, 1680, f'<div class="card" style="padding:26px 32px;display:flex;align-items:center;gap:22px;background:{SEA_SOFT};border-color:{SEA}33">{bubble("eye", 56, SEA, "#fff")}'
    f'<p style="font-size:22px;line-height:1.45;color:{NAVY}">Customs and the agencies see the file <b>from the moment it opens</b>, not at the declaration. Sharing with customs is on by default, and the importer can turn it off.</p></div>')}
{at(120, 740, 1680, txt(
    "The example is a sea import under a letter of credit. By air or road, on open account or a documentary collection, the same file asks for that route's documents and brings in that route's parties: an air waybill instead of a bill of lading, no bank where none is involved, the agent named on the bill for the delivery order.",
    cls="txt sm"))}
""", src="The Sila platform as deployed; the live end-to-end runs for sea (credit and collection), air and road (docs/build/STATUS.md, web/tests/e2e-live).")

# ================================================================================================= checks
CHECKS = [("scale", "Weights and packages", "Agree across the invoice, packing list and bill"),
          ("book-open", "Kuwait's tariff", "Codes, duty, agencies and prohibitions for each line"),
          ("chart-no-axes-column", "Values", "Against Kuwait's own imports of the product (UN Comtrade)"),
          ("globe", "Origin", "Agrees across documents; duty-free claims certified"),
          ("copy", "Reused documents", "Invoices and numbers already used on other files"),
          ("landmark", "Credit terms", "Amounts, dates and the documents the credit calls for"),
          ("ship", "Transport document", "Dates, ports and parties against the file"),
          ("file-search", "Export declaration", "Compared with the invoice, product by product"),
          ("user-check", "Parties", "Sanctions lists (UN, EU, US) and company registries")]

slide(f"""
{title("Fixed rules check every document as it arrives")}
<div style="position:absolute;left:120px;top:196px;width:1060px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
{"".join(f'<div class="card" style="padding:24px 24px;height:236px">{bubble(i, 52)}<div class="label" style="margin-top:16px">{h}</div><p class="small" style="margin-top:6px;color:{BODY}">{t}</p></div>' for i, h, t in CHECKS)}
</div>
{at(1260, 200, 540, txt(
    "<b>Every check is a fixed rule</b> on codes and confirmed fields, written from the law that governs it and citing it. The same file always gets the same answer, and a failed check tells the sender exactly what to correct.",
    "<b>AI only reads uploads into fields.</b> The sender presses Autofill, reviews each field beside the document and confirms it; fields read with low confidence are marked. No model decides anything.",
    "<b>Rules are versioned.</b> A watcher reads government sources every week; a change is reviewed and published as a new version of the rule.",
))}
""", src="research 21 (AI scope), 15 (tariff checks), 18 §7–9 (value, origin, export declaration), 25 (regulatory corpus); the rules core in the platform.")

# ================================================================================================= evidence
CHAIN = [("file-plus", "Uploaded", "The sender's own file"), ("hash", "Fingerprinted", "On arrival"),
         ("file-pen-line", "Signed", "Every binding act"), ("link", "Chained", "Each file's events in order"),
         ("blocks", "Anchored", "Batches on a public chain"), ("qr-code", "Verified", "By anyone, from the QR code")]


def chain_strip():
    w, gap, x0 = 248, 38, 120
    arrows = svg(ARROW_DEFS + "".join(arrow(x0 + i * (w + gap) + w + 4, 300, x0 + (i + 1) * (w + gap) - 6, 300, SEA, False, "ahs") for i in range(5)))
    cards = "".join(at(x0 + i * (w + gap), 200, w, f'<div class="card" style="padding:26px 22px;height:200px;text-align:center;display:flex;flex-direction:column;align-items:center">{bubble(i_, 60)}'
                                                     f'<div class="label" style="margin-top:16px">{h}</div><p class="small" style="margin-top:4px">{t}</p></div>')
                    for i, (i_, h, t) in enumerate(CHAIN))
    return arrows + cards


slide(f"""
{title("Every act leaves evidence anyone can check")}
{chain_strip()}
<div style="position:absolute;left:120px;top:470px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:56px">
 <div class="card" style="padding:32px 36px">{block("What the evidence proves", "Each document is fingerprinted when it arrives. Acts that bind a party, such as appointing a broker, issuing a bill or approving a declaration, are signed, and the signature's evidence is kept.", "Each file's events form a hash chain, batched and anchored on a public chain. An officer, a bank or a court can check that a document is genuine and unaltered, who signed it and when.", icon="shield-check")}</div>
 <div class="card" style="padding:32px 36px">{block("Who is on Sila", "Every company is checked when it registers: sanctions lists (UN, EU and US), company registries and the papers it uploads. Sila's reviewers verify it before it acts.", "A verified company's record at the global LEI register is read again every day, and any change goes back to Sila's reviewers. An eBL moves only between verified companies.", icon="user-check")}</div>
</div>
""", src="The Sila platform as deployed: evidence ledger, Merkle batches and anchoring, open verifier, signatures, screening and the registry watch (docs/build/STATUS.md; ADR 0009, 0011, 0013).")

# ================================================================================================= customs value
STAIRS = [("Now, no agreement", "Officers see the files traders share, with value, origin and duty at stake.", "Needs nothing"),
          ("A pilot letter, one post", "Brokers on the lane share by default; release time and queries are measured.", "Needs a KGAC letter: months"),
          ("A data agreement", "Pre-arrival data into MicroClear's risk engine; values, duty and outcomes back.", "Needs KGAC and GCS, Kuwait hosting: 12–24 months"),
          ("Recognition", "Pre-arrival filing through an accredited channel for sea and air.", "Needs the 2030 decision")]


def stairs():
    out, x0, w, gap, base = [], 760, 245, 14, 960
    for i, (h, t, n) in enumerate(STAIRS):
        hh = 300 + i * 70
        last = i == len(STAIRS) - 1
        bg, fg, sub = (NAVY, "#fff", "#c5d9f1") if last else ("rgba(255,255,255,.94)", NAVY, BODY)
        out.append(at(x0 + i * (w + gap), base - hh, w, f'<div class="card" style="height:{hh}px;padding:24px 22px;background:{bg};border-color:{NAVY if last else LINE};display:flex;flex-direction:column">'
                                                         f'<div style="font-size:21px;font-weight:600;line-height:1.3;color:{fg}">{h}</div>'
                                                         f'<p style="font-size:18px;line-height:1.45;color:{sub};margin-top:10px">{t}</p>'
                                                         f'<p style="font-size:16px;line-height:1.4;color:{"#9dbde6" if last else MUTED};margin-top:auto;padding-top:12px;border-top:1px solid {"rgba(255,255,255,.18)" if last else LINE}">{n}</p></div>'))
    return "".join(out)


slide(f"""
{title("Customs gets value on day one, and more with each agreement")}
{at(120, 200, 580, txt(
    "<b>Sila for Customs is free and needs no integration.</b> Officers at each post see the files arriving there, ranked by what needs attention, with signals that carry the duty at stake.",
    "Values are compared with Kuwait's own imports of the product, origin with the certificates, and any document can be verified by scanning its QR code. Each post's head receives a sealed integrity brief every month.",
    "PAI and PAFN have their own desks for regulated goods and plan their checks before arrival.",
    "<b>Every decision stays</b> in MicroClear and the agencies' systems. Sila carries the request and records the outcome with its reference.",
))}
{stairs()}
""", src="research 18 §3–§9 (what customs gets, by level); research 06; the customs and agency desks as deployed.")

# ================================================================================================= before / after
STAGES = ["Order", "Shipped", "Arrives", "Released"]
SX = [520, 900, 1280, 1660]


def bar(x1, x2, y, text, color, bg):
    return at(x1, y, x2 - x1, f'<div style="height:60px;border-radius:14px;background:{bg};border:1px solid {color}33;display:flex;align-items:center;gap:12px;padding:0 20px;font-size:19px;font-weight:500;color:{color}">{text}</div>')


def pin(x, y, text, color):
    return at(x - 130, y, 260, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center"><div style="width:16px;height:16px;border-radius:50%;background:{color};box-shadow:0 0 0 5px {color}22"></div><div style="font-size:17px;font-weight:600;color:{color};margin-top:10px;line-height:1.3">{text}</div></div>')


axis = "".join(at(x - 80, 196, 160, f'<div style="text-align:center"><div style="width:2px;height:14px;background:{FAINT};margin:0 auto"></div><div class="small" style="margin-top:6px;font-weight:600;color:{INK}">{s}</div></div>') for x, s in zip(SX, STAGES))
grid = "".join(f'<div style="position:absolute;left:{x}px;top:250px;width:1px;height:470px;background:{LINE}"></div>' for x in SX)

slide(f"""
{title("Documents are checked before shipping, not after landing")}
<div style="position:absolute;left:520px;right:260px;top:203px;height:2px;background:{FAINT}"></div>
{axis}{grid}
{at(120, 284, 340, '<div class="row" style="align-items:center;gap:14px">' + bubble("x", 44, BAD, BAD_SOFT) + '<div class="label" style="font-size:24px">Today</div></div>')}
{bar(520, 1350, 276, ic("message-circle", 22, BAD) + "Documents chased by e-mail and WhatsApp", BAD, BAD_SOFT)}
{bar(1290, 1660, 350, ic("hourglass", 22, BAD) + "Declaration, queries, demurrage", BAD, BAD_SOFT)}
{pin(1475, 426, "Customs first sees the file", BAD)}
<div style="position:absolute;left:120px;right:120px;top:500px;height:1px;background:{LINE}"></div>
{at(120, 540, 340, '<div class="row" style="align-items:center;gap:14px">' + bubble("check", 44, OK, OK_SOFT) + '<div class="label" style="font-size:24px">With Sila</div></div>')}
{bar(520, 900, 532, ic("file-check", 22, OK) + "One checked file", OK, OK_SOFT)}
{bar(900, 1280, 532, ic("shield-check", 22, SEA) + "Customs and agencies review", SEA, SEA_SOFT)}
{bar(900, 1280, 606, ic("file-check", 22, OK) + "Declaration prepared", OK, OK_SOFT)}
{pin(1280, 682, "Filed on arrival", OK)}
<div style="position:absolute;left:120px;top:790px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:48px">
 <div>{block("Before the goods ship", "Sila asks each party for what the file needs and checks every document as it arrives. Errors go back to their sender while the supplier can still correct them.", size=19)}</div>
 <div>{block("While they travel", "Customs and the agencies review the file and plan any inspection. The broker prepares the declaration from confirmed data.", size=19)}</div>
 <div>{block("When they land", "The broker files at once. Most queries that start after arrival today have been answered in transit, while the free days still run.", size=19)}</div>
</div>
""", src="KGAC import workflow (note 14); by sea MicroClear takes the declaration after arrival, against the delivery order (Customs Instruction 50/2003).")

# ================================================================================================= value by party
PARTIES = [
    ("building-complex", "Importers", "Chase suppliers; learn what's missing late", "Every document in one file, checked before the goods ship", "KD 600 a year; KD 3–4 per fast-lane file once customs agrees"),
    ("package", "Suppliers abroad", "Documents rejected after shipping; credits paid late", "One link per shipment; paid sooner under a credit", "Free"),
    ("ship", "Lines and agents", "Delivery orders at the counter, KD 40 + 13", "Bills and delivery orders issued into the file", "KD 3–4 per electronic delivery order"),
    ("file-check", "Customs brokers", "Everything retyped into MicroClear", "A checked declaration sheet, ready before arrival", "Free"),
    ("landmark", "Banks", "Scans nobody can verify; discrepancies found late", "Documents from the source, checked against the credit", "KD 1.5–3 per checked set"),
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
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(party_card(*p) for p in PARTIES)}
</div>
{at(120, 852, 1680, txt("Those whose use brings the volume (suppliers, brokers, customs and the agencies) pay nothing. Those who save money pay part of what they save, collected the way they already pay.", cls="txt sm"))}
""", src="Prices: research 09 §3. Charges today: RCL and Emirates Line local charges. UCP 600 Art. 14 and 16.")

# ================================================================================================= pricing, by stage
STAGEP = [
    ("Before a customs agreement", "Now: Sila saves time and errors, but release is no faster",
     [("Per import file", "Nothing"), ("Company plan", "Free in 2027, then KD 600 a year"), ("Premium broker seats", "KD 10 a seat a month"),
      ("Electronic delivery order, with willing agents", "KD 3"), ("Bank: checked document set", "KD 1.5"), ("eBL receipt and surrender", "KD 0.5")],
     None, 3, 3, "KD 3"),
    ("With a customs agreement", "A pilot with a paid fast lane, then accreditation as the pre&#8209;arrival channel",
     [("Fast-lane file, where release is faster", "KD 3, then KD 4"), ("Company plan", "KD 600 a year"), ("Premium broker seats", "KD 15 a seat a month"),
      ("Electronic delivery order", "KD 3–4"), ("Bank: checked document set", "KD 2–3"), ("Air release; gate appointment", "KD 1.5; KD 1"),
      ("Agents, forwarders, truckers", "KD 250 a year"), ("KGAC desk and analytics", "KD 0.15–0.3m a year")],
     None, 7, 9, "KD 7–9"),
    ("As the sole channel", "A mandate: every import file goes through Sila before arrival",
     [("Filing fee on every import file", "KD 5–10"), ("Fast-lane fee", "Replaced by the filing fee"), ("Every other price", "As with an agreement"),
      ("At the core: the window role", "45% of a KD 8 fee")],
     "CargoX keeps KD 9.5–10.8 per mandated filing in Egypt. In the plan's Aggressive case, a KD 10 mandate lifts 2035 EBITDA from KD 0.1m to KD 3.5m.",
     10, 15, "KD 10–15"),
]


def stage_prices():
    out, w, gap, x0 = [], 544, 24, 120
    base, scale = 440, 13
    out.append(at(120, 190, 1300, '<div class="label">What Sila charges on one sea import</div><div class="small" style="margin-top:4px">Delivery order, fast lane or filing fee, and gate appointment; today the agent and port charges alone are KD 55</div>'))
    out.append(f'<div style="position:absolute;left:120px;top:{base}px;width:1680px;height:2px;background:{LINE}"></div>')
    for i, (name, when, rows, note, lo, hi, lab) in enumerate(STAGEP):
        x = x0 + i * (w + gap)
        bx = x + w / 2 - 60
        color = [SEA_SOFT and "#9ab6dd", SEA, NAVY][i]
        out.append(f'<div style="position:absolute;left:{bx:.0f}px;top:{base - hi * scale:.0f}px;width:120px;height:{(hi - lo) * scale:.0f}px;background:{color};opacity:.35;border-radius:10px 10px 0 0"></div>'
                   f'<div style="position:absolute;left:{bx:.0f}px;top:{base - lo * scale:.0f}px;width:120px;height:{lo * scale:.0f}px;background:{color};border-radius:{0 if hi > lo else 10}px {0 if hi > lo else 10}px 0 0"></div>')
        out.append(at(int(bx) - 70, int(base - hi * scale) - 40, 260, f'<div class="num" style="font-size:28px;text-align:center;color:{color if i else SEA}">{lab}</div>'))
        last = i == 2
        fg, sub, ln = ("#fff", "#c5d9f1", "rgba(255,255,255,.16)") if last else (NAVY, BODY, LINE)
        body = "".join(f'<div class="row" style="justify-content:space-between;gap:16px;padding:9px 0;border-bottom:1px solid {ln}"><span style="font-size:17px;color:{sub}">{a}</span><span style="font-size:17px;font-weight:600;color:{fg};text-align:right">{b}</span></div>' for a, b in rows)
        if note:
            body += f'<p style="font-size:17px;line-height:1.5;color:{"#9dbde6" if last else MUTED};margin-top:14px">{note}</p>'
        out.append(at(x, 466, w, f'<div class="card" style="padding:24px 28px;height:470px;{"background:" + NAVY + ";border-color:" + NAVY if last else ""}">'
                                  f'<div style="font-size:23px;font-weight:600;color:{fg}">{name}</div>'
                                  f'<p style="font-size:17px;line-height:1.4;color:{"#9dbde6" if last else MUTED};margin:6px 0 8px">{when}</p>{body}</div>'))
    return "".join(out)


slide(f"""
{title("Prices rise in stages, with what customs agrees")}
{stage_prices()}
{at(120, 950, 1680, f'<p style="font-size:18px;line-height:1.45;color:{BODY}"><b style="color:{OK};font-weight:600">Always free:</b> the Broker Desk, Sila for Customs, the agencies&#39; desks, and suppliers and exporters abroad. The broker keeps 20% of any per-file fee it collects; card payments carry no surcharge.</p>')}
""", src="research 09 §3 (prices by scenario: Conservative before an agreement, Base and Aggressive with one), §8.2 (sole-channel mandate); KNET terms (note 14 §5.2); CargoX (R1 §2).")

# ================================================================================================= payers accept
PAIRS = [("Importer", "Fast-lane file fee", 3.5, "KD 3–4", "One day of demurrage on one box", 15, "KD 10–20"),
         ("Consignee, through the agent", "Electronic delivery order", 3.5, "KD 3–4", "Delivery order at the counter, with manifest charge", 53, "KD 40 + 13"),
         ("Bank", "Checked document set", 2.5, "KD 2–3", "One discrepancy fee", 30, "KD 30"),
         ("Every declarant, at the core", "National single-window fee", 8, "KD 8", "Today's manifest-automation charge it would partly replace", 13, "KD 13")]


def pair_rows():
    out, y, scale = [], 206, 640 / 55
    for who, a, av, al, b, bv, bl in PAIRS:
        out.append(at(120, y, 1040, f'<div class="h3" style="font-size:21px">{who}</div>'
                       f'<div style="display:flex;align-items:center;gap:14px;margin-top:12px"><div style="width:{av * scale:.0f}px;height:26px;border-radius:6px;background:{OK}"></div><span style="font-size:18px;color:{BODY}"><b style="color:{OK}">{al}</b> · Sila: {a}</span></div>'
                       f'<div style="display:flex;align-items:center;gap:14px;margin-top:8px"><div style="width:{bv * scale:.0f}px;height:26px;border-radius:6px;background:{BAD}55"></div><span style="font-size:18px;color:{BODY}"><b style="color:{BAD}">{bl}</b> · {b}</span></div>'))
        y += 176
    return "".join(out)


slide(f"""
{title("Every price sits below the cost it removes")}
{pair_rows()}
{at(1240, 200, 560, f'<div class="card" style="padding:34px 36px"><div class="label" style="font-size:22px">One sea import, 2035, at scale</div>'
    f'<div class="row" style="align-items:baseline;gap:18px;margin-top:22px"><span class="num" style="font-size:64px;color:{BAD}">KD 55</span><span style="font-size:34px;color:{FAINT}">→</span><span class="num" style="font-size:64px;color:{OK}">KD 17</span></div>'
    f'<p style="font-size:18px;line-height:1.5;color:{BODY};margin-top:18px">Today: the agent&#39;s delivery order KD 40, manifest automation KD 13 and port automation KD 2, before the broker&#39;s fee.</p>'
    f'<p style="font-size:18px;line-height:1.5;color:{BODY};margin-top:12px">Through Sila: fast-lane file 4, electronic delivery order 4, gate appointment 1, national window fee 8, of which Sila keeps 3.6.</p></div>')}
{at(1240, 640, 560, txt("No fee is charged before the payer sees the gain. The fast-lane fee applies only on lanes where release is measurably faster, and the national fee should replace part of today's charges rather than add to them.", cls="txt sm"))}
""", src="research 09 §3: why payers would accept, and one sea import in the Aggressive case (2035); Maersk Kuwait import tariff; NBK fee structure.")

# ================================================================================================= precedent
slide(f"""
{title("Egypt shows that a mandate makes the business")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Oct 2021", "Advance cargo information mandatory", "By sea; by air since 1 Jan 2026 (Customs Law 207)", 240, 50)}
 {stat("≈ 425k", "Paid filings a year", "Through CargoX, the mandated channel", 240, 50)}
 {stat("USD 31–35", "CargoX's share per filing", "Of USD 160–175 per filing, paid by the exporter", 240, 50)}
 {stat("29 → 6", "Days to release, as claimed", "Compliance cost from USD 600+ to about 165", 240, 50)}
</div>
<div style="position:absolute;left:120px;top:480px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:56px">
 <div class="card" style="padding:32px 36px">{block("What made Egypt work", "Egypt's Customs Law 207 makes the foreign exporter send its documents through an approved channel before the goods leave, against a reference the national single window issues. CargoX is that channel and is paid per filing.", "The claimed results are those of the whole NAFEZA programme, with 26 government bodies joined up; the mandate did most of the work.", icon="flag", color=NAVY)}</div>
 <div class="card" style="padding:32px 36px">{block("What Kuwait lacks, and what Sila adds", "Kuwait has no sea or air pre-arrival rule. A channel alone would bring documents; Sila brings the documents, the checks and the officer's desk, for every mode and origin.", "Without a mandate the plan works towards customs acceptance first, then the core.", icon="target")}</div>
</div>
{at(120, 800, 1680, f'<div class="card" style="padding:26px 34px"><div class="label">What one file earns</div>'
    f'<div class="row" style="align-items:center;gap:16px;margin-top:18px"><div style="width:250px;font-size:18px;color:{BODY}">Sila, voluntary fast lane</div><div style="width:{2.4 * 100:.0f}px;height:28px;border-radius:6px;background:{SEA}"></div><span style="font-size:20px;font-weight:600;color:{NAVY}">KD 2.4 per paying file</span></div>'
    f'<div class="row" style="align-items:center;gap:16px;margin-top:12px"><div style="width:250px;font-size:18px;color:{BODY}">CargoX, Egypt&#39;s mandate</div><div style="width:{9.5 * 100:.0f}px;height:28px;border-radius:6px 0 0 6px;background:{NAVY}"></div><div style="width:{1.3 * 100:.0f}px;height:28px;border-radius:0 6px 6px 0;background:{NAVY};opacity:.4;margin-left:-16px"></div><span style="font-size:20px;font-weight:600;color:{NAVY}">KD 9.5–10.8 per filing</span></div></div>')}
""", src="CargoX ACI and governments pages, price list; AEB 2024; research 01 §9, 18 §2, 09 §1 and §6.2.")

# ================================================================================================= competition
COMP = [("Maqta Gateway (AD Ports)", "UAE–Kuwait trade-corridor MoU with KGAC (2022); KPA MoU on Shuaiba (Dec 2025)", "Pre-arrival fast lane; port community system", "Every origin and mode, starting with Kuwait's brokers; the UAE corridor as one plug-in"),
        ("GCS (Makhazen) and ICS (Agility Global)", "MicroClear, the e-Container Terminal; the incumbent at the 2030 decision", "Appointments, payments, the core", "Feeds MicroClear better data; bids for the window role, not the engine; a partner where possible"),
        ("Elm/Tabadul; the GCC platform", "Government pre-arrival data links, free to KGAC", "GCC-origin land imports", "Non-GCC trade in every mode, where those links carry nothing"),
        ("Carrier eBL platforms", "WaveBL, IQAX, ICE CargoDocs, Bolero: carriers choose the issuer", "Electronic bills of lading", "Receives eBLs from any platform over DCSA PINT; issues paper bills, sea waybills and eBLs in the file"),
        ("CargoX", "An Egypt-style mandated channel, paid by the exporter", "A Kuwaiti pre-arrival channel", "Free for exporters, with the officer's desk and the checks on top"),
        ("Webb Fontaine, CrimsonLogic, UNIPASS", "National single windows and customs engines", "The core in 2030", "The window role inside a consortium, on Sila's platform"),
        ("CargoWise and large forwarders", "Their own systems; DSV moves to its own from 2027", "Forwarder adoption", "Links meanwhile; a CargoWise connector in the data stage"),
        ("Komgo; KFH's own QR checks", "Free document verification for banks", "Bank checks", "Each set checked against the whole file, at KD 2–3")]

slide(f"""
{title("Competitors hold pieces; none holds the whole file")}
{at(120, 190, 1680, '<table class="t"><tr><th style="width:310px">Who</th><th style="width:520px">What they hold</th><th style="width:300px">Where they meet Sila</th><th>Sila&#39;s position</th></tr>'
    + "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in COMP) + '</table>')}
""", src="research 09 §8.3; note 12 (eBL platforms), note 14 §1–2, §6–7 (Kuwait landscape).")

# ================================================================================================= go-to-market
FLY = [("file-check", "Brokers use the free Desk"), ("building-complex", "Their clients' files open on Sila"),
       ("link", "Suppliers, agents and banks join by link"), ("shield-check", "Customs sees files before arrival"),
       ("timer", "Faster release on pilot lanes")]


def flywheel(cx=520, cy=620, r=300):
    pts, out = [], []
    for i in range(len(FLY)):
        a = -math.pi / 2 + i * 2 * math.pi / len(FLY)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a), a))
    arcs = []
    for i, (x, y, a) in enumerate(pts):
        a2 = pts[(i + 1) % len(pts)][2] + (2 * math.pi if i == len(pts) - 1 else 0)
        s, e = a + 0.40, a2 - 0.40
        ra = r - 70
        x1, y1, x2, y2 = cx + ra * math.cos(s), cy + ra * math.sin(s), cx + ra * math.cos(e), cy + ra * math.sin(e)
        arcs.append(f'<path d="M{x1:.0f} {y1:.0f} A{ra} {ra} 0 0 1 {x2:.0f} {y2:.0f}" fill="none" stroke="{SEA}" stroke-width="2.5" marker-end="url(#ahs)"/>')
    out.append(svg(ARROW_DEFS + "".join(arcs)))
    nodes = []
    for k, ((x, y, a), (i_, t)) in enumerate(zip(pts, FLY)):
        lab = f'<div style="font-size:19px;font-weight:600;line-height:1.3;color:{NAVY}">{t}</div>'
        bub = f'<div style="box-shadow:0 0 0 10px #f1f6fc;border-radius:50%;background:#fff">{bubble(i_, 80)}</div>'
        if k == 0:
            nodes.append((round(y), x, at(x - 140, y - 100, 280, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px">{lab}{bub}</div>')))
        else:
            nodes.append((round(y), x, at(x - 120, y - 40, 240, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">{bub}{lab}</div>')))
    # in reading order (top to bottom, left to right), so text copied from the PDF follows it
    out += [h for _, _, h in sorted(nodes)]
    out.append(at(cx - 100, cy - 40, 200, f'<div style="text-align:center"><div class="num" style="font-size:28px;color:{NAVY}">More files</div><div style="font-size:17px;color:{MUTED};margin-top:8px;line-height:1.4">each one leaves verified data</div></div>'))
    return "".join(out)


slide(f"""
{title("Brokers bring the files; the files bring everyone else")}
{flywheel()}
{at(1080, 200, 720, txt(
    "<b>Every declaration in Kuwait passes through a licensed customs broker.</b> Brokers touch every document, feel every rejection and decide which tools a shipment runs through. The Broker Desk is free, so they adopt it without anyone else changing anything.",
    "Each broker brings its clients' files; each file brings the supplier, forwarder, shipping agent and bank through a link. Officers use Sila for Customs free, and results measured at a pilot post make the case for faster release where files arrive checked.",
    "<b>The first step</b> is five to ten brokerages as design partners, then the posts where their files clear. Brokers keep the declaration, and 20% of any fast-lane fee, so Sila never competes with them.",
))}
""", src="research 05 §2 (the start), §5 (brokers as distribution); research 09 §3 (the broker's share), §4.2 (adoption).")

# ================================================================================================= roadmap
ROAD = [("2026–27", "Documents", ["Broker Desk, free, every mode and origin", "Sila for Customs, free", "Every party's documents through Sila"],
         "Next when design-partner brokers use the Desk daily and officers verify documents"),
        ("2027–28", "Data", ["Pre-arrival desk at a pilot post", "Agencies and issuers join", "A paid fast lane where release is faster"],
         "Gate 1, end-2028: a signed KGAC pilot with a fast lane and a written path to accreditation"),
        ("2028–29", "Flow", ["Delivery orders, release, gate appointments", "eBLs from any carrier platform", "Bank presentation; corridors"],
         "Gate 2, 2029: KPA or a terminal designates Sila's port community system"),
        ("2030", "Core", ["The national trade single window", "Customs processing inside it or behind it"],
         "Bid for the window role only at KD 4.5 or more a declaration")]


def road_card(i, years, name, items, gate):
    last = i == len(ROAD) - 1
    fg, sub, chk = ("#fff", "#dbe7f6", "#9dbde6") if last else (NAVY, BODY, OK)
    return (f'<div class="card" style="padding:28px 28px;height:470px;display:flex;flex-direction:column;{"background:" + NAVY + ";border-color:" + NAVY if last else ""}">'
            f'<div style="font-size:19px;font-weight:600;color:{"#9dbde6" if last else SEA}">{years}</div>'
            f'<div style="font-size:30px;font-weight:600;line-height:1.2;margin-top:10px;color:{fg}">{name}</div>'
            + "".join(f'<div class="row" style="margin-top:16px">{ic("check", 20, chk, 2.2)}<p style="font-size:19px;line-height:1.4;color:{sub}">{t}</p></div>' for t in items)
            + f'<div style="margin-top:auto;padding-top:16px;border-top:1px solid {"rgba(255,255,255,.18)" if last else LINE};font-size:17px;line-height:1.45;color:{"#c5d9f1" if last else SEA};font-weight:500">{gate}</div></div>')


slide(f"""
{title("Four stages to the 2030 decision, each behind a gate")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
{"".join(road_card(i, *r) for i, r in enumerate(ROAD))}
</div>
{at(120, 700, 1680, '<div class="card" style="padding:26px 32px"><div class="label">Alongside: government contracts around customs</div>'
    '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin-top:18px">'
    + "".join(f'<div><div style="font-size:18px;color:{NAVY};font-weight:600">{a}</div><div class="small" style="margin-top:4px">{b}</div></div>' for a, b in [
        ("Pre-arrival analytics", "Customs, by tender"), ("Single-window front end", "Customs, at the core decision"),
        ("Port community system", "Ports and terminals"), ("Agency release systems", "PAFN, PAI, PAAF"), ("GCC and Saudi data links", "Customs")])
    + '</div></div>')}
{at(120, 888, 1680, txt("No stage asks anyone to pay or change before they have seen the gain, and each stage is worth having on its own: a port community system pays even if MicroClear is renewed with GCS.", cls="txt sm"))}
""", src="research 05 §3 (stages), research 09 §1 (gates), research 18 §4; Public Tenders Law 49/2016; PPP Law 116/2014.")

# ================================================================================================= the 2030 decision
def tl_point(x, year, text, color=SEA, big=False):
    return at(x - 170, 196, 340, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center">'
              f'<div style="height:26px;display:flex;align-items:center"><div style="width:{26 if big else 18}px;height:{26 if big else 18}px;border-radius:50%;background:{color};box-shadow:0 0 0 7px {color}22"></div></div>'
              f'<div class="num" style="font-size:34px;margin-top:16px;color:{color}">{year}</div>'
              f'<p class="small" style="margin-top:8px;color:{INK}">{text}</p></div>')


TERMS = ["At least KD 4.5 per declaration to Sila, for example 45% of a KD 10 flat fee",
         "A published fee that replaces part of today's manifest and handling charges",
         "A term of ten years or more, with clear compensation on termination",
         "Sila keeps its intellectual property, as in Saudi Arabia's FASAH",
         "No more than KD 8.5m of Sila's capital, ideally half carried by a sponsor"]

slide(f"""
{title("MicroClear's contract ends in 2030, with no successor tendered")}
<div style="position:absolute;left:290px;right:290px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(290, "2005", "25-year build-operate-transfer signed, 9 February")}
{tl_point(960, "2026", "GCC customs link live; land pre&#8209;clearance (Instruction 24/2026)")}
{tl_point(1630, "2030", "The contract ends; the system passes to customs", NAVY, True)}
{at(120, 420, 820, txt(
    "MicroClear has run for 25 years as one private concession. Its operator, GCS, earns most of its revenue from inspection yards, handling and port work, and holds a court award against the state that is still unpaid.",
    "The likely default is a state-owned MicroClear under an operations contract, possibly with a bridging extension for GCS. A clean new concession by 2030 is unlikely: no successor tender exists, and tender or PPP procedures take years.",
    "A digital core does not pay at Gulf fee levels on its own, so Sila aims at the window, not the engine.",
))}
<div style="position:absolute;left:120px;top:800px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
 {stat("KD 70–78m", "Operator revenue a year", "GCS, 2024 and 2025, yards and port work included", 170, 44)}
 {stat("KD 64.5m", "Court award to GCS, unpaid", "From 2022; KD 30.65m of guarantees outstanding", 170, 44)}
 {stat("3 neighbours", "Run national single windows", "Saudi FASAH, Bahrain OFOQ, the UAE&#39;s ATLP", 170, 44)}
</div>
{at(1020, 420, 780, f'<div class="card" style="padding:32px 36px"><div class="label" style="font-size:22px">Sila bids for the window role only on these terms</div>'
    + "".join(f'<div class="row" style="margin-top:18px">{ic("check", 22, OK, 2.2)}<p style="font-size:19px;line-height:1.45;color:{BODY}">{t}</p></div>' for t in TERMS) + '</div>')}
""", src="Makhazen Annual Report 2025, notes 3, 15, 16, 26; research 09 §6.1–6.5; note 14 §1.1; Elm prospectus (FASAH); Bahrain OFOQ; ATLP.")

# ================================================================================================= scenarios
YEARS = list(range(2027, 2036))
REV = {"Conservative": [0.00, 0.02, 0.03, 0.06, 0.11, 0.14, 0.18, 0.23, 0.27],
       "Base": [0.00, 0.03, 0.08, 0.22, 0.59, 0.77, 0.98, 1.20, 1.39],
       "Aggressive": [0.00, 0.07, 0.22, 0.80, 1.87, 2.49, 3.03, 5.38, 7.10]}
COL = {"Conservative": FAINT, "Base": SEA, "Aggressive": NAVY}


def line_chart(x0=200, y0=230, w=820, h=420, vmax=8):
    out = []
    for v in range(0, vmax + 1, 2):
        y = y0 + h - v / vmax * h
        out.append(f'<line x1="{x0}" y1="{y:.0f}" x2="{x0 + w}" y2="{y:.0f}" stroke="{LINE}" stroke-width="1"/>'
                   f'<text x="{x0 - 16}" y="{y + 6:.0f}" text-anchor="end" font-family="Inter" font-size="16" fill="{MUTED}">{v}</text>')
    for i, yr in enumerate(YEARS):
        x = x0 + i * w / (len(YEARS) - 1)
        out.append(f'<text x="{x:.0f}" y="{y0 + h + 30}" text-anchor="middle" font-family="Inter" font-size="16" fill="{MUTED}">{yr}</text>')
    for name, vals in REV.items():
        pts = " ".join(f"{x0 + i * w / (len(YEARS) - 1):.0f},{y0 + h - v / vmax * h:.0f}" for i, v in enumerate(vals))
        out.append(f'<polyline points="{pts}" fill="none" stroke="{COL[name]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>')
        ex, ey = x0 + w, y0 + h - vals[-1] / vmax * h
        out.append(f'<circle cx="{ex}" cy="{ey:.0f}" r="7" fill="{COL[name]}"/>'
                   f'<text x="{ex + 16}" y="{ey + 7:.0f}" font-family="Inter" font-size="20" font-weight="600" fill="{COL[name]}">KD {vals[-1]:.2f}m</text>')
    out.append(f'<text x="{x0 - 16}" y="{y0 - 22}" font-family="Inter" font-size="17" fill="{MUTED}" text-anchor="start">Revenue, KD m a year</text>')
    return svg("".join(out))


SCEN = [("Aggressive", "20%", "KGAC accredits Sila (2029); KPA designates its port community system (2029); the window role from 2034", "7.10", "+0.10", "28.9"),
        ("Base", "35%", "A KGAC pilot (2028) and a paid fast lane on pilot lanes (2030); one terminal partner", "1.39", "−1.97", "19.4"),
        ("Conservative", "45%", "No KGAC or KPA decision; the team is cut to 20 in 2031", "0.27", "−1.60", "14.4")]


def scen_blocks():
    out = []
    for name, p, what, rev, ebitda, fund in SCEN:
        out.append(f'<div class="card" style="padding:22px 26px;margin-bottom:16px;border-left:6px solid {COL[name]}">'
                   f'<div class="row" style="justify-content:space-between;align-items:baseline"><div class="label">{name}</div><div class="small">weight {p}</div></div>'
                   f'<p style="font-size:17px;line-height:1.45;color:{BODY};margin-top:6px">{what}</p>'
                   f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px">'
                   + "".join(f'<div><div style="font-size:15px;color:{MUTED}">{k}</div><div style="font-size:20px;font-weight:600;color:{NAVY};margin-top:2px">{v}</div></div>'
                             for k, v in [("Revenue 2035", "KD " + rev + "m"), ("EBITDA 2035", "KD " + ebitda + "m"), ("Funding to 2035", "KD " + fund + "m")])
                   + '</div></div>')
    return "".join(out)


slide(f"""
{title("Revenue depends on three government decisions")}
{line_chart()}
{at(120, 730, 1000, txt(
    "<b>On voluntary terms Kuwait alone does not pay back.</b> Base revenue reaches KD 1.39m in 2035 against KD 3.36m of cost. The Aggressive case reaches KD 7.10m and breaks even in 2035, but needs KGAC's accreditation, KPA's designation and the window role.",
    "Weighted by probability, 2035 revenue is KD 2.0m. Kuwait is the reference site and the strategic prize; the case for capital rests on the decisions on the next slides.",
    cls="txt sm"))}
{at(1180, 196, 620, scen_blocks())}
""", src="research 09 §1, §4–§5 (three scenarios, revenue build, costs, funding; weights in §4.4). Figures nominal, pre-tax; KD 1 = USD 3.25.")

# ================================================================================================= revenue mix
MIX = {"Conservative": [0.15, 0.02, 0.10, 0.0], "Base": [0.39, 0.38, 0.61, 0.0], "Aggressive": [0.65, 1.62, 1.65, 3.19]}
MIX_KEYS = [("Documents", "#9ab6dd", "Company plans, broker seats, exception fees"),
            ("Data", "#5b86c4", "Fast-lane fee, bank checks, KGAC analytics"),
            ("Flow", SEA, "Delivery orders, release, appointments, eBL, subscriptions"),
            ("Core", NAVY, "Share of national single-window fees")]
GOV = {"Conservative": "0%", "Base": "24%", "Aggressive": "85%"}
TOTAL = {"Conservative": 0.27, "Base": 1.39, "Aggressive": 7.10}


def mix_chart(x0=220, base=880, hmax=600, vmax=7.5):
    out = [f'<div style="position:absolute;left:{x0 - 40}px;top:{base}px;width:900px;height:2px;background:{LINE}"></div>']
    for i, (name, vals) in enumerate(MIX.items()):
        x, y = x0 + i * 290, base
        for (k, c, _), v in zip(MIX_KEYS, vals):
            hh = v / vmax * hmax
            if hh < 1:
                continue
            y -= hh
            out.append(f'<div style="position:absolute;left:{x}px;top:{y:.0f}px;width:150px;height:{hh:.0f}px;background:{c};border-top:2px solid #fff"></div>')
        out.append(at(x - 40, y - 76, 230, f'<div class="num" style="font-size:34px;text-align:center">KD {TOTAL[name]:.2f}m</div><div class="small" style="text-align:center;margin-top:6px">{GOV[name]} needs government</div>'))
        out.append(at(x - 40, base + 14, 230, f'<div class="label" style="text-align:center">{name}</div>'))
    return "".join(out)


slide(f"""
{title("Most of the upside sits in data and the core")}
{at(120, 190, 900, '<div class="small">Revenue in 2035 by stage, KD m</div>')}
{mix_chart()}
{at(1180, 196, 620, '<div class="card" style="padding:26px 30px">' + "".join(
    f'<div class="row" style="align-items:flex-start;gap:14px;margin-top:{0 if i == 0 else 16}px"><div style="width:22px;height:22px;border-radius:6px;background:{c};flex:none;margin-top:2px"></div><div><div class="label" style="font-size:19px">{k}</div><div class="small" style="margin-top:2px">{d}</div></div></div>'
    for i, (k, c, d) in enumerate(MIX_KEYS)) + '</div>')}
{at(1180, 560, 620, txt(
    "Documents and flow need no government decision, only commercial partners: willing shipping agents, a terminal, a bank. In the Base case they give a floor of about <b>KD 1.05m</b> a year by 2035.",
    "Data needs a KGAC pilot and the core needs the window role: <b>85%</b> of the Aggressive case's 2035 revenue depends on a government decision, against 24% in the Base.",
    cls="txt sm"))}
""", src="research 09 §1 (where the money comes from, 2035) and §4.4 (dependence on decisions, the revenue floor).")

# ================================================================================================= what makes it pay
LEVERS = [("As modelled", 0.10), ("Platform team held at 45 instead of 60", 0.78), ("Window share 55% instead of 45%", 0.81),
          ("Fast-lane fee at KD 6.5, CargoX's per-document price", 0.84), ("Non-people costs at the low estimate", 1.10),
          ("Sole-channel mandate at KD 5 a file", 1.22), ("Sole-channel mandate at KD 10 a file", 3.52),
          ("Mandate, lean team, better terms and high volumes together", 9.2)]
PERFILE = [("Conservative", 16.5, 2.36), ("Base", 11.5, 4.76), ("Aggressive", 7.7, 6.09)]


def lever_rows():
    out, y, scale = [], 230, 560 / 9.2
    for name, v in LEVERS:
        top = v > 3
        out.append(at(120, y, 1000, f'<div style="font-size:18px;color:{BODY}">{name}</div>'
                       f'<div class="row" style="align-items:center;gap:14px;margin-top:6px"><div style="width:{max(6, v * scale):.0f}px;height:24px;border-radius:6px;background:{OK if top else SEA}"></div>'
                       f'<span style="font-size:19px;font-weight:600;color:{OK if top else NAVY}">KD {v:+.2f}m</span></div>'))
        y += 82
    return "".join(out)


def perfile():
    rows = "".join(f'<div style="margin-top:16px"><div class="label" style="font-size:18px">{n}</div>'
                   f'<div class="row" style="align-items:center;gap:10px;margin-top:6px"><div style="width:{c * 19:.0f}px;height:18px;border-radius:5px;background:{BAD}55"></div><span style="font-size:16px;color:{BODY}">cost KD {c}</span></div>'
                   f'<div class="row" style="align-items:center;gap:10px;margin-top:4px"><div style="width:{r * 19:.0f}px;height:18px;border-radius:5px;background:{OK}"></div><span style="font-size:16px;color:{BODY}">revenue KD {r}</span></div></div>'
                   for n, c, r in PERFILE)
    return (f'<div class="card" style="padding:26px 30px"><div class="label" style="font-size:20px">Per shipment file, 2035</div>{rows}'
            f'<p class="small" style="margin-top:16px">CargoX keeps KD 9.5–10.8 per mandated filing in Egypt.</p></div>')


slide(f"""
{title("A mandate, a lean team or a second market turns the economics")}
{at(120, 190, 1000, '<div class="small">EBITDA in 2035, Aggressive case, KD m</div>')}
{lever_rows()}
{at(1240, 196, 560, perfile())}
{at(1240, 690, 560, txt(
    "<b>Beyond Kuwait.</b> The government-grade cost is paid once. A second market on the same platform could add revenue of the order of Kuwait's Base to Aggressive cases for 30–40% of Kuwait's platform cost, with Iraq through Abdali the obvious first (estimate, not modelled).",
    cls="txt sm"))}
""", src="research 09 §1 (what would make Kuwait profitable), §5.4 (unit economics), §8.2 (Aggressive sensitivities), §9 (beyond Kuwait).")

# ================================================================================================= funding
USE = [("People", 60.5), ("Go-to-market and field operations", 11.3), ("Compliance, insurance, corporate", 10.3),
       ("Kuwait hosting, security operations, HSMs", 9.8), ("Trust and data services", 3.4), ("Office", 3.0), ("Port integrations", 1.7)]
NEED = [("End 2028", "Gate 1", 2.2, 2.9, 3.7), ("End 2029", "Gate 2", 4.1, 5.5, 7.1), ("End 2031", "", 8.0, 11.0, 14.9), ("End 2035", "", 14.4, 19.4, 28.9)]


def use_rows():
    out, y = [], 250
    for name, p in USE:
        out.append(at(700, y, 560, f'<div class="row" style="justify-content:space-between"><span style="font-size:18px;color:{BODY}">{name}</span><span style="font-size:18px;font-weight:600;color:{NAVY}">{p:.0f}%</span></div>'
                                   f'<div style="margin-top:6px;height:16px;border-radius:5px;background:{SEA_SOFT}"><div style="width:{p / 60.5 * 100:.1f}%;height:100%;border-radius:5px;background:{SEA}"></div></div>'))
        y += 64
    return "".join(out)


def need_chart(x0=1380, base=780, hmax=400, vmax=30):
    out = []
    for i, (when, gate, c, b, a) in enumerate(NEED):
        x = x0 + i * 108
        hb, ha, hc = b / vmax * hmax, a / vmax * hmax, c / vmax * hmax
        out.append(f'<div style="position:absolute;left:{x}px;top:{base - ha:.0f}px;width:64px;height:{ha - hc:.0f}px;background:{SEA_SOFT};border-radius:8px 8px 0 0"></div>'
                   f'<div style="position:absolute;left:{x}px;top:{base - hc:.0f}px;width:64px;height:{hc:.0f}px;background:{SEA_SOFT}"></div>'
                   f'<div style="position:absolute;left:{x}px;top:{base - hb:.0f}px;width:64px;height:{hb:.0f}px;background:{SEA};border-radius:{8 if hb > ha - 2 else 0}px {8 if hb > ha - 2 else 0}px 0 0"></div>')
        out.append(at(x - 22, base - ha - 34, 108, f'<div style="text-align:center;font-size:17px;font-weight:600;color:{NAVY}">{b:g}</div>'))
        out.append(at(x - 22, base + 10, 108, f'<div style="text-align:center;font-size:16px;color:{BODY}">{when}</div><div style="text-align:center;font-size:15px;color:{SEA};font-weight:600">{gate}</div>'))
    out.append(f'<div style="position:absolute;left:{x0 - 14}px;top:{base}px;width:440px;height:2px;background:{LINE}"></div>')
    return "".join(out)


slide(f"""
{title("The ask: KD 2–3m to the end-2028 gate")}
{at(120, 196, 500, f'<div class="card" style="padding:36px 36px;background:{NAVY};border-color:{NAVY}"><div style="font-size:19px;color:#9dbde6">Seed</div>'
    '<div class="num" style="font-size:66px;color:#fff;margin-top:12px">KD 2–3m</div><div style="font-size:22px;color:#dbe7f6;margin-top:10px">($6.5–10m)</div>'
    '<p style="font-size:19px;line-height:1.5;color:#c5d9f1;margin-top:22px">Spend no more than KD 3–4m with 34–38 people before Gate 1.</p></div>')}
{at(120, 520, 500, txt(
    "<b>Gate 1, end-2028.</b> Go on only with a signed KGAC pilot that commits a fast lane and a written path to accreditation. Otherwise stop or change course with KD 2–4m spent.",
    "<b>After Gate 1</b>, fund the next stages as strategic or national infrastructure: a Kuwaiti group, a bank or a sovereign investor, or a regional plan across markets.",
    cls="txt sm"))}
{at(700, 196, 560, '<div class="label">Use of funds to Gate 1</div><div class="small" style="margin-top:4px">Base case, 2027–28</div>')}
{use_rows()}
{at(1340, 196, 460, '<div class="label">Cumulative cash need, KD m</div><div class="small" style="margin-top:4px">Base; the light bar spans Conservative to Aggressive</div>')}
{need_chart()}
{at(700, 880, 1100, txt("People are 60% of spending, and team size moves the result more than any price. Hosting, security operations and compliance are the fixed price of being government-grade, and they are paid before the first fee comes in.", cls="txt sm"))}
""", src="research 09 §1 (recommendation), §5.2 (Base cost lines 2027–28), §5.5 (gate funding).")

# ================================================================================================= organisation
TEAM = [(2027, 28), (2028, 34), (2029, 38), (2030, 40), (2031, 42), (2033, 44), (2035, 44)]
MIXF = [("Engineering", 29), ("Product, design, AI and data", 16), ("Operations and customer success", 18),
        ("Sales, field team and government relations", 16), ("Leadership, finance and administration", 13), ("Security, legal and compliance", 8)]


def team_chart(x0=150, base=760, hmax=440, vmax=50):
    out = [f'<div style="position:absolute;left:{x0 - 20}px;top:{base}px;width:760px;height:2px;background:{LINE}"></div>',
           f'<div style="position:absolute;left:{x0 - 20}px;top:{base - 50 / vmax * hmax:.0f}px;width:760px;height:0;border-top:2px dashed {BAD}88"></div>',
           at(x0 - 20, int(base - 50 / vmax * hmax) - 30, 600, f'<div style="font-size:16px;color:{BAD};font-weight:600">50 people: no hiring past this before a paid fast lane</div>')]
    for i, (yr, n) in enumerate(TEAM):
        x, h = x0 + i * 104, n / vmax * hmax
        out.append(f'<div style="position:absolute;left:{x}px;top:{base - h:.0f}px;width:64px;height:{h:.0f}px;background:{SEA if yr <= 2028 else "#9ab6dd"};border-radius:8px 8px 0 0"></div>')
        out.append(at(x - 20, int(base - h) - 32, 104, f'<div style="text-align:center;font-size:18px;font-weight:600;color:{NAVY}">{n}</div>'))
        out.append(at(x - 20, base + 10, 104, f'<div style="text-align:center;font-size:16px;color:{BODY}">{yr}</div>'))
    return "".join(out)


slide(f"""
{title("A team that grows only behind revenue")}
{at(120, 190, 760, '<div class="label">Team at year end, Base case</div>')}
{team_chart()}
{at(1000, 196, 800, '<div class="card" style="padding:28px 32px"><div class="label">The team at Gate 1, by function</div><div class="small" style="margin-top:4px">About 34 people at the end of 2028</div>'
    + "".join(f'<div style="margin-top:16px"><div class="row" style="justify-content:space-between"><span style="font-size:18px;color:{BODY}">{n}</span><span style="font-size:18px;font-weight:600;color:{NAVY}">{p}%</span></div>'
              f'<div style="margin-top:6px;height:14px;border-radius:5px;background:{SEA_SOFT}"><div style="width:{p / 29 * 100:.0f}%;height:100%;border-radius:5px;background:{SEA}"></div></div></div>' for n, p in MIXF)
    + '</div>')}
{at(120, 850, 1680, txt("Engineering is about a third of the team. Operations and customer success work in Arabic and in the exporters' languages; a field team covers the ports, the airport and the land borders. Government relations, legal and security grow with the customs work, not ahead of it.", cls="txt sm"))}
""", src="research 09 §4.1 (headcount by scenario, the hire-to-revenue gate); cost model R4 (function mix, research/models/kuwait-financials/costmodel.py).")

# ================================================================================================= security
BUILT = ["Sign-in through Keycloak, with a second factor for customs officers and Sila's staff",
         "Signatures on every legally binding act, with the evidence kept",
         "Each file's history hash-chained and anchored, with an open verifier",
         "Companies checked at registration: sanctions lists, registries, papers",
         "Each party sees only the documents its role needs",
         "Arabic first: every screen in Arabic and English"]
BEFORE = ["Kuwait hosting on two sites", "ISO 27001:2022 certification", "The NCSC's national cyber controls",
          "A 24/7 security operations centre and hardware security modules", "Independent penetration tests",
          "CBK outsourcing approval for bank services; a KDIPA licence"]

slide(f"""
{title("Government-grade before the first customs pilot")}
{at(120, 190, 1680, txt("Customs will put trade data on Sila only if Sila meets the state's own standards. The controls on the left are built and running; the hosting and certifications on the right come before the first customs pilot, and are in the costs to Gate 1.", cls="txt sm"))}
<div style="position:absolute;left:120px;top:330px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:32px 36px;height:600px"><div class="label" style="font-size:22px;color:{OK}">In the product today</div>
  {"".join(f'<div class="row" style="margin-top:28px">{ic("circle-check", 28, OK)}<p style="font-size:22px;line-height:1.45;color:{BODY}">{t}</p></div>' for t in BUILT)}</div>
 <div class="card" style="padding:32px 36px;height:600px"><div class="label" style="font-size:22px;color:{SEA}">Before the first customs pilot</div>
  {"".join(f'<div class="row" style="margin-top:28px">{ic("circle-dashed", 28, SEA)}<p style="font-size:22px;line-height:1.45;color:{BODY}">{t}</p></div>' for t in BEFORE)}</div>
</div>
""", src="The platform as deployed (docs/build/STATUS.md); research 05 §1, 09 §5.1 (hosting, SOC, ISO and NCSC costs), note 13 §7–8 (CBK outsourcing, KDIPA).")

# ================================================================================================= risks
RISKS = [("No KGAC fast lane, or pre-arrival built inside MicroClear", "KD 14.4m spent by 2035 for KD 0.27m of revenue (Conservative)", "Gate 1: stop or change course at end-2028 with KD 2–4m spent"),
         ("Costs ahead of revenue", "A team 20% larger costs KD 2.5–3.6m of value", "Hire only behind revenue; a lean team of about 45"),
         ("Fewer declarations than estimated", "KGAC publishes no count; the low estimate cuts the Aggressive case's value by KD 6.7m", "Get KGAC's counts before Gate 2"),
         ("The core goes elsewhere, or at Gulf fees", "At KD 6 × 40% the window role loses KD 7.8–9.5m of value", "Bid only on Sila's terms; partner with the incumbent where possible"),
         ("Competing accredited channels", "A mandate at KD 1 a file, with rivals, is worth less than none", "Seek sole accreditation for a first period; compete on verified data and Kuwait hosting"),
         ("Brokers resist the fee", "Fewer files pay", "Brokers keep 20% of the fee, and the declaration stays theirs"),
         ("Regional shocks", "Volumes 10–20% lower in 2027 after Hormuz", "Every mode and origin; two hosting sites in Kuwait")]

slide(f"""
{title("The risks, what they would cost, and how the plan limits them")}
{at(120, 190, 1680, '<table class="t tall"><tr><th style="width:470px">Risk</th><th style="width:560px">What it would do</th><th>How the plan limits it</th></tr>'
    + "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for a, b, c in RISKS) + '</table>')}
""", src="research 09 §8.1–8.4 (sensitivities and risks; value is NPV at 12%); research 05 §7.")

# ================================================================================================= next twelve months
NEXT = [("users", "Five to ten brokerages as design partners, using the Desk every day"),
        ("shield-check", "A customs post using scan-to-verify and the monthly integrity brief"),
        ("flag", "A KGAC pilot letter at one post, with a measured baseline: release time, queries, rejections"),
        ("landmark", "A bank design partner for letters of credit and collections"),
        ("lock", "Kuwait hosting, ISO 27001 and the NCSC's controls in place"),
        ("chart-no-axes-column", "KGAC's declaration counts, the plan's largest unknown")]

slide(f"""
{title("The next twelve months")}
{at(120, 210, 1000, "".join(f'<div class="row" style="align-items:center;gap:24px;margin-bottom:46px">{bubble(i, 68)}<p style="font-size:26px;line-height:1.4;color:{NAVY}">{t}</p></div>' for i, t in NEXT))}
{at(1220, 270, 580, '<div class="card" style="padding:40px 40px;background:' + NAVY + ';border-color:' + NAVY + '"><div style="font-size:20px;color:#9dbde6">The ask</div>'
    '<div class="num" style="font-size:72px;color:#fff;margin-top:14px">KD 2–3m</div><div style="font-size:24px;color:#dbe7f6;margin-top:10px">($6.5–10m) seed funding</div>'
    '<p style="font-size:19px;line-height:1.45;color:#c5d9f1;margin-top:26px">To the end-2028 gate: brokers on Sila and a customs pilot with a fast lane.</p>'
    '<p style="font-size:18px;color:#9dbde6;margin-top:30px;padding-top:22px;border-top:1px solid rgba(255,255,255,.14)">sila.team.kw@gmail.com</p></div>')}
""", src="research 05 §3 (stage 0–1 gates), research 09 (recommendation and the gaps that would move the numbers most).")

# ================================================================================================= render
def html():
    out = []
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else ""
        foot = "" if hero else f'<div class="foot"><span>{"Source: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{body}{foot}</section>')
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sila business plan</title>'
            f"<style>{CSS}</style></head><body>" + "\n".join(out) + "</body></html>")


with open(os.path.join(HERE, "plan.html"), "w", encoding="utf-8") as f:
    f.write(html())
print("slides", len(SLIDES))
