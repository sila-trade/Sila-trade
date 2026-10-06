// The importer invites its broker while opening a file, and another one from a second file: each file waits for its
// own. Once they register, each file's line on the importer's home and the file say so, with the appointment to sign;
// signing it hands them their file, and only theirs.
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
    const open = async (supplier, email, broker) => {
      await p.goto(B + "/trade/new/", { waitUntil: "networkidle" });
      const cont = p.getByRole("button", { name: "Continue" });
      await p.getByRole("button", { name: /A new supplier/ }).click();
      await p.fill("#new-name", supplier); await p.fill("#new-email", email); await p.locator("#new-country").selectOption("CN");
      await cont.click(); await pickGoods(p, [DESKS]); await cont.click();
      await transport(p, "Foshan", { term: /^FOB/, payment: /Pay later/ }); await cont.click();
      await broker();
      await p.getByRole("button", { name: /^Open the file/ }).click(); await p.waitForURL(/trade\/shipment/); await p.waitForTimeout(800);
      return new URL(p.url()).searchParams.get("id");
    };
    const file = await open("Foshan Office Furniture Co.", "sales@foshanoffice.cn", async () => {
      await p.getByRole("button", { name: /^Invite my broker/ }).click();
      await p.fill("#ib-name", "Fahaheel Clearing"); await p.fill("#ib-email", "ops@fahaheel-clearing.example");
    });
    let s = await st();
    const broker = Object.values(s.orgs).find((o) => o.name.en === "Fahaheel Clearing");
    ok(s.shipments.find((x) => x.id === file)?.awaitingBroker === broker?.id, "the file waits for the invited broker");
    ok(!/appoint Fahaheel/i.test(await p.locator("main").innerText()), "nothing to sign before they register");
    // a second file, its broker chosen later, from the file: another brokerage, invited for that file
    const file2 = await open("Ningbo Seating Co.", "sales@ningboseating.cn", () => p.getByRole("button", { name: /^Choose later/ }).click());
    await p.getByRole("button", { name: "Choose your broker" }).first().click(); await p.waitForTimeout(300);
    await p.fill("#bm-name", "Ahmadi Clearing"); await p.fill("#bm-email", "desk@ahmadi-clearing.example");
    await p.getByRole("button", { name: "Send the invitation" }).click(); await p.waitForTimeout(500);
    s = await st();
    const broker2 = Object.values(s.orgs).find((o) => o.name.en === "Ahmadi Clearing");
    ok(s.shipments.find((x) => x.id === file2)?.awaitingBroker === broker2?.id, "invited from the second file: that file waits for them");
    ok(s.shipments.find((x) => x.id === file)?.awaitingBroker === broker.id, "and the first still waits for its own");
    // both brokerages register from their invitations
    const register = async (id, cr, lic, name, email) => {
      await p.goto(B + `/register/?invite=${id}`, { waitUntil: "networkidle" });
      for (const [f, v] of [["#r-cr", cr], ["#r-licence", lic], ["#r-person", name], ["#r-personEmail", email]]) await p.fill(f, v);
      while (await p.getByRole("button", { name: "Use an example" }).count()) { await p.getByRole("button", { name: "Use an example" }).first().click(); await p.waitForTimeout(100); }
      await p.getByRole("button", { name: "Register and start" }).click(); await p.waitForTimeout(800);
    };
    await register(broker.id, "CR 771020", "CB-2026-771", "Yousef Al-Ali", "yousef@fahaheel-clearing.example");
    await register(broker2.id, "CR 771021", "CB-2026-772", "Salem Al-Enezi", "salem@ahmadi-clearing.example");
    // the importer's home: each file's line is signing its own broker's appointment
    await as("trade", "gulf", "p-fatima");
    await p.goto(B + "/trade/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    const row = p.locator("li").filter({ hasText: `Your turn: appoint Fahaheel Clearing as customs broker for shipment ${file}, ` }).first();
    const row2 = p.locator("li").filter({ hasText: `Your turn: appoint Ahmadi Clearing as customs broker for shipment ${file2}, ` }).first();
    ok(await row.isVisible() && await row2.isVisible(), "home: each file's line in Needs you signs its own broker's appointment");
    ok(!(await p.getByText("as your customs broker").count()), "home: no line for a broker apart from its file");
    ok(!(await p.getByText("Your turn: choose your broker").count()), "home: no file asks to choose a broker again");
    await p.screenshot({ path: path.join(OUT, "home.png") });
    // and the file, at the top
    await p.goto(B + `/trade/shipment/?id=${file}`, { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    ok(await p.getByRole("heading", { name: `Your turn: appoint Fahaheel Clearing as customs broker for shipment ${file}, Desks from Foshan Office Furniture Co.` }).isVisible(), "file: the appointment to sign is its next step");
    await p.screenshot({ path: path.join(OUT, "file.png") });
    // signed from the second file's line at home: the signature names that file, which goes to its broker alone
    await p.goto(B + "/trade/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    await row2.getByRole("button", { name: "Sign the appointment" }).click(); await p.waitForTimeout(300);
    const drawer = await p.getByLabel("Review and sign").innerText();
    ok(drawer.includes(file2) && !drawer.includes(file), "the appointment names the file that goes to them, not the other");
    await sign("Sign appointment");
    s = await st();
    ok(s.shipments.find((x) => x.id === file2)?.broker === broker2.id, "the second file went to its broker");
    ok(!s.shipments.find((x) => x.id === file)?.broker && s.shipments.find((x) => x.id === file)?.awaitingBroker === broker.id, "the first still waits for its own");
    await row.getByRole("button", { name: "Sign the appointment" }).click(); await p.waitForTimeout(300); await sign("Sign appointment");
    s = await st();
    ok(s.mandates.filter((m) => m.importer === "gulf" && [broker.id, broker2.id].includes(m.broker) && m.state === "active").length === 2, "signed: both appointments are active");
    ok(s.shipments.find((x) => x.id === file)?.broker === broker.id, "and each file is with its own broker");
    ok(!(await p.getByText(/appoint (Fahaheel|Ahmadi) Clearing as/i).count()), "nothing left to sign");
  } catch (e) { ok(false, "ERROR " + e.message); }
  console.log(out.join("\n")); console.log(errs.length ? "errors: " + errs.join(" | ") : "errors: none");
  await browser.close(); srv.close();
  process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
