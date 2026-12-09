// The lead's screenshot for FD-01, on FD's stand: on SF-26-01001 the supplier sent export declaration EXP-26-1 (1,400 m),
// then its version 2 (1,000 m, replacing it), by docs/audit/3/scripts/lead-mk5.cjs; the check still reads version 1.
// Run from server/: SHOTS_FOR=FD NODE_PATH=$PWD/node_modules:$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/FD/stand-password)" node <this>
const { open, go, ring, close } = require("./lead-lib.cjs");
(async () => {
  for (const lang of ["en", "ar"]) {
    const p = await open({ email: "fatima@gulfhorizon.example.com", lang });
    await go(p, "/trade/shipment/?id=SF-26-01001#documents");
    const fail = p.locator("main").getByText(/1,400 m|1,400 م|1٬400/).first();
    console.log(await ring(p, [fail], `FD-01-export-check-reads-v1-${lang}`, { note: "EXP-26-1 v2 (1,000 m) replaced v1 (1,400 m)" }));
    const v2 = p.locator("main").getByText(/EXP-26-1 · v2|EXP-26-1 · ‏?v2|الإصدار 2/).first();
    console.log("v2 shown:", await v2.count());
    console.log(await ring(p, [v2], `FD-01-export-v2-on-file-${lang}`));
    await p.context().close();
  }
  await close();
})();
