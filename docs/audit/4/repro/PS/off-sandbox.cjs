// Audit 4, PS: a server off a sandbox with payments off (port 8117, SANDBOX=off, PAYMENTS=off, TEST_ROUTES off), on
// stand PS's database, beside the stand (8107, SANDBOX=on, PAYMENTS=sim). A session made on the stand is the same
// session on 8117 (the same database, cookies shared by host). Checks: the payment simulation unreachable off sim; a Sila
// admin on a request link outside a sandbox gets the read-only preview (CR3-016).
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/PS/off-sandbox.cjs
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const OFF = "http://localhost:8117", SHOTS = "/home/user/audit4/docs/audit/4/shots/PS";
(async () => {
  const t = await L.start(); const { B } = t;
  const f = await t.page("fatima", { lang: "en" });
  await t.signIn(f, "fatima@gulfhorizon.example.com", "sila-dev-password-2026", /\/trade\//);
  for (const base of [B, OFF]) {
    const g = await f.request.post(`${base}/api/pay/simulated/SIM_000000000000000000`, { data: {}, headers: { origin: base } });
    const cfg = await f.request.get(`${base}/api/state?files=SF-26-0412`);
    console.log(`${base}: POST /api/pay/simulated/SIM_0… with no answer -> ${g.status()} ${(await g.text()).slice(0, 60)}; state sandbox=${(await cfg.json()).sandbox}`);
  }
  const st = await t.state(f);
  const token = st.requests.find((r) => r.id === "REQ-0412")?.token;
  console.log("REQ-0412 token held by the importer:", !!token);
  const m = await t.page("mariam", { lang: "en" });
  await t.signIn(m, "mariam@sila.example.com", "sila-dev-password-2026", /\/admin\//);
  for (const [base, tag] of [[B, "sandbox"], [OFF, "off-sandbox"]]) {
    await m.goto(`${base}/request/?t=${encodeURIComponent(token)}`); await m.waitForTimeout(4000);
    const dis = await m.evaluate(() => [...document.querySelectorAll("main fieldset")].map((x) => x.disabled));
    const live = await m.evaluate(() => [...document.querySelectorAll("main button")].filter((e) => e.getClientRects().length && !e.disabled && !e.closest("fieldset:disabled")).map((e) => e.innerText.trim().slice(0, 24)).filter(Boolean));
    const head = (await m.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 120);
    console.log(`${tag}: fieldsets disabled ${JSON.stringify(dis)}; buttons still live: ${live.slice(0, 8).join(" | ")}; says: ${head}`);
    await m.screenshot({ path: `${SHOTS}/link-as-sila-${tag}.png` });
  }
  await t.browser.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
