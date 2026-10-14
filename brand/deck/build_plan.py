"""Sila business plan: a presentation that reads on its own.

Every slide states its point in the title and carries one visual that shows it, with short lines rather than
paragraphs. One sans (Inter), sentence-case titles, light ice slides, line icons, and the Blender crystal S on the cover.
Figures come from the research notes and are sourced on each slide: research/09 (financial potential), research/18
(government value), research/05 (north star), notes 13–14 (Kuwait) and the platform as built (docs/build/STATUS.md).
The strategy (value, then the mandate, brokerage made optional, the customs system in 2030, and government contracts
in parallel) and the first-month targets are the owner's; prices are shown as the costs they replace and as precedents.

    python3 build_plan.py && NODE_PATH=$(npm root -g) DECK=plan node render.js --previews
"""
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "assets/img"
ICONS = json.load(open(os.path.join(HERE, "assets", "lucide.json"), encoding="utf-8"))

NAVY, INK, BODY, MUTED, FAINT = "#0b1d3b", "#3b5275", "#2c4266", "#5d7090", "#8a9ab3"
SEA, SEA_SOFT, LINE = "#2b5c9e", "#e6eef9", "#d9e4f2"
OK, OK_SOFT, BAD, BAD_SOFT = "#1b7f6b", "#e3f2ee", "#b83a48", "#fbecee"
PALE = "#9dbde6"
SLIDE_BG = "#eef3fa"


def mix(fg, a, bg=SLIDE_BG):
    """fg laid over bg at opacity a, as one solid colour: the PDF then needs no transparency"""
    f, b = ([int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in (fg, bg))
    return "#" + "".join(f"{round(x * a + y * (1 - a)):02x}" for x, y in zip(f, b))


CARD_LINE = "#d2deee"
RULE_DARK = mix("#ffffff", .17, NAVY)

CSS = """
@font-face{font-family:"Inter";src:url(assets/fonts/inter-latin-400-static.ttf) format("truetype");font-weight:400}@font-face{font-family:"Inter";src:url(assets/fonts/inter-latin-500-static.ttf) format("truetype");font-weight:500}@font-face{font-family:"Inter";src:url(assets/fonts/inter-latin-600-static.ttf) format("truetype");font-weight:600}
*{box-sizing:border-box;margin:0;padding:0}
@page{size:1920px 1080px;margin:0}
body{background:#cfd8e6}
.slide{position:relative;width:1920px;height:1080px;overflow:hidden;font-family:Inter,sans-serif;color:%(NAVY)s;
  background:linear-gradient(180deg,#f3f7fc 0%%,#eaf1fa 100%%);page-break-after:always;break-after:page}
.hero{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover}
.h1{position:absolute;left:120px;top:84px;width:1680px;font-size:50px;font-weight:600;line-height:1.14}
.txt p{font-size:22px;line-height:1.5;color:%(BODY)s;margin:0 0 20px}
.txt p:last-child{margin-bottom:0}
.txt b{font-weight:600;color:%(NAVY)s}
.h3{font-size:23px;font-weight:600;color:%(NAVY)s;line-height:1.3}
.line{font-size:19px;line-height:1.45;color:%(BODY)s}
.small{font-size:17px;line-height:1.45;color:%(MUTED)s}
.num{font-weight:600;color:%(NAVY)s;line-height:1}
.card{background:#fff;border:1px solid %(CARD_LINE)s;border-radius:20px}
.dark{background:%(NAVY)s;border-color:%(NAVY)s}
.foot{position:absolute;left:120px;right:120px;bottom:38px;display:flex;justify-content:space-between;gap:40px;
  font-size:15px;line-height:1.4;color:%(FAINT)s}
.row{display:flex;align-items:flex-start;gap:14px}
table.t{border-collapse:collapse;width:100%%}
table.t th{text-align:left;font-size:18px;font-weight:600;color:%(MUTED)s;padding:0 24px 14px 0;border-bottom:2px solid %(LINE)s}
table.t td{vertical-align:top;font-size:19px;line-height:1.4;color:%(BODY)s;padding:17px 24px 17px 0;border-bottom:1px solid %(LINE)s}
table.t td:first-child{font-weight:600;color:%(NAVY)s}
""" % dict(NAVY=NAVY, BODY=BODY, MUTED=MUTED, FAINT=FAINT, LINE=LINE, CARD_LINE=CARD_LINE)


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


def item(icon, head, line, color=SEA, bg=SEA_SOFT, size=52, hs=22, ls=19):
    """an icon, a short head and one line beside it"""
    return (f'<div class="row" style="gap:18px;align-items:flex-start">{bubble(icon, size, color, bg)}'
            f'<div style="padding-top:{max(0, (size - hs * 1.3) / 2 - 2):.0f}px"><div style="font-size:{hs}px;font-weight:600;line-height:1.3;color:{NAVY}">{head}</div>'
            f'<p style="font-size:{ls}px;line-height:1.45;color:{BODY};margin-top:4px">{line}</p></div></div>')


def tick(text, color=OK, size=19, fg=BODY, mt=14, glyph="check"):
    return f'<div class="row" style="margin-top:{mt}px;gap:12px">{ic(glyph, size + 3, color, 2.2)}<p style="font-size:{size}px;line-height:1.4;color:{fg}">{text}</p></div>'


def mark(h=44):
    return f'<img src="{IMG}/logo-emblem-mark.png" style="height:{h}px;width:auto" alt="">'


def svg(inner):
    return f'<svg width="1920" height="1080" style="position:absolute;left:0;top:0;overflow:visible">{inner}</svg>'


ARROW_DEFS = (f'<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
              f'<path d="M0 0 L10 5 L0 10 z" fill="{FAINT}"/></marker>'
              f'<marker id="ahs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
              f'<path d="M0 0 L10 5 L0 10 z" fill="{SEA}"/></marker>'
              f'<marker id="ahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
              f'<path d="M0 0 L10 5 L0 10 z" fill="{BAD}"/></marker></defs>')


SLIDES = []


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


# ================================================================================================= 1 cover
COVER = os.environ.get("COVER", "film")
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Business plan</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Trade and customs on one platform</p>'
              f'<p style="margin-top:14px;font-size:27px;line-height:1.45;color:{INK};max-width:860px">The companies, brokers, banks, customs and agencies around every shipment, connected.</p>')
if COVER == "film":
    # the website's film: its glass letters stand on the sea below, so the words sit in the sky above them
    slide(f"""
{at(120, 64, 1100, COVER_TEXT)}
""", hero="cover-film.jpg")
else:
    slide(f"""
{at(120, 110, 600, f'<div style="display:flex;align-items:center;gap:16px">{mark(52)}<span style="font-size:34px;font-weight:600;">Sila</span></div>')}
{at(120, 380, 1000, COVER_TEXT)}
""", hero="hero-emblem-right.jpg")

# ================================================================================================= 2 executive summary
EXEC = [
    ("Sila is a trade and customs platform.", "It connects everyone around a shipment: importers, exporters, forwarders, shipping agents, brokers, banks, customs and the approving agencies. Documents are verified at their source, and customs sees each import at or before departure for Kuwait."),
    ("The problem.", "Kuwait's KD 11.7bn of imports a year clear on documents passed around by e-mail, WhatsApp and courier. Customs sees most files only at the declaration, after the goods have landed."),
    ("The product works end to end,", "from a company's registration to the declaration. Brokers, customs and the agencies pay nothing, and traders pay only where Sila saves them more. Once Sila is mandatory, its pricing power grows."),
    ("The plan.", "Give customs and the agencies so much value that a customs instruction makes Sila the only pre-arrival channel for imports, as CargoX is in Egypt. With the volume and customs agreements in place, Sila files declarations itself and brokerage becomes optional; then Kuwait chooses Sila as its customs system at the 2030 decision on MicroClear's contract. Government technology contracts are won in parallel."),
]


def tile(big, text, color=NAVY):
    return (f'<div class="card" style="padding:28px 30px;display:flex;flex-direction:column;justify-content:center">'
            f'<div class="num" style="font-size:44px;color:{color}">{big}</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:14px">{text}</p></div>')


PATH = [("Value", "Brokers, customs and the agencies use Sila free"),
        ("Mandate", "Sila becomes the only pre-arrival channel"),
        ("Brokerage optional", "Sila files declarations itself"),
        ("The customs system, 2030", "Sila is chosen to run customs")]


