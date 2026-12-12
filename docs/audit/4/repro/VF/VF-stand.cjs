// Audit 4, VF: the verifier's own walk on a stand (default PS's, http://localhost:8107, the demo scenario freshly reset),
// for FD-05, FD-08/PS-07, FD-11, PS-02, PS-03, PS-08, PS-10, PS-11. Each line: the card, what was seen.
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/VF/VF-stand.cjs
// PS-02 needs, before and after: psql sila_stand_ps "insert into outbox(kind,ref,payload,status,attempts) values ('mail','ML-01','{}','failed',8)" / delete it.
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const fs = require("fs"), { execFileSync } = require("child_process");
const PW = "sila-dev-password-2026", OUT = "/home/user/audit4/docs/audit/4/repro/VF/out";
const step = (n) => !process.env.ONLY || new RegExp(process.env.ONLY, "i").test(n);
const say = (...a) => console.log(a.join(" "));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const t = await L.start(); const { B, browser } = t;
  const page = async (k, email, home, opts = {}) => { const p = await t.page(k, opts); p.bad = []; p.on("response", (r) => { if (r.url().includes("/api/") && r.status() >= 400) p.bad.push(`${r.status()} ${r.url().replace(B, "").slice(0, 60)}`); }); await t.signIn(p, email, PW, home); return p; };
  const pdfText = (buf, name) => { const f = `${OUT}/${name}`; fs.writeFileSync(f, buf); return execFileSync("pdftotext", ["-layout", f, "-"]).toString(); };

  if (step("record|FD-05|FD-11|PS-02|FD-08")) {
    const p = await page("fatima", "fatima@gulfhorizon.example.com", /\/trade\//);
    const st = await t.state(p);
    if (step("record|FD-05|FD-11")) for (const id of ["SF-26-0412", "SF-26-0377"]) {
      const s = st.shipments.find((x) => x.id === id);
      const r = await p.request.get(`${B}/api/files/${id}/record`);
      const text = pdfText(await r.body(), `${id}-importer.pdf`);
      const checks = s.checks ?? [];
      const named = checks.filter((c) => { const l = (c.label?.en ?? "").slice(0, 25); return l && text.includes(l); });
      say(`FD-05 ${id}: record ${r.status()}; ${checks.length} checks in the importer's state (${checks.slice(0, 3).map((c) => `"${c.label?.en}" ${c.state}`).join("; ")}...); named in the PDF: ${named.length}; headings: ${text.match(/^\s*(Parties|Documents|Every step, in order|Checks?)\b.*$/gm)?.map((x) => x.trim().slice(0, 40)).join(" / ")}`);
      say(`FD-11 ${id}: Arabic lines with a Latin month: ${(text.match(/.*[؀-ۿ].*\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}.*/g) ?? []).map((x) => x.trim().slice(-60)).join(" || ")}`);
    }
    if (step("PS-02")) { const r = st.requests.find((x) => x.id === "REQ-0412"); say(`PS-02 REQ-0412 to ${r?.to}: sent ${r?.sent}, mailNotSent ${JSON.stringify(r?.mailNotSent)}`); }
    if (step("FD-08")) {
      await p.goto(`${B}/trade/shipment/?id=SF-26-0412`); await p.waitForTimeout(3000);
      await p.route("**/api/files/*/record", (route) => route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "server_error" }) }));
      const before = await p.locator("body").innerText();
      const btn = p.getByRole("button", { name: "Record (PDF)" }).first();
      await btn.click(); await p.waitForTimeout(3000);
      const after = await p.locator("body").innerText();
      const added = after.split("\n").filter((l) => l.trim() && !before.includes(l)).slice(0, 5);
      say(`FD-08/PS-07: record answered 500; lines new on the page after the click: ${added.length ? added.join(" / ") : "none"}`);
      await p.screenshot({ path: `${OUT}/FD-08-after-500.png` });
    }
  }
  if (step("PS-03")) {
    const before = execFileSync("psql", ["-h", "127.0.0.1", "-U", "sila", "-d", "sila_stand_ps", "-Atc", "select count(*) from audit"], { env: { ...process.env, PGPASSWORD: "sila" } }).toString().trim();
    for (const [k, email] of [["mariam", "mariam@sila.example.com"], ["omar", "omar@sila.example.com"]]) {
      const p = await page(k, email, /\/admin\//);
      for (const id of ["SF-26-0412", "SF-26-0415"]) { const r = await p.request.get(`${B}/api/files/${id}/record`); say(`PS-03 ${k} GET record ${id}: ${r.status()} ${r.headers()["content-type"]}`); }
    }
    const after = execFileSync("psql", ["-h", "127.0.0.1", "-U", "sila", "-d", "sila_stand_ps", "-Atc", "select count(*) from audit"], { env: { ...process.env, PGPASSWORD: "sila" } }).toString().trim();
    say(`PS-03 audit rows before ${before}, after ${after} (sign-ins may add rows too)`);
    const last = execFileSync("psql", ["-h", "127.0.0.1", "-U", "sila", "-d", "sila_stand_ps", "-Atc", `select data->'what'->>'en' from audit order by id desc limit ${Math.max(0, after - before) + 0}`], { env: { ...process.env, PGPASSWORD: "sila" } }).toString().trim();
    say(`PS-03 audit rows added: ${last.split("\n").join(" | ") || "none"}`);
  }
  if (step("PS-08")) {
    const p = await page("omar2", "omar@sila.example.com", /\/admin\//);
    p.bad = [];
    await p.goto(`${B}/admin/analytics/`); await p.waitForTimeout(4000);
    say(`PS-08 omar /admin/analytics: main text "${(await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200)}"; failed calls ${p.bad.join(", ")}`);
    p.bad = [];
    await p.goto(`${B}/admin/`); await p.waitForTimeout(4000);
    say(`PS-08 omar /admin/: failed calls ${p.bad.join(", ") || "none"}`);
  }
  if (step("PS-10")) for (const path of ["/request/", "/request/bank-set/", "/request/bl/", "/verify-email/"]) {
    const p = await t.page(`anon${path}`);
    await p.goto(`${B}${path}`); await p.waitForTimeout(12000);
    say(`PS-10 ${path} without its token, after 12 s: "${(await p.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 120)}"`);
  }
  if (step("PS-11")) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    await t.signIn(p, "fatima@gulfhorizon.example.com", PW, /\/trade\//);
    await p.goto(`${B}/trade/shipment/?id=SF-26-0412`); await p.waitForTimeout(3500);
    const coarse = await p.evaluate(() => matchMedia("(pointer: coarse)").matches);
    const small = await p.evaluate(() => [...document.querySelectorAll("main button, header button")].filter((e) => e.getClientRects().length && !e.disabled)
      .map((e) => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), t: (e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30) }; }).filter((x) => x.h < 44));
    say(`PS-11 touch phone, pointer coarse ${coarse}: ${small.length} buttons under 44 px: ${small.slice(0, 12).map((x) => `${x.t} ${x.h}px`).join("; ")}`);
  }
  await browser.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
