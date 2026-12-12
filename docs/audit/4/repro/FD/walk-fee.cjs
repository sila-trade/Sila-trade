// FD audit 4: Sila's fee on the FD stand, as the importer, through the screens (not part of any suite).
// BASE=http://localhost:8106 node docs/audit/4/repro/FD/walk-fee.cjs
const path = require("path");
const lib = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const SHOTS = "/home/user/audit4/docs/audit/4/shots/FD";
const PW = "sila-dev-password-2026", IMP = "fatima@gulfhorizon.example.com";
(async () => {
  const t = await lib.start();
  const { B, ok, page, until } = t;
  const post = (url, body) => fetch(`${B}${url}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  ok((await post("/api/test/reset", { scenario: "demo", password: PW })).ok, "reset");
  ok((await post("/api/test/payments", { on: true, sim: true, fee: 10000, free: 3 })).ok, "charging on as on Test: KD 10, 3 free");
  const p = await page("imp");
  await t.signIn(p, IMP, PW, /\/trade\//);
  const card = p.locator("#billing");
  await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1500);
  const b0 = await card.innerText();
  ok(/KWD\s?10\.000/.test(b0), `billing says the fee KD 10 (${b0.replace(/\s+/g, " ").slice(0, 300)})`);
  await card.screenshot({ path: path.join(SHOTS, "fee-1-billing-en.png") });
  const open = async (n) => {
    await p.goto(`${B}/trade/new/`); await p.waitForTimeout(1500);
    if (!(await p.getByRole("button", { name: /A new supplier/ }).count())) {
      await p.screenshot({ path: path.join(SHOTS, `fee-draft-${n}.png`), fullPage: true });
      const m = await p.locator("main").innerText(); console.log("WIZARD AT START:", m.replace(/\s+/g, " ").slice(0, 600));
      const btn = p.getByRole("button", { name: /^Open the file/ });
      if (await btn.count()) return { last: m, btn };
    }
    await p.getByRole("button", { name: /A new supplier/ }).click();
    await p.fill("#new-name", `Audit Supplier ${n} Co.`); await p.fill("#new-email", `sup${n}@fdaudit.example.com`); await p.selectOption("#new-country", "CN");
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    await t.pickGoods(p, ["940542000000"]);
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    await p.getByRole("button", { name: /^Sea$/ }).click();
    await p.getByRole("button", { name: /^CIF/ }).click();
    await p.getByRole("button", { name: /^Open account/ }).click();
    await p.getByRole("button", { name: /^Sea waybill/ }).click().catch(() => {});
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    await p.selectOption("#post", "shuwaikh").catch(() => {});
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(600);
    const last = await p.locator("main").innerText();
    const btn = p.getByRole("button", { name: /^Open the file/ });
    return { last, btn };
  };
  const ids = [];
  for (let n = 1; n <= 3; n++) {
    const { last, btn } = await open(n);
    if (n === 1) await p.screenshot({ path: path.join(SHOTS, "fee-2-free-file.png"), fullPage: true });
    ok(/free/i.test(last), `file ${n}: the last step says it is one of the free files (${(last.match(/[^\n]*free[^\n]*/i) ?? [""])[0]})`);
    await btn.click();
    if (await p.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await t.signHere(p, PW);
    await p.waitForURL(/trade\/shipment/, { timeout: 20000 }); await p.waitForTimeout(800);
    ids.push(new URL(p.url()).searchParams.get("id"));
  }
  ok(ids.length === 3, `three files opened free: ${ids.join(", ")}`);
  // the fourth: no balance
  { const { last, btn } = await open(4);
    ok(/balance/i.test(last), `file 4: the last step says the balance doesn't cover the fee (${(last.match(/[^\n]*balance[^\n]*/i) ?? [""])[0]})`);
    await p.screenshot({ path: path.join(SHOTS, "fee-3-short.png"), fullPage: true });
    const disabled = await btn.isDisabled().catch(() => null);
    ok(true, `file 4: the open button is ${disabled ? "disabled" : "enabled"}`);
    if (!disabled) { await btn.click().catch(() => {}); await p.waitForTimeout(2000); ok(!/trade\/shipment/.test(p.url()), `file 4 not opened without its fee (at ${p.url()})`); }
  }
  // top up KD 10 through the simulation
  await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1500);
  await p.locator("#pay-amount").fill("10");
  await p.getByRole("button", { name: /Pay KWD\s?10\.000/ }).click();
  await p.waitForURL(/\/pay\/simulated\/\?id=SIM_/, { timeout: 15000 });
  await p.getByRole("button", { name: "The payment goes through" }).click();
  await p.waitForURL(/\/trade\/settings\/\?payment=paid/, { timeout: 15000 }); await p.waitForTimeout(1500);
  const b1 = await card.innerText();
  ok(/Balance: KWD\s?10\.000/.test(b1), `topped up: balance KD 10 (${b1.replace(/\s+/g, " ").slice(0, 400)})`);
  { const { last, btn } = await open(4);
    ok(/KWD\s?10\.000/.test(last), `file 4: the last step says KD 10 comes off the balance (${(last.match(/[^\n]*balance[^\n]*/i) ?? [""])[0]})`);
    await btn.click();
    if (await p.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await t.signHere(p, PW);
    await p.waitForURL(/trade\/shipment/, { timeout: 20000 }); ids.push(new URL(p.url()).searchParams.get("id")); }
  await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1500);
  const b2 = await card.innerText();
  ok(/Balance: KWD\s?0\.000/.test(b2), `after file 4: balance KD 0 (${b2.replace(/\s+/g, " ").slice(0, 600)})`);
  await card.screenshot({ path: path.join(SHOTS, "fee-4-statement-en.png") });
  // the fee's rule through the API: a command sent twice with one key, and two files at once on one fee's balance
  const cmd = (name, args, key) => p.evaluate(async ({ name, args, key }) => {
    const me = await (await fetch("/api/auth/me?quiet=1")).json();
    const r = await fetch(`/api/commands/${name}`, { method: "POST", headers: { "content-type": "application/json", "x-sila-csrf": me.csrf }, body: JSON.stringify({ args, key }) });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, { name, args, key });
  const NEW = { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["940542000000"], share: false, payment: "open", billKind: "swb" };
  const refused = await cmd("createShipment", [NEW], `fd-audit-${Date.now()}-a`);
  ok(refused.status >= 400, `no balance: a file through the API is refused (${refused.status} ${JSON.stringify(refused.body).slice(0, 200)})`);
  await post("/api/pay/notify", { id: "SIM_x" });
  // top up 10 again by the simulation
  await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1200);
  await p.locator("#pay-amount").fill("10");
  await p.getByRole("button", { name: /Pay KWD\s?10\.000/ }).click();
  await p.waitForURL(/\/pay\/simulated\/\?id=SIM_/, { timeout: 15000 });
  await p.getByRole("button", { name: "The payment goes through" }).click();
  await p.waitForURL(/payment=paid/, { timeout: 15000 }); await p.waitForTimeout(800);
  const key = `fd-audit-${Date.now()}-b`;
  const [r1, r2] = await Promise.all([cmd("createShipment", [NEW], key), cmd("createShipment", [NEW], key)]);
  const [r3, r4] = await Promise.all([cmd("createShipment", [NEW], `${key}-c`), cmd("createShipment", [NEW], `${key}-d`)]);
  console.log("same key twice:", r1.status, JSON.stringify(r1.body).slice(0, 120), "|", r2.status, JSON.stringify(r2.body).slice(0, 120));
  console.log("two at once on KD 0 left:", r3.status, JSON.stringify(r3.body).slice(0, 160), "|", r4.status, JSON.stringify(r4.body).slice(0, 160));
  const st = await t.state(p);
  const charges = (st.charges ?? []).filter((c) => c.org === "gulf");
  console.log("charges:", JSON.stringify(charges.map((c) => [c.kind, c.amount, c.balance, c.shipment ?? c.pay?.ref])));
  console.log("account:", JSON.stringify(st.orgs.gulf.billing));
  const fees = charges.filter((c) => c.kind === "file").length, files = charges.filter((c) => c.kind === "free").length;
  ok(st.orgs.gulf.billing.balance >= 0, `the balance never goes below nothing (${st.orgs.gulf.billing.balance})`);
  ok(fees === 2 && files === 3, `3 free, 2 charged once each (${files} free, ${fees} fees)`);
  // Arabic and phone
  for (const [lang, phone] of [["ar", false], ["en", true], ["ar", true]]) {
    const q = await page(`imp-${lang}-${phone}`, { lang, ...(phone ? { viewport: { width: 390, height: 844 } } : {}) });
    await t.signIn(q, IMP, PW, /\/trade\//);
    await q.goto(`${B}/trade/settings/`); await q.waitForTimeout(1800);
    const x = await q.locator("#billing").innerText();
    const over = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(x.length > 50 && over <= 1, `billing ${lang}${phone ? " phone" : ""}: shown, no sideways scroll (${over}px) [${x.replace(/\s+/g, " ").slice(0, 160)}]`);
    await q.locator("#billing").screenshot({ path: path.join(SHOTS, `fee-5-billing-${lang}${phone ? "-phone" : ""}.png`) });
  }
  await post("/api/test/payments", { on: false });
  console.log(t.out.join("\n")); console.log("page errors:", t.errs.join(" | ") || "none");
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
