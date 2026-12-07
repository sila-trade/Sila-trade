// First audit's CR10-010 (no way to Verify at 1024-1279 px) and CR10-011 (legal pages mark Arabic as English), again.
const { open, go, close } = require("./ui.cjs");
(async () => {
  const p = await open({});
  for (const w of [1024, 1100, 1279]) {
    await p.setViewportSize({ width: w, height: 800 }); await go(p, "/");
    const v = await p.locator("header a[href*='verify'], nav a[href*='verify']").filter({ visible: true }).count();
    console.log(w, "visible verify links in header/nav:", v);
  }
  await p.context().close();
  const a = await open({ lang: "ar" });
  for (const u of ["/privacy/", "/terms/", "/ebl-rulebook/"]) {
    await go(a, u);
    const bad = await a.evaluate(() => [...document.querySelectorAll("main p, main h1, main h2, main li")].filter((e) => /[؀-ۿ]/.test(e.textContent) && (e.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang) !== "ar").length);
    console.log(u, "Arabic blocks not marked ar:", bad, "html lang:", await a.evaluate(() => document.documentElement.lang));
  }
  await close();
})();
