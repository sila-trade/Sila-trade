// FD audit 4: a file's record as one PDF, per party, against what each sees of the file (not part of any suite).
const path = require("path"), fs = require("fs"), { execFileSync } = require("child_process");
const lib = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const SHOTS = "/home/user/audit4/docs/audit/4/shots/FD", OUTD = "/home/user/audit4/docs/audit/4/repro/FD/out";
const PW = "sila-dev-password-2026";
const FILES = ["SF-26-0412", "SF-26-0418", "SF-26-0377", "SF-26-0361"];
const PEOPLE = [["importer", "fatima@gulfhorizon.example.com", /\/trade\//], ["broker", "khalid@almirqab.example.com", /\/broker\//], ["forwarder", "bader@alwafra.example.com", /\/(trade|carrier|forwarder)\//],
  ["customs", "f.alrashidi@customs.example.com", /\/customs\//], ["sila", "mariam@sila.example.com", /\/admin\//]];
(async () => {
  fs.mkdirSync(OUTD, { recursive: true });
  const t = await lib.start(); const { B, ok } = t;
  for (const [who, email, home] of PEOPLE) {
    const p = await t.page(who);
    try { await t.signIn(p, email, PW, home); } catch (e) { ok(false, `${who}: sign-in (${p.url()})`); continue; }
    const st = await t.state(p);
    for (const id of FILES) {
      const s = st.shipments.find((x) => x.id === id);
      const r = await p.request.get(`${B}/api/files/${id}/record`);
      if (!s) { ok(r.status() === 404, `${who} ${id}: not its file, the record refused (${r.status()})`); continue; }
      if (r.status() !== 200) { ok(false, `${who} ${id}: its file, the record not given (${r.status()})`); continue; }
      const f = path.join(OUTD, `${id}-${who}.pdf`); fs.writeFileSync(f, await r.body());
      const text = execFileSync("pdftotext", ["-layout", f, "-"]).toString();
      // what the person's own screen holds of the file
      const docs = s.docs.map((d) => st.docs[d]).filter(Boolean);
      const missingNumbers = docs.filter((d) => d.number && !text.includes(d.number) && !s.docs.some((o) => st.docs[o]?.supersedes === d.id)).map((d) => `${d.type} ${d.number}`);
      const steps = s.events.length, stepsWithheld = s.events.filter((e) => e.withheld).length;
      const checks = (s.checks ?? []).length;
      const checkWords = (s.checks ?? []).filter((c) => text.includes((c.label?.en ?? c.title?.en ?? "").slice(0, 25))).length;
      console.log(`${who} ${id}: ${docs.length} docs on screen, missing in PDF: ${missingNumbers.join("; ") || "none"}; steps ${steps} (${stepsWithheld} withheld); checks on file ${checks}, named in PDF ${checkWords}; declaration in PDF: ${/declaration/i.test(text)}`);
      ok(missingNumbers.length === 0, `${who} ${id}: every current document the screen shows is in the record`);
    }
    if (who === "importer") {
      await p.goto(`${B}/trade/shipment/?id=SF-26-0412`); await p.waitForTimeout(2500);
      await p.screenshot({ path: path.join(SHOTS, "record-1-header-en.png") });
      for (const [lang, phone] of [["ar", false], ["en", true], ["ar", true]]) {
        const q = await t.page(`imp-${lang}-${phone}`, { lang, ...(phone ? { viewport: { width: 390, height: 844 } } : {}) });
        await t.signIn(q, email, PW, home);
        await q.goto(`${B}/trade/shipment/?id=SF-26-0412`); await q.waitForTimeout(2500);
        const label = lang === "ar" ? "سجل الملف (PDF)" : "Record (PDF)";
        const btn = q.getByRole("button", { name: label });
        const seen = await btn.count() ? await btn.first().isVisible() : false;
        const over = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        let got = null;
        if (seen) { const [dl] = await Promise.all([q.waitForEvent("download", { timeout: 15000 }).catch(() => null), btn.first().click()]); got = dl ? await dl.suggestedFilename() : null; }
        ok(seen && !!got && over <= 1, `record button ${lang}${phone ? " phone" : ""}: shown ${seen}, downloads ${got}, sideways ${over}px`);
        await q.screenshot({ path: path.join(SHOTS, `record-2-header-${lang}${phone ? "-phone" : ""}.png`) });
      }
    }
  }
  console.log(t.out.join("\n")); console.log("page errors:", t.errs.join(" | ") || "none");
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
