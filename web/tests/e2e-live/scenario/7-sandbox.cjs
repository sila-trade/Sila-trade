// Stage 7, what the scenario covered and the sandbox the owner works in: every command in the rules core, against the
// commands the scenario's people actually ran (the server's command log); then Sila's admin in the sandbox (ADR 0017)
// opens a person's seat in every company and body, sees their workspace with the bar saying whose it is, and reads
// the mail Sila sent. A few screens in Arabic on a phone, as their users see them.
const fs = require("fs");
const path = require("path");
const { stage } = require("./kit.cjs");
const C = require("./cast.cjs");

stage("sandbox", async (k) => {
  const { ok, ctx, go, shot, seen, main, DIR } = k;
  const adm = k.admin;

  // ---------------------------------------------------------------- coverage: every command, run or not
  const src = fs.readFileSync(path.resolve(__dirname, "../../../src/lib/sila/actions.ts"), "utf8");
  const all = src.match(/export const COMMANDS = \{([\s\S]*?)\} as const/)[1].split(",").map((x) => x.trim()).filter(Boolean);
  const { Client } = require(path.resolve(__dirname, "../../../../server/node_modules/pg"));
  const db = new Client({ connectionString: process.env.SCENARIO_DB });
  await db.connect();
  const ran = new Map((await db.query("select name, count(*)::int as n, sum(case when status = 'changed' then 1 else 0 end)::int as changed from commands group by name")).rows.map((r) => [r.name, r]));
  await db.end();
  const covered = all.filter((c) => ran.get(c)?.changed > 0), missing = all.filter((c) => !(ran.get(c)?.changed > 0));
  // what can't happen in this run, and why; anything else not run is a gap in the scenario
  const OUTSIDE = {
    resolveReview: "the reader is off here (no model key): no field read with low confidence for its sender to confirm",
    requestItems: "a reminder waits a day after the request; the whole run happens in one day",
    publishRules: "runs when the server starts on a new release of the rules; this database started with the current ones",
    renewPaper: "the live product renews a paper through addPaper, which replaces the one on record (Al-Sanabel's renewed import licence went in that way)",
    recordBrief: "Sila makes each post's brief at the start of a month for the month just ended; the whole run happens in one day (the server's tests make one: brief.test.ts)",
    registryChanged: "the run's suppliers are imaginary, with no LEI at the Global LEI register for the registry watch to read again (the server's tests raise one against a stand-in register)",
  };
  fs.writeFileSync(path.join(DIR, "coverage.json"), JSON.stringify({ commands: all.length, covered, missing, outside: OUTSIDE, counts: Object.fromEntries([...ran].map(([kk, v]) => [kk, v])) }, null, 2));
  const gaps = missing.filter((c) => !OUTSIDE[c]);
  ok(!gaps.length, `the scenario ran ${covered.length} of the rules core's ${all.length} commands through the screens; ${missing.length - gaps.length} can't happen in this run (${missing.filter((c) => OUTSIDE[c]).join(", ")})${gaps.length ? `; not run: ${gaps.join(", ")}` : ""}`);

  // ---------------------------------------------------------------- the record: every file the run left, held to the procedure
  // (the rules core's outOfOrder, through the server's check-order command, against the run's own database)
  {
    const { spawnSync } = require("child_process");
    const r = spawnSync("npm", ["run", "--silent", "check-order"], { cwd: path.resolve(__dirname, "../../../../server"), env: { ...process.env, DATABASE_URL: process.env.SCENARIO_DB }, encoding: "utf8" });
    // its summary line, from what it prints (Node's own notices go to stderr)
    const said = (r.stdout ?? "").trim().split("\n"), summary = said.find((l) => /checked against the procedure/.test(l)) ?? (r.stderr ?? "").trim().split("\n").pop();
    ok(r.status === 0 && /nothing out of order/.test(summary ?? ""), `every step the run left on record is in the procedure's order: ${summary}${said.filter((l) => /^OUT OF ORDER/.test(l)).slice(0, 3).map((l) => ` / ${l}`).join("")}`);
  }

  // ---------------------------------------------------------------- the sandbox: every party, opened by Sila's admin
  await go(adm, "/workspaces/", 1500);
  ok(/Workflow simulation: open any party's seat/.test(await main(adm)), "Sila's admin sees the workflow simulation from the workspace chooser");
  await go(adm, "/sandbox/", 2000);
  await shot(adm, "sandbox-parties");
  const r = await adm.request.get(`${k.B}/api/sandbox/parties`);
  const orgs = r.ok() ? (await r.json()).orgs : [];
  ok(orgs.length > 10, `the sandbox lists ${orgs.length} companies and bodies with their people`);
  const seats = [];
  for (const o of orgs) {
    if (o.kind === "operator") continue;
    const person = o.people.find((p) => p.account);
    if (person) seats.push({ o, person });
  }
  for (const { o, person } of seats) {
    await go(adm, "/sandbox/", 1500);
    const btn = adm.locator("li").filter({ hasText: person.name.en }).getByRole("button", { name: /^Open/ });
    if (!(await btn.count())) { ok(false, `no way to open ${person.name.en} at ${o.name.en}: ${await seen(adm, 20)}`); continue; }
    await btn.first().click();
    await adm.waitForURL(/\/(trade|broker|customs|agency)\//, { timeout: 15000 }).catch(() => {}); await adm.waitForTimeout(2200);
    const text = await adm.locator("body").innerText();
    ok(text.includes(`Workflow simulation · working as`) && text.includes(person.name.en), `Sila's admin opens ${person.name.en}'s seat at ${o.short.en}: their workspace, with the bar saying whose it is`);
    await shot(adm, `sandbox-as-${o.short.en.replace(/\W+/g, "-")}`);
  }
  // back to Sila's own seat
  await go(adm, "/sandbox/", 1500);
  const back = adm.getByRole("button", { name: "Back to Sila admin" });
  if (await back.count()) { await back.first().click(); await adm.waitForURL(/\/admin\//, { timeout: 15000 }).catch(() => {}); await adm.waitForTimeout(1500); }
  ok(/\/admin\//.test(adm.url()), "and back to Sila's admin");
  await go(adm, "/sandbox/", 1500);
  await adm.getByRole("tab", { name: /Mail Sila sent/ }).click(); await adm.waitForTimeout(800);
  await shot(adm, "sandbox-mail");
  ok(/Confirm your e-mail address|added you to|Open in Sila/.test(await main(adm)), "the sandbox's mailbox holds every e-mail Sila sent, with its links");
  await go(adm, "/admin/audit/", 1800);
  ok(/opened by Layla Al-Sabah \(Sila\) in the sandbox|Opened .* seat .* in the sandbox/.test(await main(adm)), "the audit log shows each seat the admin opened");
  await shot(adm, "sila-audit");

  // ---------------------------------------------------------------- a file's history, checked in the importer's browser
  // the steps recomputed, the ledger's events for the file linked, each batch's Merkle proof, the newest anchor asked
  // of the chain itself
  if (ctx.rice?.id) {
    const imp = await k.as(C.SANABEL.colleague.email, /\/trade\//);
    await go(imp, `/trade/shipment/?id=${ctx.rice.id}#history`, 2200);
    await imp.getByRole("button", { name: "Check the history" }).click();
    await imp.getByText(/Nothing changed or removed|could not be checked/).first().waitFor({ timeout: 60_000 }).catch(() => {});
    const said = await main(imp);
    const answer = said.match(/Nothing changed or removed[^\n]*\n[^\n]*/)?.[0] ?? said.match(/could not be checked[^\n]*/)?.[0] ?? "no answer";
    ok(/Nothing changed or removed: \d+ steps recomputed in this browser/.test(answer) && /\d+ recorded events link up; [1-9]\d* of them anchored on the public chain/.test(answer)
      && /The chain itself confirms the newest anchor/.test(answer) && !/Awaiting next anchor/.test(said),
      `the importer checks the rice file's history in the browser (what is anchored said once, not step by step): ${answer.replace(/\n/g, " ")}`);
    await shot(imp, "importer-rice-history-checked");
  }

  // ---------------------------------------------------------------- in Arabic, on a phone
  const phone = { viewport: { width: 390, height: 844 }, lang: "ar" };
  const ar = await k.as(C.SANABEL.colleague.email, /\/trade\//, phone);
  if (ctx.rice?.id) { await go(ar, `/trade/shipment/?id=${ctx.rice.id}`, 2200); await shot(ar, "ar-phone-importer-rice"); ok(await ar.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "the importer's file in Arabic on a phone, no sideways scroll"); }
  const cus = await k.as(C.CUSTOMS.shuwaikhOfficer.email, /\/customs\//, phone);
  if (ctx.desks?.id) { await go(cus, `/customs/pack/?id=${ctx.desks.id}`, 2200); await shot(cus, "ar-phone-customs-desks"); ok(await cus.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "customs' file in Arabic on a phone, no sideways scroll"); }
});
