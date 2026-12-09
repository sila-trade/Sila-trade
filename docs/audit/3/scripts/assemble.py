#!/usr/bin/env python3
"""Audit 3 assembly: reads the auditors' and verifier's files, writes REGISTER.csv, FINDINGS.md, BACKLOG.md,
CONSOLIDATED.csv (re-check columns) and REPORT.html. Hand decisions live in lead.json beside this script."""
import base64, csv, html, io, json, os, re, sys
from collections import Counter, defaultdict
from PIL import Image

ROOT = "/home/user/sila-audit3"
A3 = f"{ROOT}/docs/audit/3"
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = json.load(open(f"{HERE}/lead.json"))
AGENTS = ["RL", "FD", "PS"]
SEV = ["Critical", "High", "Medium", "Low"]
SECTIONS = ["What the earlier audits fixed and still holds", "What regressed", "Countries", "Goods and permits",
            "Documents", "The declaration", "The file's flow and roles", "Agencies and customs", "Banks and money",
            "Reading documents", "E-mails and notices", "Real shipments", "Reference data",
            "Server, data and security", "Plan and site", "Functions now tested"]
FIELDS = ["ID", "Reopens", "Severity", "Section", "Title", "Where", "What it's about", "What's wrong",
          "What it threatens", "How it should be", "The fix", "The test", "Basis", "How checked", "Confidence",
          "For the developer", "Screenshot"]


def read(p):
    return open(p, encoding="utf-8").read()


def plain(s):
    """No em or en dashes in anything the report says (the prompt's quality bar)."""
    s = re.sub(r"\s*—\s*", ": ", s)
    return s.replace(" – ", " to ").replace("–", " to ")


# ---- the cards -------------------------------------------------------------------------------------------------
def cards_of(agent):
    text = read(f"{A3}/agents/{agent}.md")
    out = []
    for m in re.finditer(rf"^### ({agent}-\d+) (.+?)$(.*?)(?=^### |^## |\Z)", text, re.M | re.S):
        card = {"_agent": agent, "_heading": m.group(2).strip()}
        for row in re.finditer(r"^\| \*\*(.+?)\*\* \| (.*) \|\s*$", m.group(3), re.M):
            card[row.group(1).strip()] = row.group(2).strip()
        out.append(card)
    return out


def table_rows(text, header_re):
    """Rows of the first Markdown table whose header matches, as lists of cells."""
    m = re.search(header_re, text, re.M)
    if not m:
        return []
    rows = []
    for line in text[m.end():].splitlines()[1:]:
        if not line.startswith("|"):
            if rows:
                break
            continue
        if re.match(r"^\|[-| ]+\|$", line):
            continue
        rows.append([c.strip() for c in line.strip().strip("|").split(" | ")])
    return rows


cards = [c for a in AGENTS for c in cards_of(a)]
for c in cards:
    for k, v in LEAD.get("card_edits", {}).get(c["ID"], {}).items():
        c[k] = v

# ---- the verifier's verdicts -----------------------------------------------------------------------------------
vf_text = read(f"{A3}/agents/VF.md") if os.path.exists(f"{A3}/agents/VF.md") else ""
verdict = {}
for r in table_rows(vf_text, r"^\| *id *\| *verdict"):
    if re.match(r"^(RL|FD|PS)-\d+$", r[0]):
        verdict[r[0]] = {"verdict": r[1].strip("* ").lower(), "changed": r[2] if len(r) > 2 else ""}
for cid, v in LEAD.get("vf_overrides", {}).items():   # VF's corrections applied by hand, its words binding
    verdict.setdefault(cid, {}).update(v)
for c in cards:
    v = verdict.get(c["ID"], {})
    c["_verdict"] = v.get("verdict", "not verified")
    c["_changed"] = v.get("changed", "")
    for k, val in v.get("fields", {}).items():
        c[k] = val
cards = [c for c in cards if not c["_verdict"].startswith("refuted")]
dups = LEAD.get("duplicates", {})          # card id -> the open finding it repeats
for c in cards:
    c["_dup"] = dups.get(c["ID"])
    c["_sec"] = LEAD["section_of"][c["ID"]]
    c["Severity"] = c["Severity"].split()[0].capitalize()
new_cards = [c for c in cards if not c["_dup"]]
ORDER = LEAD["fix_order"]
pass
cards.sort(key=lambda c: ORDER.index(c["ID"]) if c["ID"] in ORDER else 99)
new_cards.sort(key=lambda c: ORDER.index(c["ID"]) if c["ID"] in ORDER else 99)

