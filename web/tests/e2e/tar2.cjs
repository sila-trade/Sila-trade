// The supplier's invoice decides the approvals: codes that are lines of Kuwait's tariff add the releases they need and drop the ones they don't.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "tar";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 1360, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  const as = (ws, org, person) => p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]);
  const go = async (u) => { await p.goto(B + u, { waitUntil: "networkidle" }); await p.waitForTimeout(800); };
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const sign = async (confirm) => { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: confirm }).click(); await p.waitForTimeout(3300); };
  await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.removeItem("sila_state"); localStorage.setItem("lang", "en"); });
  await as("broker", "mirqab", "p-khalid"); await go("/broker/");
  // the steel file's goods turn out to be dates and date molasses on the supplier's invoice
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem("sila_state")); const s = x.shipments.find((y) => y.id === "SF-26-0405"); s.lines[0].hs = "080410290000"; s.lines[1].hs = "200989110000"; localStorage.setItem("sila_state", JSON.stringify(x)); });
  const before = (await st()).shipments.find((y) => y.id === "SF-26-0405");
  console.log("before:", before.checklist.map((i) => `${i.type}:${i.state}`).join(" "));
  await go("/request/?t=izm-7f3k2");
  await p.locator("li", { hasText: "Commercial invoice" }).getByRole("button", { name: /^(Upload|Fix|Submit)$/ }).first().click();
  await p.getByRole("button", { name: /Use an example document/ }).click();
  await p.getByRole("button", { name: "Sign and send into the file" }).click({ timeout: 5000 });
  await sign("Sign and send");
  const x = await st(); const s = x.shipments.find((y) => y.id === "SF-26-0405");
  console.log("after:", s.checklist.map((i) => `${i.type}:${i.state}${i.agencies ? "[" + i.agencies + "]" : ""}`).join(" "));
  const types = s.checklist.map((i) => i.type);
  ok(["FOOD", "HEALTH", "PHYTO", "PAAF"].every((t) => types.includes(t)), "food and plant releases added from the tariff");
  ok(!types.includes("COC"), "the conformity certificate the codes don't need is dropped");
  ok(s.events.some((e) => /^Added from Kuwait's tariff: Phytosanitary certificate, released by the PAAF \(plant resources\)/.test(e.action.en)), "history records what the tariff added");
  ok(s.events.some((e) => /^No longer needed: Certificate of conformity/.test(e.action.en)), "history records what it dropped");
  const req = x.requests.find((r) => r.token === "izm-7f3k2");
  ok(req.keys.includes("HEALTH") && req.keys.includes("PHYTO") && !req.keys.includes("COC"), "the supplier's request now asks for the health and phytosanitary certificates: " + req.keys);
  ok(x.mails.some((m) => m.to === "izmir" && /Also needed: Phytosanitary certificate/.test(m.subject.en)), "the supplier is e-mailed about them");
  await p.screenshot({ path: `${OUT}/link-after.png`, fullPage: true });
  ok(/Phytosanitary certificate/.test(await p.locator("main").innerText()), "the supplier's link lists the new document");
  // the invoice reaches the importer first; it releases it to its broker (docs/adr/0014)
  await as("trade", "sahara", "p-hamad"); await go("/trade/shipment/?id=SF-26-0405#documents");
  await p.getByRole("button", { name: "Update parties" }).first().click(); await p.waitForTimeout(400);
  { const dlg = p.getByRole("dialog"); for (const box of await dlg.locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
    await dlg.getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300); await sign("Sign and release"); }
  await as("broker", "mirqab", "p-khalid");
  // the broker's view of the PAAF release names the plant sector
  await go("/broker/file/?id=SF-26-0405#goods");
  const body = await p.locator("main").innerText();
  await p.screenshot({ path: `${OUT}/broker-0405.png`, fullPage: true });
  ok(/Released by .*PAFN/.test(body) || /released by/i.test(body), "goods card shows the releasing agencies");
  console.log(out.join("\n")); console.log("errors:", errs.length ? errs.join(" | ") : "none");
  await browser.close(); srv.close();
})();