def path_strip(x, y, w, h=118):
    gap = 44
    bw = (w - gap * (len(PATH) - 1)) / len(PATH)
    out = []
    for i, (head, line) in enumerate(PATH):
        last = i == len(PATH) - 1
        bx = x + i * (bw + gap)
        out.append(at(round(bx), y, round(bw), f'<div class="card{" dark" if last else ""}" style="height:{h}px;padding:20px 24px;display:flex;flex-direction:column;justify-content:center">'
                                              f'<div style="font-size:21px;font-weight:600;color:{"#fff" if last else NAVY}">{head}</div>'
                                              f'<p style="font-size:17px;line-height:1.4;color:{PALE if last else BODY};margin-top:6px">{line}</p></div>'))
        if not last:
            out.append(at(round(bx + bw + 8), y + h // 2 - 14, 28, ic("arrow-right", 28, SEA, 2.2)))
    out.append(at(x, y + h + 16, w, f'<div style="height:48px;border-radius:14px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;gap:12px;padding:0 22px">'
                                    f'{ic("landmark", 22, SEA)}<span style="font-size:18px;color:{NAVY}"><b style="font-weight:600">In parallel, from launch:</b> government technology contracts, from customs to any government system</span></div>'))
    return "".join(out)


slide(f"""
{title("Executive summary")}
{at(120, 192, 880, '<div class="txt">' + "".join(f'<p style="font-size:21px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:510px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("KD 11.7bn", "of imports a year, cleared on paper, e-mail and WhatsApp")}
 {tile("≈ 490k", "import files a year, each through a licensed customs broker")}
 {tile("At departure", "customs and the agencies see each import at or before departure for Kuwait", SEA)}
 {tile("2030", "MicroClear's 25-year contract ends, with no successor tendered")}
</div>
{path_strip(120, 780, 1680)}
""", src="Imports: CSB via Al-Rai (18 Mar 2025). Files: research 09 §2.2. MicroClear's BOT of 9 Feb 2005: note 14 §1.1.")

# ================================================================================================= 3 market
def stat(big, label, note, size=50):
    return (f'<div class="card" style="padding:30px 32px"><div class="num" style="font-size:{size}px">{big}</div>'
            f'<div style="font-size:20px;font-weight:600;margin-top:18px">{label}</div><p class="small" style="margin-top:6px">{note}</p></div>')


MODES = [("Sea", 215, SEA, "ship"), ("Air", 250, "#5b86c4", "plane"), ("Land", 190, "#9ab6dd", "truck")]
mode_total = sum(m[1] for m in MODES)
mode_bar = "".join(f'<div style="width:{v / mode_total * 100:.2f}%;height:92px;background:{c};display:flex;align-items:center;gap:12px;padding:0 24px;color:#fff;font-size:23px;font-weight:600">{ic(i, 26, "#fff")}{n} {v}k</div>' for n, v, c, i in MODES)
WHO = [("file-check", "300–800", "customs broker offices"), ("anchor", "14", "shipping agents approved by KPA"),
       ("landmark", "The banks", "that open letters of credit and collections"), ("building-complex", "Thousands", "of active importers")]

slide(f"""
{title("490,000 import files a year, with no shared place for their documents")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("KD 11.7bn", "Imports, 2024", "About KD 13.0bn in 2025")}
 {stat("≈ 490k", "Brokered import files a year", "Each with a full document set")}
 {stat("895,963", "Containers (TEU), 2024", "Shuwaikh 613k · Shuaiba 283k")}
 {stat("189,500 t", "Air cargo landed, 2024", "At Kuwait International Airport")}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">Import declarations a year, by mode</div>'
    f'<p class="small" style="margin-top:4px">Estimate for a normal year</p>'
    f'<div style="display:flex;margin-top:30px;border-radius:14px;overflow:hidden">{mode_bar}</div>'
    f'<div style="margin-top:auto">{tick("Every formal declaration is filed in MicroClear by a licensed customs broker.", SEA, 19, BODY, 0)}'
    f'{tick("Couriers file most air parcels themselves, so about 55% of formal air imports go through a broker.", SEA, 19, BODY)}'
    f'{tick("KGAC publishes no count: 490,000 is triangulated from containers, air tonnage and trucks.", SEA, 19, BODY)}</div></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Who does the work</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:19px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="CSB via Al-Rai (18 Mar 2025) and Times Kuwait; KPA; DGCA; research 09 §2.1–2.2 and report 2; note 14 §1.3, §2.3.")

# ================================================================================================= 4 the money today
POOLS = [("Delivery orders at the shipping agent's counter", "from launch", 8.8, 8.8, SEA),
         ("Manifest automation charge", "from launch", 2.9, 2.9, SEA),
         ("Customs brokers' fees", "when brokerage is optional", 13, 44, SEA)]
POOLS_NEW = [("trending-up", "New with the mandate: a filing fee on every import",
              f'At CargoX&#39;s take in Egypt, where the foreign exporter pays, KD 9.5–10.8 per filing: <b style="color:{NAVY};font-weight:600">KD 4.7–5.3m a year</b> on 490,000 files.'),
             ("landmark", "New at the 2030 decision: national fees on every declaration",
              f'At the Gulf norm, KD 6 a declaration plus permit and manifest fees: <b style="color:{NAVY};font-weight:600">about KD 5.3m a year</b>, shared with the state.')]


def pool_rows(x0=120, y0=200, lab_w=560, bar_w=880, step=124):
    out, scale = [], bar_w / 48
    for i, (name, when, lo, hi, color) in enumerate(POOLS):
        y = y0 + i * step
        v = f"KD {lo:g}–{hi:g}m" if hi != lo else f"KD {lo:g}m"
        ext = f'<div style="position:absolute;left:{lo * scale:.0f}px;width:{(hi - lo) * scale:.0f}px;top:0;height:40px;background:{mix(color, .35)};border-radius:0 10px 10px 0"></div>' if hi > lo else ""
        out.append(at(x0, y, lab_w, f'<div style="font-size:21px;font-weight:600;line-height:1.3;color:{NAVY}">{name}</div><p style="font-size:17px;color:{SEA};margin-top:6px;font-weight:500">Sila: {when}</p>'))
        out.append(at(x0 + lab_w + 40, y + 6, bar_w + 200, f'<div style="position:relative;height:40px"><div style="position:absolute;left:0;width:{lo * scale:.0f}px;top:0;height:40px;background:{color};border-radius:10px {0 if hi > lo else 10}px {0 if hi > lo else 10}px 10px"></div>{ext}'
                                                          f'<div style="position:absolute;left:{hi * scale + 16:.0f}px;top:6px;font-size:22px;font-weight:600;color:{color};white-space:nowrap">{v}</div></div>'))
    return "".join(out)


slide(f"""
{title("About KD 25–56m a year is paid today for the work Sila does")}
{at(120, 196, 1000, f'<div style="font-size:18px;color:{MUTED}">Paid today, KD a year, and when Sila reaches it</div>')}
{pool_rows(y0=262, step=150)}
<div style="position:absolute;left:120px;top:700px;width:1680px;height:2px;background:{LINE}"></div>
<div style="position:absolute;left:120px;top:732px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{"".join(f'<div class="card" style="padding:28px 32px;display:flex;align-items:center;gap:24px;height:190px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{bubble(i, 60, SEA, "#fff")}'
         f'<div><div style="font-size:22px;font-weight:600;line-height:1.3;color:{NAVY}">{h}</div><p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div></div>' for i, h, t in POOLS_NEW)}
</div>
""", src="research 09 §2.3: broker fees; delivery-order and manifest charges (RCL 2023, Emirates Line); the core fee pool (657.5k declarations at KD 6, permits at KD 2, manifests at KD 4); CargoX take: R1 §2.")

# ================================================================================================= 5 today's system
SPOKES = [(0, "file-check", "Customs broker", "WhatsApp and e-mail"),
          (60, "flask-conical", "Approving agencies", "Own portals, after arrival"),
          (120, "landmark", "Banks", "Paper originals by courier"),
          (180, "package", "Supplier abroad", "Scans by e-mail"),
          (240, "ship", "Forwarder or carrier", "E-mail and courier"),
          (300, "anchor", "Shipping agent", "Delivery order at a counter")]


def messy_hub(cx=470, cy=600, r=290):
    lines, nodes = [], []
    for deg, icon_name, name, how in SPOKES:
        a = math.radians(deg)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        lines.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.0f}" y2="{y:.0f}" stroke="{mix(BAD, .45)}" stroke-width="2" stroke-dasharray="7 7"/>')
        lab = (f'<div style="font-size:19px;font-weight:600;color:{NAVY}">{name}</div>'
               f'<div style="font-size:16px;color:{BAD};margin-top:3px">{how}</div>')
        bub = f'<div style="box-shadow:0 0 0 8px #f1f6fc;border-radius:50%;background:#fff">{bubble(icon_name, 72)}</div>'
        if y < cy - 10:
            nodes.append(at(x - 120, y - 98, 240, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">{lab}{bub}</div>'))
        else:
            nodes.append(at(x - 120, y - 36, 240, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">{bub}{lab}</div>'))
    # the broker retypes it into MicroClear, where customs first sees it
    bx, cx2 = cx + r, cx + r + 270
    lines.append(f'<line x1="{bx + 44}" y1="{cy}" x2="{cx2 - 48}" y2="{cy}" stroke="{BAD}" stroke-width="2.5" marker-end="url(#ahb)"/>')
    nodes.append(at(cx2 - 120, cy - 36, 240, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">'
                                             f'<div style="box-shadow:0 0 0 8px #f1f6fc;border-radius:50%;background:#fff">{bubble("shield-check", 72, BAD, BAD_SOFT)}</div>'
                                             f'<div style="font-size:19px;font-weight:600;color:{NAVY}">Customs</div><div style="font-size:16px;color:{BAD};margin-top:-7px">Retyped into MicroClear,<br>after arrival</div></div>'))
    centre = at(cx - 92, cy - 92, 184, f'<div style="width:184px;height:184px;border-radius:50%;background:{NAVY};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 12px {SEA_SOFT}">'
                f'{ic("building-complex", 40, "#fff", 1.5)}<div style="color:#fff;font-size:21px;font-weight:600;margin-top:10px">Importer</div><div style="color:{PALE};font-size:15px;margin-top:2px">chases it all</div></div>')
    return svg(ARROW_DEFS + "".join(lines)) + centre + "".join(nodes)


GAPS = [("file-stack", "No shared file", "Each party holds a piece; nobody holds the full, final set."),
        ("scan-line", "Nothing is verified at its source", "A forged certificate or an undervalued invoice looks the same as a genuine one."),
        ("pen-tool", "Everything is retyped", "The broker re-enters every field; errors come back as queries."),
        ("hourglass", "Seen too late", "Customs and the agencies meet the goods after they land, while demurrage runs.")]

slide(f"""
{title("Today, documents travel by hand and customs sees them last")}
{messy_hub()}
{at(1220, 236, 580, "".join(f'<div style="margin-bottom:{0 if i == len(GAPS) - 1 else 46}px">{item(ic_, h, t, BAD, BAD_SOFT, 56, 23, 19)}</div>' for i, (ic_, h, t) in enumerate(GAPS)))}
""", src="KGAC import workflow and MicroClear (note 14 §1); KGAC agency releases portal (note 14 §1.2); Customs Instruction 50/2003; GCC Common Customs Law Art. 30(e).")

# ================================================================================================= 6 cost today
TRADER = [("KD 40 + 13", "Delivery order at the agent's counter, plus the manifest charge"),
          ("KD 10–20", "Demurrage per box per day after 5 free days; <span style=\"white-space:nowrap\">KD 40–80</span> after day 21"),
          ("KD 30", "Per discrepant presentation at the bank, while the supplier's payment waits"),
          ("KD 30–100", "The broker's fee per sea declaration")]
STATE = [("scale", "Undervalued invoices", "Duty is charged on value; an invoice below the real price lowers it, and a scan does not show it."),
         ("globe", "False origin claims", "GCC and Arab goods enter duty free only with a genuine certificate of origin."),
         ("hourglass", "Checks after arrival", "Customs compares documents by hand, once the goods have landed.")]

slide(f"""
{title("The paperwork costs traders money and the state duty")}
<div style="position:absolute;left:120px;top:196px;width:1680px;height:770px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("banknote", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">What traders pay</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">
  {"".join(f'<div style="display:grid;grid-template-columns:230px 1fr;gap:24px;align-items:center;padding:14px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:36px;color:{BAD}">{a}</div><p style="font-size:19px;line-height:1.45;color:{BODY}">{b}</p></div>' for a, b in TRADER)}
  </div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">One container released ten days late pays KD 100–200 in demurrage alone.</p>
 </div>
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("landmark", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">What the state loses</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">
  {"".join(f'<div style="padding:16px 0;border-top:1px solid {LINE}">{item(i, h, t, BAD, BAD_SOFT, 48, 22, 19)}</div>' for i, h, t in STATE)}
  </div>
 </div>
</div>
""", src="Maersk Kuwait import tariff; RCL (8 Dec 2023) and Emirates Line local charges; NBK fee structure; broker fees: research 09 §2.3; duty and origin: research 18 §4; Egypt: CargoX governments page.")

# ================================================================================================= 7 why now
EVENTS = [("2 Jan 2026", "The GCC customs link goes live, carrying data on GCC-origin goods", "Sila carries every other origin, in every mode"),
          ("13 May 2026", "Kuwait starts pre-clearing land imports (Instruction 24/2026)", "Sila brings the same review to sea and air, at or before departure"),
          ("June 2026", "KGAC names pre-clearance, risk targeting and information-sharing as its agenda", "Sila for Customs does exactly this: risk-ranked files, checked values and origin"),
          ("End 2026", "The Saudi–Kuwait land data link is due", "Sila connects to government links rather than competing with them"),
          ("Today", "Kuwait has no port community system and no national layer that verifies trade documents", "Sila is that layer, with delivery orders now; release and gate appointments next"),
          ("About 2030", "MicroClear's 25-year contract ends, with no successor tendered", "Sila is shaped to become Kuwait's next customs system")]


def event_rows(y0=200):
    out = [at(120, y0, 1680, f'<div style="display:grid;grid-template-columns:190px 1fr 56px 1fr;gap:20px;font-size:17px;font-weight:600;color:{MUTED};padding-bottom:12px;border-bottom:2px solid {LINE}">'
                             f'<div>When</div><div>What is happening</div><div></div><div>What Sila builds for it</div></div>')]
    for i, (d, what, sila) in enumerate(EVENTS):
        last = i == len(EVENTS) - 1
        out.append(at(120, y0 + 50 + i * 120, 1680,
                      f'<div class="{"card dark" if last else "card"}" style="display:grid;grid-template-columns:190px 1fr 56px 1fr;gap:20px;align-items:center;padding:0 28px;height:104px">'
                      f'<div style="font-size:20px;font-weight:600;color:{PALE if last else SEA}">{d}</div>'
                      f'<p style="font-size:20px;line-height:1.4;color:{"#fff" if last else BODY}">{what}</p>'
                      f'<div>{ic("arrow-right", 28, PALE if last else SEA, 2.2)}</div>'
                      f'<p style="font-size:20px;line-height:1.4;font-weight:600;color:{"#fff" if last else NAVY}">{sila}</p></div>'))
    return "".join(out)


slide(f"""
{title("Kuwait's customs agenda points where Sila is built to go")}
{event_rows()}
""", src="note 14 §0–2: GCC customs link (2 Jan 2026), Instruction 24/2026 (13 May 2026), KGAC at the WCO Council (Times Kuwait, 28 Jun 2026), Saudi–Kuwait link, KPA; MicroClear BOT (9 Feb 2005).")

# ================================================================================================= 8 the platform
HUB8 = [("building-complex", "Importers"), ("package", "Exporters"), ("ship", "Forwarders and carriers"), ("anchor", "Shipping agents"),
        ("landmark", "Banks"), ("flask-conical", "Approving agencies"), ("shield-check", "Customs"), ("file-check", "Customs brokers")]


def hub8(cx=520, cy=600, r=300):
    lines, nodes = [], []
    for i, (icon_name, name) in enumerate(HUB8):
        a = -math.pi / 2 + i * 2 * math.pi / len(HUB8)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        lines.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.0f}" y2="{y:.0f}" stroke="{mix(SEA, .35)}" stroke-width="2"/>')
        lab = f'<div style="font-size:19px;font-weight:600;color:{NAVY};line-height:1.25">{name}</div>'
        bub = f'<div style="box-shadow:0 0 0 8px #f1f6fc;border-radius:50%;background:#fff">{bubble(icon_name, 76)}</div>'
        if y < cy - 10:
            nodes.append(at(x - 110, y - 74 - 26, 220, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">{lab}{bub}</div>'))
        else:
            nodes.append(at(x - 110, y - 38, 220, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">{bub}{lab}</div>'))
    centre = at(cx - 120, cy - 120, 240, f'<div style="width:240px;height:240px;border-radius:50%;background:{NAVY};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 14px {SEA_SOFT}">'
                f'<div style="color:#fff;font-size:44px;font-weight:600">Sila</div><div style="color:{PALE};font-size:19px;margin-top:8px">one platform</div></div>')
    return svg("".join(lines)) + "".join(nodes) + centre


FACTS = [("file-check", "One file per shipment", "Every party works from the same file and sees what its role needs."),
         ("badge-check", "Verified at the source", "Each party sends its own documents; rules check each one on arrival."),
         ("shield-check", "Customs and agencies early", "They see each import at or before departure; their decisions stay in their own systems."),
         ("globe", "Any mode, any origin", "Sea, air and land, from any country; nothing to integrate.")]

slide(f"""
{title("Sila connects every party to a shipment on one platform")}
{hub8()}
{at(1120, 236, 680, "".join(f'<div style="margin-bottom:{0 if i == len(FACTS) - 1 else 48}px">{item(a, b, c, size=58, hs=24, ls=20)}</div>' for i, (a, b, c) in enumerate(FACTS)))}
""", src="The Sila platform as deployed, October 2026 (research 07, 22; docs/build/STATUS.md).")

# ================================================================================================= 9 how a shipment runs
FLOW = [("file-plus", "The file opens", "Mode, origin, goods, terms and payment set the documents it needs"),
        ("send", "Parties are asked", "Supplier, forwarder or carrier, shipping agent, bank and certificate issuers"),
        ("file-check", "Checked on arrival", "By fixed rules; the sender corrects at once"),
        ("shield-check", "Customs reviews", "With the agencies, at or before departure, ranked by risk"),
        ("landmark", "Banks and title", "Banks receive what their credit or collection calls for; an eBL passes title"),
        ("file-text", "The declaration", "Prepared from checked data and filed; each decision recorded")]


def flow_strip(y=206):
    w, x0 = 280, 120
    line = f'<div style="position:absolute;left:{x0 + 36}px;top:{y + 36}px;width:{w * 5}px;height:2px;background:{LINE}"></div>'
    cols = "".join(at(x0 + k * w, y, w - 28, f'<div style="box-shadow:0 0 0 10px #f1f6fc;border-radius:50%;width:72px;background:#fff">{bubble(i_, 72, NAVY if k == 5 else SEA)}</div>'
                                              f'<div class="h3" style="margin-top:24px;font-size:22px">{h}</div><p class="line" style="margin-top:8px;font-size:18px">{t}</p>')
                   for k, (i_, h, t) in enumerate(FLOW))
    return line + cols


MODE3 = [("ship", "By sea", "Bill of lading, sea waybill or eBL; the delivery order from the shipping agent"),
         ("plane", "By air", "Air waybill from the airline or its agent"),
         ("truck", "By land", "CMR consignment note; GCC goods with their certificate of origin")]

slide(f"""
{title("How a shipment runs on Sila, by sea, air or land")}
{flow_strip()}
{at(120, 540, 1680, '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">' + "".join(
    f'<div class="card" style="padding:32px 32px;height:170px">{item(i, h, t, size=58, hs=24, ls=19)}</div>' for i, h, t in MODE3) + '</div>')}
{at(120, 770, 1680, f'<div class="card" style="padding:30px 34px;display:flex;align-items:center;gap:22px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{bubble("banknote", 56, SEA, "#fff")}'
    f'<p style="font-size:21px;line-height:1.45;color:{NAVY}">On open account, a documentary collection or a letter of credit: the file asks for that route&#39;s documents and brings in a bank only where one is involved.</p></div>')}
""", src="The Sila platform as deployed; live end-to-end runs by sea (credit and collection), air and land (docs/build/STATUS.md, web/tests/e2e-live).")

# ================================================================================================= 10 checks
CHECK3 = [("copy", "Do the documents agree?", ["Weights, packages and values across invoice, packing list and transport document",
                                                "Parties, ports and dates against the file", "A credit's amounts, dates and the documents it calls for"]),
          ("book-open", "Does the import follow the rules?", ["Tariff code, duty, approvals and prohibitions for every line",
                                                              "Origin, and every duty-free claim backed by its certificate", "Values against Kuwait's own imports of the product"]),
          ("search", "Is it genuine?", ["Invoices and numbers already used on other files", "The export declaration against the invoice",
                                        "Every party screened against sanctions lists and registries"])]

slide(f"""
{title("Each document is checked against the others and the law")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:34px 34px 30px"><div class="row" style="align-items:center;gap:16px">{bubble(i, 56)}<div class="h3" style="font-size:24px">{h}</div></div>'
         + "".join(tick(t, OK, 20, BODY, 22) for t in lines) + '</div>' for i, h, lines in CHECK3)}
</div>
{at(120, 610, 1680, '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">' + "".join(
    f'<div style="padding:0 6px">{item(i, h, t, size=52, hs=21, ls=18)}</div>' for i, h, t in [
        ("scale", "Fixed rules, written from the law", "Each rule cites the article it comes from; the same file always gets the same answer."),
        ("scan-search", "AI only reads uploads", "It fills fields the sender reviews and confirms; it never decides anything."),
        ("refresh-cw", "Rules kept current", "Government sources are read every week; a change becomes a new version of the rule.")]) + '</div>')}
{at(120, 770, 1680, f'<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:20px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{ic("circle-check", 30, OK)}'
    f'<p style="font-size:21px;color:{NAVY}">A failed check goes back to the document&#39;s sender with exactly what to correct, before the goods leave.</p></div>')}
""", src="research 21 (AI scope), 15 (tariff checks), 18 §7–9 (value, origin, export declaration), 25 (regulatory corpus); the rules core in the platform.")

# ================================================================================================= 11 evidence
CHAIN = [("file-plus", "Sent", "By its issuer"), ("hash", "Fingerprinted", "On arrival"),
         ("file-pen-line", "Signed", "Every binding act"), ("link", "Chained", "Events in order"),
         ("blocks", "Sealed", "In batches, for a public chain"), ("qr-code", "Verified", "By anyone, by QR code")]


def chain_strip(y=206):
    w, gap, x0 = 252, 33, 120
    arrows = svg(ARROW_DEFS + "".join(f'<line x1="{x0 + i * (w + gap) + w + 3}" y1="{y + 110}" x2="{x0 + (i + 1) * (w + gap) - 5}" y2="{y + 110}" stroke="{SEA}" stroke-width="2" marker-end="url(#ahs)"/>' for i in range(5)))
    cards = "".join(at(x0 + i * (w + gap), y, w, f'<div class="card" style="padding:30px 20px;height:210px;text-align:center;display:flex;flex-direction:column;align-items:center">{bubble(i_, 64)}'
                                                  f'<div style="font-size:22px;font-weight:600;margin-top:18px">{h}</div><p class="small" style="margin-top:6px;font-size:18px">{t}</p></div>')
                    for i, (i_, h, t) in enumerate(CHAIN))
    return arrows + cards


PROOF = [("shield-check", "For customs", "Scan a document's QR code to see who issued it and whether it has changed since."),
         ("gavel", "For banks and courts", "Who signed what, and when, provable from the record itself."),
         ("user-check", "For everyone", "Only verified companies act: screened at registration and watched every day after.")]

slide(f"""
{title("Every document and every act on Sila can be proven")}
{chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:270px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:20px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 830, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">A changed or deleted record shows, because each one is chained to those before it; once the batches go to a public chain, that holds against Sila too. The evidence outlives any one system, so it can carry into the customs system of 2030.</p>')}
""", src="The Sila platform as deployed: evidence ledger, Merkle batches and anchoring, open verifier, signatures, screening and the registry watch (docs/build/STATUS.md; ADR 0009, 0011, 0013).")

# ================================================================================================= 12 customs and agencies
GOV6 = [("eye", "Every import before it leaves", "Ranked by what needs attention, at each post"),
        ("coins", "Values and origin checked", "With the duty at stake on every file"),
        ("qr-code", "Scan to verify", "Any document, by its QR code"),
        ("flask-conical", "Agencies plan ahead", "Regulated goods seen and inspections planned before arrival"),
        ("chart-no-axes-column", "A monthly integrity brief", "For the head of each post"),
        ("monitor", "Nothing to integrate", "In the browser; every decision stays in their own systems")]
LADDER = [("Free tools", "Officers and the agencies use Sila with no agreement"),
          ("A pilot at a post", "Release time and queries measured on Sila's files"),
          ("A data agreement", "Pre-arrival data into customs' risk systems"),
          ("The mandate", "A customs instruction: every import through Sila before it leaves")]


def ladder(x=1150, y=236, w=650):
    out, n = [], len(LADDER)
    out.append(at(x, y - 40, w, f'<div style="font-size:18px;color:{MUTED}">From free tools to the mandate</div>'))
    for k, (h, t) in enumerate(reversed(LADDER)):
        top = k == 0
        indent = k * 34
        out.append(at(x + indent, y + k * 168, w - indent, f'<div class="card{" dark" if top else ""}" style="height:148px;padding:26px 30px;display:flex;flex-direction:column;justify-content:center">'
                                                           f'<div style="font-size:23px;font-weight:600;color:{"#fff" if top else NAVY}">{h}</div>'
                                                           f'<p style="font-size:19px;line-height:1.4;color:{PALE if top else BODY};margin-top:8px">{t}</p></div>'))
    return "".join(out)


slide(f"""
{title("Customs and the agencies see each import before it leaves")}
<div style="position:absolute;left:120px;top:236px;width:960px;height:652px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:20px">
{"".join(f'<div class="card" style="padding:28px 28px;display:flex;align-items:center">{item(i, h, t, size=54, hs=22, ls=18)}</div>' for i, h, t in GOV6)}
</div>
{ladder()}
""", src="research 18 §3–§9 (what customs gets, by level); research 06; the customs and agency desks as deployed.")

# ================================================================================================= 13 before / after
STAGES = ["Order", "Departure", "Arrival", "Release"]
SX = [520, 900, 1280, 1660]


def bar(x1, x2, y, text, color, bg, icon_name):
    return at(x1, y, x2 - x1, f'<div style="height:64px;border-radius:14px;background:{bg};border:1px solid {mix(color, .2, bg)};display:flex;align-items:center;gap:12px;padding:0 20px;font-size:20px;font-weight:500;color:{color}">{ic(icon_name, 24, color)}{text}</div>')


def pin(x, y, text, color):
    return at(x - 150, y, 300, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center"><div style="width:18px;height:18px;border-radius:50%;background:{color};box-shadow:0 0 0 6px {mix(color, .13)}"></div><div style="font-size:18px;font-weight:600;color:{color};margin-top:10px;line-height:1.3">{text}</div></div>')


axis = "".join(at(x - 80, 200, 160, f'<div style="text-align:center"><div style="width:2px;height:14px;background:{FAINT};margin:0 auto"></div><div style="margin-top:8px;font-size:19px;font-weight:600;color:{INK}">{s}</div></div>') for x, s in zip(SX, STAGES))
grid = "".join(f'<div style="position:absolute;left:{x}px;top:262px;width:1px;height:440px;background:{LINE}"></div>' for x in SX)


def lane(y, icon_name, color, bg, name):
    return at(120, y, 360, f'<div class="row" style="align-items:center;gap:16px">{bubble(icon_name, 52, color, bg)}<div style="font-size:26px;font-weight:600">{name}</div></div>')


slide(f"""
{title("The work moves from after landing to before departure")}
<div style="position:absolute;left:520px;right:260px;top:207px;height:2px;background:{FAINT}"></div>
{axis}{grid}
{lane(296, "x", BAD, BAD_SOFT, "Today")}
{bar(520, 1280, 290, "Documents chased by e-mail and WhatsApp", BAD, BAD_SOFT, "message-circle")}
{bar(1280, 1660, 370, "Declaration and queries", BAD, BAD_SOFT, "hourglass")}
{pin(1280, 448, "Customs first sees the file", BAD)}
<div style="position:absolute;left:120px;right:120px;top:520px;height:1px;background:{LINE}"></div>
{lane(560, "check", OK, OK_SOFT, "With Sila")}
{bar(520, 900, 554, "Documents checked", OK, OK_SOFT, "file-check")}
{bar(900, 1280, 554, "Customs and agencies review", SEA, SEA_SOFT, "shield-check")}
{bar(900, 1280, 628, "Declaration prepared", OK, OK_SOFT, "file-text")}
{pin(1280, 706, "Filed on arrival", OK)}
<div style="position:absolute;left:120px;top:800px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:26px 30px">{item(i, h, t, OK, OK_SOFT, 50, 21, 18)}</div>' for i, h, t in [
    ("package", "Before departure", "Errors go back to their sender while the supplier can still fix them."),
    ("ship", "In transit", "Customs and the agencies review and plan; the declaration is prepared."),
    ("timer", "On arrival", "The declaration is filed at once, while the free days still run.")])}
