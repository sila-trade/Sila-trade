"""Links the owner opens from the UAE: the official pages this machine cannot open, what to save from each, and a drop box
per link that uploads the saved files to the artifact (assets) and records them (db collection files).
python3 links_page.py -> links/index.html"""
import html, importlib.util, io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("rp", os.path.join(HERE, "review_page.py"))
rp = importlib.util.module_from_spec(spec)
_o = sys.stdout; sys.stdout = io.StringIO(); spec.loader.exec_module(rp); sys.stdout = _o
e = html.escape

# (key, title, url, what to save)
GROUPS = [
 ("Federal", [
  ("fed-legislation", "UAE Legislation portal: federal laws and Cabinet resolutions", "https://uaelegislation.gov.ae/en",
   "Search each of these and press its download button for the PDF: the GCC Common Customs Law as the UAE ratified it and its rules; Federal Decree-Law 8/2017 on VAT and its Executive Regulation; Federal Decree-Law 7/2017 on excise; Cabinet Resolution 119/2024 (the customs tariff); Federal Decree-Law 43/2023 (Maritime Law); Federal Decree-Law 46/2021 (electronic transactions); Federal Decree-Law 45/2021 (personal data); Federal Law 10/2015 (food safety); Federal Decree-Law 50/2022 (commercial transactions); Federal Decree-Law 14/2021 (ICP). Also anything listed under customs, trade or ports."),
  ("fed-cr-43-2022", "Cabinet Resolution 43/2022: certificates of origin", "https://uaelegislation.gov.ae/en/legislations/1553/download", "The PDF it downloads."),
  ("icp-customs", "ICP: customs affairs", "https://icp.gov.ae/en/customs-affair", "Every page and file under customs: laws, regulations, decisions, the tariff, prohibited and restricted goods. Save each page as PDF and each file as it downloads."),
  ("icp-overview", "ICP: overview of UAE customs", "https://icp.gov.ae/en/overview-of-uae-customs-en/", "The page, and any file linked from it."),
  ("icp-gcc-union", "ICP: the GCC customs union", "https://icp.gov.ae/en/customs-union-for-gcc/", "The page, and any file linked from it."),
  ("icp-aeo", "ICP: Authorised Economic Operator", "https://icp.gov.ae/en/economic-operator/", "The page and the programme's guide or rules."),
  ("moft-cepa", "Ministry of Foreign Trade: trade agreements (CEPAs)", "https://www.moft.gov.ae/en", "For every CEPA: the agreement text, its rules of origin chapter, the tariff schedules and the certificate of origin form."),
  ("moe", "Ministry of Economy", "https://www.economy.gov.ae", "The certificates of origin law and its implementing regulation; the commercial agencies law; the consumer protection law and any import rules."),
  ("moiat", "MoIAT: industry, standards and conformity", "https://moiat.gov.ae/en", "Every technical regulation for imported products, the ECAS and EQM conformity schemes, halal certification rules, and the list of regulated products."),
  ("fanr", "FANR: nuclear regulation", "https://www.fanr.gov.ae", "The regulation and procedure for importing radiation sources and radioactive material."),
  ("cbuae", "Central Bank of the UAE", "https://www.centralbank.ae", "The guidance on trade-based money laundering (November 2025) and the AML rules for trade finance."),
  ("uae-gov-customs", "UAE government portal: clearing customs and paying duty", "https://u.ae/en/information-and-services/finance-and-investment/taxation/clearing-the-customs-and-paying-customs-duty", "The page."),
 ]),
 ("Dubai", [
  ("dxb-customs", "Dubai Customs", "https://www.dubaicustoms.gov.ae/en/", "Under Policies and Notices: every customs notice and circular (2018 to 2026) as PDF; the procedures and declaration types; deposits, guarantees and refunds; the fee schedule; broker licensing; importer codes."),
  ("dxb-cn-5-2026", "Dubai Customs notice CN 5/2026", "https://www.dubaicustoms.gov.ae/en/PoliciesAndNotices/Notices/CN5_2026.pdf", "The PDF."),
  ("dxb-vsg", "Dubai Customs: Virtual Stock Guarantee", "https://www.dubaicustoms.gov.ae/en/PoliciesAndNotices/Pages/virtualstockguarantee.aspx", "The page and its linked files."),
  ("dxb-offences", "Dubai Customs: customs offences and fines", "https://www.dubaicustoms.gov.ae/en/mobile/Pages/CustomsOffences.aspx", "The page."),
  ("dxb-legislation", "Dubai Legislation portal", "https://dlp.dubai.gov.ae/en", "Dubai Customs' law and decisions; Dubai Municipality's food import orders; Dubai Maritime Authority decisions on delivery orders; the laws of the free zones (JAFZA, DAFZA, DMCC, Dubai South)."),
  ("dxb-coo-7-2024", "Dubai Chambers Resolution 7/2024: certificates of origin", "https://dlp.dubai.gov.ae/Legislation%20Reference/2024/DC%20Board%20of%20Directors%20Resolution%20No.%20(7)%20of%202024%20Approving%20%20Issuing%20Certificates%20of%20Origin.html", "The page."),
 ]),
 ("Abu Dhabi", [
  ("auh-kezad", "KEZAD (Khalifa Economic Zones)", "https://www.kezad.ae", "The customs and import rules for companies in KEZAD: bringing goods in, moving them to the mainland, re-export."),
 ]),
 ("Ajman", [
  ("ajm-reexport", "Ajman: re-export declaration service", "https://ajman.ae/en/servicecatalog/services/2969", "The service page: documents, fee, conditions."),
  ("ajm-fz-transfer", "Ajman: transfer between free zone companies", "https://ajman.ae/en/servicecatalog/services/2963", "The service page."),
  ("ajm-customs", "Ajman Customs services", "https://ajman.ae/en/servicecatalog", "Every Ajman Customs service page: declarations, importer codes, deposits, transit, fees."),
 ]),
]

