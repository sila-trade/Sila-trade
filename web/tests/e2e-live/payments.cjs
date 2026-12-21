// Paying Sila for shipment files (audit R7; OD-42): an importer tops up its balance from Billing, by KNET, through the
// payment gateway's page and back; the payment added once, however often the gateway reports it; the statement shows it.
// Against the running local server, with a stand-in for Tap's API on this machine, then the payment simulation Test runs
// (the test routes switch charging on; every reset switches it off again).
const fs = require("fs"); const path = require("path"); const http = require("http"); const { chromium } = require("playwright");
const { keycloak } = require("./lib.cjs");

const B = process.env.BASE || "http://localhost:8080", PW = "sila-dev-password-2026", OUT = path.resolve(__dirname, "out");
const PORT = Number(process.env.TAP_PORT || 8095);

// ---- the stand-in: Tap's create and retrieve a charge, and a page that pays it
const charges = new Map(); let n = 0;
const tap = http.createServer((req, res) => {
  let body = ""; req.on("data", (c) => { body += c; });
  req.on("end", () => {
    const send = (code, x, type = "application/json") => { res.writeHead(code, { "content-type": type }); res.end(typeof x === "string" ? x : JSON.stringify(x)); };
    if (!/^Bearer sk_test_/.test(req.headers.authorization || "") && req.url.startsWith("/v2/")) return send(401, { errors: [{ code: "1111" }] });
    if (req.method === "POST" && req.url === "/v2/charges") {
      const b = JSON.parse(body), id = `chg_TS0${++n}${"x".repeat(8)}`;
      charges.set(id, { id, status: "INITIATED", amount: b.amount, currency: b.currency, metadata: b.metadata, source: { payment_method: b.source.id === "src_kw.knet" ? "KNET" : "VISA" }, redirect: b.redirect.url, post: b.post.url,
        transaction: { url: `http://127.0.0.1:${PORT}/pay/${id}` } });
      return send(200, charges.get(id));
    }
    const got = req.url.match(/^\/v2\/charges\/([A-Za-z0-9_]+)$/);
    if (req.method === "GET" && got) return charges.has(got[1]) ? send(200, charges.get(got[1])) : send(404, {});
    const page = req.url.match(/^\/pay\/([A-Za-z0-9_]+)(\/done)?$/);
    if (page && charges.has(page[1])) {
      const c = charges.get(page[1]);
      if (!page[2]) return send(200, `<!doctype html><title>Pay</title><p>KWD ${c.amount}</p><form method="post" action="/pay/${c.id}/done"><button>Pay</button></form>`, "text/html");
      c.status = "CAPTURED"; c.receipt = { id: `R${n}` };
      res.writeHead(303, { location: `${c.redirect}?tap_id=${c.id}` }); return res.end();
    }
    send(404, {});
  });
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((r) => tap.listen(PORT, "127.0.0.1", r));
  const out = []; const ok = (c, m) => { out.push((c ? "PASS " : "FAIL ") + m); if (process.env.TRACE) console.error(out[out.length - 1]); return c; }; const errs = [];
  const post = (url, body) => fetch(`${B}${url}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  ok((await post("/api/test/reset", { scenario: "demo", password: PW })).ok, "the demo database is reset");
  ok((await post("/api/test/payments", { on: true, api: `http://127.0.0.1:${PORT}/v2`, fee: 25000, free: 0 })).ok, "charging is on: KD 25 a file, no free files");
  const browser = await chromium.launch();
  const c = await browser.newContext({ viewport: { width: 1360, height: 900 } }); const p = await c.newPage();
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`${B}/login/`);
  await keycloak(p, "fatima@gulfhorizon.example.com", PW);
  await p.waitForURL(/\/trade\/$/, { timeout: 20000 });

  // ---- Billing: the balance, the fee, a payment by KNET
  await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1500);
  const card = p.locator("#billing");
  ok(await card.isVisible(), "the company's settings have Billing");
  ok(/Balance: KWD\s?0\.000/.test(await card.innerText()), "the balance is nothing yet");
  ok(/Each shipment file is KWD\s?25\.000/.test(await card.innerText()), "the fee per file is said");
  await p.screenshot({ path: path.join(OUT, "payments-1-billing.png"), fullPage: true });
  await p.locator("#pay-amount").fill("30");
  await p.getByRole("button", { name: /Pay KWD\s?30\.000/ }).click();
  await p.waitForURL(new RegExp(`127\\.0\\.0\\.1:${PORT}/pay/`), { timeout: 15000 });
  ok(true, "the payer is sent to the gateway's page");
  await p.getByRole("button", { name: "Pay" }).click();
  await p.waitForURL(/\/trade\/settings\/\?payment=paid/, { timeout: 15000 });
  await p.waitForTimeout(1500);
  const after = await card.innerText();
  ok(/Your payment is received/.test(after), "back on Billing: the payment is received");
  ok(/Balance: KWD\s?30\.000/.test(after), "the balance is KD 30");
  ok(/Paid by KNET \(chg_TS01/.test(after), "the statement shows the payment, by KNET, with its reference");
  await p.screenshot({ path: path.join(OUT, "payments-2-paid.png"), fullPage: true });

  // ---- the gateway's notice of the same payment: read from the gateway, added once
  const id = [...charges.keys()][0];
  ok((await post("/api/pay/notify", { id })).ok, "the gateway's notice of the payment is taken");
  await p.reload(); await p.waitForTimeout(1500);
  ok(/Balance: KWD\s?30\.000/.test(await card.innerText()), "the payment is added once, however often it is reported");
  // (an unpaid charge's notice adds nothing)
  const unpaid = `chg_TS09${"x".repeat(8)}`; charges.set(unpaid, { id: unpaid, status: "INITIATED", amount: 99, currency: "KWD", metadata: { org: "gulf" } });
  await post("/api/pay/notify", { id: unpaid });
  await p.reload(); await p.waitForTimeout(1500);
  ok(/Balance: KWD\s?30\.000/.test(await card.innerText()), "a payment not made adds nothing");

  // ---- the payment simulation (Test, before the gateway's account is open): Sila's own page in place of the gateway's;
  // a payment that fails adds nothing, one that goes through is added, said as Sila's test payment
  ok((await post("/api/test/payments", { on: true, sim: true, fee: 25000, free: 0 })).ok, "the payment simulation is on");
  const simulate = async (button) => {
    await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1500);
    await p.locator("#pay-amount").fill("25");
    await p.getByRole("button", { name: /Pay KWD\s?25\.000/ }).click();
    await p.waitForURL(/\/pay\/simulated\/\?id=SIM_/, { timeout: 15000 });
    // its buttons show at once, answerable only once the payment is read: wait for that, not for the button
    await p.getByRole("button", { name: button, disabled: false }).waitFor({ timeout: 10000 });
    return p.locator("main").innerText();
  };
  const page1 = await simulate("The payment fails");
  ok(/Test payment/.test(page1) && /no money moves/.test(page1) && /KWD\s?25\.000/.test(page1) && /KNET/.test(page1), "the payer is sent to Sila's test payment page: the amount, KNET, and that no money moves");
  await p.screenshot({ path: path.join(OUT, "payments-3-simulated.png"), fullPage: true });
  await p.getByRole("button", { name: "The payment fails" }).click();
  await p.waitForURL(/\/trade\/settings\/\?payment=failed/, { timeout: 15000 }); await p.waitForTimeout(1500);
  ok(/didn't go through/.test(await card.innerText()) && /Balance: KWD\s?30\.000/.test(await card.innerText()), "a test payment that fails: nothing added");
  await simulate("The payment goes through");
  await p.getByRole("button", { name: "The payment goes through" }).click();
  await p.waitForURL(/\/trade\/settings\/\?payment=paid/, { timeout: 15000 }); await p.waitForTimeout(1500);
  { const x = await card.innerText();
    ok(/Your payment is received/.test(x) && /Balance: KWD\s?55\.000/.test(x) && /Test payment, no money moved \(SIM_/.test(x), "a test payment that goes through is added, its reference Sila's test payment's"); }
  // (the page answers only the payment's own payer, and only once)
  const used = (await card.innerText()).match(/SIM_[0-9a-f]+/)?.[0];
  await p.goto(`${B}/pay/simulated/?id=${used}`); await p.waitForTimeout(1500);
  ok(/no longer open/.test(await p.locator("main").innerText()), "a test payment already answered can't be answered again");

  ok((await post("/api/test/payments", { on: false })).ok, "charging is off again");
  ok(!errs.length, `no page errors${errs.length ? `: ${errs.join(" | ")}` : ""}`);
  await browser.close(); tap.close();
  console.log(out.join("\n"));
  process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
