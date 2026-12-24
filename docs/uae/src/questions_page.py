"""Open questions after the owner's review (24 Dec 2026): each item self-contained (the point, the owner's comment, the
explanation, what is asked), then its own answer box. Same saving as the review page (db collection answers).
python3 questions_page.py -> questions/index.html"""
import html, importlib.util, io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("rp", os.path.join(HERE, "review_page.py"))
rp = importlib.util.module_from_spec(spec)
_o = sys.stdout; sys.stdout = io.StringIO(); spec.loader.exec_module(rp); sys.stdout = _o
e = html.escape

# (key, label, point as it stood, your comment, explanation lines, what is asked, recommended)
EXPLAIN = [
 ("e1", "1.3", "How rules change: one person proposes a change, a second person approves it, then it is published. Open files are re-checked against the new version.", "What?",
  ["When a rule has to change (a new ban, a new deadline, a new duty rate), one person at Sila enters it and a second person checks it before it reaches anyone's shipment files.",
   "That is how Kuwait's Sila records a ban from an agency's circular today: Sila's reviewer records it with the agency's reference, and it shows on every open file with those goods."],
  "Keep the second check before a rule change reaches files?", "Yes"),
 ("e2", "2.3 and Q2", "On a file that crosses emirates, each administration sees its own leg and declaration in full, and of the other leg only the post, mode and status.", "Is it best practice aligned? / Idk",
  ["Example: a container lands at Khor Fakkan (Sharjah) and is cleared at Jebel Ali (Dubai). Sharjah sees its transit declaration in full; Dubai sees its import declaration in full; each sees only where and how the other leg ran.",
   "This is best practice: each authority sees what its own procedure needs and no more (the need-to-know rule of data protection; the EU's customs systems keep each country's data with that country)."],
  "Approve: each emirate sees its own leg in full, the other leg only as post, mode and status?", "Yes"),
 ("e3", "2.4 and Q3", "ICP and NAIC see nothing unless a federal instrument grants it.", "What is it? / What are they? What's your opinion and why?",
  ["ICP is the Federal Authority for Identity, Citizenship, Customs and Port Security: it sets federal customs policy and the tariff; each emirate's customs runs operations. NAIC is ICP's National Advance Information Centre, which receives cargo data before loading (the MPCI filing).",
   "My view: they see nothing in Sila unless a federal law or decision gives them access to named data. Sila holds the traders' commercial documents; handing them to a federal body without a legal basis would break the traders' trust and the PDPL, and each emirate's customs would object."],
  "Approve: ICP and NAIC see nothing by default?", "Yes"),
 ("e4", "3.2", "A UAE layer for messages and document names, held to the same checks as today's catalogue.", "What?",
  ["Every sentence on Sila's screens comes from one list of messages, and every document has one name in the library. With the new UAE repository this simply means the UAE's own messages and document names, written for the UAE in that repository, with the same checks that keep Kuwait's texts consistent."],
  "Anything to add?", "Nothing to decide"),
 ("e5", "3.4", "The country becomes a value filled into sentences, not a word typed into each one.", "What?",
  ["Kuwait's sentences say \u201cKuwait's tariff\u201d with the country typed in. With a separate UAE repository the UAE's sentences say \u201cthe UAE's tariff\u201d directly, so this point falls away."],
  "Anything to add?", "Nothing to decide"),
 ("e6", "4.1", "Today: deadlines are counted in days only.", "How should it be counted?",
  ["Each deadline is counted as its own law or notice sets it: calendar days, working days, or hours. For example MOFA's invoice attestation within 14 days, Dubai's supporting documents within 30 days, exit proof within 45 days.",
   "Working days skip the weekend (Saturday and Sunday) and public holidays on the calendar of the emirate whose authority set the deadline. The corpus will give each deadline its unit and its legal source."],
  "Agree that each deadline is counted as its law sets it, on that emirate's calendar?", "Yes"),
 ("e7", "4.3", "A scheduler runs the legal cut-offs: MPCI 24 h and 6 h before loading, Gulftainer's advance information 2 h after departure.", "What are those systems?",
  ["MPCI is the federal pre-loading filing: the bill of lading data must reach NAIC 24 hours before loading abroad (6 hours for a master bill). It is postponed with the forwarders.",
   "Gulftainer's advance information (UCI) is the Khor Fakkan terminal's own rule: cargo data within 2 hours of the vessel leaving its last port.",
   "The scheduler is what sends the reminders and marks a deadline missed, at the right hour."],
  "Anything to add?", "Nothing to decide"),
 ("e8", "5.2", "New: one connector framework: a partner list, a message archive, send and receive queues, EDIFACT messages, SFTP and REST connections, test simulators, health checks and reconciliation.", "What?",
  ["This is the plumbing that would one day let Sila send data straight into Mirsal 2, SILS, Al Saqr and the other customs systems, and receive their answers. You said connections are off for now: it is not built at the start, only room is left for it."],
  "Anything to add?", "Nothing to decide"),
 ("e9", "5.3", "An authority's answer is recorded on the file with the authority's own reference, through one system command.", "What?",
  ["As in Kuwait: customs decides in its own system, and Sila records the outcome on the file with customs' own number (the declaration number, the release, a refund). Sila never shows itself deciding for customs."],
  "Anything to add?", "Nothing to decide"),
 ("e10", "8.1", "For each emirate on the route the opening form asks who declares there (a broker, or the importer itself) and which importer code is used.", "You think of having it at shipment set up?",
  ["Yes: at shipment set-up, for each emirate the goods pass through, the opener says who declares there and with which importer code. Nothing is pre-filled."],
  "Keep it at shipment set-up?", "Yes"),
 ("e11", "8.3", "The route is set as legs, with sensible defaults (for example Khor Fakkan to Jebel Ali).", "What do you mean defaults?",
  ["That word was wrong. As you said under Q10, there are no defaults: the route is whatever the opener sets up."],
  "Anything to add?", "Nothing to decide"),
 ("e12", "Q9", "Self-clearance: should Sila staff check the importer's authorised representatives the same way as broker cards?", "What for? How is it done in practice? Is it checked by customs?",
  ["When an importer clears its own goods, a named person files for it. Whether customs registers that person, issues a card, or checks nothing is set by each emirate's rules, which the corpus will establish.",
   "If customs registers representatives, Sila only records the registration; if it does not, Sila checks nothing more than for any company user."],
  "Decide after the corpus shows each emirate's rule?", "Yes, after the corpus"),
 ("e13", "Q12", "Approval warnings from authority marks Sila maps itself: show them from launch as \u201cmay need approval\u201d?", "What? Look at Kuwaiti system",
  ["In Kuwait, each tariff line carries customs' own marks naming the agencies whose approval it needs, and Sila's requirements fire only on those marks.",
   "Following the Kuwaiti system: in the UAE a warning shows only where the authority's own marks on the tariff call for it. Sila makes up no marks of its own."],
  "Agree: only the authority's own marks, as in Kuwait?", "Yes"),
 ("e14", "Q14, Q15, Q17, Q18", "Questions on the MPCI charge, a short balance when filing, house bills without a file, and filing through the API.", "Don't understand / What? / no for now",
  ["All four were about the federal pre-loading filing (MPCI) that forwarders make. You postponed forwarders and MPCI, so these questions are dropped until then."],
  "Anything to add?", "Nothing to decide"),
 ("e15", "Q23", "Use Sila's own anonymous median invoice prices as a customs benchmark beside UN Comtrade?", "Ok but goods can differ within same tariff line widely",
  ["Right: one tariff line can hold cheap and expensive goods. As in Kuwait, a price gap never decides anything: it only points an officer to the file, who decides.",
   "To keep it fair, a comparison shows only where enough shipments exist on the same 12-digit line, from the same origin, in the same unit; otherwise nothing shows."],
  "Agree with these limits?", "Yes"),
]