def card(key, title, url, save):
    return (f'<div class="pt" data-item="{key}"><p><b>{e(title)}</b></p>'
            f'<p><a class="go" href="{e(url)}" target="_blank" rel="noopener">{e(url)}</a></p>'
            f'<p class="save">Save: {e(save)}</p>'
            f'<label class="drop" id="d-{key}"><input type="file" multiple data-item="{key}" aria-label="Drop the files saved from {e(title)}">'
            f'<span>Drop the saved files here, or tap to choose</span></label>'
            f'<ul class="files" id="f-{key}"></ul><p class="up" id="u-{key}" aria-live="polite"></p>'
            + rp.box(key, "this link") + '</div>')

body, links, n = [], [], 0
for name, items in GROUPS:
    sid = "g-" + name.lower().replace(" ", "-")
    links.append(f'<a href="#{sid}">{e(name)} ({len(items)})</a>')
    body.append(f'<section id="{sid}"><h2>{e(name)}</h2>' + "".join(card(*it) for it in items) + '</section>')
    n += len(items)

CSS = rp.CSS + """
.go{color:var(--sea);word-break:break-all;font-size:15px}
.save{color:var(--ink)!important}
.drop{position:relative;display:flex;align-items:center;justify-content:center;min-height:64px;margin:6px 0 4px;border:2px dashed #b9c8dc;border-radius:10px;color:var(--mute);font-size:15px;text-align:center;padding:10px;cursor:pointer}
.drop.over{border-color:var(--sea);color:var(--sea);background:#f4f8fd}
.drop input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
.files{list-style:none;margin:4px 0 0;padding:0}
.files li{font-size:14px;color:var(--ok);padding:2px 0}
.up{font-size:13px;min-height:16px;margin:0!important}
.up.bad{color:var(--bad)!important}.up.busy{color:var(--sea)!important}
"""

