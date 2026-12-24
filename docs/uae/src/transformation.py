"""The UAE system transformation, for the owner's review: every point numbered so each can be commented on.
python3 transformation.py && NODE_PATH=$(npm root -g) node transformation-render.cjs  -> /home/user/sila-trade/docs/uae/UAE-SYSTEM-TRANSFORMATION.pdf"""
import html, os

FONTS = "/home/user/sila-trade/brand/deck/assets/fonts"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "transformation.html")

PARTS = [
("A", "Foundation", [
 (1, "Country settings become a UAE profile and a UAE rules pack", [
   "Today: the country is fixed in the code: one home country, one customs, its ports, its banks and its rules.",
   "New: one codebase. The UAE build chooses a profile (AED, time zone, weekend, calendars, sign-in, payments) and a rules pack (tariff, taxes, agreements, requirements, ports, free zones, documents, deadlines), all held as data.",
   "How rules change: one person proposes a change, a second person approves it, then it is published. Open files are re-checked against the new version.",
   "Alternative rejected: a separate copy of the code for the UAE, which would split every fix in two."],
  "ARC-001, ARC-002, ARC-003, RUL-001, RUL-003"),
 (2, "One customs becomes seven administrations plus the federal layer", [
   "Each emirate's customs is its own organisation: Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah.",
   "Each sees only the files at its own posts that were shared with it.",
   "On a file that crosses emirates, each administration sees its own leg and declaration in full, and of the other leg only the post, mode and status.",
   "ICP and NAIC see nothing unless a federal instrument grants it.",
   "A second lock sits in the database itself, so a mistake in the screens cannot show one emirate another's files.",
   "No customs user goes live until this split passes its checks."],
  "ARC-004 to ARC-010, GOV-001 to GOV-003, GOV-019, RUL-002"),
 (3, "Wording", [
   "Today: one English and one Arabic text per message, with the home country's names written in.",
   "New: a UAE layer for messages and document names, held to the same checks as today's catalogue.",
   "A UAE Arabic glossary from UAE sources (for example بوليصة الشحن for the bill of lading, as UAE practice says).",
   "The country becomes a value filled into sentences, not a word typed into each one."],
  "ARC-003, UXD-003 to UXD-007"),
 (4, "Time", [
   "Today: deadlines are counted in days only.",
   "New: hours and days, on each emirate's calendar (holidays, weekends, government and banking days).",
   "A scheduler runs the legal cut-offs: MPCI 24 h and 6 h before loading, Gulftainer's advance information 2 h after departure.",
   "Reminders before each deadline, at it, and daily once overdue."],
  "ARC-017, ARC-018, FIL-007, RUL-050, RUL-051, UXD-009, UXD-016"),
 (5, "Outside systems", [
   "Today: none connected; the eBL exchange is built but off.",
   "New: one connector framework: a partner list, a message archive, send and receive queues, EDIFACT messages, SFTP and REST connections, test simulators, health checks and reconciliation.",
   "An authority's answer is recorded on the file with the authority's own reference, through one system command.",
   "The upload-file route: the user downloads Sila's file, uploads it to SILS or Al Saqr, then uploads the system's receipt back into Sila.",
   "The existing eBL exchange moves onto the same framework."],
  "ARC-016, ARC-019 to ARC-031"),
]),
("B", "The shipment file", [
 (6, "The file model (the biggest change)", [
   "Today: one import, one port, one declaration per file.",
   "New: a file has a flow: import for home use, bonded transfer between emirates, re-export, or free-zone move.",
   "A file has legs. Each leg runs between two places, each place belongs to an emirate, and each leg moves planned, authorised, declared, departed, arrived, arrival proven.",
   "A file has one declaration per act in each emirate (for example a transit declaration in Sharjah, then the import declaration in Dubai).",
   "A file has obligations after filing (block 9) and a deposits ledger (block 10).",
   "Files link to each other: a re-export is linked to the file that brought the goods in, and a file can be split into parts. Quantities are balanced across linked and split files.",
   "The end treatment can change before the final filing, for example from free-zone entry to import for home use.",
   "File and leg statuses are worked out from what happened, never set by hand."],
  "FIL-001 to FIL-005, FIL-010, FIL-011, FIL-031, FIL-033 to FIL-036"),
 (7, "Who opens and pays", [
   "Today: the importer opens the file; brokers are free.",
   "New: the importer, its broker or a forwarder can open a file.",
   "The opener pays AED 100 once per file, whatever its flow and legs, from a Sila account (a prepaid balance topped up by card)."],
  "FIL-013, FIL-014, GOV-035, GOV-036, DEC-029, CAR-002"),
 (8, "The opening form", [
   "Rebuilt per flow: import or bonded transfer, re-export, free-zone move.",
   "For each emirate on the route it asks who declares there (a broker, or the importer itself) and which importer code is used.",
   "The route is set as legs, with sensible defaults (for example Khor Fakkan to Jebel Ali)."],
  "FIL-015 to FIL-019, UXD-024"),
 (9, "After filing (new)", [
   "MOFA invoice attestation within 14 days.",
   "Supporting documents within the deadline (30 days in Dubai).",
   "Proof of exit or arrival, and transit time limits.",
   "Refund claims, and carriers' cut-offs.",
   "Each step is tracked against its deadline with reminders, and recorded with the authority's reference. The authority decides.",
   "One screen shows deadlines and deposits across all files.",
   "A file closes when nothing is left open."],
  "FIL-006, FIL-025 to FIL-029, FIL-032, FIL-040, UXD-028"),
 (10, "Deposits and guarantees (new)", [
   "Kinds: cash deposit, bank guarantee, standing cover, undertaking, waiver by notice.",
   "Each is followed from lodging to refund, release or forfeit.",
   "A refund-claim pack is built from the file (exit proof and its documents).",
   "The importer's bank can give customs guarantees through Sila."],
  "FIL-008, FIL-009, FIL-030, RUL-021, GOV-014, GOV-032"),
]),
("C", "Rules", [
 (11, "Tariff", [
   "The 12-digit UAE tariff, from Dubai Customs' HS Code Master.",
   "Marks on each line: restrictions, prohibitions and the authority that controls the goods.",
   "What an emirate adds on top of a line.",
   "A mapping from old codes to new ones.",
   "Open files re-rated when the tariff changes, with the change shown in their history."],
  "RUL-006 to RUL-011"),
 (12, "Taxes and fees engine (new)", [
   "Duty: percentage, fixed amount or mixed.",
   "Trade-defence duties as the GCC applies them, and exemptions.",
   "5% import VAT, with the importer's TRN and the reverse charge.",
   "Excise.",
   "Customs and port fees per emirate.",
   "All shown as estimates, never as Sila's own assessment."],
  "RUL-012 to RUL-020, DEC-005"),
 (13, "Origin", [
   "A register of the GCC, GAFTA and CEPA agreements, with their schedules and the proof each needs.",
   "A preference claim per line, with its proof of origin.",
   "Rules for the origin of goods leaving free zones and of re-exported goods."],
  "RUL-022 to RUL-025"),
 (14, "Requirements and measures", [
   "Per body: customs, MOCCAE, each emirate's food control, MoIAT and ECAS, EDE and MOHAP, TDRA, MOI, EOCN, FANR, the free-zone authorities.",
   "The UAE's trade suspension with Iran added as a measure.",
   "The ban on goods from Israel and on parties there reversed.",
   "An emergency-measures layer, for things like the Hormuz deadline extensions.",
   "Deadlines and periods per emirate, as data."],
  "RUL-026 to RUL-038, RUL-051, RUL-052"),
 (15, "Documents", [
   "The library in UAE names: bill of entry, delivery order, exit certificate, trade licence, importer code, broker card, TRN certificate, certificate of origin by chamber, and the rest.",
   "What each document must state.",
   "UAE document checks and reading rules (OCR and fixed rules).",
   "AI reading later, only as a hook where the sender confirms every value."],
  "RUL-041 to RUL-046"),
]),
("D", "Declarations and brokers", [
 (16, "A declaration per emirate's system", [
   "One profile per system: Mirsal 2, CustomsGX and ATLP, SILS, Enjaz, Al Saqr, AlFajr, Umm Al Quwain's.",
   "The declaration types for each procedure, in each system's own names.",
   "Every field with its source document and checked value.",
   "What holds the approval, per system.",
   "Two-step approval: a team member prepares, then a broker with a card valid in that emirate approves.",
   "A filing PDF per system, and an upload file for SILS and Al Saqr.",
   "Sila records the declaration number, its statuses, corrections, cancellations, fees paid and refund claims.",
   "Machine-to-machine filing later, through the connector framework."],
  "DEC-001 to DEC-017"),
 (17, "Broker identities per emirate", [
   "A brokerage's clearing licence per emirate.",
   "A representative card per person, per emirate.",
   "Importer codes per emirate.",
   "The importer appoints a broker per emirate.",
   "One desk across every emirate the broker works in, filtered and grouped by emirate.",
   "The broker's register of customs transactions (GCC Common Customs Law Art. 115).",
   "A warning before any licence, card or code expires."],
  "DEC-020 to DEC-028, DEC-030, DEC-031"),
 (18, "Self-clearance (new)", [
   "The importer declares itself, with its own importer code and its authorised representative.",
   "It uses the same declaration sheet and checks as a broker."],
  "DEC-018, DEC-019, UXD-032"),
]),
("E", "Carriage", [
 (19, "Bills", [
   "A register of every bill: master, house, co-loader and direct.",
   "Consolidation and LCL.",
   "A forwarder can open a file from a house bill.",
   "Bill changes: amendment, switch, split, change of place of delivery."],
  "CAR-001 to CAR-006"),
 (20, "MPCI, the federal pre-loading filing (new)", [
   "Sila files as an accredited provider (under Arkan Labs).",
   "The filer's profile: its NAIC party ID, its roles, and filing for another party.",
   "The data set, checked against NAIC's data-quality rules before it goes.",
   "Cut-offs: 24 h before loading for a house or direct bill, 6 h for a master bill.",
   "Sila builds the CUSCAR message and sends it.",
   "NAIC's answers on the file: accepted or rejected, then assessed, request for information, do not load, pending sub-filing, or expired.",
   "Answering requests, updating and cancelling a filing.",
   "House and master bill layers linked to each other.",
   "Channels: a form, a file upload, or the company's own system through the API.",
   "USD 15 per bill, charged to the filer.",
   "A NAIC simulator for testing, and a fallback when a bill was filed through another provider."],
  "CAR-007 to CAR-026, GOV-037, UXD-036"),
 (21, "Delivery orders", [
   "The delivery-order channel of each port: Dubai Trade, ATLP, SILS, or the port's own.",
   "The delivery order recorded with its issuer, number and charges.",
   "What the delivery order waits on (payment, original bill, release).",
   "Issuing delivery orders in Sila later, port by port."],
  "CAR-030 to CAR-033"),
 (22, "Ports and inland moves", [
   "Terminals, inland depots and their tariffs as data.",
   "Container, terminal and gate records.",
   "Carriers' arrival filings recorded: Gulftainer's advance information, Dubai's advance cargo information, each emirate's manifest.",
   "Demurrage, detention and storage warnings at UAE rates.",
   "Truck moves inland, bonded transfer requests, seals and truck tracking as records."],
  "CAR-034 to CAR-040"),
 (23, "Air", [
   "Master and house air waybills.",
   "PLACI (the air pre-loading filing) recorded only; filing it is outside the scope."],
  "CAR-027, CAR-028"),
 (24, "Electronic bill of lading", [
   "Built and switched off until the Maritime Law's implementing rules are issued."],
  "CAR-029"),
]),
("F", "Government, banks and money", [
 (25, "Customs desk per emirate (free)", [
   "Shipments before arrival, ranked by UAE warning signs: value against benchmarks, documents reused across emirates, re-export and bonded-move signals, the Iran suspension.",
   "The file pack, look-up by any number, questions to the broker or importer.",
   "Deposits, guarantees and proof of exit as customs sees them.",
   "A monthly integrity brief per emirate.",
   "Officers, heads, centres and their settings.",
   "A federal view that shows nothing by default."],
  "GOV-004 to GOV-019, UXD-044 to UXD-048"),
 (26, "Agencies (phase 2)", [
   "Each body as an organisation, with an on/off switch.",
   "Routing from post to emirate to agency.",
   "Desk records, measures, settings and questions for the UAE bodies.",
   "The certificate for moving food between emirates: the document in phase 1, the desk in phase 2."],
  "GOV-020 to GOV-026, UXD-049, UXD-050"),
 (27, "Banks", [
   "The same set as today: letters of credit, collections, trust receipts, Murabaha, shipping guarantees.",
   "The UAE bank list, including Islamic banks.",
   "New: customs guarantees given by the importer's bank.",
   "The seller's bank stays off."],
  "GOV-027 to GOV-033"),
 (28, "Money", [
   "A Sila account (prepaid balance) per paying company.",
   "The file fee and the MPCI fee.",
   "VAT on Sila's own fees, with tax invoices, receipts and credit notes.",
   "Payment in AED through Tap (cards, Apple Pay)."],
  "GOV-034 to GOV-039"),
 (29, "Screening and verification", [
   "The UAE's own terrorist list (EOCN) added to the sanctions lists.",
   "Every party, vessel and flow on a file screened.",
   "Companies verified with their UAE papers."],
  "GOV-040 to GOV-044, ARC-035"),
]),
("G", "Screens", [
 (30, "New and changed screens", [
   "New: legs on the file.",
   "New: several declarations on one file (the Customs tab).",
   "New: a deposits and deadlines tab on the file, and one screen across all files.",
   "New: the re-export file, linked to the file that brought the goods in.",
   "New: free-zone moves.",
   "New: self-clearance by the importer.",
   "New: MPCI screens and the filings desk.",
   "New: emirate and administration filters everywhere.",
   "New: the federal view.",
   "Changed: the new-file form, the file view, the broker desk, the declaration sheet, the customs desk, and registration with codes and cards per emirate."],
  "UXD-012 to UXD-057"),
]),
("H", "Removed or reversed in the UAE build", [
 (31, "What goes", [
   "The ban on goods from Israel, and the national import licence.",
   "KNET and Mobile ID.",
   "\u201cVAT not levied\u201d on the declaration: VAT and excise are now estimated.",
   "The step putting MOFA attestation before the declaration: it follows the filing.",
   "The old agency numbers on tariff lines: replaced by authority marks.",
   "Two existing fields that mean the opposite in the UAE get new names: transit and free zone."],
  "RUL-037, RUL-005, DEC Existing functions, UXD-019"),
]),
]

