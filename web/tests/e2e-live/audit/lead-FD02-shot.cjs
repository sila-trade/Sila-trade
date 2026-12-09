// The lead's screenshot for FD-02, on FD's stand: the importer of SF-26-01008 (opened under a credit by
// docs/audit/3/scripts/lead-mk6.cjs) uploads pack 51's credit (scripts/packs/vas-48-52.cjs, the owner's test companies) and asks
// Sila to fill the form from it: expiry, latest shipment date and the days to present stay empty, with no mark.
// Run from server/: SHOTS_FOR=FD NODE_PATH=$PWD/node_modules:$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/FD/stand-password)" node <this>
const { open, go, ring, close } = require("./lead-lib.cjs");
const PDF = process.env.PACK51_LC || "/tmp/audit3/FD/packs/vas48/51-tableware-sea-credit-broker/02 Letter of credit.pdf";
(async () => {
  for (const lang of (process.env.LANGS || "en,ar").split(",")) {
    const p = await open({ email: "fatima@gulfhorizon.example.com", lang });
    await go(p, "/trade/shipment/?id=SF-26-01008#documents");
    await p.locator("main").getByRole("button", { name: /^(Submit|تقديم)$/ }).first().click();
    await p.waitForTimeout(1500);
    await p.locator("input[type=file]").first().setInputFiles(PDF);
    await p.waitForTimeout(1500);
    const d = p.getByRole("dialog").first();
    await d.getByRole("button", { name: /Autofill|املؤوا|تعبئة/ }).first().click().catch((e) => console.log("autofill:", String(e).slice(0, 120)));
    await p.waitForTimeout(15000);
    const field = (re) => d.getByLabel(re).first();
    const empty = [];
    for (const re of [/^Latest shipment date|^آخر موعد للشحن/, /^Expiry|^تاريخ الانتهاء/, /^Days after shipment|^أيام تقديم المستندات/]) {
      const f = field(re); const v = await f.inputValue().catch(() => "?"); empty.push(v); }
    console.log(lang, "latest shipment / expiry / days:", JSON.stringify(empty));
    const filled = await d.getByLabel(/^Number on the document|الرقم/).first().inputValue().catch(() => "?");
    console.log(lang, "number read:", filled ? "yes" : "no");
    const targets = [/^Latest shipment date|^آخر موعد للشحن/, /^Expiry|^تاريخ الانتهاء/, /^Days after shipment|^أيام تقديم المستندات/].map(field);
    console.log(await ring(p, targets.slice(0, 2), `FD-02-credit-dates-not-read-${lang}`, { note: "pack 51's credit: 31D 2026-12-15, 44C 2026-11-20, 48 21 days" }));
    console.log(await ring(p, targets.slice(2), `FD-02-credit-period-not-read-${lang}`, { note: "pack 51's credit: 48 21 days" }));
    await p.context().close();
  }
  await close();
})();
