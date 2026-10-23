"""Sila's timeline on one page: every period from launch to the 2030 customs decision, and after it, with where each
track stands at the period's end, the revenue the plan models for it, and what has to be secured in it.

Everything on it is the business plan's (build_plan.py: the steps, the transition, the roadmap, pricing and the
modelled revenue from research/models/kuwait-financials/plan.py); the things to secure are what each period's
outcomes need.

    python3 build_timeline.py && NODE_PATH=$(npm root -g) DECK=timeline node render.js --previews
"""
import os

import build_plan as P
from build_plan import NAVY, BODY, MUTED, SEA, SEA_SOFT, LINE, PALE, CARD_LINE, RULE_DARK, at, ic, title, bubble, mix

# each period: its name, the step of the plan it belongs to, the revenue the plan models for it, and what to secure
PERIODS = [("First month", "Value: free for everyone in Kuwait", "Nothing: free by design, for quick adoption",
            ["Ten brokerages declaring their clients&#39; live files from Sila",
             "Customs&#39; written agreement to a pilot at one post, its officers on the desk",
             "Supplier registration with the Central Agency for Public Tenders",
             "Hosting in Kuwait with a licensed provider, to the national cybersecurity controls"]),
           ("2027", "The mandate, and Sila declares", "KD 1.8m: the filing fee rising through the year, the first declarations",
            ["The customs instruction making Sila the only pre-arrival channel",
             "The rule letting Sila declare, and the filing fee agreed with the state",
             "The largest brokerages and their importers on Sila before the mandate",
             "First awards from customs or an agency, each a working reference",
             "The data-exchange agreement for the customs link; capacity for every import"]),
           ("2028–29", "Side by side with MicroClear", "KD 5.6m, then KD 7.3m: the filing fee in full from 2028",
            ["Importers moving their declarations from brokers to Sila",
             "Customs&#39; own figures on release time and duty; every agency on its desk",
             "Contracts beyond trade, from the bodies the first ones work with",
             "Customs&#39; consent to run the customs system beside MicroClear on live declarations"]),
           ("2030", "The customs decision", "KD 9.0m",
            ["Customs&#39; acceptance of Sila&#39;s system after its run beside MicroClear",
             "The service contract for the customs system, on terms the state can renew or end",
             "Acceptance tests passed; the handover agreed with customs",
             "Brokers kept as partners, filing the rest of the declarations through Sila"])]

# where each track stands at the end of each period (the plan's roadmap)
TRACKS = [("users", "Brokers and traders",
           ["10+ brokerages on Sila", "Their clients&#39; imports on Sila, then every import by mandate; Sila declares directly: brokerage optional",
            "Sila declares a growing share: a quarter of all declarations by 2029", "Over a third of all declarations filed by Sila"]),
          ("shield-check", "Customs and agencies",
           ["A limited pilot with customs", "The approving agencies on Sila; a customs instruction makes Sila mandatory and lets it declare",
            "Customs and the agencies see every import before it arrives", "Kuwait chooses its next customs system, already proven"]),
          ("landmark", "Government contracts",
           ["Start securing government contracts", "First contracts around customs and the agencies",
            "Pre-arrival analytics, agency systems and systems for authorities beyond trade", "The customs system: run for the state under its own contract"]),
          ("blocks", "Product",
           ["Live: documents, checks, the customs and agency desks", "The customs data link and uploads read in Kuwait; filing at national scale; direct declarations",
            "Declarations filed automatically; Kuwait&#39;s customs system run beside MicroClear", "The customs system handed to the state, run by Sila"])]

AFTER = ("After 2030", "The state&#39;s system takes over and its fees stay with the state. Sila runs it for an estimated KD 5m a year of profit from 2031; "
                       "revenue about KD 18m a year by 2035.")

X0, LAB, GAP = 120, 236, 10
CW = (1680 - LAB - GAP * 3) / 4


def col_x(i):
    return round(X0 + LAB + i * (CW + GAP))


