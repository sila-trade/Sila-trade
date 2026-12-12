// FD audit 4: two files set up at once on a balance that covers one fee (not part of any suite).
const lib = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const PW = "sila-dev-password-2026";
(async () => {
  const t = await lib.start(); const { B } = t;
  const post = (url, body) => fetch(`${B}${url}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  await post("/api/test/payments", { on: true, sim: true, fee: 10000, free: 0 });
  const p = await t.page("imp"); await t.signIn(p, "fatima@gulfhorizon.example.com", PW, /\/trade\//);
  await p.goto(`${B}/trade/settings/`); await p.waitForTimeout(1200);
  await p.locator("#pay-amount").fill("10"); await p.getByRole("button", { name: /Pay KWD\s?10\.000/ }).click();
  await p.waitForURL(/\/pay\/simulated\//); await p.getByRole("button", { name: "The payment goes through" }).click(); await p.waitForURL(/payment=paid/);
  const cmd = (name, args, key) => p.evaluate(async ({ name, args, key }) => {
    const me = await (await fetch("/api/auth/me?quiet=1")).json();
    const r = await fetch(`/api/commands/${name}`, { method: "POST", headers: { "content-type": "application/json", "x-sila-csrf": me.csrf }, body: JSON.stringify({ args, key }) });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, { name, args, key });
  const NEW = { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["940542000000"], share: false, payment: "open", billKind: "swb" };
  const k = `fd-race-${Date.now()}`;
  const rs = await Promise.all([1, 2, 3].map((i) => cmd("createShipment", [NEW], `${k}-${i}`)));
  for (const r of rs) console.log(r.status, JSON.stringify(r.body).slice(0, 140));
  const st = await t.state(p);
  console.log("account:", JSON.stringify(st.orgs.gulf.billing), "fees:", (st.charges ?? []).filter((c) => c.kind === "file").length);
  await post("/api/test/payments", { on: false });
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