NEW = [
 ("n1", "Repository", ["I started the new UAE repository on this machine: Test's code as of today plus the UAE scope, research and blueprint.",
   "It needs a home on GitHub. I have offered a form in your app to create a private repository named sila-uae. The other option: the empty repository pirumbirum/Mihak-UAE, which this session can already reach."],
  "Create sila-uae from the form, or use Mihak-UAE, or another name?", "Create sila-uae"),
 ("n2", "Starting code", ["The repository starts from the Kuwaiti Sila exactly as Test runs it today (the payment step, whoever opens pays, the 1377 code, law as data), then each part is adjusted to the UAE.",
   "Until a part is adjusted, its rules and texts are still Kuwait's."],
  "Start from Test's code of today?", "Yes"),
 ("n3", "Sources only reachable inside the UAE", ["Many UAE government sites refuse requests from outside the UAE (Dubai Customs' site already does). Kuwait had the same problem, solved by research done from inside Kuwait on 5 December.",
   "Options: someone in the UAE opens and saves the pages and files I list; or a UAE connection for this machine; or I work with what is reachable and list the rest."],
  "Who can fetch from inside the UAE?", "Someone in the UAE saves the files I list"),
 ("n4", "Paid texts", ["Standards (GSO and UAE.S) are sold, and some official gazette issues are behind a subscription. Kuwait's corpus cites standards by number and edition only, without their text."],
  "Cite paid texts by number only, or buy access to some?", "Cite by number, as in Kuwait"),
 ("n5", "What the corpus covers", ["Imports for home use, bonded transfers between emirates, re-exports, free-zone moves, what follows filing (attestation, supporting documents, exit proof, deposits), record keeping, brokers and importer codes: for all seven emirates, the federal layer and the GCC.",
   "Forwarders' and MPCI law is listed and held, but not built on until you switch forwarders on."],
  "Is this the right coverage?", "Yes"),
 ("n6", "Practice sources", ["Where practice is not written in law (a port's document list, a fee schedule, how brokers file at a given post), I take it from the authority's own guides, the ports' tariffs and published notices, each marked \u201cpractice\u201d with its source, so it never passes for law."],
  "Use practice sources, marked as practice?", "Yes"),
]

