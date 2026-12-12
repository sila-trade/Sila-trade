// Audit 4, PS: a request link's e-mail that failed, said on the parties card? On stand PS, after
//   insert into outbox(kind,ref,payload,status,attempts) values ('mail','ML-01','{}','failed',8)
// (ML-01 is the e-mail carrying REQ-0412's link to Ningbo Everbright, SF-26-0412), the importer's state and screen.
// The rule (server/src/core/projection.ts, the `failed` query) joins on m.data->>'token', but a stored mail holds its
// token sealed (core/sealed.ts sealRow: tokenSealed), so the join finds nothing and mailNotSent is never set.
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/PS/mailfail.cjs
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const SHOTS = "/home/user/audit4/docs/audit/4/shots/PS";
(async () => {
  const t = await L.start(); const { B } = t;
  for (const [lang, viewport, tag] of [["en", { width: 1360, height: 900 }, "en"], ["ar", { width: 390, height: 844 }, "ar-phone"]]) {
    const p = await t.page("fatima", { lang, viewport });
    await t.signIn(p, "fatima@gulfhorizon.example.com", "sila-dev-password-2026", /\/trade\//);
    const st = await t.state(p);
    const r = st.requests.find((x) => x.id === "REQ-0412");
    console.log(`${tag}: REQ-0412 to ${r?.to}, sent ${r?.sent}, mailNotSent=${JSON.stringify(r?.mailNotSent)}`);
    await p.goto(`${B}/trade/shipment/?id=SF-26-0412`); await p.waitForTimeout(2500);
    const text = await p.locator("main").innerText();
    console.log(`${tag}: "didn't go" on the screen: ${/didn't go|لم تُرسل/.test(text)}; "e-mailed" line: ${(text.match(/.*(E-mailed|e-mailed|أُرسل).*/) ?? [""])[0].slice(0, 120)}`);
    await p.screenshot({ path: `${SHOTS}/PS-mailfail-${tag}.png`, fullPage: false, scale: "device" }).catch(() => {});
    await p.close();
  }
  await t.browser.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
