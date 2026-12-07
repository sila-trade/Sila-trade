// Ending the broker's appointment opens the signing drawer; its "Sign with" row shows a raw code.
const { open, go, ring, close } = require("./ui.cjs");
(async () => {
  for (const lang of ["en", "ar"]) {
    const p = await open({ email: "fatima@gulfhorizon.com.kw", lang });
    p.on("response", async (r) => { if (r.url().includes("/api/sign")) console.log("sign", r.status(), r.request().method(), r.url().split("/api/")[1], (await r.text().catch(() => "")).slice(0, 200)); });
    await go(p, "/trade/partners/");
    await p.getByRole("button", { name: /^(End|أنهوا|إنهاء)/ }).first().click(); await p.waitForTimeout(800);
    const d = p.getByRole("dialog");
    const raw = d.getByText(/act\.name|not a signed act/).first();
    console.log(lang, await raw.count(), (await d.innerText()).split("\n").filter((x) => /Sign with|وقّعوا بـ|التوقيع ب|act\./.test(x)).join(" | "));
    console.log(await ring(p, [raw, d.getByRole("button").last()], `UI-01-sign-raw-code-${lang}`));
    console.log("confirm enabled:", await d.getByRole("button").last().isEnabled(), await d.getByRole("button").last().innerText());
    await p.context().close();
  }
  await close();
})();
