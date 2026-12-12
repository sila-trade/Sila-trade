// Audit 4, RL: read-only look at screens that show RL's rules, on a stand (no reset, no writes): the customs head's
// monthly brief (by product) and the importer's file goods card, in English and Arabic, at laptop and phone width.
// BASE=http://localhost:8106 node docs/audit/4/repro/RL/RL-brief-screens.cjs
const { chromium } = require("/opt/node-tools/node_modules/playwright");
const B = process.env.BASE || "http://localhost:8106", OUT = "/home/user/audit4/docs/audit/4/shots/RL";
const PW = "sila-dev-password-2026";
async function signIn(p, user) {
  await p.goto(`${B}/login/`);
  const form = p.locator("#kc-form-login"); await form.waitFor({ timeout: 30000 });
  await form.locator("#username").fill(user); await form.locator("#password").fill(PW); await form.locator("#kc-login").click();
  await p.waitForURL((u) => !/realms/.test(u.toString()), { timeout: 30000 }); await p.waitForTimeout(1500);
}
(async () => {
  const br = await chromium.launch();
  const out = [];
  for (const [who, path, tag] of [["f.alrashidi@customs.example.com", "/customs/brief/#files", "brief-files"]]) {
    for (const phone of [false, true]) for (const lang of ["en", "ar"]) {
      const ctx = await br.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1360, height: 900 }, deviceScaleFactor: 1 });
      const p = await ctx.newPage();
      await signIn(p, who);
      await p.evaluate((l) => localStorage.setItem("lang", l), lang);
      await p.goto(`${B}${path}`); await p.waitForTimeout(3000);
      const text = (await p.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 1500);
      const dir = await p.evaluate(() => document.documentElement.dir);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const f = `${OUT}/${tag}-${lang}-${phone ? "phone" : "laptop"}.png`;
      await p.screenshot({ path: f, fullPage: true });
      out.push({ tag, lang, phone, dir, overflow, url: p.url(), text });
      await ctx.close();
    }
  }
  console.log(JSON.stringify(out, null, 1));
  await br.close();
})().catch((e) => { console.log("ERROR " + e.message); process.exit(1); });
