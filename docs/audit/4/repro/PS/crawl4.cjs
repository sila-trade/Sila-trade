// Audit 4, PS: every party of the demo scenario, every page its menu offers and every file it sees, in English on a
// laptop, in Arabic on a phone and in English on a phone, on stand PS (http://localhost:8107, sila_stand_ps).
// Each page: no page error, console error or failed API call (4xx/5xx), no error screen, not sent elsewhere, not still
// "Loading" after 8 s, no sideways scroll (with a long company name too on a phone), no layout problem (lib.cjs), on an
// Arabic page no English phrase or raw code, and no more than one filled act in main before anything is opened.
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/PS/crawl4.cjs
// ONLY=<who regexp> limits the people; COMBOS=en-laptop,ar-phone,en-phone (the default) the screens.
const fs = require("fs"), path = require("path");
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const PW = "sila-dev-password-2026";
const OUTF = process.env.OUTF || "/tmp/claude-0/s/551595403560/scratchpad/crawl4.json";
const people = [
  ["importer", "fatima@gulfhorizon.example.com", /\/trade\//],
  ["importer's colleague", "yousef@gulfhorizon.example.com", /\/trade\//],
  ["licensed broker", "khalid@almirqab.example.com", /\/broker\//],
  ["broker's declarations clerk", "mona@almirqab.example.com", /\/broker\//],
  ["broker's port representative", "ravi@almirqab.example.com", /\/broker\//],
  ["Sila reviewer", "mariam@sila.example.com", /\/admin\//],
  ["Sila rules editor", "omar@sila.example.com", /\/admin\//],
  ["customs head Shuwaikh", "f.alrashidi@customs.example.com", /\/customs\//],
  ["customs pre-arrival desk", "n.almutairi@customs.example.com", /\/customs\//],
  ["customs officer", "a.alenezi@customs.example.com", /\/customs\//],
  ["PAFN head", "d.alshatti@pafn.example.com", /\/agency\//],
  ["PAFN inspector", "a.alrifai@pafn.example.com", /\/agency\//],
  ["PAI head", "s.alqattan@pai.example.com", /\/agency\//],
  ["bank", "d.alajmi@qiblabank.example.com", /\/trade\//],
  ["shipping agent", "do@gulfmaritime.example.com", /\/trade\//],
  ["line", "ebl@pearlgulfline.example.com", /\/trade\//],
  ["forwarder", "bader@alwafra.example.com", /\/trade\//],
  ["supplier", "chen.wei@everbright-light.example.com", /\/trade\//],
  ["importer KAP", "talal@kap.example.com", /\/trade\//],
].filter(([w]) => !process.env.ONLY || new RegExp(process.env.ONLY, "i").test(w));
const laptop = { width: 1360, height: 900 }, phone = { width: 390, height: 844 };
const COMBOS = (process.env.COMBOS || "en-laptop,ar-phone,en-phone").split(",").map((c) => { const [l, s] = c.split("-"); return [l, s === "phone" ? phone : laptop, c]; });
const fileRoutes = (ws, id) => ({
  trade: [`/trade/shipment/?id=${id}`],
  broker: [`/broker/file/?id=${id}`, `/broker/declaration/?id=${id}`, `/broker/package/?id=${id}`],
  customs: [`/customs/pack/?id=${id}`],
  agency: [`/agency/file/?id=${id}`],
}[ws] ?? []);
const LOADING = /^(Loading…|جارٍ التحميل…|Loading Kuwait's tariff…)$/m;

(async () => {
  const t = await L.start();
  const { B } = t;
  const result = [];
  const check = async (p, r, lang, viewport, seen) => {
    await p.goto(`${B}${r}`, { timeout: 45000 }).catch((e) => seen.push(`goto: ${e.message.slice(0, 80)}`));
    await p.waitForTimeout(1500);
    let text = await p.locator("body").innerText().catch(() => "");
    if (LOADING.test(text)) { await p.waitForTimeout(6500); text = await p.locator("body").innerText().catch(() => ""); if (LOADING.test(text)) seen.push(`still loading after 8 s: ${text.match(LOADING)[0]}`); }
    const screen = text.match(/Something went wrong|Application error|could not be found|Unhandled Runtime Error|حدث خطأ ما/i)?.[0];
    if (screen) seen.push(`error screen: ${screen}`);
    if (!p.url().includes(r.split("?")[0].split("#")[0])) seen.push(`sent to ${p.url().replace(B, "")}`);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (wide > 1) seen.push(`scrolls sideways by ${wide}px`);
    for (const x of await L.layoutProblems(p)) seen.push(x);
    if (lang === "ar") {
      for (const x of await L.strandedStops(p)) seen.push(x);
      const main = await p.locator("main").innerText().catch(() => "");
      // an English phrase (three lower-case words or more in a row) or a raw code (snake_case) on an Arabic page
      const phrases = [...new Set([...main.matchAll(/\b[a-z]{2,}(?:[ ,'-]+[a-z]{2,}){2,}\b/g)].map((m) => m[0]))].filter((x) => !/example\.com|https?|www/.test(x));
      const codes = [...new Set([...main.matchAll(/\b[a-z]+_[a-z_]+\b/g)].map((m) => m[0]))];
      if (phrases.length) seen.push(`English on the Arabic page: ${phrases.slice(0, 4).join(" / ")}`);
      if (codes.length) seen.push(`raw code on the Arabic page: ${codes.slice(0, 4).join(" / ")}`);
    } else {
      const main = await p.locator("main").innerText().catch(() => "");
      const codes = [...new Set([...main.matchAll(/\b[a-z]+_[a-z_]+\b/g)].map((m) => m[0]))];
      if (codes.length) seen.push(`raw code on the page: ${codes.slice(0, 4).join(" / ")}`);
    }
    const filled = await p.evaluate(() => [...document.querySelectorAll("main a, main button")].filter((e) => e.getClientRects().length && /\bbg-accent\b/.test(e.className) && !e.closest("[role=dialog]")).map((e) => e.innerText.trim().slice(0, 30)));
    if (filled.length > 1) seen.push(`filled acts: ${filled.length} (${filled.slice(0, 4).join(" / ")})`);
    if (viewport === phone) { const long = await L.longNameWidth(p); if (long.px > 1) seen.push(`a long company name makes it scroll sideways by ${long.px}px (${long.where})`); }
  };
  for (const [lang, viewport, combo] of COMBOS) for (const [who, user, home] of people) {
    const p = await t.page(who, { lang, viewport });
    const seen = [];
    p.on("console", (m) => { if (m.type() === "error") seen.push(`console: ${m.text().slice(0, 160)}`); });
    p.on("pageerror", (e) => seen.push(`pageerror: ${String(e).slice(0, 160)}`));
    p.on("response", (r) => { if (r.url().includes("/api/") && r.status() >= 400) seen.push(`${r.status()} ${r.request().method()} ${r.url().replace(B, "").slice(0, 80)}`); });
    try { await t.signIn(p, user, PW, home); } catch (e) { result.push({ who, combo, route: "(sign-in)", problems: [e.message.slice(0, 120)] }); console.log(`FAIL ${combo} ${who} sign-in`); await p.context().close(); continue; }
    const ws = p.url().replace(B, "").split("/")[1];
    // the menu's pages (on a phone the menu is closed: the hrefs are read all the same)
    const menu = await p.locator("aside a[href^='/'], nav a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    const st = await t.state(p).catch(() => null);
    const files = (st?.shipments ?? []).map((s) => s.id).slice(0, 6);
    const clients = ws === "broker" ? Object.values(st?.orgs ?? {}).filter((o) => o.kind === "trading" && (st?.mandates ?? []).some((m) => m.importer === o.id)).map((o) => `/broker/clients/?id=${o.id}`).slice(0, 2) : [];
    const routes = [...new Set([...menu.filter((h) => h.startsWith(`/${ws}/`) || h === "/account/"), "/account/", ...files.flatMap((id) => fileRoutes(ws, id)), ...clients])];
    for (const r of routes) {
      seen.length = 0;
      await check(p, r, lang, viewport, seen);
      const problems = [...new Set(seen)];
      result.push({ who, user, combo, route: r, problems });
      if (problems.length) console.log(`FAIL ${combo} ${who} ${r}: ${problems.slice(0, 3).join(" | ")}`);
    }
    console.log(`done ${combo} ${who}: ${routes.length} pages`);
    await p.context().close();
    fs.writeFileSync(OUTF, JSON.stringify(result, null, 1));
  }
  fs.writeFileSync(OUTF, JSON.stringify(result, null, 1));
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
