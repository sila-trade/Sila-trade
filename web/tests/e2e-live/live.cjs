// Live mode against a running app server (server/ with WEB_ROOT=web/out-live and TEST_ROUTES=true): real sign-in,
// the server's state, uploads, a supplier on its link, live updates between the two, registration with e-mail
// confirmation, and the account page. BASE=http://localhost:8080 node tests/e2e-live/live.cjs
const fs = require("fs"); const path = require("path"); const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8080", PW = "sila-dev-password-2026", OUT = path.resolve(__dirname, "out");
const PDF = Buffer.from("%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n");
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const reset = await fetch(`${B}/api/test/reset`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: "demo", password: PW }) });
  ok(reset.ok, "the server is back to the demo scenario");
  fs.writeFileSync(path.join(OUT, "coc.pdf"), PDF); fs.writeFileSync(path.join(OUT, "coo.pdf"), Buffer.concat([PDF, Buffer.from("% coo\n")]));
  const browser = await chromium.launch();
  const page = async () => { const c = await browser.newContext({ viewport: { width: 1360, height: 900 } }); const p = await c.newPage(); p.on("pageerror", (e) => errs.push(e.message)); await c.addInitScript(() => localStorage.setItem("lang", "en")); return p; };
  const main = (p) => p.locator("main").innerText();
  /** poll the server's state as this page's user until a condition holds */
  const until = async (p, f, ms = 12000) => { const end = Date.now() + ms; let last; while (Date.now() < end) { last = (await (await p.request.get(`${B}/api/state`, { headers: p.link ? { "x-sila-link": p.link } : {} })).json()).state; if (f(last)) return last; await p.waitForTimeout(400); } return last; };

  // ---- the importer signs in and sees its own files only
  const imp = await page();
  await imp.goto(`${B}/login/`); await imp.fill("#email", "fatima@gulfhorizon.com.kw"); await imp.fill("#password", PW);
  await imp.getByRole("button", { name: /^Sign in/ }).click();
  await imp.waitForURL(/\/trade\/$/, { timeout: 15000 }); await imp.waitForTimeout(1200);
  let t = await main(imp);
  const mine = (await (await imp.request.get(`${B}/api/state`)).json()).state.shipments.map((x) => x.id).sort();
  ok(JSON.stringify(mine) === JSON.stringify(["SF-26-0361", "SF-26-0377", "SF-26-0412", "SF-26-0418"]) && /Gulf Horizon/.test(await imp.locator("body").innerText()), `the importer signs in and gets its own files only (${mine.join(", ")})`);
  await imp.screenshot({ path: `${OUT}/1-importer.png`, fullPage: true });

  // ---- it submits its own certificate: a real file, its details stated, signed
  await imp.goto(`${B}/trade/shipment/?id=SF-26-0412#documents`); await imp.waitForTimeout(1500);
  await imp.getByRole("button", { name: /^(Submit|Send a correction)$/ }).first().click(); await imp.waitForTimeout(500);
  ok(!(await imp.getByRole("button", { name: /Use an example document/ }).count()), "no example documents in live mode");
  await imp.locator("input[type=file]").first().setInputFiles(path.join(OUT, "coc.pdf")); await imp.waitForTimeout(1500);
  ok(await imp.locator("#e-number").isVisible(), "after the upload, the document's details are asked for");
  const sign = imp.getByRole("button", { name: /Sign and send into the file/ });
  ok(await sign.isDisabled(), "it can't be signed without the document's number");
  await imp.fill("#e-number", "KUCAS-COC-2026-0091"); await imp.fill("#e-issuingBody", "Intertek Kuwait");
  await sign.click(); await imp.waitForTimeout(400);
  const sd = imp.getByLabel("Review and sign"); await sd.locator("input[type=checkbox]").check(); await sd.getByRole("button", { name: /Sign and send/ }).click();
  const st1 = await until(imp, (st) => Object.values(st.docs).some((d) => d.number === "KUCAS-COC-2026-0091"));
  const coc = Object.values(st1.docs).find((d) => d.number === "KUCAS-COC-2026-0091");
  ok(!!coc && /^[0-9a-f]{64}$/.test(coc.fingerprint) && coc.file?.sha256 === coc.fingerprint, `the certificate is on the server, fingerprinted by its bytes (${coc?.fingerprint?.slice(0, 12)})`);
  ok(coc?.issuingBody?.en === "Intertek Kuwait", "with the details the sender stated");
  const inCount = (txt) => Number((/(\d+) of \d+ in/.exec(txt) ?? [])[1] ?? -1);
  await imp.waitForTimeout(800);
  const before = inCount(await main(imp));

  // ---- the supplier works from its link, in another browser
  const sup = await page();
  await sup.goto(`${B}/request/?t=t-0412`); await sup.waitForTimeout(1800);
  t = await main(sup);
  ok(/SF-26-0412/.test(t) && /Certificate of origin/.test(t), "the supplier's link shows its request");
  const row = sup.locator("li").filter({ hasText: "Certificate of origin" }).getByRole("button", { name: "Upload" });
  await ((await row.count()) ? row.first() : sup.getByRole("button", { name: "Upload" }).first()).click(); await sup.waitForTimeout(500);
  await sup.locator("input[type=file]").first().setInputFiles(path.join(OUT, "coo.pdf")); await sup.waitForTimeout(1500);
  await sup.fill("#e-number", "CCPIT-NB-2026-44120");
  await sup.getByRole("button", { name: /Sign and send into the file/ }).click(); await sup.waitForTimeout(400);
  const sd2 = sup.getByLabel("Review and sign"); await sd2.locator("input[type=checkbox]").check(); await sd2.getByRole("button", { name: /Sign and send/ }).click();
  await sup.waitForTimeout(3500);
  await sup.screenshot({ path: `${OUT}/2-supplier.png`, fullPage: true });

  // ---- the importer's open screen hears about it without reloading
  const st2 = await until(imp, (st) => Object.values(st.docs).some((d) => d.number === "CCPIT-NB-2026-44120"));
  ok(Object.values(st2.docs).some((d) => d.number === "CCPIT-NB-2026-44120"), "the supplier's certificate reached the importer's view of the server");
  // the importer's open file updates by itself (server-sent events), no reload
  let after = before;
  for (let i = 0; i < 30 && after <= before; i++) { await imp.waitForTimeout(400); after = inCount(await main(imp)); }
  const live = before >= 0 && after === before + 1;
  ok(live, `the importer's open file counts it without reloading (${before} → ${after})`);

  // ---- a stranger's link and another company's file
  const other = await page();
  await other.goto(`${B}/request/?t=not-a-real-token`); await other.waitForTimeout(1500);
  ok(/This link is not valid/.test(await main(other)), "a made-up link opens nothing");

  // ---- a company registers, confirms its e-mail and lands in its workspace
  const reg = await page();
  await reg.goto(`${B}/register/`); await reg.waitForTimeout(800);
  await reg.getByRole("button", { name: /Trading company/ }).click();
  await reg.fill("#r-name", "Bayan Foods Trading"); await reg.fill("#r-cr", "CR 412233"); await reg.fill("#r-city", "Shuwaikh"); await reg.fill("#r-email", "info@bayanfoods.example");
  await reg.fill("#r-person", "Reem Al-Kandari"); await reg.fill("#r-role", "General manager"); await reg.fill("#r-personEmail", "reem@bayanfoods.example");
  await reg.fill("#r-pw", "harbour-lights-2026-x"); await reg.fill("#r-pw2", "harbour-lights-2026-x");
  await reg.getByRole("button", { name: /Register and start/ }).click(); await reg.waitForTimeout(1500);
  ok(/Check your e-mail/.test(await main(reg)), "registration asks to confirm the e-mail");
  const mail = await (await fetch(`${B}/api/test/mail?to=reem@bayanfoods.example`)).json();
  const url = mail?.payload?.data?.url;
  ok(!!url && url.includes("/verify-email/?token="), "the confirmation e-mail carries its link");
  await reg.goto(url.replace(/^https?:\/\/[^/]+/, B)); await reg.waitForURL(/\/trade\/$/, { timeout: 15000 }); await reg.waitForTimeout(1200);
  ok(/Bayan Foods/.test(await reg.locator("body").innerText()), "the confirmed company lands in its own workspace");
  await reg.screenshot({ path: `${OUT}/3-registered.png`, fullPage: true });

  // ---- the account page
  await reg.goto(`${B}/account/`); await reg.waitForTimeout(800);
  await reg.getByRole("button", { name: /Set it up/ }).click(); await reg.waitForTimeout(800);
  ok(await reg.locator("svg[role=img]").count() > 0 && /authenticator app/.test(await main(reg)), "two-step sign-in shows a code to scan");
  await reg.screenshot({ path: `${OUT}/4-account.png`, fullPage: true });

  // ---- signing out ends it
  await imp.goto(`${B}/account/`); await imp.waitForTimeout(600);
  await imp.getByRole("button", { name: /^Sign out$/ }).click(); await imp.waitForURL(/\/login\//);
  ok((await imp.request.get(`${B}/api/state`)).status() === 401, "signed out: the server answers no more");

  ok(errs.length === 0, `no page errors ${errs.slice(0, 3).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close();
})().catch((e) => { console.log("ERROR " + e.message); process.exit(1); });