</div>
""", src="KGAC import workflow (note 14); by sea MicroClear takes the declaration after arrival, against the delivery order (Customs Instruction 50/2003).")

# ================================================================================================= 14 value by party
PARTIES = [("building-complex", "Importers", "Chase suppliers and agents; learn what is missing at the port", "Every document in one file, checked before the goods ship"),
           ("package", "Exporters abroad", "Documents rejected after shipping; paid late under a credit", "One link per shipment; right first time, paid sooner"),
           ("ship", "Forwarders, carriers and agents", "Bills and delivery orders handed over on paper, at a counter", "Bills and delivery orders issued straight into the file"),
           ("file-check", "Customs brokers", "Every field retyped from scans", "A checked declaration sheet, ready before arrival"),
           ("landmark", "Banks", "Scans nobody can verify; discrepancies found late", "Documents from their source, checked against the credit"),
           ("shield-check", "Customs and agencies", "The goods seen only at the declaration", "Every import before departure, with value and origin checked")]

slide(f"""
{title("Every party gains, and no one has to change systems")}
{at(120, 196, 1680, f'<div style="display:grid;grid-template-columns:420px 1fr 1fr;gap:28px;padding:0 30px 12px;font-size:17px;font-weight:600;color:{MUTED}"><div></div><div>Today</div><div>With Sila</div></div>')}
{at(120, 236, 1680, "".join(
    f'<div class="card" style="display:grid;grid-template-columns:420px 1fr 1fr;gap:28px;align-items:center;padding:0 30px;height:104px;margin-bottom:14px">'
    f'<div class="row" style="align-items:center;gap:16px">{bubble(i, 52)}<div style="font-size:22px;font-weight:600">{n}</div></div>'
    f'<div class="row" style="align-items:center;gap:12px">{ic("x", 22, BAD, 2.2)}<p style="font-size:19px;line-height:1.4;color:{INK}">{a}</p></div>'
    f'<div class="row" style="align-items:center;gap:12px">{ic("check", 22, OK, 2.2)}<p style="font-size:19px;line-height:1.4;color:{NAVY};font-weight:500">{b}</p></div></div>'
    for i, n, a, b in PARTIES))}
