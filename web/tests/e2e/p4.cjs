// From the arrival notice to the empty container going back, on the demo file with a paper bill of lading.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "p4";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".mp4": "video/mp4" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(B + "/login/"); await p.evaluate(() => localStorage.removeItem("sila_state"));
  const as = async (ws, org, person) => { await p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]); };
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const ship = async () => (await st()).shipments.find((s) => s.id === "SF-26-0412");
  const item = async (type) => (await ship()).checklist.find((i) => i.type === type);
  const sign = async (confirm) => { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: confirm }).click(); await p.waitForTimeout(3300); };
  const shot = async (n, full = true) => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: full }); };
  const rowBtn = (label, name) => p.locator("li", { hasText: label }).getByRole("button", { name }).first();
  const up = async (label, btn = /^(Upload|Fix|Submit)$/) => {
    await rowBtn(label, btn).click();
    await p.getByRole("button", { name: /Use an example document/ }).click();
    await p.getByRole("button", { name: "Sign and send into the file" }).click({ timeout: 5000 });
    await sign("Sign and send");
  };
  const card = async () => (await p.locator("section[aria-label='Next step']").innerText()).replace(/\n+/g, " | ");
  const next = (name) => p.locator("section[aria-label='Next step']").getByRole("button", { name });
  const open = async (ws, org, person, url) => { await as(ws, org, person); await p.goto(B + url, { waitUntil: "networkidle" }); await p.reload({ waitUntil: "networkidle" }); };
  try {
    // the ship is two days out; the supplier's documents and the paper bill of lading are in
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    await p.getByRole("button", { name: "Change dates" }).click();
    await p.locator("input[type=date]").nth(0).fill(new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10));
    await p.locator("input[type=date]").nth(1).fill(new Date(Date.now() + 3 * 3600e3 + 2 * 864e5).toISOString().slice(0, 10));
    await p.getByRole("button", { name: "Save the new dates" }).click(); await p.waitForTimeout(400);
    await p.goto(B + "/request/?t=t-0412", { waitUntil: "networkidle" });
    await up("Commercial invoice"); await up("Packing list"); await up("Commercial invoice"); await up("Packing list"); await up("Certificate of origin"); await up("Bill of lading");
    // the KUCAS inspection report is on the same request: the supplier owes it too
    ok((await st()).requests.find((r) => r.token === "t-0412").keys.includes("KTIR"), "the supplier's request asks for the inspection report with the rest");
    await up("Technical inspection report");
    ok((await item("KTIR")).state === "checked", "inspection report in");
    // the certificate of conformity is PAI's decision after the declaration: the row says so; the importer may still send
    // one it already has (its call, recorded)
    await p.goto(B + "/trade/shipment/?id=SF-26-0412#documents", { waitUntil: "networkidle" }); await p.reload({ waitUntil: "networkidle" });
    { const row = p.locator("li", { hasText: "Certificate of conformity" }).first(), t = await row.innerText();
      ok(/after the declaration/i.test(t) && /PAI gives its release on the declaration/.test(t), `the certificate row says it comes after the declaration: "${t.replace(/\n+/g, " | ").slice(0, 160)}"`); }
    // the importer applies to PAI with the supplier's report, and notes it on the certificate's sheet
    await p.locator("main button", { hasText: "Certificate of conformity" }).first().click(); await p.waitForTimeout(300);
    await p.getByRole("dialog").getByLabel("Application reference").fill("KUCAS-APP-26-0412");
    await p.getByRole("dialog").getByRole("button", { name: "Mark applied" }).click(); await p.waitForTimeout(300);
    ok((await item("COC")).progress?.ref === "KUCAS-APP-26-0412", "the importer applied to PAI, with its reference");
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    ok((await item("BL")).state === "checked" && !(await st()).docs[(await item("BL")).doc].ebl, "paper bill of lading in");
    ok((await ship()).originals?.how === "courier", `originals travel by ${(await ship()).originals?.how} (paid in advance)`);

    // the shipping agent's link: the arrival notice now, the delivery order waits
    await p.goto(B + "/request/?t=t-0412-a", { waitUntil: "networkidle" }); await shot("agent-link-before");
    const doRow = await p.locator("li", { hasText: "Delivery order" }).innerText();
    ok(/Usually after your charges are paid/.test(doRow) && /Upload/.test(doRow), `the delivery order usually follows the charges, and the agent may send it now: "${doRow.split("\n").slice(-2).join(" / ")}"`);
    // the agent brings the arrival a day forward from its link
    const etaBefore = (await ship()).eta;
    await p.locator("input[aria-label='New arrival date']").fill(new Date(new Date(etaBefore).getTime() + 3 * 3600e3 - 864e5).toISOString().slice(0, 10));
    await p.getByRole("button", { name: "Update" }).click(); await p.waitForTimeout(400);
    ok(Math.round((new Date((await ship()).eta) - new Date(etaBefore)) / 864e5) === -1, "the agent moved the arrival a day forward from its link");
    await rowBtn("Arrival notice", /^Upload$/).click();
    await p.getByRole("button", { name: /Use an example document/ }).click();
    await p.getByRole("button", { name: "Sign and send into the file" }).waitFor();
    await p.locator("input[inputmode=decimal]").fill("412.750"); await shot("notice-read", false);
    await p.getByRole("button", { name: "Sign and send into the file" }).click();
    await sign("Sign and send");
    let s = await ship();
    ok(s.port?.charges === 412.75 && !!s.port.freeUntil, `arrival notice sets charges ${s.port?.charges} and free days to ${s.port?.freeUntil?.slice(0, 10)}`);
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    { // what came in reaches the importer first: it releases it to its broker (docs/adr/0014)
      let up = p.locator("section[aria-label='Next step']").getByRole("button", { name: "Update parties" });
      if (!(await up.count())) { await p.goto(p.url().split("#")[0] + "#documents"); await p.waitForTimeout(600); up = p.getByRole("button", { name: "Update parties" }); }
      await up.first().click(); await p.waitForTimeout(400);
      for (const box of await p.getByRole("dialog").locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
      await p.getByRole("dialog").getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300);
      const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Sign and release" }).click(); await p.waitForTimeout(3300);
    }

    // the broker pays the charges and hands in the original
    await open("broker", "mirqab", "p-khalid", "/broker/file/?id=SF-26-0412");
    let c = await card(); console.log("BROKER 1:", c);
    ok(/Pay Gulf Maritime Agencies' charges: KWD/.test(c), "broker is asked to pay the agent's charges");
    await shot("broker-pay");
    await next("Mark as paid").click(); await p.waitForTimeout(500);
    c = await card(); console.log("BROKER 2a:", c);
    ok(/Waiting for Gulf Horizon Trading to get the originals/.test(c), "broker waits for the importer's originals");
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    c = await card(); console.log("IMPORTER originals:", c);
    ok(/The originals are on their way/.test(c), "importer is told the originals are coming by courier");
    await shot("importer-originals");
    await next("Mark received").click(); await p.waitForTimeout(500);
    await open("broker", "mirqab", "p-khalid", "/broker/file/?id=SF-26-0412");
    c = await card(); console.log("BROKER 2:", c);
    ok(/Hand in an original bill of lading/.test(c), "then to hand in an original");
    await next("Mark handed in").click(); await p.waitForTimeout(500);
    c = await card(); console.log("BROKER 3:", c);
    ok(/Waiting on Gulf Maritime Agencies for the delivery order/.test(c), "then waits for the agent");

    // the agent issues the delivery order on its link
    await p.goto(B + "/request/?t=t-0412-a", { waitUntil: "networkidle" });
    await up("Delivery order");
    ok((await item("DO")).state === "checked", "delivery order in");
    ok((await st()).requests.find((r) => r.token === "t-0412-a").state === "done", "agent's request closed");

    // the delivery order reaches the importer first too: it releases it, and the broker can declare
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    { // what came in reaches the importer first: it releases it to its broker (docs/adr/0014)
      let up = p.locator("section[aria-label='Next step']").getByRole("button", { name: "Update parties" });
      if (!(await up.count())) { await p.goto(p.url().split("#")[0] + "#documents"); await p.waitForTimeout(600); up = p.getByRole("button", { name: "Update parties" }); }
      await up.first().click(); await p.waitForTimeout(400);
      for (const box of await p.getByRole("dialog").locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
      await p.getByRole("dialog").getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300);
      const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Sign and release" }).click(); await p.waitForTimeout(3300);
    }
    // declare: prepare, approve, file with the duty
    await open("broker", "mirqab", "p-khalid", "/broker/declaration/?id=SF-26-0412");
    await p.getByRole("button", { name: "Prepare the declaration" }).click(); await p.waitForTimeout(500);
    await p.getByRole("button", { name: "Approve and sign" }).click(); await p.waitForTimeout(500);
    { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Approve declaration" }).click(); await p.waitForTimeout(3300); }
    await shot("sheet-file");
    await p.locator("#d-duty").fill("812.400");
    await p.getByRole("button", { name: "Record the declaration" }).click(); await p.waitForTimeout(500);
    s = await ship(); ok(s.declaration.state === "filed" && s.declaration.duty?.amount > 0, `filed with duty KWD ${s.declaration.duty?.amount}`);

    // the importer pays the duty
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    c = await card(); console.log("IMPORTER duty:", c);
    ok(/Pay the duty: KWD/.test(c), "importer is asked to pay the duty");
    await shot("importer-duty");
    await next("Mark as paid").click(); await p.waitForTimeout(500);
    ok(!!(await ship()).declaration.duty.paidAt, "duty paid");

    // customs inspects, then releases
    await open("broker", "mirqab", "p-khalid", "/broker/declaration/?id=SF-26-0412");
    await p.locator("select").last().selectOption({ index: 1 });
    await p.getByRole("button", { name: "Record the result" }).click(); await p.waitForTimeout(500);
    s = await ship(); ok(!!s.declaration.inspection, `inspection on ${s.declaration.inspection?.slice(0, 10)}`);
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    c = await card(); console.log("IMPORTER check:", c); ok(/Customs inspects the goods on/.test(c), "importer sees the inspection date");
    // customs' release follows PAI's: recording it now asks first, naming what is open; the broker waits
    await open("broker", "mirqab", "p-khalid", "/broker/declaration/?id=SF-26-0412");
    await p.getByRole("button", { name: "Record the release" }).click();
    { const ask = p.getByRole("alertdialog");
      ok(/PAI hasn't released the goods yet/.test(await ask.innerText()) && await ask.getByRole("button", { name: "Record it anyway" }).isVisible(), "recording the release before PAI's asks first, and says why");
      await ask.getByRole("button", { name: "Not now" }).click(); }
    ok((await ship()).declaration.state === "audited", "the broker waits for PAI's decision");
    // PAI records the release decided in its own system, with its reference: the certificate fills in from it
    await open("agency", "pai", "p-sara", "/agency/file/?id=SF-26-0412");
    await p.locator("label").filter({ has: p.locator("input[name=outcome]") }).filter({ hasText: /^Released/ }).first().click();
    await p.fill("#out-ref", "PAI-COC-26-04120");
    await p.getByRole("button", { name: "Record the outcome" }).click(); await p.waitForTimeout(500);
    { const coc = await item("COC"), d = (await st()).docs[coc.doc];
      ok(coc.state === "checked" && d?.number === "PAI-COC-26-04120" && d?.issuer === "pai", `PAI's decision fills the certificate (${coc.state}, ${d?.number}, by ${d?.issuer})`); }
    await open("broker", "mirqab", "p-khalid", "/broker/declaration/?id=SF-26-0412");
    await p.getByRole("button", { name: "Record the release" }).click(); await p.waitForTimeout(500);
    ok((await ship()).declaration.state === "released", "customs' release recorded");

    // collect, then return the empty container
    await open("broker", "mirqab", "p-khalid", "/broker/file/?id=SF-26-0412");
    c = await card(); console.log("BROKER collect:", c); ok(/Collect the goods by/.test(c), "broker collects by the end of the free days");
    await shot("broker-collect");
    await next("Mark collected").click(); await p.waitForTimeout(500);
    await open("trade", "gulf", "p-fatima", "/trade/shipment/?id=SF-26-0412");
    c = await card(); console.log("IMPORTER return:", c); ok(/Return the empty containers? by/.test(c), "importer returns the container by its date");
    await shot("importer-return");
    await next("Mark returned").click(); await p.waitForTimeout(500);
    c = await card(); console.log("IMPORTER done:", c); ok(/^Closed on/.test(c) && /archived/.test(c), "file closes: collected and returned, closed and archived");
    await shot("importer-done");
    // the home lists drop it only now
    await p.goto(B + "/trade/", { waitUntil: "networkidle" });
    ok(!(await p.locator("main").innerText()).includes("LED lamps and lighting fittings"), "closed file leaves the overview");
  } catch (e) { console.log("ERROR", e.message.split("\n")[0]); await p.screenshot({ path: `${OUT}/error.png`, fullPage: true }); }
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); srv.close();
})();
