// Audit 4, VF: PS-16 reproduced on a stand. Sila's reviewer opens Screening (/admin/monitoring/) on a 390 px phone, in
// English and Arabic; each name cut short (text-overflow: ellipsis) is lengthened by lib.cjs longNameWidth, and the
// page's sideways scroll is measured. Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/VF/VF-PS16.cjs
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const PW = "sila-dev-password-2026";
(async () => {
  const t = await L.start(); const { B, browser } = t;
  for (const lang of ["en", "ar"]) {
    const p = await t.page(`mariam-${lang}`, { lang, viewport: { width: 390, height: 844 } });
    await t.signIn(p, "mariam@sila.example.com", PW, /\/admin\//);
    for (const tab of ["", "#cleared"]) {
      await p.goto(`${B}/admin/monitoring/${tab}`); await p.waitForTimeout(3000);
      const rows = await p.locator("main li").count();
      const before = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const long = await L.longNameWidth(p);
      console.log(`PS-16 ${lang} /admin/monitoring/${tab}: ${rows} rows; sideways before ${before}px; with long names ${long.px}px ${long.where}`);
    }
    await p.context().close();
  }
  await browser.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