""", src="The Sila platform as deployed; charges today: RCL and Emirates Line local charges; UCP 600 Art. 14 and 16.")

# ================================================================================================= 15 go-to-market
FLY = [("file-check", "Brokers use the free Desk"), ("building-complex", "Their clients' files open on Sila"),
       ("link", "Suppliers, agents and banks join by link"), ("shield-check", "Customs and agencies see files early"),
       ("flag", "Customs backs Sila; more files follow")]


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


GTM = [("file-check", "Brokers are the way in", "Every declaration passes through a licensed broker. The Desk is free, so brokers adopt it without anyone else changing anything."),
       ("link", "Each file brings its parties", "Suppliers, forwarders, shipping agents and banks join through a link on the files they are part of."),
       ("shield-check", "Customs sees the value", "Every file reaches customs and the agencies before the goods leave; that value is what leads to the mandate."),
       ("file-text", "Then Sila declares itself", "Once Sila is the only channel and may declare, it files the declarations, and the brokers' fees come to Sila.")]

slide(f"""
{title("Brokers bring the files; the files bring everyone else")}
{flywheel()}
{at(1100, 250, 700, "".join(f'<div style="margin-bottom:{0 if k == len(GTM) - 1 else 40}px">{item(a, b, c, size=58, hs=24, ls=20)}</div>' for k, (a, b, c) in enumerate(GTM)))}
""", src="research 05 §2 (the start), §5 (brokers as distribution); research 09 §4.2 (adoption).")

# ================================================================================================= 16 four steps
STEP_WHEN = ["From launch", "2028", "2029", "The 2030 decision"]
STEP4 = [("Value", "Brokers, customs and the agencies use Sila free; traders pay where it saves them more.",
          "Brokers on Sila and a customs pilot", "Fees where Sila removes a larger cost"),
         ("Mandate", "A customs instruction makes Sila the only pre-arrival channel for imports, as CargoX is in Egypt; Instruction 24/2026 is the route.",
          "Proven value to customs and the agencies", "A filing fee on every import, paid by the foreign exporter"),
         ("Brokerage optional", "Sila files declarations itself; importers no longer need a broker.",
          "A customs rule letting Sila declare; today only licensed brokers may", "The declaration fees brokers earn today"),
         ("The customs system", "Kuwait chooses Sila as its customs system at the 2030 decision on MicroClear's contract.",
          "Winning the 2030 decision", "National customs fees and the system's contract")]



def step_card(i, name, what, needs, earns):
    last = i == len(STEP4) - 1
    fg, sub, rule, lab = ("#fff", "#dbe7f6", RULE_DARK, PALE) if last else (NAVY, BODY, LINE, MUTED)
    return (f'<div class="card{" dark" if last else ""}" style="padding:32px 30px;height:570px;display:flex;flex-direction:column">'
            f'<div style="font-size:18px;font-weight:600;color:{PALE if last else SEA}">{STEP_WHEN[i]}</div>'
            f'<div style="font-size:30px;font-weight:600;line-height:1.2;color:{fg};margin-top:6px">{name}</div>'
            f'<p style="font-size:20px;line-height:1.45;color:{sub};margin-top:14px">{what}</p>'
            f'<div style="margin-top:auto;padding-top:18px;border-top:1px solid {rule}"><div style="font-size:16px;font-weight:600;color:{lab}">Needs</div><p style="font-size:19px;line-height:1.4;color:{fg};margin-top:4px">{needs}</p></div>'
            f'<div style="margin-top:16px;padding-top:16px;border-top:1px solid {rule}"><div style="font-size:16px;font-weight:600;color:{lab}">Earns</div><p style="font-size:19px;line-height:1.4;color:{fg};font-weight:600;margin-top:4px">{earns}</p></div></div>')


slide(f"""
{title("Four steps to Kuwait's customs system")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:44px">
{"".join(step_card(i, *s) for i, s in enumerate(STEP4))}
</div>
{"".join(at(120 + (i + 1) * 431 - 38, 196 + 285 - 14, 32, ic("arrow-right", 30, SEA, 2.2)) for i in range(3))}
{at(120, 800, 1680, f'<div style="height:64px;border-radius:14px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;gap:14px;padding:0 26px">'
    f'{ic("landmark", 26, SEA)}<span style="font-size:21px;color:{NAVY}"><b style="font-weight:600">In parallel, from launch:</b> government technology contracts, built from the same platform</span></div>')}
""", src="research 05 §3 (stages), research 18 §4 (what customs gets, by level); note 13 §6.1 (pre-arrival duties come from KGAC instructions, like 24/2026); note 14 §1.3 (declarations by licensed brokers only; KGAC FAQ).")

# ================================================================================================= 17 government technology contracts
RINGS = [("Customs and trade", "Customs, the agencies, ports, the single window"),
         ("Every ministry and authority", "Health, interior, justice, municipality, labour, finance"),
         ("Other governments", "The GCC next door, then further")]
KINDS = [("file-check", "Licences, permits and approvals", "Every application checked by rules written from the law"),
         ("scan-search", "Inspections, cases and enforcement", "Officer desks, plans and decisions on record"),
         ("user-check", "Registries and identity", "Companies, people and assets verified at the source"),
         ("file-pen-line", "Signatures, records and archives", "Signed acts and records that can be proven"),
         ("scale", "Tenders and procurement", "Verified bidders, signed bids, every step on record"),
         ("network", "Data exchange and e-services", "Bodies connected, every party on one platform, Arabic first")]
OPENS = [("door-open", "Sila goes in free", "Officers use it before any agreement or tender."),
         ("workflow", "The work runs on Sila", "The body's files, rules and officers live in it."),
         ("landmark", "Its next system is Sila's", "The tender is written around what it already uses."),
         ("share-2", "Its neighbours follow", "Every body it exchanges data with joins; the next ring opens.")]


def roots(cx=545, cy=650, rx=(125, 235, 345, 425), ry=(80, 160, 240, 300)):
    fills = [NAVY, "#cfddf1", SEA_SOFT, "#ffffff"]
    shapes = [f'<ellipse cx="{cx}" cy="{cy}" rx="{rx[-1] + 45}" ry="{ry[-1] + 42}" fill="none" stroke="{PALE}" stroke-width="2" stroke-dasharray="9 9"/>']
    for k in range(len(rx) - 1, -1, -1):
        shapes.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx[k]}" ry="{ry[k]}" fill="{fills[k]}" stroke="{CARD_LINE if k else NAVY}" stroke-width="1.5"/>')
    # the rings keep spreading: arrows out of the last one
    for deg in (200, 340, 160, 20):
        a = math.radians(deg)
        x1, y1 = cx + (rx[-1] + 10) * math.cos(a), cy - (ry[-1] + 10) * math.sin(a)
        x2, y2 = cx + (rx[-1] + 70) * math.cos(a), cy - (ry[-1] + 58) * math.sin(a)
        shapes.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{SEA}" stroke-width="2.5" marker-end="url(#ahs)"/>')
    out = [svg(ARROW_DEFS + "".join(shapes))]
    out.append(at(cx - 100, cy - 24, 200, '<div style="text-align:center;color:#fff;font-size:34px;font-weight:600;line-height:48px">Sila</div>'))
    for k, (name, what) in enumerate(RINGS):
        y = cy - (ry[k] + ry[k + 1]) / 2
        out.append(at(cx - 210, round(y - 27), 420, f'<div style="text-align:center"><div style="font-size:19px;font-weight:600;color:{NAVY};line-height:1.3">{name}</div>'
                                                    f'<div style="font-size:16px;color:{SEA};font-weight:500;margin-top:2px">{what}</div></div>'))
    out.append(at(cx - 380, 196, 760, f'<div style="text-align:center"><div style="font-size:22px;font-weight:600;color:{NAVY}">Then any government, any system</div>'
                                      f'<div style="font-size:17px;color:{SEA};font-weight:500;margin-top:4px">Each ring opens the next; there is no last one</div></div>'))
    return "".join(out)


slide(f"""
{title("Government contracts: from customs to any government system")}
{roots()}
{at(1060, 196, 740, f'<div class="card" style="padding:28px 32px;height:452px;display:flex;flex-direction:column"><div class="h3" style="font-size:23px">What any government buys, built from what already runs</div>'
    '<div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;margin-top:14px">'
    + "".join(f'<div class="row" style="align-items:center;gap:14px;padding-top:10px;border-top:1px solid {LINE}">{ic(i, 24, SEA)}'
              f'<div><div style="font-size:19px;font-weight:600;color:{NAVY}">{h}</div><div style="font-size:16px;color:{MUTED};margin-top:2px">{t}</div></div></div>' for i, h, t in KINDS)
    + '</div></div>')}
{at(1060, 672, 740, f'<div class="card dark" style="padding:26px 32px;height:288px;display:flex;flex-direction:column"><div style="font-size:21px;font-weight:600;color:#fff">How each contract opens the next</div>'
    '<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;row-gap:14px;margin-top:16px;align-content:space-between">'
    + "".join(f'<div><div class="row" style="align-items:center;gap:10px">{ic(i, 20, PALE)}<span style="font-size:18px;font-weight:600;color:#fff">{h}</span></div>'
              f'<p style="font-size:15.5px;line-height:1.4;color:{PALE};margin-top:5px">{t}</p></div>' for i, h, t in OPENS)
    + f'</div><p style="font-size:16px;color:#fff;font-weight:500;margin-top:14px;padding-top:12px;border-top:1px solid {RULE_DARK}">Each award pays to build, then to run, for years.</p></div>')}
""", src="The Sila platform as deployed (docs/build/STATUS.md; research 22); research 25 (the bodies that regulate imports; Cabinet Resolution 73/2015, the single window); KPA tender programme FY2026-27 (note 13 §8).")

# ================================================================================================= 17 the 2030 decision
def tl_point(x, year, text, color=SEA, big=False):
    return at(x - 200, 196, 400, f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center">'
              f'<div style="height:26px;display:flex;align-items:center"><div style="width:{26 if big else 18}px;height:{26 if big else 18}px;border-radius:50%;background:{color};box-shadow:0 0 0 7px {mix(color, .13)}"></div></div>'
              f'<div class="num" style="font-size:38px;margin-top:16px;color:{color}">{year}</div>'
              f'<p style="font-size:18px;line-height:1.4;margin-top:10px;color:{INK}">{text}</p></div>')


BRINGS = [("users", "The trade on Sila", "Every import's parties and documents, in one place"),
          ("shield-check", "Customs and the agencies working in it", "At every post, before the goods leave"),
          ("blocks", "Verified data, ready for a customs core", "Structured on the WCO Data Model"),
          ("lock", "Built to government grade", "Audit, security controls and Arabic first, for a Kuwaiti host")]

slide(f"""
{title("In 2030 Kuwait chooses its next customs system")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "2005", "MicroClear's 25-year build-operate-transfer is signed")}
{tl_point(960, "2026", "GCC customs link live; land pre&#8209;clearance begins")}
{tl_point(1600, "2030", "The contract ends; the system passes to customs", NAVY, True)}
<div style="position:absolute;left:120px;top:400px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
 {stat("None", "Successor tendered yet", "Tender procedures take years: the decision is open", 46)}
 {stat("KD 64.5m", "Court award to GCS, unpaid", "Since 2022; KD 30.65m of guarantees outstanding", 46)}
 {stat("3 neighbours", "Run national single windows", "Saudi FASAH, Bahrain OFOQ, the UAE&#39;s ATLP", 46)}
