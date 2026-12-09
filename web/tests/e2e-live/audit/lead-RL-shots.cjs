// The lead's screenshots for RL's cards (RL had no stand), on FD's stand: files opened and documents sent by
// docs/audit/3/scripts/lead-mk*.cjs as the commands RL's proofs send (the importer opens, the supplier signs and sends).
// Run from server/: NODE_PATH=$PWD/node_modules:$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/FD/stand-password)" node <this>
const { open, go, ring, close } = require("./lead-lib.cjs");
(async () => {
  for (const lang of ["en", "ar"]) {
    const p = await open({ email: "fatima@gulfhorizon.example.com", lang });
    // RL-01: loaded at Haifa, the file reads Shanghai and the invoice checked, nothing held
    await go(p, "/trade/shipment/?id=SF-26-01001");
    const route = p.locator("main").getByText(lang === "en" ? "Shanghai" : /شنغهاي|Shanghai/).first();
    const checked = p.locator("main").getByText(lang === "en" ? "Checked" : /تم التحقق|فُحص|Checked/).first();
    console.log(await ring(p, [route, checked], `RL-01-haifa-file-passes-${lang}`, { note: "sea waybill SWB-1: place of loading ILHFA (Haifa)" }));
    await go(p, "/trade/shipment/?id=SF-26-01001#documents");
    await p.locator("main").getByText(/Show the other \d|اعرضوا|عرض/).last().click().catch(() => {});
    await p.waitForTimeout(1000);
    const originCheck = p.locator("main").getByText(/^(Origin agrees|المنشأ متطابق)$/).first();
    console.log("origin check shown:", await originCheck.count());
    const why = p.locator("main").getByText(/on the file and the invoice|في الملف والفاتورة/).first();
    console.log(await ring(p, [originCheck, why], `RL-01-haifa-origin-check-${lang}`, { note: "sea waybill SWB-1: place of loading ILHFA (Haifa)" }));
    // RL-02, RL-03: Iranian pistols and North Korean tanks open; only the ministry's licence is asked
    await go(p, "/trade/shipment/?id=SF-26-01005");
    console.log(await ring(p, [p.locator("main h1").first(), p.locator("main").getByText(/Bandar Abbas|بندر عباس/).first()], `RL-02-iran-pistols-open-${lang}`));
    await go(p, "/trade/shipment/?id=SF-26-01006");
    console.log(await ring(p, [p.locator("main h1").first(), p.locator("main").getByText(/Nampo|نامبو/).first()], `RL-03-dprk-tanks-open-${lang}`));
    // RL-04: a sea file opened at CNNGB is named after Ningbo's airport
    await go(p, "/trade/shipment/?id=SF-26-01004");
    console.log(await ring(p, [p.locator("main").getByText(/Ningbo Lishe International Airport|مطار/).first()], `RL-04-sea-file-airport-${lang}`));
    console.log(lang, "errors", p.errors);
    await p.context().close();
  }
  await close();
})();