PARTIES = [
 ("Importer", ["Opens an import file.", "The broker files.", "The file ends at the declaration."],
  ["Opens any of the four flows, or confirms a file opened for it.", "Appoints a broker per emirate, or declares itself.", "Follows deadlines and deposits to the refund.", "Pays if it opened the file."]),
 ("Customs broker", ["One licence, one customs, one format.", "Free."],
  ["One desk across emirates, cards per emirate.", "A declaration sheet in each emirate's format, and upload files for SILS and Al Saqr.", "Records statuses, corrections, cancellations and refunds.", "Can open files for clients and pay for them."]),
 ("Forwarder or NVOCC", ["Sends the bill by link."],
  ["Opens files from house bills.", "Files MPCI through Sila.", "Consolidates house bills.", "Records delivery orders, terminal events and inland moves."]),
 ("Shipping line or agent", ["Issues bills."],
  ["Issues bills.", "Records delivery orders and arrival filings."]),
 ("Customs", ["One customs sees every shared file."],
  ["Each emirate sees only its own files.", "Sees deposits and exit proof.", "Gets its own monthly brief."]),
 ("Banks", ["Credits and collections."],
  ["The same, plus customs guarantees."]),
]

QUESTIONS = [
 ("Build the UAE as a profile and rules pack in the same codebase, not a separate copy?", "Yes", "Block 1"),
 ("On a file crossing emirates, each emirate sees its own leg and declaration in full, and of the other only the post, mode and status. OK?", "Yes", "Block 2"),
 ("ICP and NAIC see nothing by default, only what a federal instrument grants them. OK?", "Yes", "Block 2"),
 ("Re-export of goods that came in before Sila: allow it, linked to the original entry declaration's number?", "Yes: goods already in free zones are most of the re-export market", "OQ-08"),
 ("Splitting a file: no fee for the split part (a re-export opened from it is still charged)?", "Yes", "OQ-07"),
 ("If someone else opened the file, must the importer confirm before documents go to customs, unless its broker appointment already allows it?", "Yes", "OQ-09"),
 ("Can a broker open a file before the client signs the appointment, with the declaration waiting for the signature?", "Yes", "OQ-10"),
 ("Can the opener let customs see a file whose importer is not on Sila, by signing that it acts with the importer's authority?", "Yes", "OQ-11"),
 ("Self-clearance: should Sila staff check the importer's authorised representatives the same way as broker cards?", "Yes", "OQ-16"),
 ("Trade agreements: claim GCC origin by default, and a CEPA only when the party chooses it?", "Yes", "OQ-12"),
 ("Which CEPA schedules to load first: India, Türkiye, Indonesia, then by trade volume? Or the ones our first customers use?", "India, Türkiye, Indonesia first", "OQ-15"),
 ("Approval warnings from authority marks Sila maps itself: show them from launch as \u201cmay need approval\u201d?", "Yes", "OQ-13"),
 ("\u201cCharges you can expect\u201d: include the port operators' published charges, besides customs and federal fees?", "Yes", "OQ-14"),
 ("MPCI charge: once per bill when NAIC first accepts it, amendments free, charged again only for refiling after a cancellation or expiry?", "Yes", "OQ-18"),
 ("If the forwarder's balance is short when filing MPCI, send anyway and let the balance go negative?", "Yes: a security filing is never held for money", "OQ-20"),
 ("Shipping lines and agents filing MPCI through Sila: the same USD 15 per bill?", "Yes", "OQ-21"),
 ("MPCI for a house bill with no shipment file: keep it off (as the scope says), or allow it?", "Keep it off", "OQ-19"),
 ("Can a company's own system file MPCI through the API under a standing authority signed once, without a person signing each filing?", "Yes, ended at any time by the company", "OQ-05"),
 ("Free starter files for new companies, or free filings for new forwarders: none, or how many?", "Your call", "OQ-17"),
 ("Refund unused account balance when a company closes its account?", "Yes", "OQ-23"),
 ("A single-payment cap and a low-balance warning: use the defaults (warning below three file fees), or set your own values?", "Defaults", "OQ-22"),
 ("When banks examine a set of documents, should they see Sila's price finding against benchmarks?", "Yes, under CBUAE's guidance on trade-based money laundering", "OQ-24"),
 ("Use Sila's own anonymous median invoice prices as a customs benchmark beside UN Comtrade?", "Yes, with no trader ever named", "OQ-25"),
 ("A public page to verify a document by its number, with no account: bring it back for the UAE?", "Your call (removed earlier at your word)", "OQ-26"),
 ("First language on a first visit: the browser's language, else English for trade and broker screens and Arabic for customs and agencies?", "Yes", "OQ-27"),
 ("Who signs off the UAE Arabic: one pilot broker per emirate, or one for all?", "One per emirate", "OQ-28"),
 ("Keep trade records 10 years until a lawyer confirms 5 is enough?", "10 years", "OQ-02"),
]

