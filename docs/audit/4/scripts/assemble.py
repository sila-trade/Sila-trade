#!/usr/bin/env python3
"""Audit 4 assembly: reads the auditors' and the verifier's files, writes REGISTER.csv, FINDINGS.md, BACKLOG.md,
RECHECK.csv (verdicts) and REPORT.html. The lead's hand decisions live in lead.json beside this script."""
import base64, csv, html, io, json, os, re, sys
from collections import Counter, defaultdict
from PIL import Image

A4 = "/home/user/audit4/docs/audit/4"
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = json.load(open(f"{HERE}/lead.json"))
AGENTS = ["RL", "FD", "PS"]
SEV = ["Critical", "High", "Medium", "Low"]
SECTIONS = ["What was claimed done since the third audit, and holds", "What regressed, or was fixed at an example",
            "Goods, origins and permits", "Documents and reading", "The declaration and duty", "The file's flow and roles",
            "Agencies and customs", "Banks and money, Sila's fee included", "E-mails and notices",
            "Screens, proved and not", "Server, data and security", "The release and deploy system", "The packs"]


def read(p):
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def plain(s):
    s = re.sub(r"\s*—\s*", ": ", s or "")
    return s.replace(" – ", " to ").replace("–", " to ")


def cards_of(agent):
    text = read(f"{A4}/agents/{agent}.md")
    out = []
    for m in re.finditer(rf"^### ({agent}-\d+)\s+(.+?)$(.*?)(?=^### |^## |\Z)", text, re.M | re.S):
        card = {"_agent": agent, "_heading": m.group(2).strip()}
        for row in re.finditer(r"^\|\s*\*\*(.+?)\*\*\s*\|\s?(.*?)\s*\|\s*$", m.group(3), re.M):
            card[row.group(1).strip()] = row.group(2).strip()
        card.setdefault("ID", m.group(1))
        card.setdefault("Title", m.group(2).strip())
        out.append(card)
    return out


def table_rows(text, header_re):
    m = re.search(header_re, text, re.M | re.I)
    if not m:
        return []
    rows = []
    for line in text[m.end():].splitlines()[1:]:
        if not line.startswith("|"):
            if rows:
                break
            continue
        if re.match(r"^\|[-:| ]+\|$", line):
            continue
        rows.append([c.strip() for c in line.strip().strip("|").split("|")])
    return rows


cards = [c for a in AGENTS for c in cards_of(a)]
for c in cards:
    for k, v in LEAD.get("card_edits", {}).get(c["ID"], {}).items():
        c[k] = v
# the verifier: "| id | verdict | what changed |"
vf_text = read(f"{A4}/agents/VF.md")
verdict = {}
for r in table_rows(vf_text, r"^\|\s*id\s*\|\s*verdict\s*\|"):
    if re.match(r"^(RL|FD|PS)-\d+$", r[0].strip("* ")):
        verdict[r[0].strip("* ")] = {"verdict": r[1].strip("* ").lower(), "changed": r[2] if len(r) > 2 else ""}
for cid, v in LEAD.get("vf_overrides", {}).items():
    verdict.setdefault(cid, {}).update(v)
for c in cards:
    v = verdict.get(c["ID"], {})
    c["_verdict"] = v.get("verdict", "not verified")
    c["_changed"] = v.get("changed", "")
    for k, val in v.get("fields", {}).items():
        c[k] = val
dropped = [c for c in cards if c["_verdict"].startswith("refuted") or c["ID"] in LEAD.get("drop", {})]
cards = [c for c in cards if c not in dropped]
merged = LEAD.get("merge", {})   # card id -> the card it is merged into (one cause, one card)
for c in cards:
    c["_merged_into"] = merged.get(c["ID"])
    c["_sec"] = LEAD["section_of"].get(c["ID"]) or 0
    c["Severity"] = (c.get("Severity", "Low").split() or ["Low"])[0].strip("*").capitalize()
