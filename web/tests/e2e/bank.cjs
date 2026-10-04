// The importer's bank works on the file from its link. A letter of credit: examine, discrepancies, the importer's
// waiver, the bank accepting it, payment and release. A collection: presented as listed, no examination.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "bank";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  for (const [vp, lang] of [[{ width: 1360, height: 900 }, "en"], [{ width: 390, height: 844 }, "ar"]]) {
    const p = await (await browser.newContext(vp.width < 500 ? { viewport: vp, isMobile: true, hasTouch: true } : { viewport: vp })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
    const ar = lang === "ar", t = (en, a) => (ar ? a : en);
    const as = (ws, org, person) => p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]);
    const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
    const go = async (u) => { await p.goto(B + u, { waitUntil: "networkidle" }); await p.waitForTimeout(700); };
    const sign = async (label) => { const d = p.getByLabel(t("Review and sign", "المراجعة والتوقيع")); await d.locator("input[type=checkbox]").check(); await d.getByRole("button", { name: label }).click(); await p.waitForTimeout(3300); };
    await p.goto(B + "/login/"); await p.evaluate((l) => { localStorage.removeItem("sila_state"); localStorage.setItem("lang", l); localStorage.removeItem("sila_session"); }, lang);
    // the importer's file: the bank in the key facts and the guide
    await as("trade", "kap", "p-kap"); 
    const kapPerson = (await (async () => { await go("/trade/"); return (await st()).people; })());
    const kp = Object.values(kapPerson).find((x) => x.org === "kap" && x.admin)?.id;
    await as("trade", "kap", kp); await go("/trade/shipment/?id=SF-26-0415");
    let body = await p.locator("main").innerText();
    ok(/Qibla Bank|بنك القبلة/.test(body) && /LC-26-QB-01188/.test(body), `${lang} importer sees the bank and the letter of credit`);
    ok(new RegExp(t("Documents with the bank", "المستندات لدى البنك")).test(body) && new RegExp(t("Payment through the bank", "الدفع عبر البنك")).test(body), `${lang} the guide shows the bank examining`);
    await p.screenshot({ path: `${OUT}/${lang}-1-importer.png`, fullPage: true });
    // the bank on its link
    await p.evaluate(() => localStorage.removeItem("sila_session"));
    await go("/request/?t=t-0415-bank");
    body = await p.locator("main").innerText();
    ok(new RegExp(t("Letter of credit", "اعتماد مستندي")).test(body) && /LC-26-QB-01188/.test(body), `${lang} bank link: the letter of credit`);
    ok(new RegExp(t("Against the terms", "مقابل الشروط")).test(body) && new RegExp(t("Amount", "المبلغ")).test(body), `${lang} bank link: documents against the terms`);
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${lang} bank link: no sideways scroll`);
    await p.screenshot({ path: `${OUT}/${lang}-2-bank.png`, fullPage: true });
    await p.locator("#disc").fill(t("Certificate of origin legalisation stamp unclear", "ختم تصديق شهادة المنشأ غير واضح"));
    await p.getByRole("button", { name: t("Record the discrepancies", "سجّلوا الاختلافات") }).click(); await sign(t("Sign", "وقّعوا"));
    let s = (await st()).shipments.find((x) => x.id === "SF-26-0415");
    ok(s.bank.state === "discrepant" && /stamp|ختم/.test(s.bank.discrepancies), `${lang} discrepancies recorded`);
    // the importer waives
    await as("trade", "kap", kp); await go("/trade/shipment/?id=SF-26-0415");
    body = await p.locator("main").innerText();
    ok(new RegExp(t("Qibla Bank found discrepancies", "وجد بنك القبلة اختلافات")).test(body), `${lang} importer told of the discrepancies`);
    await p.screenshot({ path: `${OUT}/${lang}-3-discrepant.png`, fullPage: true });
    await p.getByRole("button", { name: t("Waive the discrepancies", "تنازل عن الاختلافات") }).click(); await p.waitForTimeout(500);
    await sign(t("Sign the waiver", "وقّع التنازل"));
    s = (await st()).shipments.find((x) => x.id === "SF-26-0415");
    ok(s.bank.state === "discrepant" && !!s.bank.waived, `${lang} importer waived; still with the bank to accept`);
    body = await p.locator("main").innerText();
    ok(new RegExp(t("Waiver with Qibla Bank", "التنازل لدى بنك القبلة")).test(body), `${lang} the file shows the waiver with the bank`);
    // the bank accepts the waiver, then releases once paid
    await p.evaluate(() => localStorage.removeItem("sila_session"));
    await go("/request/?t=t-0415-bank");
    await p.getByRole("button", { name: t("Accept the waiver", "اقبلوا التنازل") }).click(); await sign(t("Sign", "وقّعوا"));
    s = (await st()).shipments.find((x) => x.id === "SF-26-0415");
    ok(s.bank.state === "payable" && s.events.some((e) => /accepted .*waiver/.test(e.action.en)), `${lang} the bank accepts the waiver`);
    await p.getByRole("button", { name: t("Paid: release the documents", "تم الدفع: أفرجوا عن المستندات") }).click(); await sign(t("Sign and release", "وقّعوا وأفرجوا"));
    s = (await st()).shipments.find((x) => x.id === "SF-26-0415");
    ok(s.bank.state === "released" && !!s.originals?.receivedAt, `${lang} released; originals with the importer`);
    ok(s.events.some((e) => /released the documents/.test(e.action.en)), `${lang} history records the release`);
    const x = await st();
    ok(x.mails.some((m) => m.to === "qibla"), `${lang} the bank is e-mailed by Sila`);
    await p.screenshot({ path: `${OUT}/${lang}-4-released.png`, fullPage: true });
    // the collection waits for the documents; it is never examined
    await as("broker", "mirqab", "p-khalid"); await go("/broker/file/?id=SF-26-0405");
    body = await p.locator("main").innerText();
    ok(/DC-26-QB-04417/.test(body) && new RegExp(t("Waiting for the documents", "بانتظار المستندات")).test(body), `${lang} broker sees the collection waiting for the documents`);
  }
  console.log(out.join("\n")); console.log("errors:", errs.length ? errs.join(" | ") : "none");
  await browser.close(); srv.close();
})();
