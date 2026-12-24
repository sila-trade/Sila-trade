const { chromium } = require("playwright"); const path = require("path");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("file://" + path.join(__dirname, "transformation.html"), { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  const out = "/home/user/sila-trade/docs/uae/UAE-SYSTEM-TRANSFORMATION.pdf";
  await p.pdf({ path: out, format: "A4", printBackground: true, displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: '<div style="font-family:Inter,sans-serif;font-size:8px;color:#8a9ab3;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>Sila in the UAE: how the system transforms</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" } });
  await b.close(); console.log(out);
})();
