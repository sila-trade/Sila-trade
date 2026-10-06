// Agencies (PAFN, PAI) see shared files before arrival; exporters are verified and monitored all the time.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".json": "application/json" };
const srv = http.createServer((req, res) => { let f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m);
  const as = async (ws, org, person, url) => {
    await page.evaluate((s) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ...s, exp: Date.now() + 36e5 })), { ws, org, person });
    await page.goto(base + url); await page.waitForTimeout(900);
  };
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const ship = async (id) => (await state()).shipments.find((s) => s.id === id);
  const sign = async () => { const d = page.getByRole("dialog", { name: "Review and sign" }); await d.locator("input[type=checkbox]").check(); await d.locator("button").filter({ hasText: /^Sign|Sign$/ }).last().click(); await page.waitForTimeout(3300); };
  const text = () => page.locator("main").innerText();

  await page.goto(base + "/login/"); await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", exp: Date.now() + 36e5 })));

  // the workspace chooser offers the agencies, each opened as its head
  await page.goto(base + "/workspaces/"); await page.waitForTimeout(700);
  ok(await page.getByRole("heading", { name: "Government agencies" }).count() === 1, "chooser: Government agencies is offered");
  await page.getByLabel("Agency").selectOption({ label: "KUCAS conformity: PAI" });
  await page.locator("section", { hasText: "Government agencies" }).getByRole("button", { name: "Open" }).click(); await page.waitForTimeout(1200);
  ok(/\/agency\/?$/.test(page.url()) && /Public Authority for Industry/.test(await page.locator("h1").innerText()), `PAI opens on its overview (${page.url()})`);

  // PAI sees the KUCAS files shared before arrival, not the food
  let t = await text();
  ok(["SF-26-0412", "SF-26-0415", "SF-26-0416", "SF-26-0405"].every((id) => t.includes(id)) && !t.includes("SF-26-0398") && !t.includes("SF-26-0389"), "PAI sees LED lamps, tyres, tiles, steel; not the food files");
  ok(/Inspection · \d+ Oct 2026/.test(t) && /Passenger car tyres/.test(t), "PAI's booked inspection on the tyres is listed");
  ok(/1 document problem/.test(t) && /To plan/.test(t), "rows show document problems and what's still to plan");
  ok(/On hold/.test(t) && /Partly verified/.test(t), "exporter status shows on the rows (Levante on hold, Izmir partly verified)");

  // the LED lamps: no inspection report yet, so the documents can't be signed off; plan an inspection and book it
  await page.goto(base + "/agency/file/?id=SF-26-0412"); await page.waitForTimeout(900);
  const checkBtn = page.getByRole("button", { name: "Mark documents checked" });
  t = await text();
  ok(await checkBtn.isDisabled() && /Once every document is in/.test(t) && /Waiting for the technical inspection report/.test(t), "no inspection report yet: checks wait, can't sign off");
  ok(/Suggested: Technical inspection at the port/.test(t), "suggested: inspection at the port (local procedure)");
  await page.getByRole("radio", { name: "Technical inspection at the port" }).check();
  await page.getByLabel("Expected on").fill("2026-10-23");
  await page.getByRole("button", { name: "Save the plan" }).click(); await page.waitForTimeout(600);
  let s = await ship("SF-26-0412");
  ok(s.agencies?.pai?.plan?.path === "inspection" && s.agencies.pai.booked?.on.startsWith("2026-10-23") && s.agencies.pai.booked.kind === "inspection", `planned, expected 23 Oct (${s.agencies?.pai?.booked?.on})`);
  ok(s.agencies.pai.views.some((v) => v.by === "p-sara"), "the agency's view is logged on the file");
  ok(s.events.some((e) => /PAI plans: Technical inspection at the port, expected 2026-10-23/.test(e.action.en)), "the plan is on the file's history");
  ok((await page.getByText("the importer and broker see it").count()) === 1, "the plan shows with who sees it");

  // the tiles: the inspection report was already used on the earlier shipment; ask for a correction
  await page.goto(base + "/agency/file/?id=SF-26-0416"); await page.waitForTimeout(900);
  t = await text();
  ok(/BV-ES-26-1187 was already used on SF-26-0353/.test(t), "tiles: the reused inspection report is caught");
  ok(/Suggested: Inspection and samples for the lab/.test(t), "tiles: suggested inspection and testing");
  await page.locator("li", { hasText: "Report covers this consignment" }).getByRole("button", { name: "Ask for a correction" }).click(); await page.waitForTimeout(500);
  s = await ship("SF-26-0416");
  const corr = s.customs.questions.find((q) => q.org === "pai" && q.type === "KTIR" && q.state === "open");
  ok(corr && s.checklist.some((i) => i.question === corr.id && i.owner === "levante"), "the correction goes to the exporter's checklist");
  ok((await page.getByText("Correction asked").count()) >= 1, "the check shows the correction was asked");

  // ask the broker a question on the LED lamps
  await page.goto(base + "/agency/file/?id=SF-26-0412#questions"); await page.waitForTimeout(900);
  await page.locator("textarea").fill("Does the inspection report cover the 18 W panel lights as well?");
  await page.getByRole("button", { name: "Send question" }).click(); await page.waitForTimeout(500);
  s = await ship("SF-26-0412");
  const q = s.customs.questions.find((x) => x.org === "pai");
  const qi = s.checklist.find((i) => i.question === q?.id);
  ok(q && q.state === "open" && qi && qi.state === "to_submit" && /Answer to PAI/.test(qi.label.en), `PAI's question is on the file and the broker's checklist (${qi?.label.en})`);

  // PAFN sees the food files and not the LED lamps
  await as("agency", "pafn", "p-dana", "/agency/");
  t = await text();
  ok(t.includes("SF-26-0398") && t.includes("SF-26-0389") && !t.includes("SF-26-0412"), "PAFN sees the turmeric and the dates, not the LED lamps");
  await page.goto(base + "/agency/file/?id=SF-26-0412"); await page.waitForTimeout(800);
  ok(/Not shared with you/.test(await text()), "PAFN can't open the LED lamps file");
  // the turmeric and chillies: a first import of chillies, so high risk; PAFN planned samples and agreed the warehouse;
  // its release follows the declaration, which waits for the licensed broker
  await page.goto(base + "/agency/file/?id=SF-26-0398"); await page.waitForTimeout(900);
  await page.getByRole("button", { name: /Show all \d+ checks/ }).click(); await page.waitForTimeout(300);
  t = await text();
  ok(/Health certificate covers the goods and their batches/.test(t) && /Export Inspection Council of India/.test(t), "turmeric file: health certificate checked against the batches, verifiable with EIC");
  ok(/Samples for the lab; goods held until the results\s+expected \d+ Oct 2026/.test(t) && /filed in MicroClear first/.test(t) && !(await page.getByRole("button", { name: "Record the outcome" }).count()) && !/Suggested:/.test(t) && !/Save the plan/.test(t), "turmeric file: samples planned; PAFN's outcome waits for the declaration, and its screen says so");
  ok(/Warehouse request agreed/.test(t) && /Al-Rai, block 1, plot 48/.test(t) && /decided in your system · PAFN-TR-26-30418/.test(t) && !/Record the decision/.test(t), "turmeric file: the warehouse decision is recorded with PAFN's reference");
  await page.goto(base + "/agency/file/?id=SF-26-0398#goods"); await page.waitForTimeout(600);
  ok(/High risk/.test(await text()) && /[Ff]irst import by Al-Dhow Foodstuff/.test(await text()), "turmeric goods: the chillies are a first import, high risk");

  // the dates and molasses: low risk, but the molasses is short-dated; still to plan
  await page.goto(base + "/agency/file/?id=SF-26-0389"); await page.waitForTimeout(800);
  t = await text();
  ok(/Date molasses, 12 × 900 g: \d+ days left on arrival/.test(t), "dates: the short-dated molasses is flagged");
  ok(/Suggested: Visual inspection, no samples/.test(t) && /Low risk/.test(t), "dates: low risk, visual inspection suggested");
  ok(await page.getByRole("radio", { name: "Visual inspection, no samples" }).isChecked(), "dates: the suggestion is selected");
  await page.goto(base + "/agency/file/?id=SF-26-0389#questions"); await page.waitForTimeout(800);
  t = await text();
  ok(/same producer/.test(t) && /Najd Food Industries makes both/.test(t), "PAFN's answered question on the dates shows");
  // the inspector wants the molasses tested: samples, booked at the border
  await page.goto(base + "/agency/file/?id=SF-26-0389"); await page.waitForTimeout(800);
  await page.getByRole("radio", { name: "Samples for the lab; goods held until the results" }).check();
  await page.getByRole("button", { name: "Save the plan" }).click(); await page.waitForTimeout(600);
  s = await ship("SF-26-0389");
  ok(s.agencies?.pafn?.plan?.path === "sample" && s.agencies.pafn.booked?.kind === "sample", "PAFN plans samples for the lab and books them");

  // the importer asks to keep the goods in its own warehouse while the lab tests run; PAFN agrees
  await as("trade", "dhow", "p-saud", "/trade/shipment/?id=SF-26-0389#customs");
  t = await page.locator("body").innerText();
  ok(/Samples for the lab; goods held until the results/.test(t), "importer: sees PAFN's plan and what it means");
  await page.getByRole("button", { name: "Request to wait in your warehouse" }).click();
  await page.getByLabel("Licensed warehouse").fill("Al-Rai, block 1, plot 48"); await page.getByLabel("Warehouse licence").fill("PAFN-WH-2025-1187");
  await page.getByRole("dialog").locator("input[type=checkbox]").check();
  await page.getByRole("button", { name: "Send the request" }).click(); await page.waitForTimeout(500);
  ok((await ship("SF-26-0389")).agencies.pafn.release?.asked?.licence === "PAFN-WH-2025-1187", "importer: request sent with the warehouse licence and the undertaking");
  await as("agency", "pafn", "p-dana", "/agency/");
  ok(/Warehouse request/.test(await text()), "PAFN overview: the request is listed");
  await page.goto(base + "/agency/file/?id=SF-26-0389"); await page.waitForTimeout(800);
  ok(!(await page.getByRole("button", { name: "Agree", exact: true }).count()), "no agreeing in Sila: the decision is made in PAFN's system");
  const rec = page.getByRole("button", { name: "Record the decision" });
  await page.getByRole("radio", { name: "Agreed" }).check();
  ok(await rec.isDisabled(), "the decision can't be recorded without PAFN's reference");
  await page.getByLabel("Reference").fill("PAFN-TR-26-30477");
  await rec.click(); await page.waitForTimeout(500);
  const ans = (await ship("SF-26-0389")).agencies.pafn.release.answer;
  ok(ans?.agreed === true && ans.ref === "PAFN-TR-26-30477", "PAFN's decision is recorded with its reference");
  await as("trade", "dhow", "p-saud", "/trade/shipment/?id=SF-26-0389#customs");
  ok(/PAFN agreed \(ref PAFN-TR-26-30477\): the goods wait in Al-Rai, block 1, plot 48/.test(await page.locator("body").innerText()), "importer: told it's agreed, with PAFN's reference");

  // the broker sees the agency's question, named, and answers it
  await as("broker", "mirqab", "p-khalid", "/broker/questions/");
  t = await text();
  ok(/Government questions/.test(await page.locator("h1").innerText()) && /Sara Al-Qattan, PAI/.test(t), "broker: Government questions, with PAI named");
  const li = page.locator("li", { hasText: "18 W panel lights" });
  await li.locator("input").fill("Yes, the report lists both models.");
  await li.getByRole("button", { name: "Answer" }).click(); await page.waitForTimeout(500);
  s = await ship("SF-26-0412");
  const st1 = await state();
  ok(s.customs.questions.find((x) => x.org === "pai").state === "answered" && st1.notices.some((n) => n.ws === "agency" && n.org === "pai" && /answered/.test(n.title.en)), "answered; PAI is told");

  // customs doesn't see the agency's question; the importer sees the booking on its approval
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0412#questions");
  t = await text();
  ok(!/18 W panel lights/.test(t), "customs' questions don't include PAI's");
  await as("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412#documents");
  t = await text();
  ok(/PAI: Technical inspection at the port · Inspection expected 23 Oct 2026, Inspection yard, Shuwaikh Port/.test(t), "importer: the plan and its expected day show on the conformity certificate");
  await page.goto(base + "/trade/shipment/?id=SF-26-0412#customs"); await page.waitForTimeout(800);
  ok(/Also seen before arrival by PAI/.test(await page.locator("body").innerText()), "importer: told PAI also sees the shared file");

  // monitoring: Levante's new bank account holds its check; customs sees it on the tiles
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0416");
  t = await text();
  ok(/Cerámica Levante changed the bank account on its invoices/.test(t) && /On hold/.test(t), "customs: signal and exporter card show the bank change");
  ok(!/Pattern across files/.test(t), "customs: patterns across files stay with Sila's reviewers");
  await as("admin", "sila", "p-mariam", "/admin/monitoring/");
  t = await text();
  ok(/Changed the bank account on its invoices/.test(t) && /Possible match with a name on a sanctions list/.test(t), "admin: open and cleared alerts listed");
  await page.locator("li", { hasText: "Changed the bank account on its invoices" }).getByRole("button", { name: "Clear" }).click(); await page.waitForTimeout(300);
  await page.getByRole("dialog").locator("textarea").fill("Bank letter for the new account checked: CaixaBank, in the company's name");
  await page.getByRole("dialog").getByRole("button", { name: "Continue to sign" }).click(); await page.waitForTimeout(500);
  await sign();
  let lev = (await state()).orgs.levante;
  ok(lev.kyb.checks.bank.state === "ok" && lev.kyb.alerts.find((a) => a.id === "KA-CL-2").state === "cleared", "admin clears it: the bank check stands again");
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0416");
  t = await text();
  ok(!/changed the bank account/.test(t) && /Verified/.test(t), "customs: the bank signal is gone, Levante verified");

  // a supplier changes its bank account from its link: verification holds, everyone sees it
  await page.goto(base + "/request/?t=t-0412"); await page.waitForTimeout(1000);
  ok(/Your company on Sila/.test(await page.locator("body").innerText()), "Ningbo's link shows its company checks");
  await page.getByRole("button", { name: "Change the bank account on your invoices" }).click();
  await page.getByLabel("Bank").fill("Bank of Hangzhou"); await page.getByLabel("Account number (IBAN)").fill("CN61 1234 5678 9012");
  await page.getByRole("button", { name: "Change the account" }).click(); await page.waitForTimeout(600);
  const nb = (await state()).orgs.ningbo;
  ok(nb.kyb.checks.bank.state === "suspended" && nb.kyb.alerts[0].state === "open" && nb.kyb.alerts[0].kind === "bank", "the bank check holds and an alert opens");
  ok(/Sila is checking your new bank account/.test(await page.locator("body").innerText()), "the supplier is told Sila is checking it");
  await as("trade", "gulf", "p-fatima", "/trade/partners/");
  ok(/Don't pay the new account until Sila confirms it's theirs/.test(await text()), "importer: warned not to pay the new account");
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0412");
  ok(/Ningbo Everbright Lighting changed the bank account on its invoices/.test(await text()), "customs: signal on the LED lamps");
  await as("admin", "sila", "p-mariam", "/admin/monitoring/");
  const badgeCount = await page.locator("nav a", { hasText: "Monitoring" }).innerText();
  // what waits for a reviewer: open alerts (on a foreign company's checks or on the company) and due diligence's findings
  const waiting = Object.values((await state()).orgs).reduce((n, o) => n + [...(o.kyb?.alerts ?? []), ...(o.alerts ?? [])].filter((a) => a.state === "open").length + (o.dd?.checks ?? []).filter((c) => c.state === "found" && !c.review).length, 0);
  ok(waiting === 3 && new RegExp(`\\b${waiting}\\b`).test(badgeCount), `admin: Monitoring counts what waits for a reviewer (${badgeCount.replace(/\s+/g, " ")}; ${waiting})`);
  // due diligence on every party: Jebel Ali's domain, registered last month, waits for the reviewer
  t = await text();
  ok(/Due diligence found|Contact domain/.test(t) && /jadist\.ae, registered 41 days ago/.test(t), "admin: due diligence's finding is listed with what it found");
  await page.locator("li", { hasText: "jadist.ae, registered 41 days ago" }).getByRole("button", { name: "Not relevant" }).click(); await page.waitForTimeout(300);
  await page.getByRole("dialog").locator("textarea").fill("Domain moved from jebelalidist.com in August; the trade licence and bank letter name the new one");
  await page.getByRole("dialog").getByRole("button", { name: "Continue to sign" }).click(); await page.waitForTimeout(500);
  await sign();
  const jebel = (await state()).orgs.jebel;
  ok(jebel.dd.checks.find((c) => c.key === "domain").review?.relevant === false, "admin reviews it: not relevant, signed, with the reason");

  // a check still to make
  await page.getByRole("tab", { name: /Parties/ }).click(); await page.waitForTimeout(300);
  t = await text();
  ok(/Due diligence/.test(t) && /Low risk/.test(t) && /Standard diligence/.test(t), "admin: every party's due diligence, its risk and level");
  const izmir = page.locator("div", { has: page.getByText("Izmir Steel Profiles", { exact: true }) }).filter({ has: page.getByRole("button", { name: "Mark checked" }) }).last();
  await izmir.getByRole("button", { name: "Mark checked" }).first().click(); await page.waitForTimeout(300);
  await page.getByRole("dialog").locator("textarea").fill("Signature circular checked against MERSIS");
  await page.getByRole("dialog").getByRole("button", { name: "Continue to sign" }).click(); await page.waitForTimeout(500);
  await sign();
  ok((await state()).orgs.izmir.kyb.checks.signatory.state === "ok", "admin makes Izmir's signatory check");

  // Arabic and the phone
  await page.evaluate(() => localStorage.setItem("lang", "ar"));
  await as("agency", "pai", "p-sara", "/agency/");
  ok(/الهيئة العامة للصناعة/.test(await page.locator("h1").innerText()), "Arabic: the agency overview");
  await page.evaluate(() => localStorage.setItem("lang", "en"));
  await page.setViewportSize({ width: 390, height: 844 });
  await as("agency", "pai", "p-sara", "/agency/file/?id=SF-26-0415");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(!wide, "phone: no sideways scroll on the agency file");

  // proof of conformity: what Kuwait accepts for the goods, what is on the file, and the one thing missing asked for once
  await page.setViewportSize({ width: 1440, height: 1000 });
  await as("agency", "pai", "p-sara", "/agency/file/?id=SF-26-0377#goods");
  const fridges = await page.locator("[data-show=agency-tests]").innerText();
  ok(/Proof of conformity/.test(fridges) && /Gulf type-examination certificate/.test(fridges) && /Inspected before shipping/.test(fridges) && !/Missing/.test(fridges), "proof: the fridges' G-mark certificate and inspection report on file, nothing missing");
  ok(/asked for only with reason to doubt it/.test(fridges), "proof: with the certificate, no tests unless there is reason to doubt it");
  await as("agency", "pai", "p-sara", "/agency/file/?id=SF-26-0412#goods");
  const proof = page.locator("[data-show=agency-tests]");
  ok(/This consignment/.test(await proof.innerText()) && await proof.getByRole("button", { name: "Ask the broker" }).count() === 1, "proof: the missing inspection report is the consignment's, asked for once");
  const before = (await ship("SF-26-0412")).customs.questions.length;
  await proof.getByRole("button", { name: "Ask the broker" }).click(); await page.waitForTimeout(500);
  const asked = (await ship("SF-26-0412")).customs.questions;
  ok(asked.length === before + 1 && asked.at(-1).type === "KTIR" && asked.at(-1).org === "pai" && /Asked/.test(await proof.innerText()), "proof: Ask the broker puts the question on the file, and says when it was asked");
  await proof.getByRole("button", { name: /What a full test covers/ }).first().click(); await page.waitForTimeout(200);
  ok(/IEC 60598/.test(await proof.innerText()), "proof: the tests open on demand, each with its standard");
  // what Kuwait accepts in place of testing again: the international and Gulf schemes first, test reports where asked
  await proof.getByRole("button", { name: /What Kuwait accepts/ }).first().click(); await page.waitForTimeout(200);
  const acc = await proof.innerText();
  ok(/Kuwait Quality Mark/.test(acc) && /IECEE CB test certificate/.test(acc) && /ISO\/IEC 17025/.test(acc), "proof: KUCAS goods list the Quality Mark, CB reports and accredited laboratories as accepted");
  await as("agency", "pai", "p-sara", "/agency/file/?id=SF-26-0377#goods");
  await page.locator("[data-show=agency-tests]").getByRole("button", { name: /What Kuwait accepts/ }).first().click(); await page.waitForTimeout(200);
  ok(/notified body/.test(await page.locator("[data-show=agency-tests]").innerText()), "proof: G-mark goods accept the notified body's certificate");

  console.log(out.join("\n"));
  console.log("errors:", errors.length ? errors.slice(0, 5).join(" | ") : "none");
  await browser.close(); srv.close();
})();
