// A Markdown report as a print-safe A4 PDF in Sila's look: the same static Inter as the one-pager, the mark, plain
// tables, the numbered steps as the app draws them. Covers the Markdown the build docs use (headings, paragraphs, bold,
// code, links, tables, lists).
//   node brand/onepager/report.cjs docs/build/LAUNCH.md       → docs/build/LAUNCH.pdf
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const HERE = __dirname, NM = path.resolve(HERE, "../../web/node_modules");
const url = (f) => "file://" + f;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(s) {
  return s.split(/(`[^`]+`)/).map((part) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) return `<code>${esc(part.slice(1, -1))}</code>`;
    return esc(part)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${h}">${t}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  }).join("");
}

function render(md) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0, title = "", leadDone = false;
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,3}) (.*)/))) {
      const n = m[1].length;
      if (n === 1) title = m[2];
      out.push(`<h${n}>${inline(m[2])}</h${n}>`);
      i++; continue;
    }
    if (l.trim().startsWith("|") && lines[i + 1] && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const head = cells(l);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(cells(lines[i++]));
      out.push(`<table class="c${head.length}"><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${
        rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    if (/^\d+\. /.test(l) || /^- /.test(l)) {
      const ordered = /^\d+\. /.test(l), items = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : /^- /.test(lines[i]))) {
        let text = lines[i++].replace(/^(\d+\.|-) /, "");
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) text += " " + lines[i++].trim();
        items.push(text);
      }
      out.push(ordered
        ? `<ol class="steps">${items.map((t, k) => `<li><i>${k + 1}</i><div>${inline(t)}</div></li>`).join("")}</ol>`
        : `<ul>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`);
      continue;
    }
    const lead = !leadDone && title, sep = lead ? "\n" : " "; // the lead keeps its line breaks (the date on its own)
    let text = l.trim();
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#|\||\d+\. |- )/.test(lines[i].trim())) text += sep + lines[i++].trim();
    out.push(lead ? `<p class="lead">${text.split("\n").map(inline).join("<br>")}</p>` : `<p>${inline(text)}</p>`);
    leadDone = true;
  }
  return { title, body: out.join("\n") };
}

function page({ title, body }) {
  const f = (w) => `@font-face{font-family:Inter;src:url(${url(path.join(HERE, `fonts/inter-${w}.ttf`))}) format("truetype");font-weight:${w}}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
${f(400)}${f(500)}${f(600)}
@font-face{font-family:Plex;src:url(${url(path.join(NM, "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2"))}) format("woff2");font-weight:400}
:root{--navy:#0e2a4f;--ink:#2a4165;--muted:#5b7090;--accent:#2f5fa7;--ice:#eef3fa;--line:#d5e0ef}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Plex,sans-serif;font-size:9.4pt;line-height:1.5;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.logo{display:flex;align-items:center;gap:2.2mm;margin-bottom:7mm}
.logo img{height:7mm}
.logo b{font-weight:600;font-size:13pt;color:var(--navy);letter-spacing:-.01em}
h1{font-weight:600;font-size:20pt;line-height:1.15;color:var(--navy);letter-spacing:-.015em}
p.lead{margin-top:2.5mm;font-size:10pt;color:var(--muted)}
h2{font-weight:600;font-size:12.5pt;color:var(--navy);letter-spacing:-.005em;margin:8mm 0 2.5mm;break-after:avoid}
h3{font-weight:600;font-size:10.5pt;color:var(--navy);margin:5mm 0 2mm;break-after:avoid}
p{margin-top:3mm}
h2+p{margin-top:0}
b{font-weight:600;color:var(--navy)}
a{color:var(--accent);text-decoration:underline;text-decoration-thickness:.2mm;text-underline-offset:.6mm}
code{font-family:inherit;font-size:.92em;font-weight:500;color:var(--navy);background:var(--ice);border-radius:.8mm;padding:0 .8mm;white-space:nowrap}
table{width:100%;border-collapse:collapse;margin-top:3.5mm;font-size:8.4pt;line-height:1.45;table-layout:fixed}
th{background:var(--ice);font-weight:600;color:var(--navy);text-align:left}
th,td{border:.25mm solid var(--line);padding:1.7mm 2.2mm;vertical-align:top}
td:first-child{font-weight:600;color:var(--navy)}
tr{break-inside:avoid}
table.c4 th:nth-child(1){width:17%}table.c4 th:nth-child(2){width:24%}table.c4 th:nth-child(3){width:27%}
table.c3 th:nth-child(1){width:30%}table.c3 th:nth-child(2){width:31%}
table+p{margin-top:3.5mm}
ol.steps{list-style:none;margin-top:3.5mm}
ol.steps li{display:flex;gap:3mm;margin-top:2.6mm;break-inside:avoid}
ol.steps i{flex:none;display:flex;align-items:center;justify-content:center;width:5.2mm;height:5.2mm;margin-top:.1mm;border-radius:50%;background:var(--navy);color:#fff;font-style:normal;font-weight:600;font-size:7.6pt}
ul{margin-top:2.5mm;padding-left:4.5mm;font-size:8.6pt;color:var(--muted)}
ul li{margin-top:1.2mm}
ul li::marker{color:var(--accent)}
</style></head><body>
<div class="logo"><img src="${url(path.join(HERE, "img/mark.png"))}" alt=""><b>Sila</b></div>
${body}
</body></html>`;
}

(async () => {
  const src = path.resolve(process.argv[2] || "docs/build/LAUNCH.md");
  const dest = src.replace(/\.md$/, ".pdf"), html = path.join(HERE, "report.html");
  fs.writeFileSync(html, page(render(fs.readFileSync(src, "utf8"))));
  // The page-number footer is drawn before web fonts load, so Inter is handed to Chromium as a system font
  const fc = path.join(require("os").tmpdir(), "sila-report-fonts.conf");
  fs.writeFileSync(fc, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><include ignore_missing="yes">/etc/fonts/fonts.conf</include><dir>${path.join(HERE, "fonts")}</dir></fontconfig>`);
  const browser = await chromium.launch({ env: { ...process.env, FONTCONFIG_FILE: fc } });
  const p = await browser.newPage();
  await p.goto(url(html), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({
    path: dest, format: "A4", printBackground: true, displayHeaderFooter: true,
    margin: { top: "16mm", right: "17mm", bottom: "18mm", left: "17mm" },
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;padding:0 17mm;font-family:Inter,sans-serif;font-size:7.5pt;color:#5b7090;display:flex;justify-content:space-between">
      <span class="title"></span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log("wrote", path.relative(process.cwd(), dest));
})();
