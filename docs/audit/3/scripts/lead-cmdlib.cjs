// The lead's files on FD's stand for RL's cards: sign in by the sandbox's own sign-in, send the commands RL's proofs send.
const B = "http://localhost:8106", PW = require("fs").readFileSync("/tmp/audit3/FD/stand-password", "utf8").trim();
const { Pool } = require("pg");
async function as(email) {
  const pool = new Pool({ connectionString: "postgresql://sila:sila@127.0.0.1:5432/sila_stand_fd" });
  await pool.query("delete from rate_limits where key like 'testsignin:%'"); await pool.end();
  const r = await fetch(`${B}/api/auth/test-sign-in`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: PW }) });
  if (!r.ok) throw new Error(`sign-in ${r.status}`);
  const cookie = r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const me = await (await fetch(`${B}/api/auth/me`, { headers: { cookie } })).json();
  return { cookie, csrf: me.csrf };
}
let k = 0;
const cmd = async (s, name, args) => { const r = await fetch(`${B}/api/commands/${name}`, { method: "POST", headers: { "content-type": "application/json", cookie: s.cookie, "x-sila-csrf": s.csrf }, body: JSON.stringify({ args, key: `lead-${process.pid}-${k++}` }) }); const t = await r.text(); return [r.status, t.slice(0, 400)]; };
const open = (o) => ({ mode: "sea", country: "CN", locode: "CNSGH", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["520821000000"], payment: "open", billKind: "swb", share: false, etd: "2026-12-12T06:00:00.000Z", eta: "2027-01-05T06:00:00.000Z", ...o });
const signed = async (s, name, args, title) => {
  const b = await fetch(B + "/api/sign/begin", { method: "POST", headers: { "content-type": "application/json", cookie: s.cookie, "x-sila-csrf": s.csrf }, body: JSON.stringify({ title, fields: [], act: { name, subject: args[0] } }) });
  const j = await b.json(); if (!b.ok) return [b.status, JSON.stringify(j)];
  const r = await fetch(B + "/api/commands/" + name, { method: "POST", headers: { "content-type": "application/json", cookie: s.cookie, "x-sila-csrf": s.csrf }, body: JSON.stringify({ args, key: "lead-" + process.pid + "-" + (k++), signature: j.id }) });
  return [r.status, (await r.text()).slice(0, 300)];
};
module.exports = { as, cmd, signed, Pool, B };