</div>
{at(120, 650, 1680, f'<div class="card dark" style="padding:32px 36px"><div style="font-size:23px;font-weight:600;color:#fff">What Sila will bring to the 2030 decision</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:22px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="Makhazen Annual Report 2025, notes 15, 16, 26; research 09 §6.1–6.5; note 14 §1.1; Elm prospectus (FASAH); Bahrain OFOQ; ATLP.")

# ================================================================================================= 18 competition
COMP = [("server", "The customs core", [
             ("GCS and ICS: MicroClear", "Kuwait's customs system; the incumbent in 2030", "Brokers file in it from Sila's checked sheet; Sila is shaped to succeed it"),
             ("Webb Fontaine, CrimsonLogic, UNIPASS", "Single windows and customs engines elsewhere", "Partners or rivals in 2030; Sila brings the trade already on it")]),
         ("route", "Corridors and government data links", [
             ("Maqta Gateway (AD Ports)", "A UAE–Kuwait corridor with KGAC; a Shuaiba MoU with KPA", "One corridor; Sila covers every origin and mode"),
             ("Elm/Tabadul; the GCC platform", "Data links for GCC-origin trade", "Sila carries the trade those links do not")]),
         ("send", "Document channels", [
             ("CargoX", "Egypt's mandated pre-arrival channel", "Sila adds the checks, the officers' desk and every party"),
             ("WaveBL, IQAX, ICE CargoDocs, Bolero", "Carriers' electronic bills of lading", "Sila takes eBLs over DCSA's PINT standard")]),
         ("briefcase", "Forwarders' and banks' own tools", [
             ("CargoWise and large forwarders", "Forwarders' own systems", "Sila connects to them rather than replacing them"),
             ("Komgo; banks' own checks", "Document verification for banks", "Sila checks each set against the whole file")])]


def comp_card(icon_name, group, rows):
    body = "".join(f'<div style="padding-top:18px;margin-top:18px;border-top:1px solid {LINE}"><div style="font-size:21px;font-weight:600;color:{NAVY}">{who}</div>'
                   f'<p style="font-size:18px;line-height:1.4;color:{MUTED};margin-top:4px">{holds}</p>'
                   f'<div class="row" style="margin-top:8px;gap:10px;align-items:flex-start">{ic("arrow-right", 20, SEA, 2.2)}<p style="font-size:19px;line-height:1.4;color:{NAVY};font-weight:500">{pos}</p></div></div>'
                   for who, holds, pos in rows)
    return (f'<div class="card" style="padding:30px 34px"><div class="row" style="align-items:center;gap:14px">{bubble(icon_name, 48)}'
            f'<div class="h3" style="font-size:23px">{group}</div></div>{body}</div>')


slide(f"""
{title("Others hold pieces; Sila connects the whole shipment")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
{"".join(comp_card(*c) for c in COMP)}
</div>
""", src="research 09 §8.3; note 12 (eBL platforms), note 14 §1–2, §6–7 (Kuwait landscape).")

# ================================================================================================= 19 pricing
PRICE3 = [("As a complement", "Until the mandate",
           ["Free for brokers, customs and the agencies", "Traders pay only where Sila removes a larger cost, and less than that cost"],
           "What it replaces today", ["Delivery order: KD 40 + 13", "Bank discrepancy: KD 30", "Demurrage: KD 10–20 a box a day"]),
          ("Mandatory", "Every import through Sila",
           ["A filing fee on every import", "Pricing power: every import pays, at a fee agreed with the state"],
           "Who pays", ["The foreign exporter, as in Egypt", "Charged only once Sila is the required channel"]),
          ("The customs system", "From 2030",
           ["National fees on every declaration", "The system's operating contract"],
           "Precedent", ["Bahrain: KD 6.5 per declaration", "Saudi Arabia: 0.15% of the CIF value", "Kenya: USD 10 per consignment"])]


def price_steps(x0=120, base=960, w=540, gap=30, h=420, rise=115):
    out = []
    for i, (name, when, lines, ref, refs) in enumerate(PRICE3):
        last = i == 2
        fg, sub, rule, lab = ("#fff", "#dbe7f6", RULE_DARK, PALE) if last else (NAVY, BODY, LINE, MUTED)
        # the same card, a step higher each time: a staircase
        out.append(at(x0 + i * (w + gap), base - h - i * rise, w,
                      f'<div class="card{" dark" if last else ""}" style="height:{h}px;padding:32px 34px;display:flex;flex-direction:column">'
                      f'<div style="font-size:17px;font-weight:600;color:{PALE if last else SEA}">{when}</div>'
                      f'<div style="font-size:30px;font-weight:600;color:{fg};margin-top:8px">{name}</div>'
                      + "".join(tick(t, PALE if last else OK, 20, sub, 16) for t in lines)
                      + f'<div style="margin-top:auto;padding-top:18px;border-top:1px solid {rule}"><div style="font-size:16px;font-weight:600;color:{lab}">{ref}</div>'
                      + "".join(f'<p style="font-size:18px;line-height:1.4;color:{fg};margin-top:6px">{r}</p>' for r in refs) + '</div></div>'))
    # pricing power rises across the three
    out.append(svg(ARROW_DEFS + f'<path d="M{x0 + 120} {base - 520} L{x0 + 2 * (w + gap) + 300} {base - 735}" stroke="{SEA}" stroke-width="2.5" stroke-dasharray="8 8" fill="none" marker-end="url(#ahs)"/>'))
    out.append(at(x0 + 700, 292, 380, f'<div style="font-size:21px;font-weight:600;color:{SEA};transform:rotate(-9.3deg);transform-origin:left">Pricing power</div>'))
    return "".join(out)


slide(f"""
{title("A complement until mandatory, then pricing power")}
{price_steps()}
""", src="Charges today: Maersk Kuwait import tariff, RCL and Emirates Line local charges, NBK fee structure. Egypt: CargoX (R1 §2). Bahrain service catalogue; Saudi ZATCA via Arab News; KenTrade tariffs (research 09 §3, §6).")

# ================================================================================================= 20 Egypt
slide(f"""
{title("Egypt shows what a mandate is worth")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Oct 2021", "Pre-arrival filing made mandatory", "By sea; by air since 1 Jan 2026", 48)}
 {stat("≈ 425k", "Paid filings a year", "All through CargoX, the only channel", 48)}
 {stat("USD 31–35", "CargoX's share per filing", "Of USD 160–175 paid per filing", 48)}
 {stat("29 → 6", "Days to release, as claimed", "Tax revenue up 13%, as claimed", 48)}
</div>
{at(120, 470, 980, f'<div class="card" style="padding:34px 38px;height:470px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">Kuwait is an Egypt-sized filing market</div>'
    f'<div style="margin-top:40px"><div style="font-size:20px;color:{BODY}">Egypt: paid filings a year</div><div class="row" style="align-items:center;gap:18px;margin-top:12px"><div style="width:{425 / 490 * 620:.0f}px;height:60px;border-radius:12px;background:{FAINT}"></div><span style="font-size:26px;font-weight:600">≈ 425,000</span></div></div>'
    f'<div style="margin-top:34px"><div style="font-size:20px;color:{BODY}">Kuwait: import files a year</div><div class="row" style="align-items:center;gap:18px;margin-top:12px"><div style="width:620px;height:60px;border-radius:12px;background:{SEA}"></div><span style="font-size:26px;font-weight:600;color:{SEA}">≈ 490,000</span></div></div>'
    f'<p style="font-size:20px;line-height:1.45;color:{NAVY};margin-top:auto;padding-top:20px;border-top:1px solid {LINE}">The same mandate in Kuwait covers more files than Egypt&#39;s.</p></div>')}
{at(1140, 470, 660, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column"><div style="font-size:25px;font-weight:600;color:#fff">What made Egypt work</div>'
    f'<p style="font-size:20px;line-height:1.45;color:#dbe7f6;margin-top:20px">The law. Customs Law 207 requires the foreign exporter to send its documents through an approved channel before the goods leave, against a reference the national single window issues.</p>'
    f'<p style="font-size:20px;line-height:1.45;color:#dbe7f6;margin-top:14px">CargoX connected to NAFEZA, the state&#39;s single window, and became the channel every exporter uses.</p>'
    f'<p style="font-size:20px;line-height:1.45;color:#dbe7f6;margin-top:14px">The state sets the fee and the foreign exporter pays it; CargoX keeps about a fifth.</p>'
    f'<p style="font-size:20px;line-height:1.45;color:#fff;font-weight:500;margin-top:auto;padding-top:20px;border-top:1px solid {RULE_DARK}">Sila goes further: the checks, the officers&#39; desk and every party to the shipment, not only the channel.</p></div>')}
""", src="CargoX ACI and governments pages, price list, help centre (note 04 §4); CargoX and MTS (NAFEZA), ELA award 2023; AEB 2024; research 01 §9, 18 §2, 09 §1 and §6.2.")

# ================================================================================================= 21 revenue streams
STREAMS = [("Platform fees", "Importers, shipping agents and banks, where Sila removes a cost", "KD 11.7m a year of delivery&#8209;order and manifest charges today"),
           ("Filing fees", "Foreign exporters, on every import filed through Sila", "New money, paid from abroad, as in Egypt"),
           ("Declaration fees", "Declarations Sila files itself, in place of brokers", "Brokers' fees today: KD 13–44m a year"),
           ("The customs system", "National customs fees and the system's operating contract", "National fees at the Gulf norm: about KD 5.3m a year, shared with the state"),
           ("Government contracts", "Any government system, from customs outward, in Kuwait and beyond", "Paid to build, then to run")]
SCOL = {"Platform fees": (SEA_SOFT, NAVY), "Government contracts": ("#d0def2", NAVY), "Filing fees": ("#5b86c4", "#fff"),
        "Declaration fees": (SEA, "#fff"), "The customs system": (NAVY, "#fff")}
STACK = [("Value", "From launch", ["Platform fees", "Government contracts"]),
         ("Mandate", "2028", ["Platform fees", "Government contracts", "Filing fees"]),
         ("Brokerage optional", "2029", ["Platform fees", "Government contracts", "Filing fees", "Declaration fees"]),
         ("The customs system", "The 2030 decision", ["Platform fees", "Government contracts", "Filing fees", "Declaration fees", "The customs system"])]


def stream_stack(x0=120, base=884, w=402, gap=24, bh=50, bg=8):
    out = []
    for i, (phase, when, names) in enumerate(STACK):
        x = x0 + i * (w + gap)
        for k, n in enumerate(names):
            b, f = SCOL[n]
            out.append(at(x, base - (k + 1) * bh - k * bg, w, f'<div style="height:{bh}px;border-radius:12px;background:{b};display:flex;align-items:center;padding:0 20px;font-size:18px;font-weight:600;color:{f}">{n}</div>'))
        out.append(at(x, base + 14, w, f'<div style="font-size:20px;font-weight:600;color:{NAVY}">{phase}</div><div style="font-size:17px;color:{SEA};margin-top:2px;font-weight:500">{when}</div>'))
    return "".join(out)


slide(f"""
{title("Five revenue streams, adding up as each step lands")}
{at(120, 188, 1680, f'<div style="font-size:18px;color:{MUTED}">Under each stream: what that money is worth today, not Sila&#39;s revenue. The modelled revenue follows.</div>')}
<div style="position:absolute;left:120px;top:232px;width:1680px;display:grid;grid-template-columns:repeat(5,1fr);gap:20px">
{"".join(f'<div class="card{" dark" if k == 4 else ""}" style="padding:26px 26px;height:300px;display:flex;flex-direction:column">'
         f'<div style="font-size:24px;font-weight:600;line-height:1.25;color:{"#fff" if k == 4 else NAVY}">{n}</div><p style="font-size:18px;line-height:1.45;color:{PALE if k == 4 else BODY};margin-top:12px">{who}</p>'
         f'<p style="font-size:17px;line-height:1.4;color:{"#fff" if k == 4 else NAVY};font-weight:600;margin-top:auto;padding-top:14px;border-top:1px solid {RULE_DARK if k == 4 else LINE}">{size}</p></div>' for k, (n, who, size) in enumerate(STREAMS))}
</div>
{stream_stack()}
""", src="research 09 §2.3 (pools today, the core fee pool), R1 §2 (CargoX's take); KPA tender programme FY2026-27 (note 13 §8, [K51]).")

# ================================================================================================= 22 modelled revenue
YEARS = list(range(2027, 2036))
# research/models/kuwait-financials/plan.py prints these: revenue only; the mandate at CargoX's take moved to 2028 for the plan
REV = {"The plan": [0.00, 2.85, 3.86, 4.61, 5.55, 6.09, 6.55, 8.83, 10.52],
       "Mandate in 2031": [0.00, 0.07, 0.29, 1.14, 4.46, 5.86, 6.55, 8.83, 10.52],
       "Accredited, no mandate": [0.00, 0.07, 0.22, 0.80, 1.87, 2.49, 3.03, 5.38, 7.10],
       "A customs pilot": [0.00, 0.03, 0.08, 0.22, 0.59, 0.77, 0.98, 1.20, 1.39],
       "No government decision": [0.00, 0.02, 0.03, 0.06, 0.11, 0.14, 0.18, 0.23, 0.27]}
COL = {"The plan": NAVY, "Mandate in 2031": "#6f8fbf", "Accredited, no mandate": SEA, "A customs pilot": "#9ab6dd", "No government decision": FAINT}
DASH = {"Mandate in 2031": "10 8"}


def line_chart(x0=200, y0=236, w=780, h=560, vmax=12):
    out = []
    for v in range(0, vmax + 1, 3):
        y = y0 + h - v / vmax * h
        out.append(f'<line x1="{x0}" y1="{y:.0f}" x2="{x0 + w}" y2="{y:.0f}" stroke="{LINE}" stroke-width="1"/>'
                   f'<text x="{x0 - 16}" y="{y + 6:.0f}" text-anchor="end" font-family="Inter" font-size="17" fill="{MUTED}">{v}</text>')
    for i, yr in enumerate(YEARS):
        x = x0 + i * w / (len(YEARS) - 1)
        out.append(f'<text x="{x:.0f}" y="{y0 + h + 32}" text-anchor="middle" font-family="Inter" font-size="17" fill="{MUTED}">{yr}</text>')
    ends = {}
    # drawn back to front, so the plan's line lies on top where the two mandate lines meet
    for name, vals in reversed(list(REV.items())):
        pts = " ".join(f"{x0 + i * w / (len(YEARS) - 1):.0f},{y0 + h - v / vmax * h:.0f}" for i, v in enumerate(vals))
        dash = f' stroke-dasharray="{DASH[name]}"' if name in DASH else ""
        out.append(f'<polyline points="{pts}" fill="none" stroke="{COL[name]}" stroke-width="{5 if name == "The plan" else 4}" stroke-linejoin="round" stroke-linecap="round"{dash}/>')
        ey = y0 + h - vals[-1] / vmax * h
        out.append(f'<circle cx="{x0 + w}" cy="{ey:.0f}" r="7" fill="{COL[name]}"/>')
        ends.setdefault(vals[-1], (ey, name))
    # one label per end value (both mandate lines end at the same figure), spaced so they never overlap
    last = -1e9
    for v, (ey, name) in sorted(ends.items(), key=lambda kv: kv[1][0]):
        ly = max(ey + 7, last + 30)
        last = ly
        lab_col = NAVY if v == REV["The plan"][-1] else COL[name]
        out.append(f'<text x="{x0 + w + 18}" y="{ly:.0f}" font-family="Inter" font-size="21" font-weight="600" fill="{lab_col}">KD {v:.2f}m</text>')
    out.append(f'<text x="{x0 - 16}" y="{y0 - 26}" font-family="Inter" font-size="18" fill="{MUTED}" text-anchor="start">Revenue, KD m a year</text>')
    return svg("".join(out))


SCEN = [("The plan", "The mandate from 2028 at CargoX's take, KD 10 a file", "48.9"),
        ("Mandate in 2031", "The same mandate, three years later", "37.7"),
        ("Accredited, no mandate", "Customs accredits Sila, the ports designate it, and Sila runs the single-window front end", "20.9"),
        ("A customs pilot", "A pilot and a paid fast lane on the pilot's lanes", "5.3"),
        ("No government decision", "Brokers and traders only", "1.0")]

slide(f"""
{title("Modelled revenue: the mandate makes the business")}
{line_chart()}
{at(1180, 196, 620, "".join(
    f'<div class="card" style="padding:16px 24px;margin-bottom:12px;border-left:6px solid {COL[n]}">'
    f'<div class="row" style="justify-content:space-between;align-items:baseline"><div style="font-size:20px;font-weight:600">{n}</div>'
    f'<div style="font-size:16px;color:{MUTED}">2035 <b style="color:{NAVY};font-weight:600;font-size:19px">KD {REV[n][-1]:.2f}m</b></div></div>'
    f'<p style="font-size:16px;line-height:1.4;color:{BODY};margin-top:4px">{w}; KD {t}m in all, 2027–35</p></div>' for n, w, t in SCEN))}
{at(1180, 836, 620, f'<p style="font-size:17px;line-height:1.5;color:{BODY}">Revenue only, before costs. The top three lines include the single-window role from 2034, at 45% of a KD 8 fee. <b style="color:{NAVY};font-weight:600">Not in these figures:</b> direct declarations, running the customs system, and the other government contracts.</p>')}
""", src="research 09 §1, §4–§5, §8.2 (scenarios; the sole-channel mandate at KD 10 a file); model: research/models/kuwait-financials/plan.py (the mandate moved to 2028 for the plan). Nominal; KD 1 = USD 3.25.")

# ================================================================================================= 23 roadmap
COLS = ["First month", "First year", "2028", "2029", "2030"]
TRACKS = [("users", "Brokers and traders", ["10+ brokerages on Sila", "Their clients' imports on Sila; suppliers, agents and banks by link",
                                            "Most brokered imports on Sila", "Sila declares directly: brokerage optional", "Every import through Sila"]),
          ("shield-check", "Customs and agencies", ["A limited pilot with customs", "Pilot results measured; the approving agencies on Sila",
                                                   "A data agreement; a customs instruction makes Sila mandatory", "Customs lets Sila declare directly", "Kuwait chooses Sila as its customs system"]),
          ("landmark", "Government contracts", ["Start securing government contracts", "First contracts around customs and the ports",
                                               "Pre-arrival analytics and agency systems", "The port community system", "The customs system"]),
          ("blocks", "Product", ["Live: documents, checks, the customs and agency desks", "Delivery orders, release and gate appointments",
                                 "Mandatory pre-arrival filing at national scale", "Direct declarations", "The customs core, built once chosen"])]


def roadmap(x0=120, y0=200, lab=300, cw=268, gap=8, rh=164):
    out = [at(x0 + lab + i * (cw + gap), y0, cw, f'<div style="font-size:21px;font-weight:600;color:{NAVY if i == 4 else SEA};padding-left:4px">{c}</div>') for i, c in enumerate(COLS)]
    out.append(f'<div style="position:absolute;left:{x0 + lab}px;top:{y0 + 40}px;width:{5 * (cw + gap) - gap}px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>')
    for r, (icon_name, name, cells) in enumerate(TRACKS):
        y = y0 + 64 + r * (rh + 12)
        out.append(at(x0, y, lab - 24, f'<div style="height:{rh}px;display:flex;align-items:center;gap:14px">{bubble(icon_name, 48)}<div style="font-size:20px;font-weight:600;line-height:1.3">{name}</div></div>'))
        for i, t in enumerate(cells):
            last, first = i == 4, i == 0
            style = "background:" + NAVY + ";border-color:" + NAVY if last else ("border:2px solid " + SEA if first else "")
            out.append(at(x0 + lab + i * (cw + gap), y, cw, f'<div class="card" style="height:{rh}px;padding:20px 20px;display:flex;align-items:center;{style}">'
                                                        f'<p style="font-size:18px;line-height:1.4;color:{"#fff" if last else NAVY};font-weight:{600 if first or last else 400}">{t}</p></div>'))
    return "".join(out)


slide(f"""
{title("Roadmap: from launch to the 2030 customs decision")}
{roadmap()}
""", src="")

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
