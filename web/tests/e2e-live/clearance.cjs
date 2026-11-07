// Who arranges the customs clearance (docs/build/WORKFLOW-GAPS.md §1), from an empty database: the importer opens a
// shipment by sea under CFR and leaves the clearance to its forwarder in Kuwait, new to Sila; the forwarder names the
// brokerage from its link; the importer signs the brokerage's appointment, as the goods owner; the broker takes the
// shipment. BASE=http://localhost:8080 node tests/e2e-live/clearance.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until } = t;
  const { brk, col, brokerOrg } = await parties(t);

  // ---- the importer opens the shipment and leaves the clearance to its forwarder
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Shenzhen Brightline Electronics"); await col.fill("#new-email", "export@brightline.example"); await col.selectOption("#new-country", "CN");
  // (an e-mail box: a phone shows the keyboard with @)
  ok(await col.getAttribute("#new-email", "type") === "email", "the new supplier's e-mail box is an e-mail box");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["940542000000"]);
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.getByRole("button", { name: /^CFR/ }).click();
  await col.getByRole("button", { name: /^Open account/ }).click();
  await col.getByRole("button", { name: /^Paper bill of lading/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.selectOption("#post", "shuwaikh");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  ok(/Who arranges the customs clearance\?/.test(await main(col)), "the broker step asks who arranges the customs clearance");
  await col.getByRole("button", { name: /^Your forwarder/ }).click();
  await col.selectOption("#clr-org", "__new");
  await col.fill("#clr-name", "Shuwaikh Clearing & Delivery"); await col.fill("#clr-email", "ops@shuwaikh-cd.example"); await col.selectOption("#clr-country", "KW");
  ok(/Shuwaikh Clearing & Delivery is asked to name the customs broker/.test(await main(col)), "the summary says the forwarder names the broker, and the importer signs");
  await col.getByRole("button", { name: /^Open the file/ }).click();
  await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId && x.clearance));
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const fwd = Object.values(opened.orgs).find((o) => o.name.en === "Shuwaikh Clearing & Delivery");
  ok(s0?.clearance?.by === fwd?.id && s0.clearance.as === "forwarder" && !s0.broker && !s0.awaitingBroker, `the file is opened with the clearance left to the forwarder (${JSON.stringify(s0?.clearance ?? null)})`);

  // ---- the forwarder names the brokerage from its link
  const tok = (await until(col, (st) => st.requests.some((r) => r.shipment === fileId && r.to === fwd?.id))).requests.find((r) => r.shipment === fileId && r.to === fwd?.id)?.token;
  const fp = await page("forwarder"); fp.link = tok;
  await fp.goto(`${B}/request/?t=${tok}`); await fp.waitForTimeout(1800);
  ok(/Name the customs broker for shipment/.test(await main(fp)), "the forwarder's link asks it to name the customs broker");
  await fp.getByRole("button", { name: /^Name the broker$/ }).click(); await fp.waitForTimeout(400);
  await fp.selectOption("#nb-broker", brokerOrg.id);
  await fp.getByRole("dialog").getByRole("button", { name: /^Name the broker$/ }).click(); await fp.waitForTimeout(1200);
  const named = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.clearance?.named);
  ok(named.shipments.find((x) => x.id === fileId)?.awaitingBroker === brokerOrg.id, "the forwarder names the brokerage; the file waits for the importer's signature");

  // ---- the importer signs the named brokerage's appointment, as the goods owner
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  ok(/named .+ to clear it/.test(await main(col)), "the importer's next step says who named the broker, and asks it to sign");
  await col.getByLabel("Next step").getByRole("button", { name: /^Confirm the broker$/ }).click(); await col.waitForTimeout(500);
  ok(/Named by Shuwaikh Clearing & Delivery/.test(await col.getByRole("dialog").innerText()), "the broker the forwarder named is the one offered, first");
  await col.getByRole("dialog").getByRole("button", { name: /^Sign the appointment$/ }).click();
  await signHere(col, PW.colleague, /^Sign appointment/);
  await t.takeShipment(brk, fileId);
  const done = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.broker === brokerOrg.id);
  ok(done.shipments.find((x) => x.id === fileId)?.broker === brokerOrg.id, "the broker takes the shipment: the file is its to declare");

  await t.finish();
})().catch(async (e) => { console.log("ERROR " + e.message); if (t) await t.finish().catch(() => {}); process.exit(1); });
