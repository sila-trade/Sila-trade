// Stage 7a, what the matrix's goods need before their files open: Sila's admin adds the agencies they bring in beyond
// PAFN and PAI (PAAF, the Ministry of Health, the Environment Public Authority, CITRA), each with an officer who
// accepts the invitation; an agricultural and livestock trader and a medical supplies company register, upload their
// papers and are verified; each appoints the brokerage, which accepts.
const { stage } = require("./kit.cjs");
const { onboard } = require("./onboard.cjs");
const C = require("./cast.cjs");
const M = require("./cast-matrix.cjs");

stage("matrix-setup", async (k) => {
  const { ok, ctx, until, go, main, seen } = k;
  const { accept, addPerson, register, papers, verify, appoint } = onboard(k);
  const adm = k.admin;

  // ---------------------------------------------------------------- the agencies, each with one officer
  for (const a of Object.values(M.AGENCIES)) {
    await go(adm, "/admin/organisations/", 1500);
    const has = (st) => Object.values(st.orgs).some((o) => o.kind === "agency" && o.email === a.contact);
    if (!has(await k.state(adm))) {
      const add = adm.getByRole("button", { name: "Add a government agency" });
      if (!(await add.count())) { ok(false, `Sila's admin can't add ${a.org}: ${await seen(adm)}`); continue; }
      await add.click(); await adm.waitForTimeout(300);
      await adm.selectOption("#b-body", a.body); await adm.fill("#b-email", a.contact);
      await adm.getByRole("dialog").getByRole("button", { name: /^Add$/ }).click(); await adm.waitForTimeout(1200);
    }
    const st = await until(adm, has);
    ok(has(st), `Sila's admin adds ${a.org} as a government agency`);
    await addPerson(a.org, a);
    ok(!!(await accept(a.email, /\/agency\//)), `${a.name} of ${a.org} accepts the invitation and opens the agency's desk`);
  }

  // ---------------------------------------------------------------- two importers register, are verified, and appoint the brokerage
  for (const co of [M.RIMAL, M.SHIFA]) {
    const p = await register(co);
    await papers(p, co, "/trade");
    await verify(co.name);
    const v = await until(adm, (st) => Object.values(st.orgs).some((o) => o.name.en === co.name && o.verified === "verified"));
    ok(Object.values(v.orgs).some((o) => o.name.en === co.name && o.verified === "verified"), `Sila verifies ${co.name}`);
    await appoint(p, co.name);
  }
  const brk = await k.as(C.BROKER.personEmail, /\/broker\//);
  await go(brk, "/broker/requests/", 1500);
  for (let i = 0; i < 2 && await brk.getByRole("button", { name: /^Accept$/ }).count(); i++) { await brk.getByRole("button", { name: /^Accept$/ }).first().click(); await brk.waitForTimeout(1200); }
  const acc = await until(brk, (s) => [M.RIMAL, M.SHIFA].every((co) => s.mandates.some((m) => s.orgs[m.importer]?.name.en === co.name && m.state === "active")));
  ok([M.RIMAL, M.SHIFA].every((co) => acc.mandates.some((m) => acc.orgs[m.importer]?.name.en === co.name && m.state === "active")), `the brokerage accepts both appointments: ${await main(brk).then((t) => t.split("\n").slice(0, 3).join(" / "))}`);
  const fin = await k.state(adm);
  ctx.orgs = { ...(ctx.orgs ?? {}), rimal: Object.values(fin.orgs).find((o) => o.name.en === M.RIMAL.name)?.id, shifa: Object.values(fin.orgs).find((o) => o.name.en === M.SHIFA.name)?.id };
});
