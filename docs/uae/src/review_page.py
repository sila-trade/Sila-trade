"""The owner's review page: every point, then its own answer box. Saved per box in the artifact's db (collection answers).
python3 review_page.py  -> review/index.html"""
import html, importlib.util, io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("b", os.path.join(HERE, "build.py"))
b = importlib.util.module_from_spec(spec)
_o = sys.stdout; sys.stdout = io.StringIO(); spec.loader.exec_module(b); sys.stdout = _o
e = html.escape

def box(key, label, kind="comment"):
    ph = f"Your answer to {label}" if kind == "answer" else f"Your comment on {label}"
    return (f'<div class="ans"><textarea id="t-{key}" data-k="{key}" data-l="{e(label)}" rows="2" placeholder="{e(ph)}" aria-label="{e(ph)}"></textarea>'
            f'<span class="st" id="s-{key}" aria-live="polite"></span></div>')

def point(key, label, text, kind="comment"):
    return f'<div class="pt"><p><b>{e(label)}</b> {e(text)}</p>{box(key, label, kind)}</div>'

body = []
links = []
SHORT = {"A": "Foundation", "B": "Shipment file", "C": "Rules", "D": "Declarations", "E": "Carriage", "F": "Government and money", "G": "Screens", "H": "Removed"}
for letter, name, blocks in b.PARTS:
    sid = "part-" + letter.lower()
    links.append(f'<a href="#{sid}">{letter} · {e(SHORT[letter])}</a>')
    body.append(f'<section id="{sid}"><h2>{letter} · {e(name)}</h2>')
    for num, title, points, refs in blocks:
        body.append(f'<div class="blk"><h3>{num} · {e(title)}</h3>')
        for i, p in enumerate(points, 1):
            body.append(point(f"p{num}_{i}", f"{num}.{i}", p))
        body.append(f'<p class="ref">Blueprint: {e(refs)}</p></div>')
    body.append('</section>')

links.append('<a href="#parties">W · Parties</a>')
body.append('<section id="parties"><h2>How each party\'s work changes</h2>')
for i, (who, today, uae) in enumerate(b.PARTIES, 1):
    body.append(f'<div class="blk"><h3>W{i} · {e(who)}</h3>')
    n = 0
    for x in today:
        n += 1; body.append(point(f"w{i}_{n}", f"W{i}.{n}", "Today: " + x[0].lower() + x[1:]))
    for x in uae:
        n += 1; body.append(point(f"w{i}_{n}", f"W{i}.{n}", "In the UAE: " + x[0].lower() + x[1:]))
    body.append('</div>')
body.append('</section>')

links.append('<a href="#questions">Q · Questions</a>')
body.append('<section id="questions"><h2>Questions</h2>')
for i, (q, rec, ref) in enumerate(b.QUESTIONS, 1):
    body.append(f'<div class="pt q"><p><b>Q{i}</b> {e(q)}</p><p class="rec">Recommended: {e(rec)}</p>{box(f"q{i}", f"Q{i}", "answer")}</div>')
body.append('</section>')
body.append('<section id="general"><h2>Anything else</h2><div class="pt">' + box("general", "the whole review") + '</div></section>')

total = sum(len(bl[2]) for _, _, bls in b.PARTS for bl in bls) + sum(len(t) + len(u) for _, t, u in b.PARTIES) + len(b.QUESTIONS) + 1