# ---- the re-check tables ---------------------------------------------------------------------------------------
recheck = {}
for a in AGENTS:
    text = read(f"{A3}/agents/{a}.md")
    for r in table_rows(text, r"^\| id \| (verdict|holds / regressed) \|"):
        if len(r) >= 3 and re.match(r"^[A-Z0-9]+-[A-Z0-9-]+$", r[0]):
            recheck[r[0]] = {"agent": a, "verdict": r[1], "proof": r[2], "note": r[3] if len(r) > 3 else ""}
vf_rows = {}
for r in table_rows(vf_text, r"^\| *id *\| *agent *\| *proof"):
    if len(r) >= 6:
        vf_rows[r[0]] = {"ran": r[3], "asserts": r[4], "verdict": r[5]}

# ---- the functions ---------------------------------------------------------------------------------------------
functions = []
for a in AGENTS:
    text = read(f"{A3}/agents/{a}.md")
    m = re.search(r"^\| function \| party \|(.*)$", text, re.M)
    if not m:
        continue
    head = [h.strip() for h in ("function | party |" + m.group(1)).strip("|").split("|")]
    for r in table_rows(text, r"^\| function \| party \|"):
        if r and r[0].startswith("F"):
            d = dict(zip(head, r))
            functions.append({"id": r[0], "agent": a, "party": d.get("party", ""), "test": d.get("test (path)", d.get("test", "")),
                              "suite": d.get("suite it belongs in", ""), "result": d.get("result", "")})

# ---- the consolidation -----------------------------------------------------------------------------------------
cons = list(csv.DictReader(open("/tmp/audit3/lead/CONSOLIDATED.orig.csv", encoding="utf-8")))  # the lead's consolidation before the re-check
reopened = defaultdict(list)   # only what the verifier found regressed, linked to the card that carries it
for rid, v in vf_rows.items():
    m = re.match(r"regressed in part: card ((?:RL|FD|PS)-\d+)", v["verdict"])
    if m:
        reopened[rid].append(m.group(1))
for row in cons:
    rc = recheck.get(row["id"])
    vf = vf_rows.get(row["id"], {})
    vv = vf.get("verdict", "")
    if rc:
        row["recheck_by"] = rc["agent"]
        row["proof"] = rc["proof"] or row["proof"]
        if reopened.get(row["id"]):
            row["recheck"] = "regressed in part: " + ", ".join(reopened[row["id"]])
        elif vv.startswith("confirmed") or vv.startswith("holds"):
            row["recheck"] = "holds"          # the verifier's word is final (CR3-008: PS-02 refuted as W1-013)
        elif vv.startswith("not confirmed"):
            row["recheck"] = "not confirmed by the verifier"
        else:
            row["recheck"] = rc["verdict"]
    else:
        row["recheck"] = "not re-checked (not fixed)" if not row["status"].startswith("fixed") else "not re-checked"
        row["recheck_by"] = ""
    row["verified"] = vv
    if row["status"].startswith("fixed") and vv.startswith("not confirmed"):
        row["status"] = "not counted as fixed: its proof is a live step the verifier could not run; was " + row["status"]
    if row["status"].startswith("fixed") and reopened.get(row["id"]):
        row["status"] = row["status"] + "; regressed in part, see " + ", ".join(reopened[row["id"]])
