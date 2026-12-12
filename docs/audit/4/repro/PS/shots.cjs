// Audit 4, PS: the cards' screenshots on stand PS, at scale 2, the problem circled in red.
// Before PS-02's: insert into outbox(kind,ref,payload,status,attempts) values ('mail','ML-01','{"audit4":"PS"}','failed',8)
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/PS/shots.cjs
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const PW = "sila-dev-password-2026", D = "/home/user/audit4/docs/audit/4/shots/PS";
(async () => {
  const t = await L.start(); const { B, browser } = t;
  const open = async (lang, viewport, touch) => {
    const c = await browser.newContext({ viewport, deviceScaleFactor: 2, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
    await c.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch {} }, lang);
    return c.newPage();
  };
  const ring = (p, fn) => p.evaluate(`(() => { const e = (${fn})(); if (!e) return false; e.scrollIntoView({ block: "center" }); e.style.outline = "4px solid red"; e.style.outlineOffset = "4px"; e.style.borderRadius = "12px"; return true; })()`);
  const shot = async (p, name) => { await p.waitForTimeout(400); await p.screenshot({ path: `${D}/${name}.png` }); console.log("shot", name); };
  // PS-02: the failed e-mail of REQ-0412, the parties card still saying when it was e-mailed
  let p = await open("en", { width: 1360, height: 900 });
  await t.signIn(p, "fatima@gulfhorizon.example.com", PW, /\/trade\//);
  await p.goto(`${B}/trade/shipment/?id=SF-26-0412`); await p.waitForTimeout(3000);
  await ring(p, `() => [...document.querySelectorAll("main span")].find((e) => /^E-mailed/.test(e.innerText.trim()))?.closest("li,div")`);
  await shot(p, "PS-02-failed-mail-not-said-en");
  await p.context().close();
  // PS-08: the rules editor on Analytics
  p = await open("en", { width: 1360, height: 900 });
  await t.signIn(p, "omar@sila.example.com", PW, /\/admin\//);
  await p.goto(`${B}/admin/analytics/`); await p.waitForTimeout(3000);
  await ring(p, `() => document.querySelector("main")`);
  await shot(p, "PS-08-analytics-empty-for-editor-en");
  await p.context().close();
  // PS-10: a request link without its token, after 15 s
  p = await open("ar", { width: 390, height: 844 });
  await p.goto(`${B}/request/`); await p.waitForTimeout(15000);
  await ring(p, `() => [...document.querySelectorAll("body *")].find((e) => e.children.length === 0 && /جارٍ التحميل|Loading/.test(e.textContent))`);
  await shot(p, "PS-10-request-without-token-ar-phone");
  await p.context().close();
  // PS-11: the file's act on a touch phone, 38 px tall
  p = await open("ar", { width: 390, height: 844 }, true);
  await t.signIn(p, "d.alajmi@qiblabank.example.com", PW, /\/trade\//);
  await p.goto(`${B}/trade/shipment/?id=SF-26-0415`); await p.waitForTimeout(3000);
  await ring(p, `() => [...document.querySelectorAll("main button")].find((e) => e.innerText.trim() === "اطلبوا مستنداً")`);
  await shot(p, "PS-11-act-38px-touch-ar-phone");
  await p.context().close();
  // PS-16: monitoring with a long company name on a phone
  p = await open("ar", { width: 390, height: 844 });
  await t.signIn(p, "mariam@sila.example.com", PW, /\/admin\//);
  await p.goto(`${B}/admin/monitoring/`); await p.waitForTimeout(3000);
  await L.longNameWidth(p);
  await ring(p, `() => [...document.querySelectorAll("main span")].find((e) => e.getBoundingClientRect().left < -1 || e.getBoundingClientRect().right > innerWidth + 1)`);
  await shot(p, "PS-16-monitoring-long-name-ar-phone");
  await p.context().close();
  await browser.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
