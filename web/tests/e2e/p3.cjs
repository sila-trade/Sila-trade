// The importer's workspace, and everyone else through their request link: the supplier makes its invoice and packing
// list in Sila, the forwarder issues the house air waybill, the importer surrenders the eBL, the shipping agent issues
// the delivery order from the link it gets.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "p3"; fs.mkdirSync(OUT, { recursive: true });
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".mp4": "video/mp4" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.removeItem("sila_state"); localStorage.setItem("sila_session", JSON.stringify({ user: "demo", exp: Date.now() + 36e5 })); });
  const as = (ws, org, person) => p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]);
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const ship = async (id) => (await st()).shipments.find((s) => s.id === id);
  const item = async (id, type) => (await ship(id)).checklist.find((i) => i.type === type);
  const sign = async (confirm) => { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: confirm }).click(); await p.waitForTimeout(3300); };
  const shot = async (n, full = true) => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: full }); };
  const rowBtn = (label, name) => p.locator("li", { hasText: label }).getByRole("button", { name }).first();
  try {
    let s;
    // four workspaces, each a company that signs in
    await p.goto(B + "/workspaces/", { waitUntil: "networkidle" }); await shot("chooser");
    const cards = await p.locator("main h2").allInnerTexts();
    ok(cards.length === 5 && cards.includes("Government agencies"), `chooser has 5 workspaces: ${cards.join(", ")}`);

    // the supplier, on its request link: uploads; the reader catches its mistakes and it fixes them
    const up = async (label, btn = /^(Upload|Fix)$/) => {
      await rowBtn(label, btn).click();
      await p.getByRole("button", { name: /Use an example document/ }).click();
      await p.getByRole("button", { name: "Sign and send into the file" }).click({ timeout: 5000 });
      await sign("Sign and send");
    };
    await p.goto(B + "/request/?t=t-0412", { waitUntil: "networkidle" }); await shot("supplier-link");
    ok(!(await p.getByRole("button", { name: /Make the invoice/ }).count()), "no invoice generator");
    await up("Commercial invoice"); await up("Packing list");
    ok((await item("SF-26-0412", "INV")).state === "needs_correction", "the invoice's HS code mistake is caught");
    await up("Commercial invoice"); await up("Packing list");
    ok((await item("SF-26-0412", "INV")).state === "checked" && (await item("SF-26-0412", "PL")).state === "checked", "fixed versions pass");
    ok((await ship("SF-26-0412")).checks.every((c) => c.state !== "fail"), "no failed checks");
    // the inspection report is on the supplier's link too: the importer's certificate is applied for with it
    ok(await p.locator("li", { hasText: "Technical inspection report" }).count() > 0, "the supplier's link asks for the inspection report");
    await up("Technical inspection report");

    // the forwarder, on its request link: uploads the air waybill and confirms the later arrival it shows
    await p.goto(B + "/request/?t=t-0409", { waitUntil: "networkidle" });
    const before = (await ship("SF-26-0409")).eta;
    await rowBtn("Air waybill", /^Upload$/).click();
    await p.getByRole("button", { name: /Use an example document/ }).click();
    await p.getByRole("button", { name: "Sign and send into the file" }).waitFor();
    const eta = await p.getByRole("dialog").locator("input[type=date]").nth(1).inputValue();
    await p.getByRole("dialog").locator("input[type=date]").nth(1).fill(new Date(new Date(eta).getTime() + 864e5).toISOString().slice(0, 10));
    await shot("awb-read", false);
    await p.getByRole("button", { name: "Sign and send into the file" }).click();
    await sign("Sign and send");
    const s409 = await ship("SF-26-0409");
    ok(s409.checklist.find((i) => i.type === "AWB").state === "checked", "air waybill in");
    ok(Math.round((new Date(s409.eta) - new Date(before)) / 864e5) === 1, "arrival moved a day, with its deadlines");

    // the importer brings the arrival close; the supplier transfers the eBL on its link
    await as("trade", "gulf", "p-fatima");
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "Change dates" }).click();
    await p.locator("input[type=date]").nth(0).fill(new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10));
    await p.locator("input[type=date]").nth(1).fill(new Date(Date.now() + 3 * 3600e3 + 2 * 864e5).toISOString().slice(0, 10));
    await p.getByRole("button", { name: "Save the new dates" }).click(); await p.waitForTimeout(400);
    await p.goto(B + "/request/?t=t-0412", { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "Name the line" }).click();
    await p.getByLabel("Shipping line").selectOption({ label: "Pearl Gulf Line" });
    await p.getByRole("button", { name: "Ask them to issue it in Sila" }).click(); await p.waitForTimeout(500);
    const lineTok = (await p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")))).requests.find((r) => r.shipment === "SF-26-0412" && r.to === "pearl").token;
    await p.goto(B + `/request/bl/?t=${lineTok}`, { waitUntil: "networkidle" });
    await p.getByRole("button", { name: /Fill in the form/ }).click(); await p.waitForTimeout(400);
    await p.getByRole("checkbox", { name: /To the order of the consignee/ }).check();
    if (!(await p.locator("#bl-vessel").inputValue())) await p.fill("#bl-vessel", "Pearl Horizon");
    if (!(await p.locator("#bl-voyage").inputValue())) await p.fill("#bl-voyage", "PH118W");
    await p.getByRole("button", { name: /Send to Ningbo/ }).click(); await p.waitForTimeout(400);
    await p.goto(B + "/request/?t=t-0412", { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "Approve the draft" }).click(); await p.waitForTimeout(400);
    await p.goto(B + `/request/bl/?t=${lineTok}`, { waitUntil: "networkidle" });
    await p.getByRole("radio", { name: /eBL to order/ }).check();
    if (await p.getByText("We accept Sila's eBL terms", { exact: false }).count()) await p.getByText("We accept Sila's eBL terms", { exact: false }).click();
    await p.getByRole("button", { name: "Sign and issue" }).click(); await sign("Issue");
    await p.goto(B + "/request/?t=t-0412", { waitUntil: "networkidle" });
    if (await p.getByText("We accept Sila's eBL terms", { exact: false }).count()) await p.getByText("We accept Sila's eBL terms", { exact: false }).click();
    await p.getByRole("button", { name: /Transfer to Gulf Horizon/ }).click(); await sign("Endorse and transfer");
    ok((await item("SF-26-0412", "DO")).owner === "gma", "the delivery order is the agent's to issue");

    // the importer: its certificate, then the surrender, from the next step
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" });
    { // what came in reaches the importer first: it releases it to its broker (docs/adr/0014)
      let up = p.locator("section[aria-label='Next step']").getByRole("button", { name: "Update parties" });
      if (!(await up.count())) { await p.goto(p.url().split("#")[0] + "#documents"); await p.waitForTimeout(600); up = p.getByRole("button", { name: "Update parties" }); }
      await up.first().click(); await p.waitForTimeout(400);
      for (const box of await p.getByRole("dialog").locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
      await p.getByRole("dialog").getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300);
      const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Sign and release" }).click(); await p.waitForTimeout(3300);
    }
    // the certificate of conformity: the importer applies to PAI now with the supplier's report; PAI decides after the
    // declaration is filed, so the next step leads with applying (sending one early stays on the checklist, the importer's call)
    { const card = p.locator("section[aria-label='Next step']"), c = await card.innerText();
      ok(/Your turn: .*certificate of conformity/i.test(c) && await card.getByRole("button", { name: "Apply and track it" }).count() > 0 && !(await card.getByRole("button", { name: /^Submit/ }).count()),
        `the importer applies for the certificate; nothing to submit before the declaration: "${c.replace(/\n+/g, " | ").slice(0, 160)}"`);
      await card.getByRole("button", { name: "Apply and track it" }).click();
      await p.getByLabel("Application reference").fill("KUCAS-APP-26-0412");
      await p.getByRole("button", { name: "Mark applied" }).click(); await p.waitForTimeout(400);
      ok((await item("SF-26-0412", "COC")).progress?.ref === "KUCAS-APP-26-0412" && (await item("SF-26-0412", "COC")).state !== "checked", "the application is noted; the certificate stays open until PAI decides");
      ok(/decides after the declaration is filed/.test(await p.getByRole("dialog").innerText()), "the sheet says PAI's decision fills it in after the declaration");
      await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    }
    // the agent's arrival notice, on its link; the broker pays the charges
    await p.goto(B + "/request/?t=t-0412-a", { waitUntil: "networkidle" });
    await up("Arrival notice");
    await as("broker", "mirqab", "p-khalid");
    await p.goto(B + "/broker/file/?id=SF-26-0412", { waitUntil: "networkidle" }); await p.reload({ waitUntil: "networkidle" });
    await p.locator("section[aria-label='Next step']").getByRole("button", { name: "Mark as paid" }).click(); await p.waitForTimeout(400);
    await as("trade", "gulf", "p-fatima");
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" }); await p.reload({ waitUntil: "networkidle" });
    { // the arrival notice reaches the importer first: it releases it to its broker
      let up = p.locator("section[aria-label='Next step']").getByRole("button", { name: "Update parties" });
      if (!(await up.count())) { await p.goto(p.url().split("#")[0] + "#documents"); await p.waitForTimeout(600); up = p.getByRole("button", { name: "Update parties" }); }
      await up.first().click(); await p.waitForTimeout(400);
      for (const box of await p.getByRole("dialog").locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
      await p.getByRole("dialog").getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300);
      const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Sign and release" }).click(); await p.waitForTimeout(3300);
      await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" });
    }
    const c1 = await p.locator("section[aria-label='Next step']").innerText();
    ok(/Surrender the eBL for the delivery order/.test(c1), "after the arrival notice, the importer's next step is the surrender");
    await shot("importer-surrender");
    await p.locator("section[aria-label='Next step']").getByRole("button", { name: /Surrender to/ }).click(); await p.waitForTimeout(500);
    await sign("Surrender for delivery");
    s = await st(); const bl = s.shipments.find((x) => x.id === "SF-26-0412").checklist.find((i) => i.type === "BL");
    ok(s.docs[bl.doc].ebl?.state === "surrendered", "eBL surrendered");
    const req = s.requests.find((r) => r.shipment === "SF-26-0412" && r.to === "gma" && r.state === "open");
    ok(!!req, `the agent got its request (${req?.via})`);
    const c2 = await p.locator("section[aria-label='Next step']").innerText();
    console.log("IMPORTER NOW:", c2.replace(/\n+/g, " | "));

    // the shipping agent, on its link: issues the delivery order
    await p.goto(B + `/request/?t=${req.token}`, { waitUntil: "networkidle" }); await shot("agent-link");
    await up("Delivery order");
    s = await st(); const dlv = s.shipments.find((x) => x.id === "SF-26-0412").checklist.find((i) => i.type === "DO");
    ok(dlv.state === "checked" && s.docs[dlv.doc].submittedBy === "gma", "delivery order issued into the file by the agent");
    ok(s.requests.find((r) => r.id === req.id).state === "done", "the agent's request is closed");
    await shot("agent-link-after");
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" }); await shot("importer-after");
  } catch (e) { console.log("ERROR", e.message.split("\n")[0]); await p.screenshot({ path: `${OUT}/error.png`, fullPage: true }); }
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); srv.close();
})();
