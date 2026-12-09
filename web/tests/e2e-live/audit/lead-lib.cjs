// The lead's helpers on FD's stand (third audit; port 8106, database sila_stand_fd), for the cards of auditors with no stand: a browser per person, signed in by the
// sandbox's own sign-in (TEST_SIGN_IN=on, accounts from docs/audit/2/scripts/UI/stand-accounts.mjs), the language and
// the width chosen; red rings drawn on the page, and the stand and path written under it, before a screenshot.
// Run from server/: NODE_PATH=$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/FD/stand-password)" node <suite>
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8106";
const DB = process.env.STAND_DB || "postgresql://sila:sila@127.0.0.1:5432/sila_stand_fd";
const SHOTS = path.resolve(__dirname, "../../../../docs/audit/3/shots/" + (process.env.SHOTS_FOR || "RL"));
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
      await sql("delete from rate_limits where key like 'testsignin:%'");
      const r = await p.request.post(`${B}/api/auth/test-sign-in`, { data: { email, password: PW } });
      if (!r.ok()) throw new Error(`sign-in ${email}: ${r.status()} ${(await r.text()).slice(0, 200)}`);
      SESS[email] = await ctx.cookies();
    }
  }
  return p;
}
async function go(p, url) { await p.goto(B + url, { waitUntil: "networkidle", timeout: 45000 }).catch(() => {}); await p.waitForTimeout(800); }
/** ring each target in red, write the stand and path under the page, and take the screenshot `name` */
async function ring(p, targets, name, opts = {}) {
  const boxes = [];
  for (const t of [].concat(targets ?? [])) {
    const l = typeof t === "string" ? p.locator(t).first() : t;
    try { await l.scrollIntoViewIfNeeded({ timeout: 3000 }); } catch {}
    const bb = await l.boundingBox().catch(() => null);
    if (bb) boxes.push(bb);
  }
  const where = `stand FD · ${B} (sila_stand_fd) · ${p.url().replace(B, "")}${opts.note ? " · " + opts.note : ""}`;
  await p.evaluate(([bs, where]) => {
    for (const b of bs) {
      const d = document.createElement("div");
      d.className = "audit-ring";
      Object.assign(d.style, { position: "fixed", left: `${b.x - 8}px`, top: `${b.y - 8}px`, width: `${b.width + 16}px`, height: `${b.height + 16}px`,
        border: "4px solid #e00", borderRadius: "50%", zIndex: 2147483647, pointerEvents: "none" });
      document.body.appendChild(d);
    }
    const c = document.createElement("div");
    c.className = "audit-ring";
    Object.assign(c.style, { position: "fixed", left: "0", right: "0", bottom: "0", padding: "4px 8px", background: "#111", color: "#fff",
      font: "12px monospace", direction: "ltr", textAlign: "left", zIndex: 2147483647, pointerEvents: "none" });
    c.textContent = where;
    document.body.appendChild(c);
  }, [boxes, where]);
  fs.mkdirSync(SHOTS, { recursive: true });
  await p.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: !!opts.full });
  await p.evaluate(() => document.querySelectorAll(".audit-ring").forEach((x) => x.remove()));
  return `docs/audit/3/shots/${process.env.SHOTS_FOR || "RL"}/${name}.png`;
}
async function close() { await browser?.close(); browser = undefined; }
const sql = async (q, params = []) => {
  const { Pool } = require(require.resolve("pg", { paths: [path.resolve(__dirname, "../../../../server")] }));
  const pool = new Pool({ connectionString: DB });
  try { return (await pool.query(q, params)).rows; } finally { await pool.end(); }
};
module.exports = { B, open, go, ring, close, sql, SHOTS };
