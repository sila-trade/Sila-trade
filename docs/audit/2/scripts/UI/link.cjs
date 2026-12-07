// A party working from its request link, with no account (Izmir on SF-26-0405), in each language and width.
const { open, go, ring, close, B } = require("./ui.cjs");
(async () => {
  for (const lang of ["en", "ar"]) for (const phone of [false, true]) {
    const p = await open({ lang, phone });
    const failed = []; p.on("response", (r) => { if (r.url().includes("/api/") && r.status() >= 400) failed.push(`${r.status()} ${r.url().replace(B, "")}`); });
    await go(p, `/request/?t=${process.argv[2] ?? "izm-7f3k2"}`);
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, text: document.body.innerText }));
    console.log(`=== ${lang} ${phone ? "phone" : "laptop"} over=${info.over} failed=${failed.join(",")} errors=${p.errors.join(" | ").slice(0, 300)}`);
    if (!phone) console.log(info.text.slice(0, 2500));
    await ring(p, [], `link-${lang}-${phone ? "phone" : "laptop"}`, { full: true });
    await p.context().close();
  }
  await close();
})();
