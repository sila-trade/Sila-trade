// FD, third audit: the page functions no suite ran as their party (docs/audit/3/functions-91.csv, agent FD), each opened
// as that party on the FD stand, in English and Arabic (right to left), at laptop and phone width. Each step asserts the
// page shows what the function promises, no raw code or "undefined"/"NaN", no English sentence on the Arabic page, and
// no sideways scroll on a phone. Screenshots go to docs/audit/3/shots/FD/.
// Run (from web/): BASE=http://localhost:8106 STAND_PASSWORD_FILE=/tmp/audit3/FD/stand-password node tests/e2e-live/audit/fd-pages.cjs
// Belongs in: web/tests/e2e-live/crawl.cjs (as steps per party), once the sandbox's sign-in is a helper there.
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8106";
const PW = fs.readFileSync(process.env.STAND_PASSWORD_FILE || "/tmp/audit3/FD/stand-password", "utf8").trim();
const SHOTS = path.resolve(__dirname, "../../../../docs/audit/3/shots/FD");
fs.mkdirSync(SHOTS, { recursive: true });

const PAGES = [
  { fn: "F1-IMP-010", who: "fatima@gulfhorizon.example.com", url: "/trade/partners/", want: [/Ningbo Everbright|نينغبو/i, /Mirqab|المرقاب/i] },
  { fn: "F1-IMP-013", who: "fatima@gulfhorizon.example.com", url: "/trade/documents/", want: [/SF-26-0\d{3}/] },
  { fn: "F1-FWD-005", who: "bader@alwafra.example.com", url: "/trade/shipments/", want: [/SF-26-0\d{3}/] },
  { fn: "F1-BRK-009", who: "khalid@almirqab.example.com", url: "/broker/clients/", want: [/Gulf Horizon|الأفق/i] },
  { fn: "F1-BRK-025", who: "khalid@almirqab.example.com", url: "/broker/files/", search: "0398", want: [/SF-26-0398/] , not: [/SF-26-0377/] },
  { fn: "F1-BNK-016", who: "d.alajmi@qiblabank.example.com", url: "/trade/", want: [/SF-26-0\d{3}/] },
  { fn: "F1-WEB-006", who: null, url: "/platform/ebl/", want: [/DCSA/] },
];
const SESS = {};
const RAW = /\b(not_now|not_yours|no_permission|not_party|undefined|NaN|\[object Object\])\b/;

(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const pg of PAGES) for (const lang of ["en", "ar"]) for (const phone of [false, true]) {
    const tag = `${pg.fn}-${lang}${phone ? "-phone" : ""}`;
    const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1360, height: 900 }, baseURL: B });
    const problems = [];
    try {
      if (pg.who) {
        // one sign-in per person for the run (the sandbox's sign-in is limited per address and account)
        if (!SESS[pg.who]) {
          const r = await ctx.request.post("/api/auth/test-sign-in", { data: { email: pg.who, password: PW } });
          if (!r.ok()) throw new Error(`sign-in ${r.status()}`);
          SESS[pg.who] = (await ctx.storageState()).cookies;
        } else await ctx.addCookies(SESS[pg.who]);
      }
      await ctx.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch {} }, lang);
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      await p.goto(pg.url, { waitUntil: "networkidle", timeout: 45000 });
      await p.waitForTimeout(1500);
      if (pg.search) {
        const box = p.locator("main input").first();
        await box.fill(pg.search); await p.waitForTimeout(800);
      }
      const text = await p.locator("main").innerText().catch(async () => p.locator("body").innerText());
      for (const w of pg.want) if (!w.test(text)) problems.push(`missing ${w}`);
      for (const w of pg.not ?? []) if (w.test(text)) problems.push(`shows ${w} after the search`);
      const raw = text.match(RAW); if (raw) problems.push(`raw "${raw[0]}"`);
      if (lang === "ar") {
        const dir = await p.evaluate(() => document.documentElement.dir);
        if (dir !== "rtl") problems.push(`dir=${dir}`);
        // an English sentence (five Latin words in a row, outside names and codes) on the Arabic page
        const en = text.split("\n").filter((l) => /(\b[A-Za-z]{3,}\b[ ,.]+){5,}/.test(l) && !/[؀-ۿ]/.test(l));
        if (en.length) problems.push(`English on the Arabic page: ${en.slice(0, 3).map((x) => JSON.stringify(x.slice(0, 80))).join("; ")}`);
      }
      if (phone) {
        const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (over > 1) problems.push(`scrolls sideways by ${over}px`);
      }
      if (errors.length) problems.push(`page errors: ${errors.join(" | ")}`);
      await p.screenshot({ path: path.join(SHOTS, `${tag}.png`), fullPage: false });
    } catch (e) { problems.push(String(e).slice(0, 200)); }
    results.push({ tag, ok: !problems.length, problems });
    console.log(`${problems.length ? "FAIL" : "ok  "} ${tag}${problems.length ? ": " + problems.join("; ") : ""}`);
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync("/tmp/audit3/FD/fd-pages.json", JSON.stringify(results, null, 1));
  process.exit(results.every((r) => r.ok) ? 0 : 1);
})();
