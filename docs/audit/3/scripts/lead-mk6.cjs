const { as, cmd } = require("./lead-cmdlib.cjs");
(async () => {
  const imp = await as("fatima@gulfhorizon.com.kw");
  console.log(await cmd(imp, "createShipment", [{ mode: "sea", country: "CN", locode: "CNSGH", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["691110009999"], payment: "lc", billKind: "paper", share: false, etd: "2026-12-14T06:00:00.000Z", eta: "2027-01-08T06:00:00.000Z" }]));
})();
