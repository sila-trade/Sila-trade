const m = require("fs").readFileSync(__dirname + "/lead-mk.cjs", "utf8").split("(async () => {")[0];
eval(m + `(async () => {
  const imp = await as("fatima@gulfhorizon.com.kw");
  const st = (await (await fetch(B + "/api/state?files=SF-26-01001", { headers: { cookie: imp.cookie } })).json()).state;
  const s = st.shipments.find((x) => x.id === "SF-26-01001");
  const bill = s.checklist.find((i) => i.type === "BL"), inv = s.checklist.find((i) => i.type === "INV");
  console.log(bill.key, inv.key);
  const sup = await as("chen.wei@everbright-light.cn");
  console.log(await cmd(sup, "submitDocument", ["SF-26-01001", bill.key, { name: "swb.pdf", size: 1000 }, "member", undefined, { number: "SWB-1", pol: "ILHFA", polCode: "ILHFA" }]));
  console.log(await cmd(sup, "submitDocument", ["SF-26-01001", inv.key, { name: "inv.pdf", size: 1000 }, "member", undefined, { number: "INV-1" }]));
})().catch((e) => { console.error(e); process.exit(1); });`);
