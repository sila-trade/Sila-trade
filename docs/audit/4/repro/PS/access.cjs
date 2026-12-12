// Audit 4, PS: access between companies and roles on stand PS (http://localhost:8107, the demo scenario), through the
// API as each person's browser session: the file's PDF record, a file's state, Sila's analytics, the payment
// simulation, the mail admin. Each line: who, what, the status, and whether it is what the rule says.
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/PS/access.cjs
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const PW = "sila-dev-password-2026";
(async () => {
  const t = await L.start(); const { B } = t;
  const who = {
    fatima: ["fatima@gulfhorizon.example.com", /\/trade\//],
    talal: ["talal@kap.example.com", /\/trade\//],
    khalid: ["khalid@almirqab.example.com", /\/broker\//],
    ali: ["ali@albaharclearing.example.com", /\/broker\//],
    mariam: ["mariam@sila.example.com", /\/admin\//],
    omar: ["omar@sila.example.com", /\/admin\//],
    customs: ["f.alrashidi@customs.example.com", /\/customs\//],
    pafn: ["d.alshatti@pafn.example.com", /\/agency\//],
    bank: ["d.alajmi@qiblabank.example.com", /\/trade\//],
    supplier: ["chen.wei@everbright-light.example.com", /\/trade\//],
  };
  const P = {};
  for (const [k, [u, h]] of Object.entries(who)) { P[k] = await t.page(k); await t.signIn(P[k], u, PW, h); }
  const rows = [];
  const get = async (k, url, expect) => {
    const r = await P[k].request.get(`${B}${url}`, { maxRedirects: 0 });
    const body = (await r.body()).slice(0, 160).toString().replace(/\s+/g, " ");
    const ok = typeof expect === "function" ? expect(r.status(), body) : r.status() === expect;
    rows.push(`${ok ? "as the rule says" : "NOT AS THE RULE SAYS"} | ${k} GET ${url} -> ${r.status()} ${r.headers()["content-type"]?.split(";")[0] ?? ""} ${/pdf/.test(r.headers()["content-type"] ?? "") ? "" : body.slice(0, 100)}`);
  };
  const files = async (k) => (await t.state(P[k]))?.shipments?.map((s) => s.id) ?? [];
  for (const k of Object.keys(P)) rows.push(`   ${k} sees: ${(await files(k)).join(", ")}`);
  // the record PDF: own file, another company's file
  await get("fatima", "/api/files/SF-26-0412/record", 200);
  await get("fatima", "/api/files/SF-26-0415/record", 404);
  await get("talal", "/api/files/SF-26-0412/record", 404);
  await get("khalid", "/api/files/SF-26-0412/record", 200);
  await get("ali", "/api/files/SF-26-0412/record", 404);
  await get("supplier", "/api/files/SF-26-0412/record", (s) => s === 200 || s === 404);
  await get("customs", "/api/files/SF-26-0361/record", (s) => s === 200 || s === 404);
  await get("customs", "/api/files/SF-26-0412/record", (s) => s === 200 || s === 404);
  await get("pafn", "/api/files/SF-26-0412/record", (s) => s === 200 || s === 404);
  await get("bank", "/api/files/SF-26-0412/record", (s) => s === 200 || s === 404);
  await get("mariam", "/api/files/SF-26-0412/record", (s) => s === 404);
  await get("mariam", "/api/files/SF-26-0415/record", (s) => s === 404);
  // a file's state asked for by name
  for (const k of ["fatima", "ali", "bank"]) {
    const r = await P[k].request.get(`${B}/api/state?files=SF-26-0415,SF-26-0412`);
    const st = (await r.json()).state;
    rows.push(`   ${k} /api/state?files=SF-26-0415,SF-26-0412 holds: ${(st?.shipments ?? []).map((s) => s.id).join(", ")}`);
  }
  // Sila's analytics and its mail
  for (const k of ["fatima", "khalid", "customs", "omar", "mariam"]) await get(k, "/api/admin/analytics", k === "mariam" ? 200 : 403);
  for (const k of ["fatima", "omar"]) await get(k, "/api/admin/mail/recent", 403);
  // the payment simulation: a payment id that isn't the person's
  await get("fatima", "/api/pay/simulated/pay_00000000000000000000", (s) => s === 404 || s === 400);
  console.log(rows.join("\n"));
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
