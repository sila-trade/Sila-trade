// Every party's pages, in English and Arabic, at a laptop's width and a phone's: what overflows sideways, raw codes or
// English on an Arabic page, console errors, failed API calls. Writes crawl.json beside the shots.
const { open, go, close, B } = require("./ui.cjs");
const fs = require("fs"), path = require("path");
const PARTIES = {
  importer: ["fatima@gulfhorizon.com.kw", ["/trade/", "/trade/shipments/", "/trade/documents/", "/trade/messages/", "/trade/partners/", "/trade/papers/", "/trade/settings/", "/trade/library/", "/trade/new/", "/account/"]],
  seller: ["chen.wei@everbright-light.cn", ["/trade/", "/trade/shipments/", "/trade/documents/", "/trade/messages/", "/trade/partners/", "/trade/papers/", "/trade/settings/"]],
  forwarder: ["bader@alwafra.com.kw", ["/trade/", "/trade/shipments/", "/trade/messages/", "/trade/partners/"]],
  carrierAgent: ["do@gulfmaritime.com.kw", ["/trade/", "/trade/shipments/", "/trade/messages/"]],
  line: ["ebl@pearlgulfline.ae", ["/trade/", "/trade/shipments/", "/trade/bl/"]],
  brokerClerk: ["mona@almirqab.com.kw", ["/broker/", "/broker/files/", "/broker/clients/", "/broker/requests/", "/broker/messages/", "/broker/questions/", "/broker/library/", "/broker/papers/", "/broker/team/"]],
  broker: ["khalid@almirqab.com.kw", ["/broker/", "/broker/files/", "/broker/clients/", "/broker/team/", "/broker/papers/"]],
  bank: ["d.alajmi@qiblabank.com.kw", ["/trade/", "/trade/shipments/", "/broker/"]],
  officer: ["n.almutairi@customs.gov.kw", ["/customs/", "/customs/arrivals/", "/customs/lookup/", "/customs/questions/", "/customs/brief/", "/customs/library/"]],
  head: ["f.alrashidi@customs.gov.kw", ["/customs/", "/customs/arrivals/", "/customs/officers/", "/customs/post/", "/customs/brief/"]],
  agency: ["a.alrifai@pafn.gov.kw", ["/agency/", "/agency/lookup/", "/agency/questions/", "/agency/measures/", "/agency/settings/"]],
  agencyPreview: ["f.alhamad@pai.gov.kw", ["/agency/"]],
  admin: ["mariam@sila.kw", ["/admin/", "/admin/verifications/", "/admin/reviews/", "/admin/organisations/", "/admin/monitoring/", "/admin/health/", "/admin/suggestions/", "/admin/help/", "/admin/team/", "/admin/rules/", "/admin/desks/", "/admin/audit/", "/admin/reset/"]],
  public: [null, ["/", "/about/", "/faq/", "/contact/", "/verify/", "/login/", "/register/", "/platform/checks/", "/platform/ebl/", "/platform/security/", "/platform/shipment-files/", "/solutions/importers/", "/solutions/exporters/", "/solutions/brokers/", "/solutions/logistics/", "/solutions/banks/", "/solutions/government/", "/terms/", "/privacy/", "/ebl-rulebook/", "/law/", "/show/"]],
};
const only = process.argv[2]?.split(",");
(async () => {
  const out = [];
  for (const [party, [email, pages]] of Object.entries(PARTIES)) {
    if (only && !only.includes(party)) continue;
    for (const lang of ["en", "ar"]) for (const phone of [false, true]) {
      let p;
      try { p = await open({ email, lang, phone }); } catch (e) { out.push({ party, lang, phone, err: String(e) }); continue; }
      const failed = [];
      p.on("response", (r) => { if (r.url().includes("/api/") && r.status() >= 400) failed.push(`${r.status()} ${r.request().method()} ${r.url().replace(B, "")}`); });
      for (const url of pages) {
        p.errors.length = 0; failed.length = 0;
        await go(p, url);
        const info = await p.evaluate((lang) => {
          const doc = document.documentElement;
          const over = doc.scrollWidth - doc.clientWidth;
          const text = document.body.innerText;
          // English words on an Arabic page (runs of 3+ latin words), raw codes (snake_case or dotted keys)
          const latin = lang === "ar" ? (text.match(/\b[A-Za-z][a-z]+(?: [A-Za-z][a-z]+){3,}\b/g) ?? []).slice(0, 8) : [];
          const raw = (text.match(/\b[a-z]+_[a-z_]+\b|\b[a-z]+\.[a-z]+[A-Z][A-Za-z]*\.\d+\b|\{[a-z]+\}|undefined|NaN|\[object Object\]/g) ?? []).slice(0, 8);
          const wide = over > 2 ? [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return (r.right > doc.clientWidth + 2 || r.left < -2) && r.width > 0 && getComputedStyle(e).position !== "fixed"; }).slice(0, 4).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)} [${Math.round(e.getBoundingClientRect().left)},${Math.round(e.getBoundingClientRect().right)}] ${e.innerText?.slice(0, 40)}`) : [];
          return { title: document.title, over, latin, raw, wide, dir: doc.dir, h1: document.querySelector("h1")?.innerText?.slice(0, 80) };
        }, lang);
        out.push({ party, lang, phone, url, final: p.url().replace(B, ""), ...info, errors: [...p.errors], failed: [...failed] });
      }
      await p.context().close();
    }
  }
  fs.writeFileSync(path.join(__dirname, `crawl${only ? "-" + only.join("_") : ""}.json`), JSON.stringify(out, null, 1));
  const bad = out.filter((r) => r.err || r.over > 2 || r.latin?.length || r.raw?.length || r.errors?.length || r.failed?.length || (r.final && r.url && !r.final.startsWith(r.url.replace(/\/$/, ""))));
  for (const r of bad) console.log(JSON.stringify(r));
  console.log(`${out.length} views, ${bad.length} with something`);
  await close();
})();
