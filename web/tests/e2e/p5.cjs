// An approval from another agency: apply and note the reference, the inspection date, then the certificate.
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
  const coc = async () => (await st()).shipments.find((s) => s.id === "SF-26-0412").checklist.find((i) => i.type === "COC");
  const card = async () => (await p.locator("section[aria-label='Next step']").innerText()).replace(/\n+/g, " | ");
  const next = (name) => p.locator("section[aria-label='Next step']").getByRole("button", { name });
  try {
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" });
    let c = await card(); console.log("0:", c); ok(/Waiting on Ningbo/.test(c) && /Then you apply for the certificate of conformity/.test(c), "the certificate waits for the exporter's inspection report");
    // the supplier sends the inspection report on its link
    await p.goto(B + "/request/?t=t-0412", { waitUntil: "networkidle" });
    await p.locator("li", { hasText: "Technical inspection report" }).getByRole("button", { name: /^Upload$/ }).first().click();
    await p.getByRole("button", { name: /Use an example document/ }).click();
    await p.getByRole("button", { name: "Sign and send into the file" }).click({ timeout: 5000 });
    { const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Sign and send" }).click(); await p.waitForTimeout(3300); }
    await p.evaluate(() => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws: "trade", org: "gulf", person: "p-fatima", exp: Date.now() + 36e5 })));
    await p.goto(B + "/trade/shipment/?id=SF-26-0412", { waitUntil: "networkidle" });
    c = await card(); console.log("1:", c); ok(/Release the technical inspection report \(KUCAS\)/.test(c), "the inspection report reaches the importer first: release it to the broker");
    { // what came in reaches the importer first: it releases it to its broker (docs/adr/0014)
      let up = p.locator("section[aria-label='Next step']").getByRole("button", { name: "Update parties" });
      if (!(await up.count())) { await p.goto(p.url().split("#")[0] + "#documents"); await p.waitForTimeout(600); up = p.getByRole("button", { name: "Update parties" }); }
      await up.first().click(); await p.waitForTimeout(400);
      for (const box of await p.getByRole("dialog").locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
      await p.getByRole("dialog").getByRole("button", { name: "Review and sign" }).click(); await p.waitForTimeout(300);
      const d = p.getByLabel("Review and sign"); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: "Sign and release" }).click(); await p.waitForTimeout(3300);
    }
    c = await card(); console.log("1b:", c); ok(/Apply and track it/.test(c), "the certificate is applied for and tracked");
    await next("Apply and track it").click(); await p.waitForTimeout(400);
    await p.getByRole("dialog").getByLabel("Application reference").fill("KUCAS-26-77120");
    await p.screenshot({ path: `${OUT}/sheet-apply.png` });
    await p.getByRole("dialog").getByRole("button", { name: "Mark applied" }).click(); await p.waitForTimeout(400);
    ok((await coc()).progress?.ref === "KUCAS-26-77120", "applied with its reference");
    await p.getByRole("dialog").locator("input[type=date]").fill(new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10));
    await p.getByRole("dialog").getByRole("button", { name: "Save" }).click(); await p.waitForTimeout(400);
    ok(!!(await coc()).progress?.inspectionOn, "inspection date saved");
    ok(/decides after the declaration is filed/.test(await p.getByRole("dialog").innerText()), "the sheet says PAI's decision fills the certificate in after the declaration");
    await p.screenshot({ path: `${OUT}/sheet-applied.png` });
    await p.keyboard.press("Escape");
    // PAI gives the certificate on the filed declaration: the importer has nothing to submit, and the declaration
    // doesn't wait for it
    c = await card(); console.log("2:", c);
    ok(!(await next("Submit the certificate").count()) && !/Waiting for the Public Authority for Industry/.test(c), "nothing to submit: the certificate follows the declaration");
    await p.goto(B + "/trade/shipment/?id=SF-26-0412#documents", { waitUntil: "networkidle" }); await p.waitForTimeout(400);
    { const row = p.locator("li", { hasText: "Certificate of conformity" }).first(), t = await row.innerText();
      ok(/after the declaration/i.test(t) && /PAI gives its release on the declaration/.test(t) && (await coc()).state === "to_submit", `the certificate row says it follows the declaration (sending one early is the importer's call): "${t.replace(/\n+/g, " | ").slice(0, 160)}"`); }
    await p.screenshot({ path: `${OUT}/file-waiting.png`, fullPage: true });
  } catch (e) { console.log("ERROR", e.message.split("\n")[0]); await p.screenshot({ path: `${OUT}/error.png`, fullPage: true }); }
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); srv.close();
})();
