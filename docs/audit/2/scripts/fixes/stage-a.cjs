// After-screenshots of the second audit's stage A fixes that show on a screen (docs/audit/2/PLAN.md), on a stand as UI's
// (docs/audit/2/agents/UI.md "The stand"): the server on the current code at BASE, the stand's sign-ins
// (scripts/UI/stand-accounts.mjs). The before-screenshots are the audit's own (shots/UI, shots/DT).
// Run from server/: NODE_PATH=<playwright's node_modules> BASE=… DATABASE_URL=… STAND_PASSWORD=… node ../docs/audit/2/scripts/fixes/stage-a.cjs
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8106", PW = process.env.STAND_PASSWORD;
const SHOTS = path.resolve(__dirname, "../../shots/fixes");
const sql = async (q, params = []) => {
  const { Pool } = require(require.resolve("pg", { paths: [path.resolve(__dirname, "../../../../../server")] }));
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try { return (await pool.query(q, params)).rows; } finally { await pool.end(); }
};
let browser;
async function open(email, lang = "en") {
  browser ??= await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, locale: lang === "ar" ? "ar-KW" : "en-GB" });
  await ctx.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch {} }, lang);
  const p = await ctx.newPage();
  await sql("delete from rate_limits where key like 'testsignin:%'");
  const r = await p.request.post(`${B}/api/auth/test-sign-in`, { data: { email, password: PW } });
  if (!r.ok()) throw new Error(`sign-in ${email}: ${r.status()} ${await r.text()}`);
  return p;
}
const go = async (p, url) => { await p.goto(B + url, { waitUntil: "networkidle" }).catch(() => {}); await p.waitForTimeout(900); };
const shot = async (p, name, full = false) => { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full }); console.log(`docs/audit/2/shots/fixes/${name}.png`); };

(async () => {
  // A5 (UI-01): the importer ends its broker's appointment with a confirmation, not a signing panel
  for (const lang of ["ar", "en"]) {
    const p = await open("fatima@gulfhorizon.com.kw", lang);
    await go(p, "/trade/partners/");
    await p.getByRole("button", { name: lang === "en" ? /^End/ : /^إنهاء/ }).first().click(); await p.waitForTimeout(600);
    console.log(lang, "dialog:", (await p.getByRole("dialog").innerText().catch(() => "")).replace(/\n/g, " / ").slice(0, 300));
    await shot(p, `A5-UI-01-end-confirm-${lang}`);
    if (lang === "en") {
      await p.getByRole("dialog").getByRole("button", { name: /^End the appointment$/ }).click(); await p.waitForTimeout(1500);
      console.log("mandates:", JSON.stringify(await sql("select data->>'broker' b, data->>'state' s from mandates where data->>'importer' = 'gulf'")));
      await shot(p, "A5-UI-01-ended-en");
    }
    await p.context().close();
  }
  // A1 (LW-01): a supplier registered in Israel, its goods made in China: the boycott law named before the file opens
  {
    const p = await open("fatima@gulfhorizon.com.kw");
    await go(p, "/trade/new/");
    await p.getByRole("button", { name: /A new supplier/ }).click();
    await p.fill("#new-name", "Haifa Trading Ltd"); await p.fill("#new-email", "sales@haifa-trading.example"); await p.selectOption("#new-country", "IL");
    await p.waitForTimeout(400);
    await p.selectOption("#origin", "CN").catch(() => {}); await p.waitForTimeout(400);
    console.log("A1 alert:", (await p.getByRole("alert").allInnerTexts()).join(" / ").slice(0, 300));
    await shot(p, "A1-LW-01-supplier-in-israel", true);
    await p.context().close();
  }
  await browser?.close();
})().catch(async (e) => { console.log("ERROR", e.message); await browser?.close(); process.exit(1); });
