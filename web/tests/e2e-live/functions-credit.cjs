// A letter of credit's own acts no other suite does (audit FUN-016, functions.json), from an empty database: on a first
// file the importer's bank declines to issue the credit, with its reason; on a second it issues it, the importer then
// cancels the file, the bank sends the cancellation to the seller, the seller agrees, and the bank records the credit
// cancelled under its reference (UCP 600 Art. 10(a)). Before the cancellation, the importer asks an amendment its bank
// declines, then one it sends and the seller accepts. The bank and the seller work from their links; each act signed.
// BASE=http://localhost:8080 node tests/e2e-live/functions-credit.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day } = t;
  const { brk, col } = await parties(t);
  const acted = async (name, party) => ((await (await fetch(`${B}/api/test/acts`)).json()) ?? []).some((x) => x.name === name && x.party === party);
  const wait = async (name, party) => { for (let i = 0; i < 30 && !(await acted(name, party)); i++) await new Promise((r) => setTimeout(r, 400)); return acted(name, party); };

  // a file by letter of credit on a sea waybill: LED panels from China by sea, CIF (as credit-draws.cjs opens it)
  const openFile = async (supplier) => {
    await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
    if (supplier) await col.getByRole("button", { name: supplier }).first().click();
    else {
      await col.getByRole("button", { name: /A new supplier/ }).click();
      await col.fill("#new-name", "Ningbo Brightway Lighting Co., Ltd."); await col.fill("#new-email", "export@brightway.example"); await col.selectOption("#new-country", "CN");
    }
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await t.pickGoods(col, ["940542000000"]);
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await col.getByRole("button", { name: /^Sea$/ }).click();
    await col.getByRole("button", { name: /^CIF/ }).click();
    await col.getByRole("button", { name: /Letter of credit/ }).click(); await col.waitForTimeout(300);
    await col.getByRole("button", { name: /^Sea waybill/ }).click();
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await col.selectOption("#post", "shuwaikh").catch(() => {});
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await col.getByRole("button", { name: /^Open the file/ }).click();
    if (await col.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await signHere(col, PW.colleague, /^Sign appointment/);
    await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
    const id = new URL(col.url()).searchParams.get("id");
    await t.takeShipment(brk, id);
    await t.setDates(col, day(2), day(20));
    return id;
  };
  const bankOn = async (id) => {
    await t.shareWithBank(col, PW.colleague, id, { name: "Burgan Bank", email: "tradefinance@burgan.example", ask: ["Letter of credit"] });
    const url = await t.bankLink(col, id, "tradefinance@burgan.example");
    const bk = await page("bank"); bk.link = url ? new URL(t.local(url)).searchParams.get("t") : undefined;
    await bk.goto(`${B}/request/?t=${bk.link}`); await bk.waitForTimeout(1800);
    return bk;
  };

  // ---- the bank declines to issue the credit asked of it, with its reason, signed
  const a = await openFile();
  const bk = await bankOn(a);
  await bk.getByRole("button", { name: "Decline", exact: true }).first().click(); await bk.waitForTimeout(300);
  await bk.fill("#dc-ref", "BB-DEC-26-0114");
  await bk.fill("#dc-why", "The applicant's credit line does not cover this amount");
  await bk.getByRole("dialog").getByRole("button", { name: "Decline", exact: true }).click(); await bk.waitForTimeout(400);
  await signHere(bk, "Hamad Al-Ghanim", /^Sign and send$/);
  ok(await wait("declineCredit", "bank"), "the bank declines to issue the credit, with its reason");

  // ---- on a second file it issues the credit; the importer cancels the file, and the credit is cancelled
  const b = await openFile(/Ningbo Brightway/);
  const bk2 = await bankOn(b);
  await t.creditOnLink(bk2, bk2.link, "Hamad Al-Ghanim", { number: "BB-ILC-26-008120", date: day(-1), bank: "Burgan Bank K.P.S.C.", currency: "USD", amount: 20000, latest: day(40), expiry: day(60),
    calls: ["Commercial invoice", "Packing list", "Sea waybill"] });
  let st = await until(col, (x) => !!x.shipments.find((s) => s.id === b)?.checklist.find((i) => i.type === "LC")?.doc);
  ok(!!st.shipments.find((s) => s.id === b)?.checklist.find((i) => i.type === "LC")?.doc, "on a second file the bank issues the credit");
  const sup = Object.values((await t.state(col)).orgs).find((o) => o.name.en.startsWith("Ningbo Brightway"));
  st = await until(col, (x) => !!x.requests.find((r) => r.shipment === b && r.to === sup?.id)?.token);
  const sp = await page("supplier"); sp.link = st.requests.find((r) => r.shipment === b && r.to === sup?.id)?.token;
  // the seller, on both files and on neither in an account, gives what Sila verifies a supplier on from this file's
  // link: it changes this file alone, and Sila carries where the seller stands to its other file
  await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800); await t.acceptOrder(sp);
  ok(await t.giveChecklist(sp, `/request/?t=${sp.link}`, "Liang Wei", { registryNo: "91330212MA2H7Q8L4E", authority: "Ningbo Yinzhou Market Supervision Administration", issued: day(-120),
    signatory: "Liang Wei", title: "Export manager", iban: "6217 0050 0000 8120 4471", bank: "Bank of China, BKCHCNBJ92A" }), "the seller gives its registry extract, signatory and account from its link, signed");
  ok(await wait("kybCarried", "supplier"), "Sila carries where the seller stands to its other file");
  // ---- the importer asks its bank to amend the credit, and the bank declines, signed; asked again, the bank sends the
  // amendment and the seller accepts it, signed (amending is the bank's decision, binding once the beneficiary accepts:
  // UCP 600 Art. 10)
  const askAmendment = async (why) => {
    await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${b}#documents`); await col.waitForTimeout(1800);
    // (the documents others send are folded away under their group)
    for (const g of await col.getByRole("button", { name: /^(Waiting on others|Done)/ }).all()) { await g.click().catch(() => {}); await col.waitForTimeout(300); }
    const go = col.getByRole("button", { name: /^Ask for an amendment$/ });
    if (!(await go.count())) return ok(false, `"Ask for an amendment" isn't offered: ${(await main(col)).split("\n").slice(0, 30).join(" / ")}`);
    await go.first().click(); await col.waitForTimeout(300);
    await col.getByRole("dialog").locator("textarea").fill(why);
    await col.getByRole("dialog").getByRole("button").last().click(); await col.waitForTimeout(400);
    // (the applicant's instruction to its bank: signed, audit t4-11)
    await signHere(col, PW.colleague, /^Sign and send to the bank$/);
    return true;
  };
  if (await askAmendment("Extend the latest shipment date by 15 days")) {
    await bk2.goto("about:blank"); await bk2.goto(`${B}/request/?t=${bk2.link}`); await bk2.waitForTimeout(1800);
    const decline = bk2.getByRole("button", { name: /^Decline the amendment$/ });
    if (ok(await decline.count() > 0, "the bank reads the amendment the importer asks, and may decline it")) {
      await decline.first().click(); await bk2.waitForTimeout(300);
      await bk2.fill("#da-ref", "BB-AMD-26-0031"); await bk2.fill("#da-why", "The credit line does not allow a later shipment date");
      await bk2.getByRole("dialog").getByRole("button").last().click(); await bk2.waitForTimeout(400);
      await signHere(bk2, "Hamad Al-Ghanim", /^Sign and send$/);
      ok(await wait("declineAmendment", "bank"), "the bank declines the amendment, with its reference and reason, signed");
    }
  }
  if (await askAmendment("Extend the latest shipment date by 10 days")) {
    await bk2.goto("about:blank"); await bk2.goto(`${B}/request/?t=${bk2.link}`); await bk2.waitForTimeout(1800);
    const amend = bk2.locator("li").filter({ hasText: "Letter of credit" }).getByRole("button", { name: /^(Send an amendment|Upload|Send a correction|Fix|Replace)$/ });
    if (ok(await amend.count() > 0, `the bank may send the amendment asked (${(await main(bk2)).split("\n").slice(0, 30).join(" / ")})`)) {
      await amend.first().click(); await bk2.waitForTimeout(500);
      await bk2.locator("input[type=file]").first().setInputFiles(t.file("Letter of credit.pdf")); await bk2.waitForTimeout(1500);
      if (await bk2.locator("#e-amendment").count()) await bk2.fill("#e-amendment", "1");
      await bk2.fill("#e-latestShipment", day(50));
      ok(await t.send(bk2, "Hamad Al-Ghanim", "the amendment"), "the bank sends amendment 1 to the credit, signed");
      await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
      const accept = sp.getByRole("button", { name: /^Accept$/ });
      if (ok(await accept.count() > 0, "the seller reads the amendment on its link, to accept or reject")) {
        await accept.first().click(); await sp.waitForTimeout(400);
        await signHere(sp, "Liang Wei", /^Sign and send$/);
        ok(await wait("answerAmendment", "supplier"), "the seller accepts the amendment, signed");
      }
    }
  }
  await col.goto(`${B}/trade/shipment/?id=${b}`); await col.waitForTimeout(1800);
  await col.getByRole("button", { name: "Close this file" }).click(); await col.waitForTimeout(400);
  await col.selectOption("#cx-reason", "other");
  await col.fill("#cx-why", "The order is cancelled by agreement with the seller");
  await col.getByRole("dialog").getByRole("button").last().click(); await col.waitForTimeout(800);
  ok(await wait("cancelShipment", "importer"), "the importer cancels the file, asking its bank to cancel the credit");
  const signed = async (p, button, signer, act, party) => {
    await p.goto(`${B}/request/?t=${p.link}`); await p.waitForTimeout(1800);
    if (await p.locator("#cc-ref").count()) await p.fill("#cc-ref", "BB-CX-26-0091");
    const go = p.getByRole("button", { name: button });
    if (!(await go.count())) { ok(false, `"${button}" isn't offered: ${(await main(p)).split("\n").slice(0, 25).join(" / ")}`); return false; }
    await go.first().click(); await p.waitForTimeout(400);
    await signHere(p, signer, /^Sign and send$/);
    return wait(act, party);
  };
  ok(await signed(bk2, "Send the cancellation", "Hamad Al-Ghanim", "sendCreditCancel", "bank"), "the bank sends the cancellation to the seller");
  ok(await signed(sp, "Agree to cancel", "Liang Wei", "answerCreditCancel", "supplier"), "the seller agrees to the credit's cancellation");
  ok(await signed(bk2, "Record it cancelled", "Hamad Al-Ghanim", "recordCreditCancel", "bank"), "and the bank records the credit cancelled, with its reference");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
