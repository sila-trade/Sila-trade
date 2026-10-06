// Audit 2 fixes: broker opens a file and invites a client; Sila's e-mails and link opened; messages from everyone on
const { pickGoods, transport, setDates, DESKS } = require("./goods.cjs");
// the link; release only after arrival; correct and cancel a file; suspend a company; add a rule; forwarder link title.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const srv = http.createServer((req, res) => { let f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  const as = async (ws, org, person, url) => { await p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]); await p.goto(base + url); await p.reload(); await p.waitForTimeout(900); };
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  await p.goto(base + "/login/"); await p.evaluate(() => localStorage.removeItem("sila_state"));

  // M1: the broker opens a file for a client
  await as("broker", "mirqab", "p-khalid", "/broker/");
  await p.getByRole("link", { name: "Open a file" }).click(); await p.waitForURL(/broker\/new/); await p.waitForTimeout(700);
  await p.getByRole("button", { name: /Gulf Horizon Trading/ }).click();
  await p.getByRole("button", { name: "Continue" }).click();
  await p.getByRole("button", { name: /Ningbo Everbright/ }).first().click();
  await p.getByRole("button", { name: "Continue" }).click();
  await pickGoods(p, [DESKS]);
  await p.getByRole("button", { name: "Continue" }).click(); await p.waitForTimeout(300);
  await p.getByRole("button", { name: /^Sea$/ }).click(); await p.waitForTimeout(200);
  // how the client pays is asked once the delivery terms are chosen, and names its supplier
  await p.getByRole("button", { name: /^FOB/ }).first().click(); await p.waitForTimeout(200);
  ok(await p.getByRole("heading", { name: /^How does Gulf Horizon Trading pay Ningbo Everbright/ }).isVisible(), "the form speaks about the client");
  await transport(p, "Ningbo", { forwarder: "Al-Wafra Logistics" });
  ok(await p.getByText("What happens when you open it").isVisible(), "the last step says what happens");
  await p.getByRole("button", { name: /Open the file and ask/ }).click(); await p.waitForURL(/broker\/file/); await p.waitForTimeout(800);
  let s = await st();
  const nf = s.shipments[0];
  ok(nf.importer === "gulf" && nf.broker === "mirqab" && nf.createdBy === "mirqab" && nf.goods.en === "Desks", `file opened for the client (${nf.id})`);
  ok(s.notices.some((n) => n.org === "gulf" && /opened a file for you/.test(n.title.en)), "the client is told");
  ok(s.mails.some((m) => m.to === "ningbo" && m.shipment === nf.id) && s.mails.some((m) => m.to === "wafra" && m.shipment === nf.id), "Sila e-mailed the supplier and the forwarder");
  const fwReq = s.requests.find((r) => r.shipment === nf.id && r.to === "wafra");
  // P1: the forwarder owes the bill of lading first
  await as("admin", "sila", "p-mariam", `/request/?t=${fwReq.token}`);
  ok(await p.getByRole("heading", { name: "Documents for a shipment to Kuwait" }).isVisible(), "forwarder link: titled for its documents, not the delivery order");
  s = await st();
  ok(!!s.requests.find((r) => r.token === fwReq.token).opened, "opening the link is recorded");

  // M1: invite a client
  await as("broker", "mirqab", "p-khalid", "/broker/");
  await p.getByRole("button", { name: "Invite a client" }).click();
  await p.fill("#inv-name", "Burgan Home Supplies"); await p.fill("#inv-email", "ops@burganhome.com.kw");
  await p.getByRole("button", { name: "Send the invitation" }).click(); await p.waitForTimeout(500);
  ok(await p.getByText(/waiting for them to register and appoint you/).isVisible(), "the invited client waits on the desk");
  s = await st();
  ok(s.mails.some((m) => m.email === "ops@burganhome.com.kw" && /invites you to Sila/.test(m.subject.en)), "Sila e-mailed the invitation");
  await p.screenshot({ path: "fixes/1-desk.png", fullPage: true });

  // W2: the importer sees Sila's e-mails and whether links were opened
  await as("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412#documents");
  const reqCard = p.locator("div.glass, section, div").filter({ has: p.getByRole("heading", { name: /^Requests/ }) }).last();
  ok(await p.getByText(/E-mailed by Sila/).first().isVisible() && await p.getByText(/Opened /).first().isVisible() && await p.getByText("Not opened yet").first().isVisible(), "requests show Sila's e-mail and opened / not opened");
  await p.screenshot({ path: "fixes/2-requests.png", fullPage: true });

  // W3: the broker's message, sent from the file's Messages tab, reaches the supplier's link
  await as("broker", "mirqab", "p-mona", "/broker/file/?id=SF-26-0412#messages");
  await p.locator("[role=tabpanel] button", { hasText: "Ningbo" }).click(); await p.waitForTimeout(300);
  await p.locator("textarea").fill("Please add the HS codes on the invoice.");
  await p.getByRole("button", { name: "Send" }).click(); await p.waitForTimeout(400);
  ok((await st()).messages.some((m) => m.from === "mirqab" && m.to === "ningbo" && m.text.en === "Please add the HS codes on the invoice."), "the broker sends the supplier a message from the file");
  await as("admin", "sila", "p-mariam", "/request/?t=t-0412");
  ok(await p.getByRole("button", { name: /Al-Mirqab Brokerage/ }).isVisible(), "the link shows the broker as a party to message");
  await p.getByRole("button", { name: /Al-Mirqab Brokerage/ }).click(); await p.waitForTimeout(300);
  ok(await p.getByText("Please add the HS codes on the invoice.").isVisible(), "the broker's message is on the supplier's link");

  // W1: declared before the truck reaches the border (pre-clearance), with the road consignment note still out for
  // correction: the broker may prepare it all the same, and the file records what was open. Approved and signed by the
  // licensed broker, filed, checked by customs; the release, before the truck arrives, asks first
  await as("broker", "mirqab", "p-khalid", "/broker/declaration/?id=SF-26-0389");
  ok(/Still open/.test(await p.locator("main").innerText()) && /road consignment note \(CMR\) was sent back for correction/.test(await p.locator("main").innerText()), "the sheet lists what is still open");
  await p.getByRole("button", { name: "Prepare the declaration" }).click(); await p.waitForTimeout(300);
  await p.getByRole("alertdialog").getByRole("button", { name: "Prepare it anyway" }).click(); await p.waitForTimeout(500);
  { const x = (await st()).shipments.find((y) => y.id === "SF-26-0389");
    ok(x.declaration.state === "draft" && x.wentAhead?.some((w) => w.step === "prepare" && w.by === "p-khalid" && w.open.some((o) => o.code === "correction")) && x.events.some((e) => /^Went ahead with this still open: The road consignment note/.test(e.action.en)),
      "prepared with the note still out for correction, and the file says so"); }
  await p.getByRole("button", { name: "Approve and sign" }).click(); await p.waitForTimeout(500);
  { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Approve declaration" }).click(); await p.waitForTimeout(3300); }
  await p.fill("#d-temp", "TD-26-1031870"); await p.getByLabel("Duty to pay").fill("0");
  await p.getByRole("button", { name: "Record the declaration" }).click(); await p.waitForTimeout(500);
  await p.fill("#d-final", "KWI-26-1031870");
  await p.getByRole("button", { name: "Record the result" }).click(); await p.waitForTimeout(500);
  { const x = (await st()).shipments.find((y) => y.id === "SF-26-0389");
    ok(x.declaration.state === "audited" && new Date(x.eta).getTime() > Date.now(), `the dates are declared and checked before the truck arrives (${x.declaration.state}, arrives ${x.eta.slice(0, 10)})`); }
  ok(await p.getByText(/Customs releases them after that/).isVisible(), "the sheet says customs releases the goods after they arrive");
  await p.getByRole("button", { name: "Record the release" }).click();
  { const ask = p.getByRole("alertdialog");
    ok(/The goods aren't here yet/.test(await ask.innerText()), "recording the release before arrival asks first, and says why");
    await ask.getByRole("button", { name: "Not now" }).click(); }
  ok((await st()).shipments.find((y) => y.id === "SF-26-0389").declaration.state === "audited", "nothing is recorded until the broker goes ahead");

  // M3: correct the details, then cancel
  await as("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
  await p.getByRole("button", { name: "Correct the details" }).click();
  await pickGoods(p, ["940549900000"]); // other lamps and fittings, added from Kuwait's tariff
  ok(await p.locator("#cd-supplier").isEnabled(), "a supplier who hasn't sent anything yet can still be swapped");
  await p.getByRole("button", { name: "Save the corrections" }).click(); await p.waitForTimeout(400);
  s = await st();
  let f12 = s.shipments.find((x) => x.id === "SF-26-0412");
  ok(f12.lines.some((l) => l.hs === "940549900000") && JSON.stringify(f12.events).includes("Details corrected"), `goods corrected from the tariff and recorded (${f12.goods.en})`);
  await p.getByRole("button", { name: "Cancel the file" }).click();
  await p.fill("#cx-why", "Order cancelled by the supplier");
  await p.getByRole("dialog").getByRole("button", { name: "Cancel the file" }).click(); await p.waitForTimeout(500);
  s = await st();
  f12 = s.shipments.find((x) => x.id === "SF-26-0412");
  ok(!!f12.cancelled && s.requests.filter((r) => r.shipment === "SF-26-0412").every((r) => r.state === "done"), "file cancelled, its requests closed");
  ok(await p.getByText(/Cancelled on/).first().isVisible(), "the next step says it was cancelled");
  await as("admin", "sila", "p-mariam", "/request/?t=t-0412");
  ok(await p.getByText(/cancelled this shipment/).isVisible(), "the supplier's link says the shipment was cancelled");

  // M6: suspend a company; add a rule
  await as("admin", "sila", "p-mariam", "/admin/organisations/");
  await p.locator("tr", { hasText: "Al-Dhow Foodstuff" }).getByRole("button", { name: "Suspend" }).click();
  await p.fill("#o-why", "Commercial registration expired");
  await p.getByRole("dialog").getByRole("button", { name: "Suspend" }).click(); await p.waitForTimeout(400);
  ok(await p.locator("tr", { hasText: "Al-Dhow Foodstuff" }).getByText("Suspended").isVisible(), "company suspended");
  await as("trade", "dhow", "p-saud", "/trade/");
  ok(await p.getByText("Your company's account is suspended").isVisible(), "its people see why and can't act");
  await as("admin", "sila", "p-mariam", "/admin/organisations/");
  await p.locator("tr", { hasText: "Al-Dhow Foodstuff" }).getByRole("button", { name: "Reinstate" }).click(); await p.waitForTimeout(300);
  s = await st();
  ok(!s.orgs.dhow.suspended, "company reinstated");
  const before = s.rules.length;
  await as("admin", "sila", "p-mariam", "/admin/rules/");
  await p.getByRole("button", { name: "Add a rule" }).click();
  await p.fill("#ru-note", "Issued by the exporting country's food authority, dated before loading");
  await p.fill("#ru-source", "PAFN Circular 3/2026");
  await p.getByRole("dialog").getByRole("button", { name: "Add the rule" }).click(); await p.waitForTimeout(400);
  s = await st();
  ok(s.rules.length === before + 1 && s.rules[s.rules.length - 1].active, "rule added and on");

  // phone, Arabic: the new screens fit
  const ph = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const q = await ph.newPage(); q.on("pageerror", (e) => errors.push(e.message));
  // a page that doesn't send a signed-in visitor on (the sign-in page does, racing the next navigation)
  await q.goto(base + "/verify/");
  for (const [lang, ws, org, person, url] of [["en", "broker", "mirqab", "p-khalid", "/broker/new/"], ["ar", "broker", "mirqab", "p-khalid", "/broker/new/?client=gulf"], ["ar", "broker", "mirqab", "p-khalid", "/broker/"], ["en", "admin", "sila", "p-mariam", "/admin/rules/"], ["ar", "trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0377"], ["en", "trade", "gulf", "p-fatima", "/request/?t=t-0412"]]) {
    await q.evaluate(([lang, ws, org, person]) => { localStorage.setItem("lang", lang); localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })); }, [lang, ws, org, person]);
    await q.goto(base + url); await q.reload(); await q.waitForTimeout(900);
    ok(!(await q.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `phone ${lang} ${url}: no sideways overflow`);
    await q.screenshot({ path: `fixes/ph-${lang}-${url.replace(/[^a-z0-9]+/gi, "_")}.png`, fullPage: true });
  }
  console.log(out.join("\n")); console.log("errors:", errors.length ? errors : "none");
  await browser.close(); srv.close();
})();
