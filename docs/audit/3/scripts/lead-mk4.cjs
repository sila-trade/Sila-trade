const m = require("fs").readFileSync(__dirname + "/lead-mk.cjs", "utf8").split("(async () => {")[0];
eval(m + `
const signed = async (s, name, args, title) => {
  const b = await fetch(B + "/api/sign/begin", { method: "POST", headers: { "content-type": "application/json", cookie: s.cookie, "x-sila-csrf": s.csrf }, body: JSON.stringify({ title, fields: [], act: { name, subject: args[0] } }) });
  const j = await b.json(); if (!b.ok) return [b.status, JSON.stringify(j)];
  const r = await fetch(B + "/api/commands/" + name, { method: "POST", headers: { "content-type": "application/json", cookie: s.cookie, "x-sila-csrf": s.csrf }, body: JSON.stringify({ args, key: "lead-" + process.pid + "-" + (k++), signature: j.id }) });
  return [r.status, (await r.text()).slice(0, 300)];
};
(async () => {
  const sup = await as("chen.wei@everbright-light.cn");
  //BL , { name: "swb.pdf", size: 1000 }, "member", undefined, { number: "SWB-1", date: "2026-12-09", pol: "Haifa", polCode: "ILHFA", packages: 10, grossKg: 1000, consignee: "gulf" }], "Sea waybill"));
  console.log(await signed(sup, "submitDocument", ["SF-26-01001", "INV", { name: "inv.pdf", size: 1000 }, "member", undefined, { number: "INV-1", date: "2026-12-09", total: 10000, currency: "USD", payBank: "Bank of Ningbo, Trade Finance", payBic: "BKNBCN2NXXX", payAccount: process.env.ACCT, lines: [{ hs: "520821000000", desc: { en: "Cotton fabric", ar: "قماش قطني" }, qty: 1000, unit: "m", unitPrice: 10, value: 10000, origin: "CN", packages: 10, grossKg: 1000, netKg: 950 }] }], "Commercial invoice"));
})().catch((e) => { console.error(e); process.exit(1); });`);
