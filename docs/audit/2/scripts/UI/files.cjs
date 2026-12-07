// Every file each party can open, every tab, in English and Arabic, at a laptop's width and a phone's: sideways
// overflow, raw codes, English left on Arabic, console errors, failed calls. Writes files-<party>.json.
const { open, go, close, B } = require("./ui.cjs");
const fs = require("fs"), path = require("path");
const PARTIES = {
  importer: ["fatima@gulfhorizon.com.kw", "/trade/shipment/?id="],
  importer2: ["hamad@saharabm.com.kw", "/trade/shipment/?id="],
  seller: ["chen.wei@everbright-light.cn", "/trade/shipment/?id="],
  forwarder: ["bader@alwafra.com.kw", "/trade/shipment/?id="],
  carrierAgent: ["do@gulfmaritime.com.kw", "/trade/shipment/?id="],
  broker: ["khalid@almirqab.com.kw", "/broker/file/?id="],
  bank: ["d.alajmi@qiblabank.com.kw", "/trade/shipment/?id="],
  officer: ["n.almutairi@customs.gov.kw", "/customs/pack/?id="],
  agency: ["a.alrifai@pafn.gov.kw", "/agency/file/?id="],
};
const which = process.argv[2]?.split(",") ?? Object.keys(PARTIES);
const modes = (process.argv[3] ?? "en,ar").split(",");
const phones = (process.argv[4] ?? "0,1").split(",").map((x) => x === "1");
(async () => {
  for (const party of which) {
    const [email, base] = PARTIES[party];
    const out = [];
    for (const lang of modes) for (const phone of phones) {
      const p = await open({ email, lang, phone });
      const failed = [];
      p.on("response", (r) => { if (r.url().includes("/api/") && r.status() >= 400) failed.push(`${r.status()} ${r.request().method()} ${r.url().replace(B, "")}`); });
      const st = await (await p.request.get(`${B}/api/state${party === "officer" ? "?posts=all" : ""}`)).json();
      const ids = (st.state?.shipments ?? []).map((s) => s.id);
      for (const id of ids) {
        p.errors.length = 0; failed.length = 0;
        await go(p, base + encodeURIComponent(id));
        const tabs = await p.locator("[role=tab]").allInnerTexts().catch(() => []);
        for (let t = 0; t <= tabs.length; t++) {
          if (t > 0) { await p.locator("[role=tab]").nth(t - 1).click().catch(() => {}); await p.waitForTimeout(500); }
          const info = await p.evaluate((lang) => {
            const doc = document.documentElement, over = doc.scrollWidth - doc.clientWidth, text = document.body.innerText;
            const latin = lang === "ar" ? (text.match(/\b[A-Za-z][a-z]+(?: [A-Za-z][a-z]+){3,}\b/g) ?? []).slice(0, 6) : [];
            const raw = (text.match(/\b[a-z]+_[a-z_]+\b|\{[a-zA-Z]+\}|undefined|NaN|\[object Object\]|Invalid Date/g) ?? []).slice(0, 6);
            const wide = over > 2 ? [...document.querySelectorAll("main *")].filter((e) => { const r = e.getBoundingClientRect(); return (r.right > doc.clientWidth + 2 || r.left < -2) && r.width > 0 && r.width < doc.scrollWidth; }).slice(-3).map((e) => `${e.tagName}.${String(e.className).slice(0, 50)} [${Math.round(e.getBoundingClientRect().left)},${Math.round(e.getBoundingClientRect().right)}] ${(e.innerText ?? "").slice(0, 50)}`) : [];
            return { over, latin, raw, wide };
          }, lang);
          out.push({ party, lang, phone, id, tab: t ? tabs[t - 1] : "(first)", ...info, errors: [...new Set(p.errors)].slice(0, 3), failed: [...new Set(failed)].slice(0, 3) });
          p.errors.length = 0; failed.length = 0;
        }
      }
      await p.context().close();
    }
    fs.writeFileSync(path.join(__dirname, `files-${party}.json`), JSON.stringify(out, null, 1));
    const bad = out.filter((r) => r.over > 2 || r.latin.length || r.raw.length || r.errors.length || r.failed.length);
    for (const r of bad) console.log(JSON.stringify(r));
    console.log(`${party}: ${out.length} views, ${bad.length} with something`);
  }
  await close();
})();
