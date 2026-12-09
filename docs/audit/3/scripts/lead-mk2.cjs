const m = require("fs").readFileSync(__dirname + "/lead-mk.cjs", "utf8").split("(async () => {")[0];
eval(m + `(async () => {
  const imp = await as("fatima@gulfhorizon.com.kw");
  for (const [name, o] of Object.entries({ iran: { country: "IR", locode: "IRBND", codes: ["930200000001"] }, dprk: { country: "KP", locode: "KPNAM", codes: ["871000000001"] } }))
    console.log(name, await cmd(imp, "createShipment", [open(o)]));
  const st = await (await fetch(B + "/api/state?files=SF-26-01001", { headers: { cookie: imp.cookie } })).json().catch(() => ({}));
  const s = (st.shipments ?? []).find((x) => x.id === "SF-26-01001");
  console.log(s ? s.checklist.map((i) => i.key + ":" + i.type).join(" ") : Object.keys(st));
})().catch((e) => { console.error(e); process.exit(1); });`);
