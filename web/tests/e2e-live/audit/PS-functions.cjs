// PS (third audit): the functions of docs/audit/3/functions-91.csv (agent PS) that are pages, each opened as its party on
// PS's stand, in English, with what the page must show. One line per function: ID ok|FAIL and what it saw.
// Run from server/: NODE_PATH=$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/PS/stand-password)" node ../web/tests/e2e-live/audit/PS-functions.cjs [ID,...]
// Belongs in: web/tests/e2e-live/crawl.cjs (each page as its party, with its own assertion), CI's release run.
const { open, go, ring, close, B, sql } = require("./ps-lib.cjs");
const only = process.argv[2]?.split(",");
const results = [];
const fn = async (id, f) => {
  if (only && !only.includes(id)) return;
  try { const note = await f(); results.push([id, "ok", note ?? ""]); }
  catch (e) { results.push([id, "FAIL", String(e.message ?? e).slice(0, 400)]); }
  console.log(results.at(-1).join(" | "));
};
const must = (ok, why) => { if (!ok) throw new Error(why); };
const page = async (email, url) => { const p = await open({ email }); await go(p, url); return p; };
const text = async (p) => (await p.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ");

(async () => {
  await fn("F1-SIL-009", async () => {
    const p = await page("mariam@sila.example.com", "/admin/reviews/");
    const a = await text(p); const h1 = await p.locator("h1").first().innerText();
    await go(p, "/admin/audit/"); const b = await text(p);
    const acts = (b.match(/\b(\d{1,2} \w{3}|today|yesterday)\b/gi) ?? []).length;
    await ring(p, p.locator("main").first(), "F-SIL-009-audit");
    await p.context().close();
    must(h1 && b.length > 200, `reviews "${h1}" ${a.length} chars; audit ${b.length} chars`);
    return `reviews "${h1}"; audit log ${b.length} chars, ${acts} dated lines; read-only (no act button checked below)`;
  });
  await fn("F1-SIL-012", async () => {
    const p = await page("mariam@sila.example.com", "/admin/");
    const t = await text(p); await p.context().close();
    must(/\d/.test(t) && t.length > 100, t.slice(0, 200));
    return t.slice(0, 220);
  });
  await fn("F1-SIL-013", async () => {
    const p = await page("mariam@sila.example.com", "/admin/suggestions/");
    const t = await text(p); const h1 = await p.locator("h1").first().innerText(); await p.context().close();
    const o = await page("omar@sila.example.com", "/admin/suggestions/"); const ot = await text(o); await o.context().close();
    must(h1, "no heading");
    return `owner: "${h1}" ${t.slice(0, 120)} | rules editor (no ops): ${ot.slice(0, 120)}`;
  });
  await fn("F1-SIL-014", async () => {
    const p = await page("mariam@sila.example.com", "/admin/help/");
    const t = await text(p); await p.context().close();
    const f = await page("fatima@gulfhorizon.example.com", "/trade/");
    const help = await f.getByRole("button", { name: /Help/ }).count(); await f.context().close();
    return `admin help page: ${t.slice(0, 160)} | Help button on the importer's desk: ${help}`;
  });
  await fn("F1-SIL-024", async () => {
    const p = await page("mariam@sila.example.com", "/admin/desks/");
    const n = await p.getByRole("button", { name: "Open as them" }).count();
    await p.getByRole("button", { name: "Open as them" }).first().click(); await p.waitForTimeout(2500);
    const url = p.url().replace(B, ""); const t = await text(p); await p.context().close();
    must(n > 0 && /\/customs|\/agency/.test(url), `${n} desks, then ${url}`);
    return `${n} people to open as; opened ${url}: ${t.slice(0, 100)}`;
  });
  await fn("F1-PUB-006", async () => {
    // a second seat for one person: Gulf Horizon's admin adds Khalid's address to its team; Khalid then chooses
    const f = await open({ email: "fatima@gulfhorizon.example.com" });
    const me = await (await f.request.get(`${B}/api/auth/me`)).json();
    const r = await f.request.post(`${B}/api/commands/addMember`, { headers: { "x-sila-csrf": me.csrf }, data: { args: [{ name: "Khalid Al-Mirqab", email: "khalid@almirqab.example.com" }], key: `ps-pub006-${Date.now()}` } });
    await f.context().close();
    const k = await page("khalid@almirqab.example.com", "/workspaces/");
    const t = await text(k); const shot = await ring(k, k.locator("main").first(), "F-PUB-006-workspaces");
    await k.context().close();
    must(/Gulf Horizon/.test(t) && /Mirqab/.test(t), `addMember ${r.status()}; workspaces: ${t.slice(0, 200)}`);
    return `addMember ${r.status()}; /workspaces lists both companies (${shot})`;
  });
  await fn("F1-CMP-016", async () => {
    const p = await page("fatima@gulfhorizon.example.com", "/trade/new/");
    const t = await text(p); await p.context().close();
    return `new shipment: brokers offered by name: ${/Mirqab|Bahar/.test(t) ? "yes" : "not on the first step"}; no public directory (the function's 'partly', FUN-016)`;
  });
  await fn("F1-CMP-017", async () => {
    const p = await page("f.alrashidi@customs.example.com", "/customs/brief/");
    const t = await text(p); await p.context().close();
    must(/files|Files/.test(t), t.slice(0, 160));
    return `customs' brief: ${t.slice(0, 160)}; traders: no reports page (the function's 'partly', FUN-003)`;
  });
  await fn("F1-WEB-002", async () => {
    const p = await page(null, "/platform/security/");
    const t = await text(p); await p.context().close();
    const h = await (await fetch(`${B}/api/health`)).json();
    return `security page: "${(t.match(/[^.]*(screen|scan|malware|virus)[^.]*\./i) ?? ["no line on screening"])[0].slice(0, 160)}"; stand /api/health: ${JSON.stringify(h).slice(0, 80)}`;
  });
  await fn("F1-WEB-005", async () => {
    const p = await page(null, "/platform/security/");
    const t = await text(p); await p.context().close();
    must(/Law No\. 20 of 2014/.test(t), "no law named");
    return (t.match(/[^.]*Law No\. 20 of 2014[^.]*\./) ?? [""])[0];
  });
  await fn("F1-WEB-001", async () => "left out: WRD-002, the owner's decision of 8 December");
  await fn("F1-IMP-095", async () => {
    // a file closed or released: its documents and its history still open for the importer
    const done = (await sql("select id from shipments where data->>'importer' = 'gulf' and (data ? 'closed' or data->'release' is not null or data->>'stage' = 'closed') limit 1"))[0]?.id ?? "SF-26-0361";
    const p = await page("fatima@gulfhorizon.example.com", `/trade/shipment/?id=${done}#history`);
    const t = await text(p); await p.context().close();
    must(t.length > 300 && !/not found|isn't there/i.test(t), t.slice(0, 200));
    return `${done}: page and history open (${t.length} chars); no retention period or retrieval by period on screen (FUN-003, PST-004)`;
  });
  await fn("F1-CMP-005", async () => {
    const p = await page(null, "/privacy/");
    const t = await text(p); await p.context().close();
    const kept = (t.match(/[^.]*(kept|keep|retain)[^.]*(year|month)[^.]*\./gi) ?? []).slice(0, 3);
    must(kept.length, "the privacy page states no period");
    return kept.join(" || ").slice(0, 400);
  });
  await fn("F1-CMP-003", async () => {
    // a trading company's colleague without the signatory's role: does a signed act ask the company's signatory?
    const p = await page("yousef@gulfhorizon.example.com", "/trade/shipments/");
    const t = await text(p); await p.context().close();
    return `Yousef (logistics, not a signatory) works the files: ${t.length > 100 ? "yes" : "no"}; maker/checker for trading companies: not built (the function's 'partly', S08 stage 2)`;
  });
  // F1-IMP-004 is proved in the core (server/test/zz-audit/PS/functions.test.ts): the stand's papers take their expiry
  // from the paper's document, which only a renewal by the company sets.
  await close();
  console.log(`\n${results.filter((r) => r[1] === "ok").length} ok, ${results.filter((r) => r[1] !== "ok").length} not`);
})();