with open(f"{A3}/CONSOLIDATED.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["id", "audit", "severity", "title", "status", "proof", "recheck", "recheck_by", "verified"])
    w.writeheader()
    w.writerows({k: r.get(k, "") for k in w.fieldnames} for r in cons)
fixed_rows = [r for r in cons if r["status"].startswith("fixed")]
rechecked = [r for r in cons if r["recheck_by"]]
regressed_rows = [r for r in cons if "regressed" in r["recheck"]]
held_rows = [r for r in cons if r["recheck"] == "holds"]
unconfirmed_rows = [r for r in cons if r["recheck"] == "not confirmed by the verifier"]

# ---- the register ----------------------------------------------------------------------------------------------
def files_of(c):
    return "; ".join(re.findall(r"`([^`]+?:\d[\d,\-: ]*)`", c.get("For the developer", ""))) or c.get("For the developer", "")


def proof_of(c):
    m = re.search(r"server/test/zz-audit/[A-Z]+/[\w.-]+\.test\.ts", c.get("The test", "") + " " + c.get("How checked", ""))
    return m.group(0) if m else f"server/test/zz-audit/{c['_agent']}/{c['ID']}.test.ts"


with open(f"{A3}/REGISTER.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["id", "reopens", "severity", "section", "title", "where", "files", "basis", "confidence", "verdict", "fix", "test", "proof_test"])
    for c in cards:
        vd = c["_verdict"] + (f" ({c['_changed']})" if c["_changed"] and c["_verdict"].startswith("corrected") else "")
        if c["_dup"]:
            vd += f"; repeats {c['_dup']} (still open): merged into it"
        w.writerow([c["ID"], c.get("Reopens", ""), c["Severity"], SECTIONS[c["_sec"] - 1], plain(c.get("Title", "")),
                    plain(c.get("Where", "")), files_of(c), plain(c.get("Basis", "")), c.get("Confidence", ""), vd,
                    plain(c.get("The fix", "")), plain(c.get("The test", "")), proof_of(c)])

# ---- FINDINGS.md (for the developers) --------------------------------------------------------------------------
fd = ["# Audit 3: findings for the developers", "",
      f"Audited commit `{LEAD['commit']}` (`sila-redesign`, {LEAD['date']}). In the order to fix them. Each finding's proof "
      "test fails on the audited commit for the reason given, and is kept out of CI (it runs only with `SILA_AUDIT=1`) "
      "until its fix lands; then move it into the suite its card names.", ""]
for i, c in enumerate(cards, 1):
    fd += [f"## {i}. {c['ID']} ({c['Severity']}) {plain(c.get('Title', ''))}", ""]
    if c["_dup"]:
        fd += [f"Repeats **{c['_dup']}**, still open: fix them together.", ""]
    fd += [f"- **Verifier:** {c['_verdict']}" + (f": {plain(c['_changed'])}" if c["_changed"] else ""),
           f"- **Reopens:** {c.get('Reopens', '')}",
           f"- **Steps to reproduce:** {plain(c.get('Where', ''))}. {plain(c.get('How checked', ''))}",
           f"- **What's wrong:** {plain(c.get(chr(87) + 'hat' + chr(39) + 's wrong', ''))}",
           f"- **Where in the code:** {plain(c.get('For the developer', ''))}",
           f"- **The fix:** {plain(c.get('The fix', ''))}",
           f"- **The test:** {plain(c.get('The test', ''))}",
           f"- **Proof test:** `{proof_of(c)}`", ""]
open(f"{A3}/FINDINGS.md", "w", encoding="utf-8").write("\n".join(fd))

# ---- BACKLOG.md ------------------------------------------------------------------------------------------------
bl = ["# The backlog: everything still open, in order", "",
      f"Made by the third audit ({LEAD['date']}, audited commit `{LEAD['commit']}`). It replaces `docs/audit/REMAINING.md` as "
      "the place to work from. It merges the open and waiting rows of `docs/audit/3/CONSOLIDATED.csv`, every step of "
      "`REMAINING.md` and the third audit's findings (`docs/audit/3/REGISTER.csv`).", "",
      "Order: by severity, then the trade flow before the agency desks, then what unblocks the most. Size: S (a day or "
      "less), M (a few days), L (a week or more).", ""]
cons_ids = {r["id"]: r for r in cons}
listed = set()
for i, it in enumerate(LEAD["backlog"], 1):
    ids = it["ids"]
    listed.update(ids)
    bl += [f"{i}. **{it['what']}** ({it['severity']}, {it['size']})  ",
           f"   IDs: {', '.join(ids)}.  ",
           f"   Waits on: {it.get('waits', 'nothing')}." + (f"  \n   Note: {it['note']}" if it.get("note") else ""), ""]
missing = [r["id"] for r in cons if (r["status"].startswith("open") or r["status"].startswith("waiting") or r["status"].startswith("not counted")) and r["id"] not in listed]
missing += [c["ID"] for c in cards if c["ID"] not in listed]
if missing:
    sys.exit("backlog misses: " + ", ".join(missing))
open(f"{A3}/BACKLOG.md", "w", encoding="utf-8").write("\n".join(bl))
BACKLOG_N = len(LEAD["backlog"])

# ---- REPORT.html -----------------------------------------------------------------------------------------------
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
    """The cards' light Markdown: code spans, bold."""
    s = e(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)


sev_n = Counter(c["Severity"] for c in new_cards)
by_sec = defaultdict(Counter)
for c in new_cards:
    by_sec[c["_sec"]][c["Severity"]] += 1
fn_pass = sum(1 for f in functions if f["result"].lower().startswith("pass"))
N_FUNCS = LEAD.get("functions_total", len(functions))

css = """
:root{--ink:#0f1c2e;--mut:#5b6b80;--line:#dbe4ee;--ice:#f4f8fc;--blue:#1d4ed8;--crit:#9f1239;--high:#c2410c;--med:#a16207;--low:#2563eb}
*{box-sizing:border-box}body{margin:0;font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:var(--ice)}
main{max-width:1060px;margin:0 auto;padding:32px 20px 80px}h1{font-size:28px;margin:0 0 6px;font-weight:600}
h2{font-size:21px;margin:42px 0 12px;font-weight:600;border-top:1px solid var(--line);padding-top:24px}h3{font-size:17px;margin:20px 0 8px;font-weight:600}
.box{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px 20px;margin:12px 0}
table{border-collapse:collapse;width:100%;background:#fff;font-size:14px}th,td{border:1px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top}
th{background:#eef3f9;font-weight:600}code{font:12.5px ui-monospace,Menlo,monospace;background:#eef3f9;padding:1px 4px;border-radius:4px;word-break:break-word}
.sev{display:inline-block;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:600;color:#fff}
.Critical{background:var(--crit)}.High{background:var(--high)}.Medium{background:var(--med)}.Low{background:var(--low)}
.muted{color:var(--mut)}.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.kpi{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px}.kpi b{display:block;font-size:24px}
#filters{position:sticky;top:0;background:var(--ice);padding:10px 0;z-index:5;display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--line)}
#filters input,#filters select{font:inherit;padding:6px 9px;border:1px solid var(--line);border-radius:8px;background:#fff}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px 20px;margin:16px 0}
.card dl{display:grid;grid-template-columns:190px 1fr;gap:6px 14px;margin:10px 0}.card dt{font-weight:600;color:var(--mut)}.card dd{margin:0}
.card img{max-width:100%;border:1px solid var(--line);border-radius:8px;margin:8px 0}
details{margin:8px 0}summary{cursor:pointer;color:var(--blue)}a{color:var(--blue)}
.hide{display:none}
"""
js = """
const q=document.getElementById('q'),fs=document.getElementById('fsec'),fv=document.getElementById('fsev');
function run(){const t=q.value.toLowerCase(),s=fs.value,v=fv.value;
document.querySelectorAll('[data-sec]').forEach(el=>{const ok=(!s||el.dataset.sec===s)&&(!v||el.dataset.sev===v)&&(!t||el.textContent.toLowerCase().includes(t));el.classList.toggle('hide',!ok)});}
[q,fs,fv].forEach(x=>x.addEventListener('input',run));
"""
H = []
H.append(f"<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
         f"<title>Sila: the third audit ({e(LEAD['date'])})</title><style>{css}</style></head><body><main>")
# 1. the cover
H.append(f"<h1>Sila: the third audit</h1><p class='muted'>Version audited: branch <code>sila-redesign</code>, commit "
         f"<code>{e(LEAD['commit'])}</code> ({e(LEAD['commit_note'])}). Audit date: {e(LEAD['date'])}.</p>")
H.append("<div class='kpis'>" + "".join(f"<div class='kpi'><span class='sev {s}'>{s}</span><b>{sev_n.get(s, 0)}</b>new problems</div>" for s in SEV)
         + f"<div class='kpi'><b>{len(rechecked)}</b>earlier fixes re-checked</div>"
         + f"<div class='kpi'><b>{len(held_rows)}</b>held</div>"
         + f"<div class='kpi'><b>{len(unconfirmed_rows)}</b>not confirmed</div>"
         + f"<div class='kpi'><b>{len(regressed_rows)}</b>regressed in part</div>"
         + f"<div class='kpi'><b>{N_FUNCS}</b>functions now have tests</div></div>")
H.append(f"<div class='box'><b>Left out.</b> {e(LEAD['left_out'])}</div>")
# 2. in short
H.append("<h2 id='short'>In short</h2><div class='box'>" + "".join(f"<p>{md(p)}</p>" for p in LEAD["in_short"]) + "</div>")
H.append("<h3>What works</h3><ul>" + "".join(f"<li>{md(p)}</li>" for p in LEAD["what_works"]) + "</ul>")
# 3. the severities
H.append("<h2 id='sev'>The severities</h2><table><tr><th>Severity</th><th>What it means for a company</th></tr>"
         + "".join(f"<tr><td><span class='sev {s}'>{s}</span></td><td>{e(LEAD['severity_meaning'][s])}</td></tr>" for s in SEV) + "</table>")
H.append("<h3>Sections by severity (new problems)</h3><table><tr><th>Section</th>" + "".join(f"<th>{s}</th>" for s in SEV) + "<th>All</th></tr>"
         + "".join(f"<tr><td>{i}. {e(SECTIONS[i - 1])}</td>" + "".join(f"<td>{by_sec[i].get(s, '') or ''}</td>" for s in SEV)
                   + f"<td>{sum(by_sec[i].values()) or ''}</td></tr>" for i in range(3, 16)) + "</table>")
# 4. glossary
all_text = " ".join(" ".join(str(v) for v in c.values()) for c in cards) + " " + " ".join(LEAD["in_short"])
gl = [(t, d) for t, d in LEAD["glossary"] if re.search(re.escape(t.split(" (")[0]), all_text, re.I) or t in LEAD.get("glossary_always", [])]
H.append("<h2 id='glossary'>Glossary</h2><table><tr><th>Term</th><th>Meaning</th></tr>" + "".join(f"<tr><td><b>{e(t)}</b></td><td>{e(d)}</td></tr>" for t, d in sorted(gl, key=lambda x: x[0].lower())) + "</table>")
# 5. what to fix first
H.append("<h2 id='first'>What to fix first</h2><ol>" + "".join(
    f"<li><a href='#{c['ID']}'>{c['ID']}</a> <span class='sev {c['Severity']}'>{c['Severity']}</span> {e(LEAD['first'][c['ID']][0])} "
    f"<span class='muted'>Threatens: {e(LEAD['first'][c['ID']][1])}</span></li>" for c in new_cards) + "</ol>")
H.append(f"<p class='muted'>The whole backlog, with the earlier audits' open items, is <code>docs/audit/3/BACKLOG.md</code> ({BACKLOG_N} items).</p>")
# 6. tables
H.append("<h2 id='tables'>Tables</h2>")
for name, key in [("By country", "country"), ("By document", "document"), ("By declaration box", "box"), ("By agency", "agency"), ("By party", "party")]:
    rows = defaultdict(list)
    for c in new_cards:
        for v in LEAD["tags"].get(c["ID"], {}).get(key, []):
            rows[v].append(c)
    H.append(f"<h3>{name}</h3>")
    if not rows:
        H.append("<p class='muted'>No new problem touches one.</p>")
        continue
    H.append("<table><tr><th>" + name[3:].capitalize() + "</th><th>Problems</th></tr>" + "".join(
        f"<tr><td>{e(k)}</td><td>" + ", ".join(f"<a href='#{c['ID']}'>{c['ID']}</a> <span class='sev {c['Severity']}'>{c['Severity']}</span>" for c in v) + "</td></tr>"
        for k, v in sorted(rows.items())) + "</table>")
# filters
H.append("<div id='filters'><input id='q' placeholder='Search the report' aria-label='Search the report'>"
         "<select id='fsec' aria-label='Section'><option value=''>Every section</option>" + "".join(f"<option value='{i}'>{i}. {e(s)}</option>" for i, s in enumerate(SECTIONS, 1)) + "</select>"
         "<select id='fsev' aria-label='Severity'><option value=''>Every severity</option>" + "".join(f"<option>{s}</option>" for s in SEV) + "</select></div>")
# 7. the full list by section (the sixteen sections)
H.append("<h2 id='list'>The full list by section</h2>")
fixed_by_area = Counter(r["id"].split("-")[0] for r in fixed_rows if "regressed" not in r["recheck"])
H.append(f"<section data-sec='1' data-sev=''><h3>1. {e(SECTIONS[0])}</h3><p>{md(LEAD['held_text'])}</p>"
         "<details><summary>Every re-checked row</summary><table><tr><th>ID</th><th>Title</th><th>Re-checked by</th><th>Result</th><th>Proof test</th><th>Verifier</th></tr>"
         + "".join(f"<tr><td>{e(r['id'])}</td><td>{e(r['title'])}</td><td>{e(r['recheck_by'])}</td><td>{e(r['recheck'])}</td><td><code>{e(r['proof'])}</code></td><td>{e(r['verified'])}</td></tr>" for r in rechecked)
         + "</table></details></section>")
H.append(f"<section data-sec='2' data-sev=''><h3>2. {e(SECTIONS[1])}</h3><table><tr><th>Earlier finding</th><th>Its title</th><th>Now</th></tr>"
         + "".join(f"<tr><td>{e(r['id'])}</td><td>{e(r['title'])}</td><td>" + ", ".join(f"<a href='#{x}'>{x}</a>" for x in reopened.get(r['id'], [])) + "</td></tr>" for r in regressed_rows) + "</table></section>")
for i in range(3, 16):
    cs = [c for c in cards if c["_sec"] == i]
    H.append(f"<h3>{i}. {e(SECTIONS[i - 1])}</h3>")
    if not cs:
        H.append(f"<p class='muted' data-sec='{i}' data-sev=''>{e(LEAD['empty_sections'].get(str(i), 'No problem found in this audit.'))}</p>")
        continue
    H.append("<table>" + "".join(f"<tr data-sec='{i}' data-sev='{c['Severity']}'><td><a href='#{c['ID']}'>{c['ID']}</a></td><td><span class='sev {c['Severity']}'>{c['Severity']}</span></td><td>{e(c.get('Title', ''))}"
                                 + (f" <span class='muted'>(repeats {e(c['_dup'])}, still open)</span>" if c["_dup"] else "") + "</td></tr>" for c in cs) + "</table>")
H.append(f"<section data-sec='16' data-sev=''><h3>16. {e(SECTIONS[15])}</h3><p>{md(LEAD['functions_text'])}</p><details><summary>Every function tested</summary>"
         "<table><tr><th>Function</th><th>Party</th><th>Test</th><th>Result</th><th>Suite it belongs in</th></tr>"
         + "".join(f"<tr><td>{e(f['id'])}</td><td>{e(f['party'])}</td><td>{md(f['test'])}</td><td>{e(f['result'])}</td><td>{md(f['suite'])}</td></tr>" for f in functions)
         + "</table></details></section>")
# 8. the cards
H.append("<h2 id='cards'>The cards</h2>")
SHOW = ["Reopens", "Where", "What it's about", "What's wrong", "What it threatens", "How it should be", "Basis", "Confidence"]
DEV = ["The fix", "The test", "How checked", "For the developer"]
for c in cards:
    H.append(f"<article class='card' id='{c['ID']}' data-sec='{c['_sec']}' data-sev='{c['Severity']}'><h3>{c['ID']} <span class='sev {c['Severity']}'>{c['Severity']}</span> {e(c.get('Title', ''))}</h3>"
             f"<p class='muted'>Section {c['_sec']}. {e(SECTIONS[c['_sec'] - 1])} · found by {c['_agent']} · verifier: {e(c['_verdict'])}"
             + (f" ({e(c['_changed'])})" if c["_changed"] else "") + "</p>")
    if c["_dup"]:
        H.append(f"<p><b>Already open as {e(c['_dup'])}.</b> {e(LEAD['dup_text'].get(c['ID'], ''))}</p>")
    H.append("<dl>" + "".join(f"<dt>{e(k)}</dt><dd>{md(c.get(k, ''))}</dd>" for k in SHOW if c.get(k)) + "</dl>")
    for p in LEAD["shots"].get(c["ID"], []):
        full = f"{A3}/shots/{p}"
        if os.path.exists(full):
            H.append(f"<figure><img alt='{e(c['ID'])}: {e(p)}' src='{img(full)}'><figcaption class='muted'>{e(p)}</figcaption></figure>")
    if not LEAD["shots"].get(c["ID"]):
        H.append(f"<p class='muted'>No screenshot: {e(LEAD['no_shot'].get(c['ID'], 'it does not show on a screen'))}.</p>")
    H.append("<details><summary>For the developer</summary><dl>" + "".join(f"<dt>{e(k)}</dt><dd>{md(c.get(k, ''))}</dd>" for k in DEV if c.get(k)) + "</dl></details></article>")
H.append(f"<script>{js}</script></main></body></html>")
out = "\n".join(H)
assert "—" not in out, "an em dash left in the report"
open(f"{A3}/REPORT.html", "w", encoding="utf-8").write(out)
print(f"cards {len(cards)} (new {len(new_cards)}: {dict(sev_n)}), rechecked {len(rechecked)}, regressed {len(regressed_rows)}, "
      f"functions {len(functions)} ({fn_pass} pass), backlog {BACKLOG_N}, report {len(out) // 1024} KB")