CSS = """
:root{color-scheme:light;--bg:#fff;--ink:#0b1d3b;--body:#2c4266;--mute:#5d7090;--line:#dbe3ee;--sea:#2b5c9e;--ok:#1b7f6b;--bad:#b83a48}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:84px;background:#fff}
body{margin:0;background:#fff;color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
header{border-bottom:1px solid var(--line);background:#fff}
.wrap{max-width:860px;margin:0 auto;padding:0 20px}
h1{font-size:34px;line-height:1.1;font-weight:600;margin:32px 0 10px}
.lead{color:var(--body);margin:0 0 14px;max-width:70ch}
.bar{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line)}
.bar .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;padding-block:10px}
#all{font-weight:600;font-size:15px}
#all.ok{color:var(--ok)}#all.busy{color:var(--sea)}#all.bad{color:var(--bad)}
#count{color:var(--mute);font-size:15px}
nav{display:flex;flex-wrap:wrap;gap:4px 14px;padding:0 0 16px}
nav a{color:var(--sea);text-decoration:none;font-size:15px;padding:6px 0}
nav a:hover{text-decoration:underline}
#note{display:none;margin:14px 0 0;padding:12px 14px;border:1px solid var(--bad);border-radius:8px;color:var(--bad);background:#fff}
#note.on{display:block}
section{padding:8px 0 20px;border-bottom:1px solid var(--line)}
h2{font-size:24px;line-height:1.2;font-weight:600;margin:28px 0 8px}
h3{font-size:18px;line-height:1.3;font-weight:600;margin:24px 0 6px}
.pt{padding:12px 0;border-top:1px solid #eef2f7}
.pt p{margin:0 0 8px;color:var(--body)}
.pt b{color:var(--sea);font-weight:600;margin-right:4px}
.rec{color:var(--ok)!important;font-size:15px}
.ref{color:var(--mute);font-size:14px;margin:8px 0 0}
.ans{display:grid;grid-template-columns:minmax(0,1fr);gap:4px}
textarea{width:100%;min-height:52px;resize:vertical;font:16px/1.5 Inter,system-ui,sans-serif;color:var(--ink);background:#fff;
  border:1px solid #c9d5e4;border-radius:8px;padding:10px 12px;overflow:hidden}
textarea:focus{outline:2px solid var(--sea);outline-offset:1px;border-color:var(--sea)}
textarea::placeholder{color:#9aa8bb}
.st{font-size:13px;min-height:18px;color:var(--mute)}
.st.ok{color:var(--ok)}.st.busy{color:var(--sea)}.st.bad{color:var(--bad)}
footer{color:var(--mute);font-size:14px;padding:24px 0 48px}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
"""

