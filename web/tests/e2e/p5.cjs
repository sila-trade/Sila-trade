// An approval from another agency, applied for before the declaration: apply and note the reference, the inspection
// date, then the certificate. And the KUCAS goods: the exporter's inspection report is all Sila asks; PAI's certificate
// follows in its own system after the declaration.
const { pickGoods } = require("./goods.cjs");
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "p5"; fs.mkdirSync(OUT, { recursive: true });
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".mp4": "video/mp4" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.removeItem("sila_state"); localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws: "trade", org: "gulf", person: "p-fatima", exp: Date.now() + 36e5 })); });
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const item = async (type) => (await st()).shipments.find((s) => s.id === "SF-26-0412").checklist.find((i) => i.type === type);
  const card = async () => (await p.locator("section[aria-label='Next step']").innerText()).replace(/\n+/g, " | ");
  const next = (name) => p.locator("section[aria-label='Next step']").getByRole("button", { name });
  try {
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" });
    let c = await card(); console.log("0:", c);
    ok(/Waiting on Ningbo/.test(c) && /inspection report/.test(c) && !/certificate of conformity/i.test(c) && !(await item("COC")), "KUCAS goods: the exporter's inspection report is asked; PAI's certificate isn't on the checklist");
    // the importer adds a line of mobile phones: CITRA's type approval, the importer's to apply for before the declaration
    await p.getByRole("button", { name: "Correct the details" }).click();
    await pickGoods(p, ["851713000000"]);
    await p.getByRole("button", { name: "Save the corrections" }).click(); await p.waitForTimeout(600);
    ok(!!(await item("TYPE")) && (await item("TYPE")).owner === "gulf", "the phones bring CITRA's type approval, the importer's to apply for");
    c = await card(); console.log("1:", c);
    // CITRA's type approval is applied for with the manufacturer's declaration of conformity: the supplier is asked for it
    ok((await item("DOCONF"))?.owner === "ningbo", "the supplier is asked for the declaration of conformity");
    ok(/Waiting on Ningbo/.test(c) && /declaration of conformity/.test(c) && /Then you apply for the type approval \(CITRA\) with their declaration of conformity/.test(c), "the next step: the supplier's declaration, then the importer applies with it");
    // an importer may apply (or hold the approval already) before it comes: from the document's own sheet
    await p.getByRole("tab", { name: /Documents/ }).click(); await p.waitForTimeout(300);
    await p.locator("li").getByRole("button", { name: "Type approval (CITRA)", exact: true }).first().click(); await p.waitForTimeout(400);
    const tsheet = await p.getByRole("dialog").innerText();
    ok(/a model it has already approved needs no new application: submit that certificate/.test(tsheet), "the sheet: a model already approved is submitted as it is");
    await p.getByRole("dialog").getByLabel("Application reference").fill("CITRA-TA-26-4410");
    await p.screenshot({ path: `${OUT}/sheet-apply.png` });
    await p.getByRole("dialog").getByRole("button", { name: "Mark applied" }).click(); await p.waitForTimeout(400);
    ok((await item("TYPE")).progress?.ref === "CITRA-TA-26-4410", "applied with its reference");
    await p.getByRole("dialog").locator("input[type=date]").fill(new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10));
    await p.getByRole("dialog").getByRole("button", { name: "Save" }).click(); await p.waitForTimeout(400);
    ok(!!(await item("TYPE")).progress?.inspectionOn, "inspection date saved");
    ok(/When it.s issued, submit it here|Submit it here once it.s issued/.test(await p.getByRole("dialog").innerText()), "the sheet says the certificate comes once approved");
    await p.screenshot({ path: `${OUT}/sheet-applied.png` });
    await p.keyboard.press("Escape");
    // applied: the importer waits for the agency, then submits the certificate it grants
    await p.getByRole("tab", { name: /Overview/ }).click(); await p.waitForTimeout(300);
    c = await card(); console.log("2:", c);
    ok(/Waiting for/.test(c) && /CITRA-TA-26-4410/.test(c) && await next("Submit the type approval").count() > 0, "waiting for the agency, with the type approval to submit once granted");
    await p.screenshot({ path: `${OUT}/file-waiting.png`, fullPage: true });
  } catch (e) { console.log("ERROR", e.message.split("\n")[0]); await p.screenshot({ path: `${OUT}/error.png`, fullPage: true }); }
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); srv.close();
})();
