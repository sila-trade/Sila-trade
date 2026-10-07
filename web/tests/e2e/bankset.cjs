// A document set for the bank, made on request from the file: the seller under a letter of credit, the importer and
// its broker; the pre-check against the credit's terms; who sees which set; the supplier's link; the public verify
// page; and no set on a file that isn't paid through the banks.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "bankset";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  for (const [vp, lang] of [[{ width: 1360, height: 900 }, "en"], [{ width: 390, height: 844 }, "ar"]]) {
    const p = await (await browser.newContext(vp.width < 500 ? { viewport: vp, isMobile: true, hasTouch: true } : { viewport: vp })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
    const ar = lang === "ar", t = (en, a) => (ar ? a : en);
    const as = (ws, org, person) => p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]);
    const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
    const go = async (u) => { await p.goto(B + u, { waitUntil: "networkidle" }); await p.waitForTimeout(700); };
    const body = () => p.locator("main").innerText();
    // when a check fails, what the page showed: a screenshot and the start of its text in the log
    const seen = async (c, name) => { if (c) return; await p.screenshot({ path: `${OUT}/fail-${lang}-${name}.png`, fullPage: true }).catch(() => {}); out.push(`NOTE ${lang} ${name} at ${p.url()}: ${(await body().catch(() => "")).slice(0, 240).replace(/\s+/g, " ")}`); };
    const flat = async () => !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
    await p.goto(B + "/login/"); await p.evaluate((l) => { localStorage.removeItem("sila_state"); localStorage.setItem("lang", l); localStorage.removeItem("sila_session"); }, lang);
    await go("/trade/");

    // the seller under the letter of credit: the card on the file, and the guide's link once every document is in
    await as("trade", "siam", "p-somchai"); await go("/trade/shipment/?id=SF-26-0415#documents");
    let b = await body();
    ok(new RegExp(t("Document set for the bank", "مجموعة مستندات للبنك")).test(b) && /LC-26-QB-01188/.test(b), `${lang} seller: the card on the file`);
    await go("/trade/shipment/?id=SF-26-0415");
    // the stamp Sila read with low confidence comes first; once confirmed, every document is in
    await p.getByRole("button", { name: /Embassy of Kuwait, Bangkok/ }).first().click(); await p.waitForTimeout(600);
    ok(await p.locator(`section[aria-label="${t("Next step", "الخطوة التالية")}"]`).getByRole("link", { name: t("Make the document set", "أعدّ مجموعة المستندات") }).count() === 1, `${lang} seller: the guide offers the set once every document the credit calls for is in`);

    // making it: what the credit calls for is picked
    await go("/trade/bank-set/?id=SF-26-0415");
    const boxes = p.locator("main input[type=checkbox]");
    const n = await boxes.count(), on = await p.locator("main input[type=checkbox]:checked").count();
    // the four the credit calls for are picked; the KUCAS inspection report on the file is offered, not picked
    ok(n === 5 && on === 4, `${lang} maker: the four documents the credit calls for, all picked, and the inspection report offered (${on}/${n})`);
    ok(new RegExp(t("Issuing bank", "البنك المصدر")).test(await body()), `${lang} maker: the credit and its issuing bank`);
    ok(await flat(), `${lang} maker: no sideways scroll`);
    await p.screenshot({ path: `${OUT}/${lang}-1-maker.png`, fullPage: true });
    await p.getByRole("button", { name: t("Make the set", "أعدّ المجموعة") }).click(); await p.waitForURL(/set=BDS-/); await p.waitForTimeout(500);
    const url = p.url();
    let s = await st();
    const mine = (s.bankSets ?? [])[0];
    ok(!!mine && /set=BDS-26-0415-/.test(url) && mine.org === "siam" && mine.docs.length === 4, `${lang} the set is made and opened (${mine?.id})`);
    ok(mine && mine.terms.length === 7 && mine.terms.every((r) => r.ok === true), `${lang} the pre-check: all seven terms agree (${mine?.terms.map((r) => `${r.label.en}=${r.ok}`).join(", ")})`);
    ok(s.shipments.find((x) => x.id === "SF-26-0415").events.some((e) => e.action.en.includes(mine?.id)), `${lang} recorded in the file's history`);
    b = await body();
    ok(new RegExp(t("Documents presented under a letter of credit", "مستندات مقدّمة بموجب اعتماد مستندي")).test(b) && new RegExp(t("Within 21 days of shipment", "خلال 21 يوماً من الشحن")).test(b), `${lang} the schedule: title and the 21-day rule`);
    ok(await p.locator(".pkg-page").count() === 5, `${lang} the schedule and the four documents, a page each`);
    ok(new RegExp(t("present the originals on paper", "قدّم الأصول الورقية")).test(b), `${lang} the paper bill is marked as a copy`);
    ok(await flat(), `${lang} set: no sideways scroll`);
    await p.screenshot({ path: `${OUT}/${lang}-2-set.png`, fullPage: true });

    // the public verify page finds the set by its reference
    await p.evaluate(() => localStorage.removeItem("sila_session"));
    await go(`/verify/?q=${mine.id}`); await p.waitForTimeout(1200);
    b = await body();
    ok(new RegExp(t("Document set for a bank", "مجموعة مستندات لبنك")).test(b) && /STI-EX-26-3318/.test(b), `${lang} verify: the set and its documents`);
    await p.screenshot({ path: `${OUT}/${lang}-3-verify.png`, fullPage: true });

    // the importer sees the seller's set; its broker makes one without the certificate of origin
    await as("trade", "kap", "p-kap"); await go("/trade/shipment/?id=SF-26-0415#documents");
    ok((await body()).includes(mine.id), `${lang} importer sees the seller's set`);
    const bp = Object.values(s.people).find((x) => x.org === "bahar" && !x.left)?.id;
    await as("broker", "bahar", bp); await go("/broker/bank-set/?id=SF-26-0415");
    await p.locator("main label", { hasText: t("Certificate of origin", "شهادة المنشأ") }).locator("input").uncheck();
    await p.getByRole("button", { name: t("Make the set", "أعدّ المجموعة") }).click(); await p.waitForURL(/set=BDS-/); await p.waitForTimeout(500);
    s = await st();
    const theirs = s.bankSets.find((x) => x.org === "bahar");
    const called = theirs?.terms.find((r) => r.label.en === "Documents called for");
    ok(theirs?.docs.length === 3 && called?.ok === false && /Certificate of origin/.test(called.detail.en), `${lang} broker's set: the missing certificate is flagged (${called?.detail.en})`);
    await p.getByText(t("Not in this set", "ليست في هذه المجموعة")).first().waitFor({ timeout: 15000 }).catch(() => {});
    const onSchedule = new RegExp(t("Not in this set", "ليست في هذه المجموعة")).test(await body());
    const shown = async () => (await body()).replace(/\s+/g, " ").slice(0, 240);
    ok(onSchedule, `${lang} broker's set: shown on the schedule${onSchedule ? "" : ` (the page: ${await shown()})`}`); await seen(onSchedule, "schedule");

    // the seller sees only its own set
    await as("trade", "siam", "p-somchai"); await go("/trade/shipment/?id=SF-26-0415#documents");
    await p.getByText(mine.id).first().waitFor({ timeout: 15000 }).catch(() => {});
    b = await body();
    ok(b.includes(mine.id) && !b.includes(theirs.id), `${lang} the seller doesn't see the broker's set${b.includes(mine.id) && !b.includes(theirs.id) ? "" : ` (theirs ${theirs.id} shown: ${b.includes(theirs.id)}, mine ${mine.id} shown: ${b.includes(mine.id)}; ${await shown()})`}`); await seen(b.includes(mine.id) && !b.includes(theirs.id), "seller");
    await go(`/trade/bank-set/?id=SF-26-0415&set=${theirs.id}`);
    await p.getByText(t("Set not found", "المجموعة غير موجودة")).first().waitFor({ timeout: 15000 }).catch(() => {});
    const notFound = new RegExp(t("Set not found", "المجموعة غير موجودة")).test(await body());
    ok(notFound, `${lang} nor by its address${notFound ? "" : ` (the page: ${await shown()})`}`); await seen(notFound, "address");

    // a supplier on its link, under a collection, before its documents are in
    await p.evaluate(() => localStorage.removeItem("sila_session"));
    await go("/request/?t=izm-7f3k2");
    ok(!new RegExp(t("Document set for the bank", "مجموعة مستندات للبنك")).test(await body()), `${lang} supplier link: no card before any of its documents is in`);
    await go("/request/bank-set/?t=izm-7f3k2");
    ok(await p.getByRole("button", { name: t("Make the set", "أعدّ المجموعة") }).isDisabled() && new RegExp(t("Not in the file yet", "لم يصل إلى الملف بعد")).test(await body()), `${lang} supplier link: nothing to put in a set yet`);
    await p.screenshot({ path: `${OUT}/${lang}-4-link.png`, fullPage: true });

    // paid in advance: no set
    await as("trade", "gulf", "p-fatima"); await go("/trade/shipment/?id=SF-26-0412#documents");
    ok(!new RegExp(t("Document set for the bank", "مجموعة مستندات للبنك")).test(await body()), `${lang} paid in advance: no card`);
    await go("/trade/bank-set/?id=SF-26-0412");
    ok(new RegExp(t("Set not found", "المجموعة غير موجودة")).test(await body()), `${lang} paid in advance: no maker`);
    // not on the file at all
    await as("trade", "dhow", Object.values(s.people).find((x) => x.org === "dhow")?.id); await go("/trade/bank-set/?id=SF-26-0415");
    ok(new RegExp(t("Shipment not found", "الشحنة غير موجودة")).test(await body()), `${lang} another company: not found`);
  }
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); srv.close();
})();
