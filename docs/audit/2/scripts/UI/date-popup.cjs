// The date field's month on a phone, in Arabic and English: does it stay on the screen.
const { open, go, ring, close } = require("./ui.cjs");
(async () => {
  for (const lang of ["ar", "en"]) {
    const p = await open({ email: "hamad@saharabm.com.kw", lang, phone: true });
    await go(p, "/trade/shipment/?id=SF-26-0409");
    const b = p.getByRole("button").filter({ hasText: /Change dates|التواريخ|المواعيد/ }).first();
    console.log(lang, "button:", await b.count(), await b.innerText().catch(() => ""));
    if (!(await b.count())) { await p.context().close(); continue; }
    await b.click(); await p.waitForTimeout(400);
    for (const i of [0, 1]) {
      await p.getByRole("dialog").last().locator("input[data-date-field]").nth(i).locator("xpath=..").getByRole("button").click(); await p.waitForTimeout(400);
      const pop = p.locator("[role=dialog][aria-label]").last();
      const bb = await pop.boundingBox();
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log(lang, i, "month at", JSON.stringify(bb), "page overflow", over);
      await ring(p, [], `review-date-popup-${lang}-${i}`);
      await p.keyboard.press("Escape");
    }
    await p.context().close();
  }
  await close();
})();
