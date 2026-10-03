const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "bank";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 1360, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.removeItem("sila_state"); localStorage.setItem("lang", "en"); localStorage.removeItem("sila_session"); });
  await p.goto(B + "/request/?t=t-0415-bank", { waitUntil: "networkidle" }); await p.waitForTimeout(700);
  // a document opens under the line that reads it
  await p.getByRole("button", { name: /^Invoice$/ }).first().click(); await p.waitForTimeout(400);
  ok(await p.getByRole("button", { name: "Download" }).first().isVisible(), "the invoice opens under the amount, with Download");
  await p.screenshot({ path: `${OUT}/inline-terms.png`, fullPage: true });
  // the documents list opens in place too
  await p.getByRole("button", { name: /^Open/ }).nth(3).click(); await p.waitForTimeout(400);
  ok((await p.getByRole("button", { name: "Download" }).count()) >= 1, "a listed document opens in place");
  // download all: the print sheet holds the cover and every document
  await p.evaluate(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });
  await p.getByRole("button", { name: /Download all documents/ }).click(); await p.waitForTimeout(600);
  const pages = await p.evaluate(() => document.querySelectorAll(".print-root .pkg-page").length);
  ok(pages === 5 && await p.evaluate(() => window.__printed === 1 && document.body.dataset.print === "docs"), `download all: cover and 4 documents ready to print (${pages} pages)`);
  await p.emulateMedia({ media: "print" });
  await p.pdf({ path: `${OUT}/download-all.pdf`, format: "A4" });
  await p.emulateMedia({ media: "screen" });
  ok(fs.statSync(`${OUT}/download-all.pdf`).size > 20000, "the PDF renders");
  // customs: the checks open their documents in place
  await p.evaluate(() => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws: "customs", org: "kgac", person: "p-fahad", exp: Date.now() + 36e5 })));
  await p.goto(B + "/customs/pack/?id=SF-26-0416#checks", { waitUntil: "networkidle" }); await p.waitForTimeout(700);
  await p.getByRole("button", { name: /^Invoice$/ }).first().click(); await p.waitForTimeout(400);
  ok(await p.getByRole("button", { name: "Download" }).first().isVisible(), "customs: a check's document opens in place");
  await p.screenshot({ path: `${OUT}/customs-checks-inline.png`, fullPage: true });
  console.log(out.join("\n")); console.log("errors:", errs.length ? errs.join(" | ") : "none");
  await browser.close(); srv.close();
})();
