// PS (third audit): every party's pages on PS's stand, in English and Arabic, at a laptop's width and a phone's. Records
// what overflows sideways, raw codes or English on an Arabic page, console errors, failed API calls, pages that never
// stop loading, and controls smaller than 24 by 24 CSS pixels (WCAG 2.2 AA 2.5.8). Writes /tmp/audit3/PS/crawl*.json.
// Run from server/: NODE_PATH=$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/PS/stand-password)" node ../web/tests/e2e-live/audit/PS-crawl.cjs [party,...]
// Belongs in: web/tests/e2e-live/crawl.cjs (its checks per page), CI's release run.
const { open, go, close, B } = require("./ps-lib.cjs");
const fs = require("fs");
const PARTIES = {
  importer: ["fatima@gulfhorizon.example.com", ["/trade/", "/trade/shipments/", "/trade/documents/", "/trade/messages/", "/trade/partners/", "/trade/papers/", "/trade/settings/", "/trade/library/", "/trade/new/", "/account/", "/workspaces/"]],
  seller: ["chen.wei@everbright-light.example.com", ["/trade/", "/trade/shipments/", "/trade/documents/", "/trade/messages/", "/trade/partners/", "/trade/papers/", "/trade/settings/"]],
  forwarder: ["bader@alwafra.example.com", ["/trade/", "/trade/shipments/", "/trade/messages/", "/trade/partners/"]],
  carrierAgent: ["do@gulfmaritime.example.com", ["/trade/", "/trade/shipments/", "/trade/messages/"]],
  line: ["ebl@pearlgulfline.example.com", ["/trade/", "/trade/shipments/", "/trade/bl/"]],
  brokerClerk: ["mona@almirqab.example.com", ["/broker/", "/broker/files/", "/broker/clients/", "/broker/requests/", "/broker/messages/", "/broker/questions/", "/broker/library/", "/broker/papers/", "/broker/team/"]],
  broker: ["khalid@almirqab.example.com", ["/broker/", "/broker/files/", "/broker/clients/", "/broker/team/", "/broker/papers/"]],
  bank: ["d.alajmi@qiblabank.example.com", ["/trade/", "/trade/shipments/", "/trade/settings/"]],
  officer: ["n.almutairi@customs.example.com", ["/customs/", "/customs/arrivals/", "/customs/lookup/", "/customs/questions/", "/customs/brief/", "/customs/library/"]],
  head: ["f.alrashidi@customs.example.com", ["/customs/", "/customs/arrivals/", "/customs/officers/", "/customs/post/", "/customs/brief/"]],
  agency: ["a.alrifai@pafn.example.com", ["/agency/", "/agency/lookup/", "/agency/questions/", "/agency/measures/", "/agency/settings/"]],
  agencyHead: ["d.alshatti@pafn.example.com", ["/agency/", "/agency/settings/"]],
  admin: ["mariam@sila.example.com", ["/admin/", "/admin/verifications/", "/admin/reviews/", "/admin/organisations/", "/admin/monitoring/", "/admin/health/", "/admin/suggestions/", "/admin/help/", "/admin/team/", "/admin/rules/", "/admin/desks/", "/admin/audit/", "/admin/reset/"]],
  rulesEditor: ["omar@sila.example.com", ["/admin/", "/admin/organisations/", "/admin/verifications/", "/admin/monitoring/", "/admin/rules/", "/admin/reset/", "/admin/team/"]],
  public: [null, ["/", "/about/", "/faq/", "/contact/", "/login/", "/register/", "/platform/checks/", "/platform/ebl/", "/platform/security/", "/platform/shipment-files/", "/solutions/importers/", "/solutions/exporters/", "/solutions/brokers/", "/solutions/logistics/", "/solutions/banks/", "/solutions/government/", "/terms/", "/privacy/", "/ebl-rulebook/", "/show/", "/forgot-password/"]],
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
          const latin = lang === "ar" ? (text.match(/\b[A-Za-z][a-z]+(?: [A-Za-z][a-z]+){3,}\b/g) ?? []).slice(0, 8) : [];
          const raw = (text.match(/\b[a-z]+_[a-z_]+\b|\b[a-z]+\.[a-z]+[A-Z][A-Za-z]*\.\d+\b|\{[a-z]+\}|\bundefined\b|\bNaN\b|\[object Object\]/g) ?? []).slice(0, 8);
          const wide = over > 2 ? [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return (r.right > doc.clientWidth + 2 || r.left < -2) && r.width > 0 && getComputedStyle(e).position !== "fixed"; }).slice(0, 4).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)} [${Math.round(e.getBoundingClientRect().left)},${Math.round(e.getBoundingClientRect().right)}] ${e.innerText?.slice(0, 40)}`) : [];
          // controls under 24x24 that aren't a link inside a sentence (WCAG 2.5.8's inline exception)
          const small = [...document.querySelectorAll("button, [role=button], input[type=checkbox], input[type=radio], select, a")].filter((e) => {
            const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false;
            if (e.tagName === "A" && e.closest("p, li") && (e.closest("p, li").innerText.length > (e.innerText.length + 10))) return false;
            return r.width < 24 || r.height < 24;
          }).slice(0, 6).map((e) => `${e.tagName} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} "${(e.innerText || e.getAttribute("aria-label") || "").slice(0, 30)}"`);
          const loading = !!document.querySelector("[aria-busy=true], .animate-spin") && text.trim().length < 40;
          return { title: document.title, over, latin, raw, wide, small, loading, dir: doc.dir, h1: document.querySelector("h1")?.innerText?.slice(0, 80) };
        }, lang);
        out.push({ party, lang, phone, url, final: p.url().replace(B, ""), ...info, errors: [...p.errors], failed: [...failed] });
      }
      await p.context().close();
    }
  }
  fs.mkdirSync("/tmp/audit3/PS", { recursive: true });
  fs.writeFileSync(`/tmp/audit3/PS/crawl${only ? "-" + only.join("_") : ""}.json`, JSON.stringify(out, null, 1));
  const bad = out.filter((r) => r.err || r.over > 2 || r.latin?.length || r.raw?.length || r.errors?.length || r.failed?.length || r.loading || (r.final && r.url && !r.final.startsWith(r.url.replace(/\/$/, ""))));
  console.log(`${out.length} views, ${bad.length} with something; ${out.filter((r) => r.small?.length).length} with controls under 24px`);
  await close();
})();