missing_sec = [c["ID"] for c in cards if not c["_sec"]]
if missing_sec:
    sys.exit("no section for: " + ", ".join(missing_sec))
live = [c for c in cards if not c["_merged_into"]]
ORDER = LEAD["fix_order"]
key = lambda c: (ORDER.index(c["ID"]) if c["ID"] in ORDER else 999, SEV.index(c["Severity"]))
cards.sort(key=key)
live.sort(key=key)

# ---- the re-check -----------------------------------------------------------------------------------------------
base = list(csv.DictReader(open(f"{A4}/RECHECK.csv", encoding="utf-8")))
mine = {}
for a in AGENTS:
    p = f"{A4}/agents/recheck-{a}.csv"
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding="utf-8")):
            mine[r["id"]] = r
vfr = {}
p = f"{A4}/agents/recheck-VF.csv"
if os.path.exists(p):
    for r in csv.DictReader(open(p, encoding="utf-8")):
        vfr[r["id"]] = r
for r in base:
    m = mine.get(r["id"], {})
    r["verdict"] = (m.get("verdict") or "not checked").strip()
    r["why"] = m.get("why", "")
    r["checked_by"] = m.get("checked_by", "") or (r["area"] if m else "")
    v = vfr.get(r["id"])
    r["verifier"] = (v.get("vf_verdict", "") + (": " + v.get("note", "") if v.get("note") else "")) if v else ""
    if v and v.get("vf_verdict", "").startswith("not held"):
        r["verdict"] = "does not hold"
    if v and v.get("vf_verdict", "").startswith("held") and r["verdict"] != "holds":
        r["verdict"] = "holds"
    for k, val in LEAD.get("recheck_edits", {}).get(r["id"], {}).items():
        r[k] = val
with open(f"{A4}/RECHECK.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["id", "source", "claim", "commit", "rule", "area", "verdict", "why", "checked_by", "verifier"])
    w.writeheader()
    w.writerows({k: r.get(k, "") for k in w.fieldnames} for r in base)
held = [r for r in base if r["verdict"].startswith("holds")]
not_held = [r for r in base if r["verdict"].startswith("does not")]
unchecked = [r for r in base if not (r in held or r in not_held)]

# ---- the proof walk ---------------------------------------------------------------------------------------------
proof = []
for a in AGENTS:
    p = f"{A4}/proof-{a}.csv"
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding="utf-8")):
            r["_agent"] = a
            proof.append(r)
def ok(s):
    """walked on a stand and passed (not a release run's proof, not a server test, not a rule read)"""
    s = (s or "").strip().lower()
    return s.startswith(("pass", "walked: pass")) and "server test" not in s and "not walked" not in s
proof_pass = [r for r in proof if ok(r.get("result"))]
proof_phone = [r for r in proof_pass if ok(r.get("phone")) or (r.get("phone") or "").strip().lower().startswith("yes")]
proof_ar = [r for r in proof_pass if ok(r.get("arabic"))]

# ---- the register -----------------------------------------------------------------------------------------------
def files_of(c):
    return "; ".join(re.findall(r"`([^`]+?:\d[\d,\-: ]*)`", c.get("For the developer", ""))) or c.get("For the developer", "")


def repro_of(c):
    m = re.search(r"docs/audit/4/repro/[A-Z]+/[\w.\-]+", c.get("How checked", "") + " " + c.get("The guard", ""))
    return m.group(0) if m else ""