JS = r"""
{
const LS = "sila-uae-review-drafts-v1";
const boxes = [...document.querySelectorAll("textarea[data-k]")];
const byKey = Object.fromEntries(boxes.map(t => [t.dataset.k, t]));
const st = Object.fromEntries(boxes.map(t => [t.dataset.k, { server: null, state: "idle", timer: 0, inflight: false, again: false, tries: 0 }]));
const allEl = document.getElementById("all"), countEl = document.getElementById("count"), note = document.getElementById("note");
let db = null, stopped = false, loaded = false;
let drafts = {};
try { drafts = JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { drafts = {}; }
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(drafts)); } catch (e) {} };
const hhmm = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const grow = t => { t.style.height = "auto"; t.style.height = (t.scrollHeight + 2) + "px"; };
function mark(k, cls, text) { const el = document.getElementById("s-" + k); el.className = "st " + cls; el.textContent = text; st[k].state = cls; summary(); }
function summary() {
  let busy = 0, bad = 0, filled = 0;
  for (const k in st) { const s = st[k]; if (s.state === "busy") busy++; if (s.state === "bad") bad++; if (byKey[k].value.trim()) filled++; }
  countEl.textContent = filled + " of " + boxes.length + " answered";
  if (stopped) { allEl.className = "bad"; allEl.textContent = "Saving is off: your text is kept on this device only"; }
  else if (bad) { allEl.className = "bad"; allEl.textContent = bad + " not saved yet, retrying"; }
  else if (busy) { allEl.className = "busy"; allEl.textContent = "Saving…"; }
  else { allEl.className = "ok"; allEl.textContent = loaded ? "Everything is saved" : "Loading saved answers…"; }
}
function showNote(text) { note.textContent = text; note.className = text ? "on" : ""; }
async function save(k) {
  const s = st[k], t = byKey[k];
  clearTimeout(s.timer);
  if (!db || stopped) { mark(k, "bad", "Not saved: kept on this device"); return; }
  if (s.inflight) { s.again = true; return; }
  const val = t.value;
  if (val === s.server) { delete drafts[k]; keep(); mark(k, "ok", s.server ? "Saved" : ""); return; }
  s.inflight = true; mark(k, "busy", "Saving…");
  try {
    await db.doc("answers/" + k).set({ item: t.dataset.l, text: val, at: new Date().toISOString() });
    s.server = val; s.tries = 0;
    if (byKey[k].value === val) { delete drafts[k]; keep(); }
    mark(k, "ok", val ? "Saved " + hhmm() : "Cleared " + hhmm());
  } catch (err) {
    const code = err && err.code;
    if (code === "revoked" || code === "not_granted" || code === "capability_disabled" || code === "capability_removed") {
      stopped = true; mark(k, "bad", "Not saved: kept on this device");
      showNote("Saving has stopped in this view. Your text is kept on this device. Reopen the page on claude.ai and it saves again.");
    } else if (code === "invalid_argument" || code === "quota_exceeded") {
      mark(k, "bad", "Not saved: kept on this device");
      showNote("Sila could not save one answer (" + code + "). Your text is kept on this device; tell Claude in chat.");
    } else {
      s.tries++; mark(k, "bad", "Not saved yet, retrying");
      s.timer = setTimeout(() => save(k), Math.min(30000, 1500 * 2 ** s.tries));
    }
  } finally {
    s.inflight = false;
    if (s.again) { s.again = false; if (byKey[k].value !== s.server) save(k); }
  }
}
for (const t of boxes) {
  const k = t.dataset.k;
  t.addEventListener("input", () => {
    grow(t); drafts[k] = t.value; keep();
    const s = st[k]; clearTimeout(s.timer); mark(k, "busy", "Typing…");
    s.timer = setTimeout(() => save(k), 900);
  });
  t.addEventListener("blur", () => { if (t.value !== st[k].server) save(k); });
}
addEventListener("beforeunload", ev => { if (Object.values(st).some(s => s.state === "busy" || s.state === "bad")) { ev.preventDefault(); ev.returnValue = ""; } });
addEventListener("resize", () => boxes.forEach(grow));
for (const k in drafts) if (byKey[k]) { byKey[k].value = drafts[k]; grow(byKey[k]); mark(k, "bad", "Not saved yet"); }
summary();
function onSnap(snap) {
  for (const d of snap.docs) {
    const k = d.id, t = byKey[k]; if (!t) continue;
    const v = (d.data() || {}).text; if (typeof v !== "string") continue;
    const s = st[k]; s.server = v;
    const local = k in drafts;
    if (!local && document.activeElement !== t && !s.inflight && t.value !== v) { t.value = v; grow(t); }
    if (!local && !s.inflight && s.state !== "busy") mark(k, "ok", v ? "Saved" : "");
  }
  if (!snap.metadata.fromCache && !loaded) {
    loaded = true; clearTimeout(slow); showNote("");
    for (const k in drafts) if (byKey[k]) { if (drafts[k] === st[k].server) { delete drafts[k]; keep(); mark(k, "ok", "Saved"); } else save(k); }
  }
  summary();
}
const slow = setTimeout(() => { if (!loaded) showNote("Saved answers can't be reached yet. Keep typing: each box is kept on this device and saves as soon as the connection is back."); }, 10000);
(async () => {
  try { db = await (window.claude && window.claude.use ? window.claude.use("db") : null); } catch (e) { db = null; }
  if (!db) { stopped = true; clearTimeout(slow); showNote("Saving isn't available in this view. Open the page on claude.ai, signed in. Your text is kept on this device meanwhile."); summary(); return; }
  db.collection("answers").onSnapshot(onSnap, err => {
    clearTimeout(slow);
    showNote("The connection to saved answers dropped (" + (err && err.code || "error") + "). Your text is kept on this device; reopen the page to save it.");
    stopped = true; summary();
  });
})();
}
"""

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sila UAE system review</title>
<meta name="claude:search" content="A review form for the plan to turn Sila into a UAE system. Every numbered point and question is followed by its own answer box; each box saves by itself and shows when it was saved. White page, plain text, one column.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<header><div class="wrap">
<h1>Sila in the UAE: how the system transforms</h1>
<p class="lead">Write under any point. Each box saves by itself a moment after you stop typing, and the line under it says Saved. {total} boxes: 31 blocks of the system, how each party's work changes, then 27 questions.</p>
<nav>{''.join(links)}<a href="#general">Anything else</a></nav>
</div></header>
<div class="bar"><div class="wrap"><span id="all" class="busy">Loading saved answers…</span><span id="count"></span></div></div>
<main class="wrap"><p id="note" role="status"></p>
{''.join(body)}
<footer>Blueprint items are in docs/uae/blueprint/ in the repository. Team, calendar, hosting and infrastructure are parked for later.</footer>
</main>
<script>{JS}</script>
</body></html>"""

out = os.path.join(HERE, "review"); os.makedirs(out, exist_ok=True)
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)
print(os.path.join(out, "index.html"), total, "boxes")
