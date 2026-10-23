"""Sila's first twelve months as an action plan on one page, as the owner set it out (23 Oct 2026): each period on a
month scale, what we do in it and what has to be secured in it, so everyone sees what needs to be done.

    python3 build_timeline.py && NODE_PATH=$(npm root -g) DECK=timeline node render.js --previews
"""
import os

import build_plan as P
from build_plan import NAVY, BODY, MUTED, SEA, LINE, PALE, RULE_DARK, at, ic, title

# each period: its months (first, last), its name, its focus, what we do, and what has to be secured in it
PERIODS = [((1, 1), "Month 1", "Closed tests, for initial feedback",
            ["Closed tests with one friendly brokerage and one of its clients",
             "A customs official from our network reviews the documentation",
             "Company establishment",
             "Servers in Kuwait, for data hosting compliance"],
            ["The brokerage, its client and the customs official taking part",
             "Their feedback, written down",
             "The company established",
             "Data hosted in Kuwait, compliant"]),
           ((2, 2), "Month 2", "Roll-out and official talks",
            ["Roll out to more brokerages",
             "Speak to customs officially about access for all of customs",
             "Speak to local banks that do trade finance about joining, to serve their clients",
             "Speak to the government agencies about their access",
             "Establish which government contracts we can take, and who gives them out"],
            ["More brokerages working on Sila",
             "Customs&#39; answer on access for all of customs",
             "Banks ready to join",
             "The agencies&#39; access agreed",
             "The list of contracts we can take, and who gives out each"]),
           ((4, 5), "Months 4–5", "Direct declarations and government contracts",
            ["Initiate the dialogue on customs accepting declarations directly from Sila",
             "Initiate the dialogue on government contracts in multiple related fields",
             "Adapt the platform to user feedback"],
            ["Customs&#39; conditions for accepting declarations from Sila",
             "Talks under way with those who give out the contracts",
             "The platform changed on the feedback"]),
           ((8, 9), "Months 8–9", "Sila declares",
            ["Start filing declarations ourselves, taking them from the brokerages",
             "Start work on government contracts"],
            ["Customs&#39; approval to file declarations directly",
             "The first declarations filed by Sila",
             "The first government contracts signed"]),
           ((9, 12), "Months 9–12", "The new customs system",
            ["Initiate the dialogue about Sila becoming the new customs system"],
            ["The dialogue with customs opened",
             "Sila&#39;s proposal for the customs system in customs&#39; hands"])]

THEN = "Then, 2028–29: half of all declarations filed through Sila."

X0, W, GAP = 120, 1680, 14
CW = (W - GAP * (len(PERIODS) - 1)) / len(PERIODS)


def scale(y=166):
    """the twelve months, each period's span marked on them (a period that overlaps the one before takes the next lane)"""
    mw = W / 12
    out = [at(X0, y, W, "".join(f'<div style="position:absolute;left:{i * mw:.1f}px;width:{mw:.1f}px;text-align:center;font-size:14px;color:{MUTED}">Month {i + 1}</div>'
                                  for i in range(12)))]
    out.append(f'<div style="position:absolute;left:{X0}px;top:{y + 26}px;width:{W}px;height:2px;background:{LINE}"></div>')
    lanes = {0: [], 1: []}
    for k, ((a, b), name, *_rest) in enumerate(PERIODS):
        lane = 1 if any(a <= e and s <= b for (s, e) in lanes[0]) else 0
        lanes[lane].append((a, b))
        last = k == len(PERIODS) - 1
        out.append(at(round(X0 + (a - 1) * mw + 4), y + 36 + lane * 30, round((b - a + 1) * mw - 8),
                      f'<div style="height:24px;border-radius:12px;background:{NAVY if last else SEA};color:#fff;font-size:13px;font-weight:600;'
                      f'display:flex;align-items:center;justify-content:center">{name}</div>'))
    return "".join(out)


def card(k, period):
    _, name, focus, do, secure = period
    last = k == len(PERIODS) - 1
    fg, sub, rule, lab, tick = ("#fff", "#dbe7f6", RULE_DARK, PALE, PALE) if last else (NAVY, BODY, LINE, MUTED, SEA)
    item = lambda t: (f'<div style="display:flex;gap:9px;align-items:flex-start;margin-top:8px"><span style="flex:none;width:6px;height:6px;border-radius:50%;'
                      f'background:{tick};margin-top:8px"></span><p style="font-size:15px;line-height:1.38;color:{sub}">{t}</p></div>')
    check = lambda t: (f'<div style="display:flex;gap:9px;align-items:flex-start;margin-top:8px"><span style="flex:none;margin-top:2px">{ic("circle", 15, tick, 2)}</span>'
                       f'<p style="font-size:15px;line-height:1.38;color:{fg};font-weight:500">{t}</p></div>')
    return (f'<div class="card{" dark" if last else ""}" style="height:720px;padding:22px 20px;display:flex;flex-direction:column">'
            f'<div style="font-size:24px;font-weight:600;color:{fg}">{name}</div>'
            f'<div style="font-size:15.5px;line-height:1.35;color:{PALE if last else SEA};font-weight:600;margin-top:4px">{focus}</div>'
            f'<div style="margin-top:16px;padding-top:12px;border-top:1px solid {rule}"><div style="font-size:13.5px;font-weight:600;color:{lab}">What we do</div>'
            f'{"".join(item(t) for t in do)}</div>'
            f'<div style="margin-top:auto;padding-top:12px;border-top:1px solid {rule}"><div style="font-size:13.5px;font-weight:600;color:{lab}">To secure</div>'
            f'{"".join(check(t) for t in secure)}</div></div>')


def plan():
    out = [scale()]
    for k, p in enumerate(PERIODS):
        out.append(at(round(X0 + k * (CW + GAP)), 262, round(CW), card(k, p)))
    out.append(at(X0, 994, W, f'<div style="font-size:16px;color:{NAVY}"><b style="font-weight:600">{THEN}</b></div>'))
    return "".join(out)


SLIDES = [(f"""
{title("Action plan: the first twelve months")}
{plan()}
""", "", None)]


if __name__ == "__main__":
    with open(os.path.join(P.HERE, "timeline.html"), "w", encoding="utf-8") as f:
        f.write(P.html(SLIDES, "Sila action plan"))
    print("pages", len(SLIDES))