UPLOAD_JS = r"""
{
const byItem = {};
const files = document.querySelectorAll('input[type=file][data-item]');
const list = k => document.getElementById("f-" + k), msg = (k, cls, t) => { const el = document.getElementById("u-" + k); el.className = "up " + cls; el.textContent = t; };
function show(k) {
  const ul = list(k); ul.textContent = "";
  for (const f of byItem[k] || []) { const li = document.createElement("li"); li.textContent = "Received: " + f.name + " (" + Math.max(1, Math.round((f.size || 0) / 1024)) + " KB)"; ul.appendChild(li); }
}
let assets = null, db = null;
async function send(k, picked) {
  if (!assets || !db) { msg(k, "bad", "Uploading isn't available in this view. Open the page on claude.ai, signed in."); return; }
  let done = 0;
  for (const file of picked) {
    msg(k, "busy", "Sending " + file.name + "…");
    try {
      const r = await assets.upload(file);
      await db.doc("files/" + r.id).set({ item: k, name: file.name, size: file.size, asset: r.id, type: file.type || "", at: new Date().toISOString() });
      done++;
    } catch (err) {
      msg(k, "bad", "Not sent: " + file.name + " (" + ((err && (err.message || err.code)) || "error") + "). Try again, or save it as PDF.");
      return;
    }
  }
  msg(k, "", done ? (done === 1 ? "1 file received" : done + " files received") : "");
}
for (const inp of files) {
  const k = inp.dataset.item, zone = document.getElementById("d-" + k);
  inp.addEventListener("change", () => { const picked = [...inp.files]; inp.value = ""; if (picked.length) send(k, picked); });
  zone.addEventListener("dragover", ev => { ev.preventDefault(); zone.classList.add("over"); });
  zone.addEventListener("dragleave", () => zone.classList.remove("over"));
  zone.addEventListener("drop", ev => { ev.preventDefault(); zone.classList.remove("over"); const picked = [...(ev.dataTransfer?.files || [])]; if (picked.length) send(k, picked); });
}
(async () => {
  try { assets = await (window.claude?.use ? window.claude.use("assets") : null); } catch (e) { assets = null; }
  try { db = await (window.claude?.use ? window.claude.use("db") : null); } catch (e) { db = null; }
  if (!assets) for (const inp of files) msg(inp.dataset.item, "bad", "Uploading isn't available in this view. Open the page on claude.ai, signed in.");
  if (db) db.collection("files").onSnapshot(snap => {
    for (const k in byItem) byItem[k] = [];
    for (const d of snap.docs) { const v = d.data() || {}; if (typeof v.item !== "string") continue; (byItem[v.item] ||= []).push({ name: String(v.name || "file"), size: Number(v.size) || 0 }); }
    for (const inp of files) show(inp.dataset.item);
  }, () => {});
})();
}
"""

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sila UAE corpus links</title>
<meta name="claude:search" content="A list of official UAE government links to open in a browser, each with what to save from it and a box to drop the saved files, which go straight to Claude for the legislative corpus. White page, one column.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<header><div class="wrap">
<h1>UAE corpus: links to open</h1>
<p class="lead">These official pages don't answer requests from my machine. Open each in your browser, save what it says (a PDF as it downloads; a web page with Print, then Save as PDF), and drop the files on its card: they come straight to me. Everything else I fetch myself.</p>
<p class="lead">This is the first {n}. The full list, one link per law, notice and fee schedule, is being compiled now and will be added to this page.</p>
<nav>{''.join(links)}</nav>
</div></header>
<div class="bar"><div class="wrap"><span id="all" class="busy">Loading…</span><span id="count"></span></div></div>
<main class="wrap"><p id="note" role="status"></p>
{''.join(body)}
<footer>Each card also has a box for a note (for example: the page needs a login, or the file is in Arabic only).</footer>
</main>
<script>{rp.JS}</script>
<script>{UPLOAD_JS}</script>
</body></html>"""
out = os.path.join(HERE, "links"); os.makedirs(out, exist_ok=True)
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)
print(os.path.join(out, "index.html"), n, "links")