with open(f"{A4}/REGISTER.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["id", "reopens", "severity", "section", "title", "where", "rule", "files", "basis", "confidence", "verdict", "fix", "guard", "repro"])
    for c in cards:
        vd = c["_verdict"] + (f" ({c['_changed']})" if c["_changed"] and c["_verdict"].startswith("corrected") else "")
        if c["_merged_into"]:
            vd += f"; merged into {c['_merged_into']} (one cause)"
        w.writerow([c["ID"], c.get("Reopens", ""), c["Severity"], SECTIONS[c["_sec"] - 1], plain(c.get("Title", "")),
                    plain(c.get("Where", "")), plain(c.get("The rule beneath it", "")), files_of(c), plain(c.get("Basis", "")),
                    plain(c.get("Confidence", "")), vd, plain(c.get("The fix", "")), plain(c.get("The guard", "")), repro_of(c)])

# ---- FINDINGS.md ------------------------------------------------------------------------------------------------
fd = ["# The fourth audit: findings for the developers", "",
      f"Audited commit `{LEAD['commit']}` (`sila-redesign`, {LEAD['date']}). In the order to fix them. Each is fixed at its "
      "rule; the guard, where one is named, holds the rule over every case (the owner, 11 December: no test of one "
      "example). Reproductions are in `docs/audit/4/repro/`, outside every suite.", ""]
for i, c in enumerate(cards, 1):
    fd += [f"## {i}. {c['ID']} ({c['Severity']}) {plain(c.get('Title', ''))}", ""]
    if c["_merged_into"]:
        fd += [f"Same cause as **{c['_merged_into']}**: fixed with it.", ""]
    fd += [f"- **Verifier:** {c['_verdict']}" + (f": {plain(c['_changed'])}" if c["_changed"] else ""),
           f"- **Reopens:** {plain(c.get('Reopens', ''))}",
           f"- **Steps to reproduce:** {plain(c.get('Where', ''))}. {plain(c.get('How checked', ''))}",
           f"- **What's wrong:** {plain(c.get(chr(87) + 'hat' + chr(39) + 's wrong', ''))}",
           f"- **The rule beneath it:** {plain(c.get('The rule beneath it', ''))}",
           f"- **Where in the code:** {plain(c.get('For the developer', ''))}",
           f"- **The fix:** {plain(c.get('The fix', ''))}",
           f"- **The guard:** {plain(c.get('The guard', ''))}", ""]
open(f"{A4}/FINDINGS.md", "w", encoding="utf-8").write("\n".join(fd))

# ---- BACKLOG.md -------------------------------------------------------------------------------------------------
bl = ["# The backlog: everything still open, in order", "",
      f"Made by the fourth audit ({LEAD['date']}, audited commit `{LEAD['commit']}`). It replaces `docs/audit/3/BACKLOG.md`. "
      "It merges what that backlog still holds open, `docs/build/PRODUCT-ROADMAP.md`'s open items and the fourth audit's "
      "cards (`docs/audit/4/REGISTER.csv`).", "",
      "Order: by severity, then the trade flow before the agency desks, then what unblocks the most. Size: S (a day or "
      "less), M (a few days), L (a week or more).", ""]
listed = set()
for i, it in enumerate(LEAD["backlog"], 1):
    listed.update(it["ids"])
    bl += [f"{i}. **{plain(it['what'])}** ({it['severity']}, {it['size']})  ",
           f"   IDs: {', '.join(it['ids'])}.  ",
           f"   The rule: {plain(it.get('rule', 'see the card'))}.  ",
           f"   Waits on: {plain(it.get('waits', 'nothing'))}.", ""]
miss = [c["ID"] for c in live if c["ID"] not in listed]
if miss:
    sys.exit("backlog misses: " + ", ".join(miss))
open(f"{A4}/BACKLOG.md", "w", encoding="utf-8").write("\n".join(bl))

# ---- REPORT.html ------------------------------------------------------------------------------------------------
def img(path, width=1100):
    im = Image.open(path).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "JPEG", quality=72, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


def e(s):
    return html.escape(plain(s or ""))


def md(s):
    s = e(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)


sev_n = Counter(c["Severity"] for c in live)
by_sec = defaultdict(Counter)
for c in live:
    by_sec[c["_sec"]][c["Severity"]] += 1
css = read(f"{HERE}/report.css")
js = """const q=document.getElementById('q'),fs=document.getElementById('fsec'),fv=document.getElementById('fsev');
function run(){const t=q.value.toLowerCase(),s=fs.value,v=fv.value;
document.querySelectorAll('[data-sec]').forEach(el=>{const ok=(!s||el.dataset.sec===s)&&(!v||el.dataset.sev===v||el.dataset.sev==='')&&(!t||el.textContent.toLowerCase().includes(t));el.classList.toggle('hide',!ok)});}
[q,fs,fv].forEach(x=>x.addEventListener('input',run));"""
H = [f"<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
     f"<title>Sila: the fourth audit ({e(LEAD['date'])})</title><style>{css}</style></head><body><main>"]
H.append(f"<h1>Sila: the fourth audit</h1><p class='muted'>Version audited: branch <code>sila-redesign</code>, commit "
         f"<code>{e(LEAD['commit'])}</code> ({e(LEAD['commit_note'])}). Audit date: {e(LEAD['date'])}.</p>")
H.append("<div class='kpis'>" + "".join(f"<div class='kpi'><span class='sev {s}'>{s}</span><b>{sev_n.get(s, 0)}</b>problems</div>" for s in SEV)
         + f"<div class='kpi'><b>{len(base)}</b>claims re-checked</div><div class='kpi'><b>{len(held)}</b>held</div>"
         + f"<div class='kpi'><b>{len(not_held)}</b>did not hold</div><div class='kpi'><b>{len(unchecked)}</b>could not be checked</div>"
         + f"<div class='kpi'><b>{len(proof_pass)}</b>capabilities newly proved on screen</div><div class='kpi'><b>{len(proof_phone)}</b>of them at phone width</div></div>")
H.append(f"<div class='box'><b>Left out.</b> {md(LEAD['left_out'])}</div>")
H.append("<h2 id='short'>In short</h2><div class='box'>" + "".join(f"<p>{md(p)}</p>" for p in LEAD["in_short"]) + "</div>")
H.append("<h3>What works</h3><ul>" + "".join(f"<li>{md(p)}</li>" for p in LEAD["what_works"]) + "</ul>")
H.append("<h2 id='sev'>The severities</h2><table><tr><th>Severity</th><th>What it means for a company</th></tr>"
         + "".join(f"<tr><td><span class='sev {s}'>{s}</span></td><td>{e(LEAD['severity_meaning'][s])}</td></tr>" for s in SEV) + "</table>")
H.append("<h3>Sections by severity</h3><table><tr><th>Section</th>" + "".join(f"<th>{s}</th>" for s in SEV) + "<th>All</th></tr>"
         + "".join(f"<tr><td>{i}. {e(SECTIONS[i - 1])}</td>" + "".join(f"<td>{by_sec[i].get(s, '') or ''}</td>" for s in SEV)
                   + f"<td>{sum(by_sec[i].values()) or ''}</td></tr>" for i in range(2, 14)) + "</table>")
alltext = " ".join(" ".join(str(v) for v in c.values()) for c in cards) + " " + " ".join(LEAD["in_short"])
gl = [(t, d) for t, d in LEAD["glossary"] if re.search(re.escape(t.split(" (")[0]), alltext, re.I)]
H.append("<h2 id='glossary'>Glossary</h2><table><tr><th>Term</th><th>Meaning</th></tr>" + "".join(f"<tr><td><b>{e(t)}</b></td><td>{e(d)}</td></tr>" for t, d in sorted(gl, key=lambda x: x[0].lower())) + "</table>")
H.append("<h2 id='first'>What to fix first</h2><ol>" + "".join(
    f"<li><a href='#{c['ID']}'>{c['ID']}</a> <span class='sev {c['Severity']}'>{c['Severity']}</span> {e(LEAD['first'].get(c['ID'], [c.get('Title', ''), ''])[0])} "
    f"<span class='muted'>Threatens: {e(LEAD['first'].get(c['ID'], ['', c.get('What it threatens', '')])[1])} The rule: {md(LEAD['first'].get(c['ID'], ['', '', c.get('The rule beneath it', '')])[2] if len(LEAD['first'].get(c['ID'], [])) > 2 else c.get('The rule beneath it', ''))}</span></li>"
    for c in live) + "</ol>")
H.append(f"<p class='muted'>Everything still open, ordered: <code>docs/audit/4/BACKLOG.md</code> ({len(LEAD['backlog'])} items).</p>")
H.append("<h2 id='tables'>Tables</h2>")
for name, k in [("By document", "document"), ("By declaration box", "box"), ("By agency", "agency"), ("By party", "party"), ("For the release system", "release")]:
    rows = defaultdict(list)
    for c in live:
        for v in LEAD["tags"].get(c["ID"], {}).get(k, []):
            rows[v].append(c)
    H.append(f"<h3>{name}</h3>")
    if not rows:
        H.append("<p class='muted'>No problem touches one.</p>")
        continue
    H.append("<table><tr><th>" + name.split(' ', 1)[1].replace('the ', '').capitalize() + "</th><th>Problems</th></tr>" + "".join(
        f"<tr><td>{e(kk)}</td><td>" + ", ".join(f"<a href='#{c['ID']}'>{c['ID']}</a> <span class='sev {c['Severity']}'>{c['Severity']}</span>" for c in v) + "</td></tr>"
        for kk, v in sorted(rows.items())) + "</table>")
H.append("<div id='filters'><input id='q' placeholder='Search the report' aria-label='Search the report'>"
         "<select id='fsec' aria-label='Section'><option value=''>Every section</option>" + "".join(f"<option value='{i}'>{i}. {e(s)}</option>" for i, s in enumerate(SECTIONS, 1)) + "</select>"
         "<select id='fsev' aria-label='Severity'><option value=''>Every severity</option>" + "".join(f"<option>{s}</option>" for s in SEV) + "</select></div>")
def shown(r):
    return ("3:" if r["source"].startswith("3/REGISTER") else "") + r["id"]


H.append("<h2 id='list'>The full list by section</h2>")
H.append(f"<section data-sec='1' data-sev=''><h3>1. {e(SECTIONS[0])}</h3><p>{md(LEAD['held_text'])}</p>"
         "<details><summary>Every claim re-checked</summary><table><tr><th>ID</th><th>Claim</th><th>By</th><th>Result</th><th>Why</th><th>Verifier</th></tr>"
         + "".join(f"<tr><td>{e(shown(r))}</td><td>{e(r['claim'])}</td><td>{e(r['checked_by'])}</td><td>{e(r['verdict'])}</td><td>{md(r['why'])}</td><td>{e(r['verifier'])}</td></tr>" for r in base)
         + "</table></details>"
         "<details><summary>Every capability walked on screen</summary><table><tr><th>Capability</th><th>Party</th><th>Screen</th><th>English</th><th>Arabic</th><th>Phone</th><th>Result</th><th>Note</th></tr>"
         + "".join(f"<tr><td>{e(r.get('capability'))}</td><td>{e(r.get('party'))}</td><td><code>{e(r.get('screen_path'))}</code></td><td>{e(r.get('english'))}</td><td>{e(r.get('arabic'))}</td><td>{e(r.get('phone'))}</td><td>{e(r.get('result'))}</td><td>{e(r.get('note'))}</td></tr>" for r in proof)
         + "</table></details></section>")
H.append(f"<section data-sec='2' data-sev=''><h3>2. {e(SECTIONS[1])}</h3><p>{len(not_held)} claims do not hold at their rule. Each is carried by the card that names it under Reopens (an id written 3:XX-NN is the third audit's own finding).</p>"
         "<table><tr><th>Claim</th><th>What was claimed</th><th>Why it does not hold</th><th>Card</th></tr>"
         + "".join(f"<tr><td>{e(shown(r))}</td><td>{e(r['claim'])}</td><td>{md(r['why'][:400])}</td><td>"
                   + ", ".join(f"<a href='#{c['ID']}'>{c['ID']}</a>" for c in cards if re.search(r'(?<![\w-])' + re.escape(r['id']) + r'(?![\w-])', c.get('Reopens', '')))
                   + "</td></tr>" for r in not_held) + "</table></section>")
for i in range(3, 14):
    cs = [c for c in cards if c["_sec"] == i]
    H.append(f"<h3 data-sec='{i}' data-sev=''>{i}. {e(SECTIONS[i - 1])}</h3>")
    if not cs:
        H.append(f"<p class='muted' data-sec='{i}' data-sev=''>{e(LEAD['empty_sections'].get(str(i), 'No problem found in this audit.'))}</p>")
    else:
        H.append("<table>" + "".join(f"<tr data-sec='{i}' data-sev='{c['Severity']}'><td><a href='#{c['ID']}'>{c['ID']}</a></td><td><span class='sev {c['Severity']}'>{c['Severity']}</span></td><td>{e(c.get('Title', ''))}"
                                     + (f" <span class='muted'>(same cause as {e(c['_merged_into'])})</span>" if c["_merged_into"] else "") + "</td></tr>" for c in cs) + "</table>")
    for note in LEAD.get("good_notes", {}).get(str(i), []):
        H.append(f"<p class='good' data-sec='{i}' data-sev=''>Holds: {md(note)}</p>")
H.append("<h2 id='cards'>The cards</h2>")
SHOW = ["Reopens", "Where", "What it's about", "What's wrong", "The rule beneath it", "What it threatens", "How it should be", "Basis", "Confidence"]
DEV = ["The fix", "The guard", "How checked", "For the developer"]
for c in cards:
    H.append(f"<article class='card' id='{c['ID']}' data-sec='{c['_sec']}' data-sev='{c['Severity']}'><h3>{c['ID']} <span class='sev {c['Severity']}'>{c['Severity']}</span> {e(c.get('Title', ''))}</h3>"
             f"<p class='muted'>Section {c['_sec']}. {e(SECTIONS[c['_sec'] - 1])} · found by {c['_agent']} · verifier: {e(c['_verdict'])}" + (f" ({e(c['_changed'])})" if c["_changed"] else "") + "</p>")
    if c["_merged_into"]:
        H.append(f"<p><b>Same cause as <a href='#{e(c['_merged_into'])}'>{e(c['_merged_into'])}</a>:</b> fixed with it.</p>")
    H.append("<dl>" + "".join(f"<dt>{e(k)}</dt><dd>{md(c.get(k, ''))}</dd>" for k in SHOW if c.get(k)) + "</dl>")
    shots = LEAD.get("shots", {}).get(c["ID"], [])
    for sp in shots:
        full = f"{A4}/shots/{sp}"
        if os.path.exists(full):
            H.append(f"<figure><img alt='{e(c['ID'])}: {e(sp)}' src='{img(full)}'><figcaption class='muted'>{e(LEAD.get('shot_caption', {}).get(sp, sp))}</figcaption></figure>")
    if not shots:
        H.append(f"<p class='muted'>No screenshot: {e(LEAD.get('no_shot', {}).get(c['ID'], 'it does not show on a screen'))}.</p>")
    H.append("<details><summary>For the developer</summary><dl>" + "".join(f"<dt>{e(k)}</dt><dd>{md(c.get(k, ''))}</dd>" for k in DEV if c.get(k)) + "</dl></details></article>")
H.append(f"<script>{js}</script></main></body></html>")
out = "\n".join(H)
assert "—" not in out, "an em dash left in the report"
open(f"{A4}/REPORT.html", "w", encoding="utf-8").write(out)
print(f"cards {len(cards)} (live {len(live)}: {dict(sev_n)}; dropped {[c['ID'] for c in dropped]}), recheck {len(base)}: held {len(held)}, "
      f"not held {len(not_held)}, unchecked {len(unchecked)}; proof {len(proof)} walked, {len(proof_pass)} pass, {len(proof_phone)} phone; report {len(out)//1024} KB")