e = html.escape
css = f"""
@font-face{{font-family:Inter;src:url(file://{FONTS}/inter-latin-400-static.ttf);font-weight:400}}
@font-face{{font-family:Inter;src:url(file://{FONTS}/inter-latin-500-static.ttf);font-weight:500}}
@font-face{{font-family:Inter;src:url(file://{FONTS}/inter-latin-600-static.ttf);font-weight:600}}
@page{{size:A4;margin:18mm 16mm 18mm 16mm}}
*{{box-sizing:border-box}}
body{{font-family:Inter,"Noto Naskh Arabic",sans-serif;color:#0b1d3b;font-size:10.2pt;line-height:1.45;margin:0}}
h1{{font-size:22pt;font-weight:600;margin:0 0 4pt}}
.sub{{color:#5d7090;font-size:10.5pt;margin-bottom:14pt}}
.intro{{background:#eef3fa;border:1px solid #d2deee;border-radius:8px;padding:10pt 12pt;margin-bottom:16pt}}
.intro p{{margin:3pt 0}}
h2{{font-size:15pt;font-weight:600;margin:20pt 0 8pt;padding-bottom:4pt;border-bottom:2px solid #2b5c9e;break-after:avoid}}
h3{{font-size:12pt;font-weight:600;margin:12pt 0 4pt;break-after:avoid}}
.block{{break-inside:avoid;margin-bottom:8pt}}
.pt{{display:grid;grid-template-columns:34pt 1fr;gap:4pt;margin:2.5pt 0}}
.n{{color:#2b5c9e;font-weight:600;font-variant-numeric:tabular-nums}}
.ref{{color:#8a9ab3;font-size:8.6pt;margin:3pt 0 0 38pt}}
.party{{break-inside:avoid;border:1px solid #d2deee;border-radius:8px;padding:8pt 10pt;margin-bottom:8pt}}
.cols{{display:grid;grid-template-columns:1fr 1fr;gap:12pt}}
.lab{{font-size:9pt;font-weight:600;color:#5d7090;margin-bottom:2pt}}
.q{{break-inside:avoid;display:grid;grid-template-columns:34pt 1fr;gap:4pt;margin:0 0 7pt;padding-bottom:7pt;border-bottom:1px solid #e6eef9}}
.rec{{color:#1b7f6b;font-size:9.4pt;margin-top:2pt}}
.qref{{color:#8a9ab3;font-size:8.6pt}}
.ans{{margin-top:3pt;color:#8a9ab3;font-size:9pt}}
"""

