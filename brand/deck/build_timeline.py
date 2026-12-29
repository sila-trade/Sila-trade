"""Sila's action plan to 2030 on one page, as the owner set it out (23 Oct 2026): the first twelve months, then year by
year to 2030, each period with what we do in it and what has to be secured in it, so everyone sees what needs to be
done; each year with its projected revenue. The page is taller than a slide; render.js prints it at its own height.

The revenue is the "The action plan" case of research/models/kuwait-financials/plan.py: Sila mandatory for imports by
month 12, so the KD 10 filing fee in full from 2028; half of all declarations from 2028, at today's lowest broker fees;
the customs system's maintenance and support from 2030 at the plan's KD 5m a year; the build, under its own contract,
not included.

    python3 build_timeline.py && NODE_PATH=$(npm root -g) DECK=timeline node render.js --previews

In Arabic (timeline_ar.py has every text), the page mirrored:

    DECK_LANG=ar python3 build_timeline.py && NODE_PATH=$(npm root -g) DECK=timeline-ar node render.js --previews
"""
import os

import build_plan as P
from build_plan import NAVY, BODY, MUTED, SEA, LINE, PALE, RULE_DARK, at, ic, title

# each period of the first twelve months: its name, its focus, what we do, and what has to be secured in it
MONTHS = [("Month 1", "Closed tests, for initial feedback",
           ["Closed tests with one friendly brokerage and one of its clients",
            "A customs official from our network reviews the documentation",
            "Company establishment",
            "Servers in Kuwait, for data hosting compliance"],
           ["The brokerage, its client and the customs official taking part",
            "Their feedback, written down",
            "The company established",
            "Kuwait hosting agreed before government or bank data"]),
          ("Month 2", "Roll-out and official talks",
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
          ("Months 4–5", "Direct declarations and government contracts",
           ["Initiate the dialogue on customs accepting declarations directly from Sila",
            "Initiate the dialogue on government contracts in multiple related fields",
            "Adapt the platform to user feedback"],
           ["Customs&#39; conditions for accepting declarations from Sila",
            "Talks under way with those who give out the contracts",
            "The platform changed on the feedback"]),
          ("Months 8–9", "Sila declares; the mandatory pre-arrival system",
           ["Start filing declarations ourselves, taking them from the brokerages",
            "Start work on government contracts",
            "Initiate the discussion about Sila becoming the mandatory pre-arrival system"],
           ["Customs&#39; approval to file declarations directly",
            "The first declarations filed by Sila",
            "The first government contracts signed",
            "Customs&#39; support for making Sila mandatory"]),
          ("Months 9–12", "Mandatory for imports; the new customs system",
           ["By month 12, Sila becomes mandatory for imports into Kuwait",
            "Initiate the dialogue about Sila becoming the new customs system"],
           ["The customs instruction making Sila mandatory for every import",
            "Every importer, broker and supplier able to file through Sila",
            "The dialogue on the customs system opened",
            "Sila&#39;s proposal for the customs system in customs&#39; hands"])]

# then year by year: each year, its focus, what we do, its projected revenue (KD m, plan.py "The action plan") and what
# has to be secured in it
YEARS = [("2028", "Half of all declarations",
          ["File half of all declarations",
           "Run every import&#39;s mandatory pre-arrival filing",
           "Negotiate the contract for the new customs system",
           "Deliver the government contracts won, and bid for more in related fields",
           "Bring every government agency and the trade-finance banks onto Sila"],
          [("Filing fee", "3.74"), ("Declarations", "6.54")], "10.3",
          ["Half of all declarations filed through Sila",
           "The contract to build the new customs system",
           "Each government contract delivered, as the reference for the next"]),
         ("2029", "Building the new customs system",
          ["Build the new customs system under its contract",
           "Keep every import&#39;s pre-arrival filing and half of all declarations",
           "Government contracts in multiple related fields"],
          [("Filing fee", "4.06"), ("Declarations", "6.74"), ("Customs system build", "by its contract")], "10.8",
          ["The new customs system built and accepted by customs",
           "The handover from the current system planned, with no gap in service"]),
         ("2030", "The new customs system in service",
          ["Hand over from the current customs system as its contract ends",
           "Maintain and support the new customs system under its contract",
           "Continue operating as the mandatory pre-arrival system"],
          [("Filing fee", "4.18"), ("Declarations", "6.94"), ("Customs system maintenance and support", "5.00")], "16.1",
          ["The maintenance and support contract for the new system",
           "Sila&#39;s operation as the pre-arrival system continued"])]

PAGE_H = 1610
X0, W, GAP = 120, 1680, 14
SOURCE = ("Revenue projected with the business plan&#39;s model: a KD 10 filing fee on every import, paid by the foreign exporter, "
          "in full from 2028; Sila&#39;s declarations at KD 30 by sea and KD 15 otherwise; maintenance and support at KD 5m a year; "
          "the customs system build is priced by its contract and not included.")


def card(name, focus, do, secure, h, revenue=None, total=None, last=False):
    fg, sub, rule, lab, tick = ("#fff", "#dbe7f6", RULE_DARK, PALE, PALE) if last else (NAVY, BODY, LINE, MUTED, SEA)
    item = lambda t: (f'<div style="display:flex;gap:9px;align-items:flex-start;margin-top:8px"><span style="flex:none;width:6px;height:6px;border-radius:50%;'
                      f'background:{tick};margin-top:8px"></span><p style="font-size:15px;line-height:1.38;color:{sub}">{t}</p></div>')
    check = lambda t: (f'<div style="display:flex;gap:9px;align-items:flex-start;margin-top:8px"><span style="flex:none;margin-top:2px">{ic("circle", 15, tick, 2)}</span>'
                       f'<p style="font-size:15px;line-height:1.38;color:{fg};font-weight:500">{t}</p></div>')
    section = lambda head, body, top="16px": (f'<div style="margin-top:{top};padding-top:12px;border-top:1px solid {rule}">'
                                              f'<div style="font-size:13.5px;font-weight:600;color:{lab}">{head}</div>{body}</div>')
    money = ""
    if revenue:
        rows = "".join(f'<div style="display:flex;justify-content:space-between;gap:12px;margin-top:6px;font-size:15px;color:{sub}">'
                       f'<span>{k}</span><span style="font-variant-numeric:tabular-nums">{"KD " + v + "m" if v[0].isdigit() else v}</span></div>' for k, v in revenue)
        rows += (f'<div style="display:flex;justify-content:space-between;gap:12px;margin-top:8px;padding-top:7px;border-top:1px solid {rule};'
                 f'font-size:16px;font-weight:600;color:{fg}"><span>Total</span><span style="font-variant-numeric:tabular-nums">KD {total}m</span></div>')
        money = section("Projected revenue", rows)
    return (f'<div class="card{" dark" if last else ""}" style="height:{h}px;padding:22px 20px;display:flex;flex-direction:column">'
            f'<div style="font-size:24px;font-weight:600;color:{fg}">{name}</div>'
            f'<div style="font-size:15.5px;line-height:1.35;color:{PALE if last else SEA};font-weight:600;margin-top:4px">{focus}</div>'
            + section("What we do", "".join(item(t) for t in do)) + money
            + section("To secure", "".join(check(t) for t in secure), "auto") + '</div>')


def heading(text, y):
    return at(X0, y, W, f'<div style="font-size:22px;font-weight:600;color:{NAVY}">{text}</div>')


def plan():
    out = [heading("The first twelve months", 152)]
    mw = (W - GAP * (len(MONTHS) - 1)) / len(MONTHS)
    for k, (name, focus, do, secure) in enumerate(MONTHS):
        out.append(at(round(X0 + k * (mw + GAP)), 194, round(mw), card(name, focus, do, secure, 640)))
    out.append(heading("Then year by year, to 2030", 862))
    yw = (W - GAP * (len(YEARS) - 1)) / len(YEARS)
    for k, (name, focus, do, revenue, total, secure) in enumerate(YEARS):
        out.append(at(round(X0 + k * (yw + GAP)), 904, round(yw), card(name, focus, do, secure, 600, revenue, total, last=k == len(YEARS) - 1)))
    return "".join(out)


SLIDES = [(f"""
{title("Action plan to 2030")}
{plan()}
""", SOURCE, None)]


if __name__ == "__main__":
    doc = P.html(SLIDES, "Sila action plan")
    # one page, taller than a slide
    for a, b in (("@page{size:1920px 1080px", f"@page{{size:1920px {PAGE_H}px"), ("width:1920px;height:1080px;overflow:hidden", f"width:1920px;height:{PAGE_H}px;overflow:hidden")):
        assert a in doc, a
        doc = doc.replace(a, b)
    if P.AR:
        import timeline_ar
        doc = P.arabic(doc, timeline_ar, "Sila action plan")
    with open(os.path.join(P.HERE, "timeline-ar.html" if P.AR else "timeline.html"), "w", encoding="utf-8") as f:
        f.write(doc)
    print("pages", len(SLIDES))
