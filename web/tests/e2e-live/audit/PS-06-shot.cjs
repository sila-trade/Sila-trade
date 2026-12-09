// PS-06: the account page's filled acts, circled (en and ar).
const { open, go, ring, close } = require("./ps-lib.cjs");
(async () => {
  for (const lang of ["en", "ar"]) {
    const p = await open({ email: "fatima@gulfhorizon.example.com", lang });
    await go(p, "/account/");
    await p.evaluate(() => window.scrollTo(0, 520));
    await p.waitForTimeout(300);
    const acts = p.locator("main a, main button").filter({ has: p.locator("svg") });
    const filled = [];
    for (let i = 0; i < await acts.count(); i++) {
      const bg = await acts.nth(i).evaluate((e) => getComputedStyle(e).backgroundColor);
      if (!/255, 255, 255|rgba\(0, 0, 0, 0\)/.test(bg)) filled.push(acts.nth(i));
    }
    console.log(lang, "filled acts:", filled.length);
    console.log(await ring(p, filled, `PS-06-account-three-filled-acts-${lang}`, { note: "fatima@gulfhorizon.example.com" }));
  }
  await close();
})().catch((e) => { console.error(e); process.exit(1); });