def item(key, label, lines, ask, rec, point=None, comment=None):
    parts = [f'<div class="pt"><p><b>{e(label)}</b></p>']
    if point:
        parts.append(f'<p class="quote">The point: {e(point)}</p>')
    if comment:
        parts.append(f'<p class="said">You wrote: \u201c{e(comment)}\u201d</p>')
    parts += [f'<p>{e(x)}</p>' for x in lines]
    parts.append(f'<p class="ask">{e(ask)}</p><p class="rec">Recommended: {e(rec)}</p>')
    parts.append(rp.box(key, label, "answer") + '</div>')
    return "".join(parts)

body = ['<section id="new"><h2>New questions</h2>']
body += [item(k, l, lines, ask, rec) for k, l, lines, ask, rec in NEW]
body.append('</section><section id="explained"><h2>Your earlier comments, answered</h2>')
body += [item(k, l, lines, ask, rec, point, said) for k, l, point, said, lines, ask, rec in EXPLAIN]
body.append('</section><section id="general"><h2>Anything else</h2><div class="pt">' + rp.box("general", "anything else") + '</div></section>')
total = len(NEW) + len(EXPLAIN) + 1

css = rp.CSS + ".quote{color:var(--mute)!important;font-size:15px;border-left:3px solid var(--line);padding-left:10px}.said{color:var(--ink)!important;font-size:15px}.ask{color:var(--ink)!important;font-weight:600}"
page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sila UAE open questions</title>
<meta name="claude:search" content="The questions left after reviewing the plan to turn Sila into a UAE system. Each item restates the point and the earlier comment, explains it, asks one thing and has its own answer box that saves by itself. White page, one column.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<header><div class="wrap">
<h1>Sila in the UAE: open questions</h1>
<p class="lead">Six new questions, then each of your earlier comments answered in full, so nothing needs looking up. Each box saves by itself; the line under it says Saved.</p>
<nav><a href="#new">New questions</a><a href="#explained">Your comments, answered</a><a href="#general">Anything else</a></nav>
</div></header>
<div class="bar"><div class="wrap"><span id="all" class="busy">Loading saved answers…</span><span id="count"></span></div></div>
<main class="wrap"><p id="note" role="status"></p>
{''.join(body)}
<footer>While you answer, the corpus research is running: every law, regulation and practice source each emirate and the federal layer needs, and where to get it.</footer>
</main>
<script>{rp.JS}</script>
</body></html>"""
out = os.path.join(HERE, "questions"); os.makedirs(out, exist_ok=True)
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)
print(os.path.join(out, "index.html"), total, "boxes")
