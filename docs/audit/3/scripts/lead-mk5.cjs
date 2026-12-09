const { as, signed, Pool } = require("./lead-cmdlib.cjs");
const L = (qty) => ({ hs: "520821000000", desc: { en: "Cotton fabric", ar: "قماش قطني" }, qty, unit: "m", unitPrice: 10, value: qty * 10, origin: "CN", packages: 10, grossKg: 1000, netKg: 950 });
(async () => {
  const sup = await as("chen.wei@everbright-light.cn");
  const send = (n, qty, v1) => signed(sup, "addDocument", ["SF-26-01001", "EXPORTDECL", { name: n, size: 1000 }, { number: "EXP-26-1", date: "2026-12-09", currency: "USD", total: qty * 10, lines: [L(qty)] }, v1, "member"], "Export declaration");
  console.log(await send("exp1.pdf", 1400));
  const pool = new Pool({ connectionString: "postgresql://sila:sila@127.0.0.1:5432/sila_stand_fd" });
  const ids = (await pool.query("select id from docs where type = 'EXPORTDECL' and shipment = 'SF-26-01001' order by created_at")).rows; await pool.end();
  console.log(ids.length);
  if (ids[0]) console.log(await send("exp2.pdf", 1000, ids[0].id));
})().catch((e) => { console.error(e); process.exit(1); });