out = [f"<!doctype html><html lang='en'><head><meta charset='utf-8'><title>Sila in the UAE: how the system transforms</title><style>{css}</style></head><body>",
       "<h1>Sila in the UAE: how the system transforms</h1>",
       "<div class='sub'>For the owner's review · 25 December 2026 · built on docs/uae/SCOPE.md and the blueprint in docs/uae/blueprint/</div>",
       "<div class='intro'>"
       "<div class='pt'><span class='n'>0.1</span><span>Part I is the system, block by block: what exists today, what it becomes, what is new and what goes. Part II is how each party's work changes. Part III is the questions.</span></div>"
       "<div class='pt'><span class='n'>0.2</span><span>Every point has a number. Comment by number, for example \u201c6.4: no\u201d, \u201c20.10: USD 12\u201d or \u201cQ17: allow it\u201d.</span></div>"
       "<div class='pt'><span class='n'>0.3</span><span>Each block names the blueprint items behind it (for example FIL-004), where every mechanism, screen and button is set out in full.</span></div>"
       "<div class='pt'><span class='n'>0.4</span><span>Team, calendar, hosting and infrastructure are parked for later and are not in this document.</span></div>"
       "</div>",
       "<h2>Part I · The system, block by block</h2>"]
for letter, name, blocks in PARTS:
    out.append(f"<h3>{letter} · {e(name)}</h3>")
    for num, title, points, refs in blocks:
        rows = "".join(f"<div class='pt'><span class='n'>{num}.{k}</span><span>{e(p)}</span></div>" for k, p in enumerate(points, 1))
        out.append(f"<div class='block'><div class='pt' style='margin-top:6pt'><span class='n' style='font-size:11pt'>{num}</span><span style='font-weight:600;font-size:11pt'>{e(title)}</span></div>{rows}<div class='ref'>Blueprint: {e(refs)}</div></div>")

