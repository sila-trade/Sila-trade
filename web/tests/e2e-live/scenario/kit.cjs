// The scenario's harness, on top of the live runs' helpers (../lib.cjs): one password for every account in it (given
// as SCENARIO_PW, never written down), what each stage leaves for the next (ids, links) kept in out/scenario/ctx.json,
// the mail Sila sent read the way the sandbox shows it, screenshots numbered in the order they were taken, and the
// documents printed as their issuers would print them (docs.cjs).
const fs = require("fs");
const path = require("path");
const { start } = require("../lib.cjs");
const { printPdf } = require("./docs.cjs");

const PW = process.env.SCENARIO_PW;
if (!PW) { console.log("ERROR set SCENARIO_PW: the password every account in the scenario signs in with"); process.exit(1); }
const DIR = path.resolve(__dirname, "../out/scenario");
const CTX = path.join(DIR, "ctx.json");
fs.mkdirSync(path.join(DIR, "shots"), { recursive: true });
fs.mkdirSync(path.join(DIR, "docs"), { recursive: true });

const load = () => (fs.existsSync(CTX) ? JSON.parse(fs.readFileSync(CTX, "utf8")) : {});
const save = (ctx) => fs.writeFileSync(CTX, JSON.stringify(ctx, null, 2));

/** a calendar day in Kuwait, n days from today */
const day = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(Date.now() + n * 864e5));

async function stage(name, run) {
  const t = await start();
  const ctx = load();
  let shots = fs.readdirSync(path.join(DIR, "shots")).length;
  const { B, ok, page, main } = t;
  const k = {
    ...t, PW, ctx, day, DIR,
    save: () => save(ctx),
    /** a screenshot, numbered across the whole scenario */
    shot: async (p, label) => { shots++; await p.screenshot({ path: path.join(DIR, "shots", `${String(shots).padStart(3, "0")}-${label.replace(/[^\w-]+/g, "-")}.png`), fullPage: true }); },
    /** a document printed to PDF, ready to upload */
    pdf: async (file, spec) => printPdf(t.browser, spec, path.join(DIR, "docs", file)),
    /** sign in as someone in the scenario (an e-mail address, or the staff username) */
    as: async (who, home, opts) => { const p = await page(who, opts); await t.signIn(p, who, PW, home); return p; },
    /** the newest e-mail Sila sent an address (and its first link), as the sandbox's mailbox shows it to Sila's admin */
    mail: async (to, subject) => {
      for (let i = 0; i < 30; i++) {
        const r = await k.admin.request.get(`${B}/api/sandbox/mail`);
        const m = r.ok() ? (await r.json()).mails.find((x) => x.to.toLowerCase() === to.toLowerCase() && (!subject || subject.test(x.subject))) : undefined;
        if (m) return { ...m, link: m.links[0] ? t.local(m.links[0]) : undefined };
        await new Promise((res) => setTimeout(res, 700));
      }
      return undefined;
    },
    /** go to a page fresh (a client-side route keeps the last state otherwise) */
    go: async (p, url, wait = 1800) => { await p.goto("about:blank"); await p.goto(url.startsWith("http") ? url : `${B}${url}`); await p.waitForTimeout(wait); },
    /** the first lines of the page, for a failure's message */
    seen: async (p, n = 30) => (await main(p).catch(() => "")).split("\n").filter(Boolean).slice(0, n).join(" / "),
  };
  // Sila's admin, for the mailbox (and whatever the stage needs from Sila)
  if (name !== "parties" || ctx.adminReady) k.admin = await k.as("admin", /\/admin\/$/);
  try {
    await run(k);
  } catch (e) {
    ok(false, `stopped: ${e.message.split("\n")[0]}`);
  }
  save(ctx);
  fs.writeFileSync(path.join(DIR, `result-${name}.txt`), t.out.join("\n") + "\n");
  await t.finish();
}

module.exports = { stage, PW, day, DIR };
