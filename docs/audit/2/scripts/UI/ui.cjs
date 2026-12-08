// UI's helpers on its own stand (port 8106): a browser per person, signed in by the sandbox's own sign-in, the language
// and the width chosen; red rings drawn on the page before a screenshot. Run with node from server/ (playwright resolves
// from web/node_modules: NODE_PATH=../web/node_modules).
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8106";
const SHOTS = process.env.SHOTS_DIR ? path.resolve(process.env.SHOTS_DIR) : path.resolve(__dirname, "../../shots/UI");
const PW = process.env.STAND_PASSWORD;
let browser; const SESS = {};
async function open({ email, lang = "en", phone = false } = {}) {
  browser ??= await chromium.launch();
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1360, height: 900 }, locale: lang === "ar" ? "ar-KW" : "en-GB" });
  await ctx.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch {} }, lang);
  const p = await ctx.newPage();
  p.errors = [];
  p.on("console", (m) => { if (m.type() === "error") p.errors.push(m.text().slice(0, 300)); });
  p.on("pageerror", (e) => p.errors.push("pageerror: " + String(e).slice(0, 300)));
  if (email) {
    if (SESS[email]) await ctx.addCookies(SESS[email]);
    else {
      // (the stand's own rate-limit rows for the sandbox sign-in, cleared on this stand's database only)
      await sql("delete from rate_limits where key like 'testsignin:%'");
      const r = await p.request.post(`${B}/api/auth/test-sign-in`, { data: { email, password: PW } });
      if (!r.ok()) throw new Error(`sign-in ${email}: ${r.status()} ${await r.text()}`);
      SESS[email] = await ctx.cookies();
    }
  }
  return p;
}
async function go(p, url) { await p.goto(B + url, { waitUntil: "networkidle" }).catch(() => {}); await p.waitForTimeout(700); }
/** ring each element (a locator or a selector) in red, then a screenshot named `name` */
async function ring(p, targets, name, opts = {}) {
  const boxes = [];
  for (const t of [].concat(targets)) {
    const l = typeof t === "string" ? p.locator(t).first() : t;
    try { await l.scrollIntoViewIfNeeded({ timeout: 3000 }); } catch {}
    const bb = await l.boundingBox().catch(() => null);
    if (bb) boxes.push(bb);
  }
  await p.evaluate((bs) => {
    for (const b of bs) {
      const d = document.createElement("div");
      d.className = "audit-ring";
      Object.assign(d.style, { position: "fixed", left: `${b.x - 8}px`, top: `${b.y - 8}px`, width: `${b.width + 16}px`, height: `${b.height + 16}px`,
        border: "4px solid #e00", borderRadius: "50%", zIndex: 2147483647, pointerEvents: "none" });
      document.body.appendChild(d);
    }
  }, boxes);
  fs.mkdirSync(SHOTS, { recursive: true });
  const file = path.join(SHOTS, `${name}.png`);
  await p.screenshot({ path: file, fullPage: !!opts.full });
  await p.evaluate(() => document.querySelectorAll(".audit-ring").forEach((x) => x.remove()));
  return `docs/audit/2/shots/UI/${name}.png`;
}
async function close() { await browser?.close(); browser = undefined; }
const sql = async (q, params = []) => {
  const { Pool } = require(require.resolve("pg", { paths: [path.resolve(__dirname, "../../../../../server")] }));
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try { return (await pool.query(q, params)).rows; } finally { await pool.end(); }
};
module.exports = { B, open, go, ring, close, sql };
