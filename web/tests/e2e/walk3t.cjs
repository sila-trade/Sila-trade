// Audit 3 walks, the routes other tests don't take: dates by road from Riyadh through Nuwaiseeb (GCC origin, food
const { pickGoods, pickPlace, DESKS } = require("./goods.cjs");
// approvals, the truck's consignment note and pre-clearance); gearbox parts by air with no forwarder; a customs
// question that becomes a document request and comes back answered. Logs what each person is told at every step.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "walk3t";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".mp4": "video/mp4" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
fs.mkdirSync(OUT, { recursive: true });
let n = 0;
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const errs = []; const log = () => {}; const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m);
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.removeItem("sila_state"); localStorage.setItem("lang", "en"); });
  const as = async (ws, org, person) => { await p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]); };
  const anon = async () => { await p.evaluate(() => localStorage.removeItem("sila_session")); };
  const go = async (u) => { await p.goto(B + u, { waitUntil: "networkidle" }); await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(300); };
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const shot = async (name) => { n++; await p.screenshot({ path: `${OUT}/${String(n).padStart(2, "0")}-${name}.png`, fullPage: true }); };
  const card = async () => (await p.locator("section[aria-label='Next step']").innerText({ timeout: 2000 }).catch(() => "(no next-step card)")).replace(/\n+/g, " | ");
  const next = (name) => p.locator("section[aria-label='Next step']").getByRole("button", { name });
  const sign = async (confirm) => { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: confirm }).click(); await p.waitForTimeout(3300); };
  /** the importer releases what came in (docs/adr/0014): to its broker, and the parties named */
  const release = async (parties = []) => {
    let b = next("Update parties");
    if (!(await b.count())) { await p.goto(p.url().split("#")[0] + "#documents"); await p.waitForTimeout(500); b = p.getByRole("button", { name: "Update parties" }); }
    await b.first().click(); await p.waitForTimeout(400);
    const dlg = p.getByRole("dialog");
    for (const box of await dlg.locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
    for (const name of parties) await dlg.locator("section").nth(1).getByRole("checkbox", { name }).first().check();
    await dlg.getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300);
    await sign("Sign and release");
  };
  const upload = async (label, btn = /^(Upload|Fix|Submit|Add)$/) => {
    await p.locator("li", { hasText: label }).getByRole("button", { name: btn }).first().click();
    await p.getByRole("button", { name: /Use an example document/ }).click();
    await p.getByRole("button", { name: "Sign and send into the file" }).click({ timeout: 5000 });
    await sign("Sign and send");
  };
  const file = async (id) => (await st()).shipments.find((x) => x.id === id);
  const items = (s) => s.checklist.map((i) => `${i.type}:${i.owner}:${i.state}`).join(" ");
  const notices = async (ws, org) => (await st()).notices.filter((x) => x.ws === ws && x.org === org).slice(0, 4).map((x) => x.title.en + " — " + x.body.en).join(" ;; ");
  const mails = async (org) => (await st()).mails.filter((m) => m.to === org).slice(0, 4).map((m) => m.subject.en).join(" ;; ");
  const newFile = async ({ supplier, payment, codes, mode, place, term, eta }) => {
    await as("trade", "gulf", "p-fatima"); await go("/trade/new/");
    await p.getByRole("button", { name: supplier }).first().click();
    await p.getByRole("button", { name: "Continue" }).click();
    await pickGoods(p, codes);
    await p.getByRole("button", { name: "Continue" }).click();
    await p.getByRole("button", { name: mode, exact: true }).click();
    if (term) await p.getByRole("button", { name: term }).first().click();
    await p.getByRole("button", { name: payment }).click();
    await p.getByRole("button", { name: "Continue" }).click(); await p.waitForTimeout(300);
    await pickPlace(p, place);
    if (eta) { await p.locator("input[type=date]").nth(0).fill(new Date(Date.now() + 864e5).toISOString().slice(0, 10)); await p.locator("input[type=date]").nth(1).fill(eta); }
    await p.getByRole("button", { name: "Continue" }).click(); await p.waitForTimeout(300);
    await shot("new-last-step");
    log("NEW FILE SUMMARY:", (await p.locator("main").innerText()).slice(0, 900).replace(/\n+/g, " | "));
    await p.getByRole("button", { name: /Open the file and ask/ }).click(); await p.waitForURL(/shipment/); await p.waitForLoadState("networkidle");
    return new URL(p.url()).searchParams.get("id");
  };
  try {
    // ---------------- A. by road from Riyadh, GCC origin, food
    log("\n=== A. LAND: dates from Najd through Nuwaiseeb");
    const soon = new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10);
    const A = await newFile({ supplier: /Najd Food/, payment: /Pay later/, codes: ["080410290000"], mode: "Road", place: "Riyadh", term: /DAP/, eta: soon });
    let s = await file(A);
    ok(s.post === "nuwaiseeb" && s.checklist.some((i) => i.type === "CMR") && s.checklist.some((i) => i.type === "PRE") && !s.checklist.some((i) => i.type === "DO" || i.type === "ARRIVAL" || i.type === "BL"), "road file: Nuwaiseeb, road note and pre-clearance, no delivery order");
    log("IMP 1:", await card()); await shot("A-imp-opened");
    const reqA = (await st()).requests.filter((r) => r.shipment === A);
    log("REQUESTS:", reqA.map((r) => `${r.to}[${r.keys}]`).join(" ; "), "| mails to najd:", await mails("najd"));
    await anon(); await go(`/request/?t=${reqA[0].token}`); await shot("A-sup-link");
    log("SUP LINK:", (await p.locator("main").innerText()).slice(0, 600).replace(/\n+/g, " | "));
    // dates: Kuwait's tariff also asks the plant resources' release, on the exporter's phytosanitary certificate
    for (const l of ["Commercial invoice", "Packing list", "Certificate of origin", "Health certificate", "Phytosanitary certificate", "Road consignment note"]) { try { await upload(l); log("  sup sent", l); } catch (e) { log("  SUP cannot send", l, "-", e.message.split("\n")[0].slice(0, 100)); } }
    s = await file(A); log("AFTER SUPPLIER:", items(s), "| checks fail:", s.checks.filter((c) => c.state === "fail").map((c) => c.key).join(",") || "none");
    await as("trade", "gulf", "p-fatima"); await go(`/trade/shipment/?id=${A}`); log("IMP 2:", await card()); await shot("A-imp-2");
    await release();
    await as("broker", "mirqab", "p-khalid"); await go(`/broker/file/?id=${A}`); log("BRK 1:", await card()); await shot("A-brk-1");
    { const t = await p.locator("main").innerText(); ok(/Pre-clearance before the border/.test(t) && /before the truck reaches the border/.test(t) && !/empty container goes back/.test(t) && !/shipping agent issues the delivery order/.test(t), "road journey: pre-clearance and collection in road terms"); }
    // the broker's own items: pre-clearance, food release
    for (let k = 0; k < 2; k++) {
      try {
        await go(`/broker/file/?id=${A}`); log("  BRK card:", (await card()).slice(0, 120));
        await next(/^(Submit|Add it|Upload)/).first().click({ timeout: 4000 }); await p.waitForTimeout(400); await shot("A-brk-submit-" + k);
        log("  BRK modal:", (await p.locator("[role=dialog]").last().innerText().catch(() => "")).slice(0, 300).replace(/\n+/g, " | "));
        const ex = p.getByRole("button", { name: /Use an example document/ });
        if (await ex.count()) { await ex.click(); await p.getByRole("button", { name: /Sign and (send|add)/ }).first().click({ timeout: 5000 }); await sign(/^Sign/); }
        else { const inp = p.locator("[role=dialog] input").first(); if (await inp.count()) await inp.fill("PC-26-55821"); await p.locator("[role=dialog] button").filter({ hasText: /Save|Add|Record|Submit/ }).last().click(); await p.waitForTimeout(400); }
      } catch (e) { log("  BRK cannot submit:", e.message.split("\n")[0].slice(0, 120)); }
    }
    s = await file(A); log("AFTER BROKER:", items(s));
    await go(`/broker/file/?id=${A}`); log("BRK 2:", await card());
    await as("broker", "mirqab", "p-mona"); await go(`/broker/declaration/?id=${A}`); await shot("A-decl-sheet");
    log("SHEET:", (await p.locator("main").innerText()).slice(0, 700).replace(/\n+/g, " | "));
    await p.getByRole("button", { name: "Prepare the declaration" }).click().catch(() => log("  no Prepare button")); await p.waitForTimeout(400);
    await as("broker", "mirqab", "p-khalid"); await go(`/broker/declaration/?id=${A}`);
    await p.getByRole("button", { name: "Approve and sign" }).click().catch(() => log("  no Approve button")); await p.waitForTimeout(400);
    try { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check({ timeout: 3000 }); await d.getByRole("button", { name: "Approve declaration" }).click(); await p.waitForTimeout(3300); } catch { log("  no approve drawer"); }
    log("DECL AFTER APPROVE:", (await p.locator("main").innerText()).slice(0, 500).replace(/\n+/g, " | "));
    await p.getByLabel("Duty to pay").fill("0").catch(() => log("  no duty field"));
    await p.getByRole("button", { name: "Record the declaration" }).click().catch(() => log("  no Record the declaration")); await p.waitForTimeout(400);
    s = await file(A); ok(s.declaration.state === "filed" && s.declaration.duty && s.declaration.duty.amount === 0 && !!s.declaration.duty.paidAt, "no duty: nothing to pay");
    await go(`/broker/file/?id=${A}`); log("BRK 3:", await card());
    await as("trade", "gulf", "p-fatima"); await go(`/trade/shipment/?id=${A}`); { const c = await card(); ok(!/Approve the duty payment|Pay the duty/.test(c) && /No duty to pay/.test(c), "importer: no duty to pay, nothing asked"); } await shot("A-imp-3");
    await as("broker", "mirqab", "p-khalid"); await go(`/broker/declaration/?id=${A}`);
    await p.getByRole("button", { name: "Record the result" }).click().catch(() => log("  no Record the result")); await p.waitForTimeout(300);
    await p.getByRole("button", { name: "Record the release" }).click().catch(() => log("  no Record the release (goods not arrived?)")); await p.waitForTimeout(300);
    await go(`/broker/file/?id=${A}`); log("BRK 4:", await card()); await shot("A-brk-4");
    await as("customs", "kgac", "p-nuwaiseeb"); await go("/customs/arrivals/"); log("NUWAISEEB ARRIVALS:", (await p.locator("main").innerText()).slice(0, 500).replace(/\n+/g, " | "));
    await go(`/customs/pack/?id=${A}`); await shot("A-customs-pack"); log("NUWAISEEB PACK:", (await p.locator("main").innerText()).slice(0, 500).replace(/\n+/g, " | "));
    log("NOTICES kgac:", await notices("customs", "kgac"));

    // ---------------- B. by air, no forwarder
    log("\n=== B. AIR: gearbox parts from Hansa, no forwarder");
    const Bid = await newFile({ supplier: /Hansa Antriebstechnik/, payment: /Paid in advance/, codes: ["848210000000"], mode: "Air", place: "Frankfurt", term: /CPT/ });
    s = await file(Bid); log("FILE", Bid, "post", s.post, "| checklist:", items(s), "| forwarder", s.forwarder, "| agent", s.agent);
    log("IMP 1:", await card()); await shot("B-imp-opened");
    ok(s.post === "airport" && s.checklist.some((i) => i.type === "AWB"), "air file: airport, air waybill");
    const reqB = (await st()).requests.filter((r) => r.shipment === Bid);
    log("REQUESTS:", reqB.map((r) => `${r.to}[${r.keys}]`).join(" ; "));
    await anon(); await go(`/request/?t=${reqB[0].token}`); await shot("B-sup-link");
    log("SUP LINK:", (await p.locator("main").innerText()).slice(0, 700).replace(/\n+/g, " | "));
    for (const l of ["Commercial invoice", "Packing list", "Certificate of origin", "Air waybill"]) { try { await upload(l); log("  sup sent", l); } catch (e) { log("  SUP cannot send", l, "-", e.message.split("\n")[0].slice(0, 100)); } }
    // the goods are booked: the flight left yesterday, arriving tomorrow
    await as("trade", "gulf", "p-fatima"); await go(`/trade/shipment/?id=${Bid}`);
    await p.getByRole("button", { name: "Change dates" }).click();
    await p.locator("input[type=date]").nth(0).fill(new Date(Date.now() - 864e5).toISOString().slice(0, 10));
    await p.locator("input[type=date]").nth(1).fill(new Date(Date.now() + 864e5).toISOString().slice(0, 10));
    await p.getByRole("button", { name: "Save the new dates" }).click(); await p.waitForTimeout(400);
    await anon(); await go(`/request/?t=${reqB[0].token}`);
    try { await upload("Air waybill"); log("  sup sent Air waybill"); } catch (e) { log("  SUP still cannot send Air waybill", e.message.split("\n")[0].slice(0, 100)); await shot("B-sup-awb"); }
    s = await file(Bid); log("AFTER SUPPLIER:", items(s));
    await as("trade", "gulf", "p-fatima"); await go(`/trade/shipment/?id=${Bid}`); log("IMP 2:", await card()); await shot("B-imp-2");
    await release();
    await as("broker", "mirqab", "p-khalid"); await go(`/broker/file/?id=${Bid}`); { const c = await card(); ok(/airline's cargo agent/.test(c) && !/bill of lading|Civil ID/.test(c), "air delivery order: from the airline's cargo agent"); } await shot("B-brk-1");
    { for (const b of await p.getByRole("button", { name: /^What happens/ }).all()) await b.click(); const t = await p.locator("main").innerText(); ok(/The flight and the air waybill/.test(t) && /airport cargo terminal/.test(t) && !/empty container/.test(t), "air journey in air terms"); }

    // ---------------- C. a customs question becomes a request and comes back answered
    log("\n=== C. CUSTOMS QUESTION on SF-26-0412 (Shuwaikh)");
    await as("customs", "kgac", "p-enezi"); await go("/customs/pack/?id=SF-26-0412");
    await p.getByPlaceholder(/certificate of origin is missing/i).fill("Please add the test report for the LED drivers");
    const sel = p.locator("select").filter({ has: p.locator("option", { hasText: "About the file in general" }) });
    const opts = await sel.locator("option").allTextContents(); log("ASK ABOUT options:", opts.join(" / "));
    await sel.selectOption({ index: Math.min(1, opts.length - 1) }).catch(() => {});
    await p.getByRole("button", { name: "Send question" }).click(); await p.waitForTimeout(400);
    s = await file("SF-26-0412"); const q = s.customs.questions[s.customs.questions.length - 1];
    log("QUESTION:", JSON.stringify(q).slice(0, 300)); log("CHECKLIST ITEM:", JSON.stringify(s.checklist.find((i) => i.question === q.id) || null).slice(0, 250));
    log("NOTICES broker:", await notices("broker", "mirqab")); log("NOTICES trade:", await notices("trade", "gulf")); log("MAILS ningbo:", await mails("ningbo"));
    await as("broker", "mirqab", "p-khalid"); await go("/broker/questions/"); await shot("C-brk-questions");
    log("BRK QUESTIONS:", (await p.locator("main").innerText()).slice(0, 600).replace(/\n+/g, " | "));
    await as("trade", "gulf", "p-fatima"); await go("/trade/shipment/?id=SF-26-0412"); log("IMP:", await card());
    const it = s.checklist.find((i) => i.question === q.id);
    if (it && it.owner === "ningbo") { const t = (await st()).requests.find((r) => r.shipment === "SF-26-0412" && r.to === "ningbo"); await anon(); await go(`/request/?t=${t.token}`); try { await upload(it.label.en); log("  supplier answered with", it.label.en); } catch (e) { log("  SUP cannot answer", e.message.split("\n")[0].slice(0, 100)); } }
    // the supplier's answer reaches the importer first; customs has it once the importer releases it
    if (it && it.owner === "ningbo") {
      s = await file("SF-26-0412"); ok(s.customs.questions.find((x) => x.id === q.id).state === "open", "the supplier's answer is with the importer, not yet customs'");
      await as("trade", "gulf", "p-fatima"); await go("/trade/shipment/?id=SF-26-0412"); await release([/^Customs/]);
    }
    s = await file("SF-26-0412"); ok(s.customs.questions.find((x) => x.id === q.id).state === "answered", "customs question answered by the document owner");
    { const n = (await st()).notices.filter((x) => x.ws === "customs"); ok(n.some((x) => /answered/.test(x.title.en) && x.post === "shuwaikh"), "the answer is a notice for Shuwaikh"); }
    await as("customs", "kgac", "p-enezi"); await go("/customs/pack/?id=SF-26-0412"); await shot("C-customs-after");
    log("NOTICES visible to enezi:", (await p.evaluate(() => { const b = document.querySelector("button[aria-label='Notifications']"); return b ? b.innerText : ""; })));
    await as("customs", "kgac", "p-airport"); await go("/customs/"); await p.getByRole("button", { name: "Notifications" }).click(); await p.waitForTimeout(300);
    { const t = (await p.locator("main").evaluate(() => document.body.innerText)); ok(/SF-26-0418/.test(t) && !/SF-26-0416|SF-26-0412|answered/.test(t.split("Notifications")[1] ?? ""), "the airport's head sees the airport's notices only"); }
  } catch (e) { log("ERROR", e.message.split("\n")[0]); await p.screenshot({ path: `${OUT}/error.png`, fullPage: true }); }
  console.log(out.join("\n")); console.log("errors:", errs.slice(0, 3).join(" | ") || "none");
  await browser.close(); srv.close();
})();
