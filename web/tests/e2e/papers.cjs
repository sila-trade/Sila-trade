// A company paper is the company's: a shipment missing the import licence asks for it once, on the home, and sends the
// importer to the company's papers; added there, it fills the shipment (and every other) by itself.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const { pickGoods, transport, CHAIRS } = require("./goods.cjs");
const ROOT = process.env.ROOT || path.resolve(__dirname, "../../out"), OUT = path.join(__dirname, "out", "papers");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on("pageerror", (e) => errs.push(e.message));
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  try {
    await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.clear(); localStorage.setItem("lang", "en"); });
    await p.evaluate(() => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws: "trade", org: "gulf", person: "p-fatima", exp: Date.now() + 36e5 })));
    await p.goto(B + "/trade/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    // the company's import licence isn't on its papers
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("sila_state")); s.papers = s.papers.filter((x) => !(x.org === "gulf" && x.type === "IL")); localStorage.setItem("sila_state", JSON.stringify(s)); });
    await p.goto(B + "/trade/new/", { waitUntil: "networkidle" });
    const cont = p.getByRole("button", { name: "Continue" });
    await p.getByRole("button", { name: /A new supplier/ }).click();
    await p.fill("#new-name", "Ningbo Seating Co."); await p.fill("#new-email", "sales@ningboseating.cn"); await p.locator("#new-country").selectOption("CN");
    await cont.click(); await pickGoods(p, [CHAIRS]); await cont.click();
    await transport(p, "Ningbo", { term: /^FOB/, payment: /Pay later/ }); await cont.click();
    await p.getByRole("button", { name: /^Choose later/ }).click();
    await p.getByRole("button", { name: /^Open the file/ }).click(); await p.waitForURL(/trade\/shipment/); await p.waitForTimeout(800);
    const file = new URL(p.url()).searchParams.get("id");
    let s = await st();
    ok(!s.shipments.find((x) => x.id === file).checklist.find((i) => i.type === "IL").doc, "the new shipment waits for the import licence");
    // the home asks for it once, for the company
    await p.goto(B + "/trade/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    ok(await p.getByText("Add your import licence to your company papers").count() === 1, "home: one line to add the import licence to the company's papers");
    const needs = p.locator("div.glass", { has: p.getByRole("heading", { name: /^Needs you/ }) });
    ok(!(await needs.getByText(/Your turn: add the import licence/).count()), "home: no line per shipment for it");
    await p.screenshot({ path: path.join(OUT, "home.png") });
    await p.getByRole("link", { name: "Add your import licence to your company papers" }).click(); await p.waitForURL(/papers\/\?add=IL/); await p.waitForTimeout(600);
    ok(await p.getByRole("dialog", { name: "Import licence" }).isVisible(), "the company's papers open on adding the import licence");
    await p.getByRole("button", { name: "Use an example document" }).click(); await p.waitForTimeout(200);
    await p.getByRole("button", { name: "Sign and add" }).click(); await p.waitForTimeout(300);
    const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: /^Sign/ }).last().click(); await p.waitForTimeout(3300);
    s = await st();
    const paper = s.papers.find((x) => x.org === "gulf" && x.type === "IL");
    ok(!!paper, "the import licence is on the company's papers");
    ok(s.shipments.find((x) => x.id === file).checklist.find((i) => i.type === "IL").doc === paper?.doc, "and the shipment took it from there");
  } catch (e) { ok(false, "ERROR " + e.message); }
  console.log(out.join("\n")); console.log(errs.length ? "errors: " + errs.join(" | ") : "errors: none");
  await browser.close(); srv.close();
  process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