out.append("<h2>Part II · How each party's work changes</h2>")
for i, (who, today, uae) in enumerate(PARTIES, 1):
    t = "".join(f"<div class='pt'><span class='n'>W{i}.{k}</span><span>{e(x)}</span></div>" for k, x in enumerate(today, 1))
    u = "".join(f"<div class='pt'><span class='n'>W{i}.{k}</span><span>{e(x)}</span></div>" for k, x in enumerate(uae, len(today) + 1))
    out.append(f"<div class='party'><div class='pt'><span class='n' style='font-size:11pt'>W{i}</span><span style='font-weight:600;font-size:11pt'>{e(who)}</span></div>"
               f"<div class='cols'><div><div class='lab'>Today</div>{t}</div><div><div class='lab'>In the UAE</div>{u}</div></div></div>")

out.append("<h2>Part III · Questions</h2>")
for i, (q, rec, ref) in enumerate(QUESTIONS, 1):
    out.append(f"<div class='q'><span class='n'>Q{i}</span><div>{e(q)}<div class='rec'>Recommended: {e(rec)} <span class='qref'>· {e(ref)}</span></div></div></div>")
out.append("</body></html>")
open(OUT, "w", encoding="utf-8").write("\n".join(out))
print(OUT, sum(len(b[2]) for _, _, bl in PARTS for b in bl), "points,", len(QUESTIONS), "questions")
