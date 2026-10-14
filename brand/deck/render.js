// Prints deck.html to a 1920x1080-per-page PDF with Chromium, plus PNG previews of every slide.
// Run from this folder: NODE_PATH=$(npm root -g) node render.js [--previews]; DECK=plan prints plan.html (the business plan)
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

(async () => {
  const here = __dirname;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const deck = process.env.DECK || "deck";
  await page.goto("file://" + path.join(here, `${deck}.html`), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const out = path.join(here, deck === "plan" ? "Sila-Business-Plan.pdf" : "Sila-Trusted-Trade-Lane.pdf");
  await page.pdf({ path: out, width: "1920px", height: "1080px", printBackground: true, preferCSSPageSize: true });
  console.log("PDF", out, (fs.statSync(out).size / 1e6).toFixed(1) + " MB");
  if (process.argv.includes("--previews")) {
    const dir = path.join(here, deck === "plan" ? "previews-plan" : "previews");
    fs.mkdirSync(dir, { recursive: true });
    const n = await page.$$eval("section.slide", (s) => s.length);
    for (let i = 0; i < n; i++) {
      const el = (await page.$$("section.slide"))[i];
      await el.screenshot({ path: path.join(dir, `slide-${String(i + 1).padStart(2, "0")}.png`) });
    }
    console.log("previews", n);
  }
  await browser.close();
})();
