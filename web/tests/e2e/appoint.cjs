// The importer invites its broker while opening a file: the file waits for them. Once they register, the importer's
// home and the file say so, with the appointment to sign; signing it hands them the file.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const { pickGoods, transport, DESKS } = require("./goods.cjs");
const ROOT = process.env.ROOT || path.resolve(__dirname, "../../out"), OUT = path.join(__dirname, "out", "appoint");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on("pageerror", (e) => errs.push(e.message));
  const as = (ws, org, person) => p.evaluate((s) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ...s, exp: Date.now() + 36e5 })), { ws, org, person });
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const sign = async (confirm) => { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: confirm }).click(); await p.waitForTimeout(3300); };
  try {
    await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.clear(); localStorage.setItem("lang", "en"); });
    await as("trade", "gulf", "p-fatima");
    // a file opened with the broker invited on the way
    await p.goto(B + "/trade/new/", { waitUntil: "networkidle" });
    const cont = p.getByRole("button", { name: "Continue" });
    await p.getByRole("button", { name: /A new supplier/ }).click();
    await p.fill("#new-name", "Foshan Office Furniture Co."); await p.fill("#new-email", "sales@foshanoffice.cn"); await p.locator("#new-country").selectOption("CN");
    await cont.click(); await pickGoods(p, [DESKS]); await cont.click();
    await transport(p, "Foshan", { term: /^FOB/, payment: /Pay later/ }); await cont.click();
    await p.getByRole("button", { name: /^Invite my broker/ }).click();
    await p.fill("#ib-name", "Fahaheel Clearing"); await p.fill("#ib-email", "ops@fahaheel-clearing.example");
    await p.getByRole("button", { name: /^Open the file/ }).click(); await p.waitForURL(/trade\/shipment/); await p.waitForTimeout(800);
    const file = new URL(p.url()).searchParams.get("id");
    let s = await st();
    const broker = Object.values(s.orgs).find((o) => o.name.en === "Fahaheel Clearing");
    ok(s.shipments.find((x) => x.id === file)?.awaitingBroker === broker?.id, "the file waits for the invited broker");
    ok(!/Sign Fahaheel/.test(await p.locator("main").innerText()), "nothing to sign before they register");
    // the brokerage registers from its invitation
    await p.goto(B + `/register/?invite=${broker.id}`, { waitUntil: "networkidle" });
    for (const [id, v] of [["#r-cr", "CR 771020"], ["#r-licence", "CB-2026-771"], ["#r-person", "Yousef Al-Ali"], ["#r-personEmail", "yousef@fahaheel-clearing.example"]]) await p.fill(id, v);
    while (await p.getByRole("button", { name: "Use an example" }).count()) { await p.getByRole("button", { name: "Use an example" }).first().click(); await p.waitForTimeout(100); }
    await p.getByRole("button", { name: "Register and start" }).click(); await p.waitForTimeout(800);
    // the importer's home says what to do, first
    await as("trade", "gulf", "p-fatima");
    await p.goto(B + "/trade/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    const needs = p.locator("ul").filter({ hasText: "Sign Fahaheel Clearing's appointment" }).first();
    ok(await needs.isVisible(), "home: sign the registered broker's appointment, in Needs you");
    ok(/1 file goes to them as you sign/.test(await needs.innerText()), "home: and the file waiting goes to them");
    ok(!(await p.getByText("Your turn: choose your broker").count()), "home: the file doesn't ask to choose a broker again");
    await p.screenshot({ path: path.join(OUT, "home.png") });
    // and the file, at the top
    await p.goto(B + `/trade/shipment/?id=${file}`, { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    ok(await p.getByRole("heading", { name: "Your turn: sign Fahaheel Clearing's appointment" }).isVisible(), "file: the appointment to sign is its next step");
    await p.screenshot({ path: path.join(OUT, "file.png") });
    await p.getByRole("button", { name: "Sign the appointment" }).first().click(); await sign("Sign appointment");
    s = await st();
    ok(s.mandates.some((m) => m.importer === "gulf" && m.broker === broker.id && m.state === "active"), "signed: the appointment is active");
    ok(s.shipments.find((x) => x.id === file)?.broker === broker.id, "and the file went to them");
    ok(!(await p.getByText(/sign Fahaheel Clearing's appointment/i).count()), "nothing left to sign");
  } catch (e) { ok(false, "ERROR " + e.message); }
  console.log(out.join("\n")); console.log(errs.length ? "errors: " + errs.join(" | ") : "errors: none");
  await browser.close(); srv.close();
  process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