def label(icon_name, text, y, h):
    return at(X0, y, LAB - 18, f'<div style="height:{h}px;display:flex;align-items:center;gap:12px">{bubble(icon_name, 40)}'
                               f'<div style="font-size:17px;font-weight:600;line-height:1.25;color:{NAVY}">{text}</div></div>')


def timeline():
    out = []
    # the periods, each with its step of the plan
    y = 158
    for i, (name, step, _, _) in enumerate(PERIODS):
        last = i == len(PERIODS) - 1
        out.append(at(col_x(i), y, round(CW), f'<div style="padding:0 4px"><div style="font-size:23px;font-weight:600;color:{NAVY if last else SEA}">{name}</div>'
                                              f'<div style="font-size:15px;line-height:1.35;color:{BODY};margin-top:2px">{step}</div></div>'))
    out.append(f'<div style="position:absolute;left:{X0 + LAB}px;top:{y + 64}px;width:{1680 - LAB}px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>')
    # where each track stands at each period's end
    y, rh = 234, 78
    for r, (icon_name, name, cells) in enumerate(TRACKS):
        ry = y + r * (rh + 6)
        out.append(label(icon_name, name, ry, rh))
        for i, t in enumerate(cells):
            last = i == len(cells) - 1
            style = f"background:{NAVY};border-color:{NAVY}" if last else ""
            out.append(at(col_x(i), ry, round(CW), f'<div class="card" style="height:{rh}px;padding:10px 16px;display:flex;align-items:center;border-radius:14px;{style}">'
                                                  f'<p style="font-size:15px;line-height:1.36;color:{"#fff" if last else NAVY}">{t}</p></div>'))
    # the revenue the plan models for each period
    ry = y + len(TRACKS) * (rh + 6)
    out.append(label("coins", "Revenue", ry, 48))
    for i, (_, _, rev, _) in enumerate(PERIODS):
        out.append(at(col_x(i), ry, round(CW), f'<div style="height:48px;border-radius:12px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;padding:0 16px">'
                                              f'<p style="font-size:15px;line-height:1.3;color:{NAVY};font-weight:600">{rev}</p></div>'))
    # what has to be secured in each period
    ry += 58
    th = 312
    out.append(label("list-checks", "To secure in this period", ry, 60))
    for i, (_, _, _, items) in enumerate(PERIODS):
        last = i == len(PERIODS) - 1
        fg, rule = ("#fff", RULE_DARK) if last else (NAVY, LINE)
        rows = "".join(f'<div style="display:flex;gap:10px;align-items:flex-start;padding:7px 0;{"" if k == 0 else f"border-top:1px solid {rule};"}">'
                       f'<span style="flex:none;margin-top:3px">{ic("circle", 15, PALE if last else SEA, 2)}</span>'
                       f'<p style="font-size:15px;line-height:1.36;color:{fg}">{t}</p></div>' for k, t in enumerate(items))
        out.append(at(col_x(i), ry, round(CW), f'<div class="card{" dark" if last else ""}" style="height:{th}px;padding:8px 16px;border-width:2px;'
                                              f'{"" if last else f"border-color:{SEA};"}">{rows}</div>'))
    # and after the decision
    ry += th + 10
    out.append(at(X0, ry, 1680, f'<div style="height:50px;border-radius:12px;background:#fff;border:1px solid {CARD_LINE};display:flex;align-items:center;gap:14px;padding:0 20px">'
                                f'{ic("arrow-right", 20, SEA, 2.2)}<span style="font-size:16px;color:{NAVY}"><b style="font-weight:600">{AFTER[0]}:</b> {AFTER[1]}</span></div>'))
    return "".join(out)


SLIDES = [(f"""
{title("Timeline: from launch to the 2030 customs decision")}
{timeline()}
""", "The business plan: its steps, roadmap, pricing and modelled revenue (research/models/kuwait-financials/plan.py).", None)]


if __name__ == "__main__":
    with open(os.path.join(P.HERE, "timeline.html"), "w", encoding="utf-8") as f:
        f.write(P.html(SLIDES, "Sila timeline"))
    print("pages", len(SLIDES))
