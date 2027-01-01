import { changeOf } from "./http/refresh";
import { agencyDesksFrom, loadConfig } from "./config";
import { buildApp } from "./app";
import { connect } from "./db/client";
import { migrate } from "./db/migrate";
import { installServerEnv, loadTariffFile, tariffPath } from "./core/env";
import { setEnv } from "@core/env";
import { Bus } from "./http/bus";
import { dcsaFrom, interopOn } from "./dcsa/pint";
import { drainTransfers } from "./dcsa/worker";
import { drainReads, readerFrom } from "./reader/reader";
import { refreshLists, releaseIndex, screenDue, screeningFrom } from "./screening/screening";
import { benchmarksFrom, refreshBenchmarks } from "./reference/comtrade";
import { importTariff } from "./reference/tariff";
import { fxFrom, installRates, refreshRates } from "./reference/fx";
import { installCountryRisk, refreshCountryRisk, riskFrom } from "./reference/country-risk";
import { publishRules } from "./reference/rules";
import { publishHolidays } from "./reference/holidays";
import { drainOutbox, sweepMail } from "./mail/outbox";
import { sweepRetention } from "./ops/retention";
import { adoptUnrecorded, checkLedgerDaily } from "./ops/ledger-check";
import { sweepRateLimits } from "./auth/ratelimit";
import { sweepSessions } from "./auth/sessions";
import { sweepUnconfirmed } from "./ops/unconfirmed";
import { sweepSignatures } from "./auth/signing";
import { rewrapFiles, sealOldFiles, sweepBlobs, useFilesKey } from "./core/blobs";
import { resealTokens, sealOldTokens, useRowSecret } from "./core/sealed";
import { resealYearKeys } from "./auth/yearly";
import { keysHold, keysMessage } from "./ops/keys";
import { relockGmail } from "./mail/gmail";
import { anchoringFrom, anchorPending } from "./ledger/anchor";
import { chainFrom, chainRound, recordRound, recordsFrom } from "./chain/chain";
import { buildBatch } from "./ledger/batch";
import { ensureOwner } from "./ops/owner";
import { ensureGenesis } from "./ledger/genesis";
import { checkSources, regulationFrom, waitingFor, watchingEvery } from "./regulation/watch";
import { diligenceDue, diligenceFrom } from "./diligence/diligence";
import { execute, systemCaller } from "./core/execute";
import { endedSignIns } from "./core/hooks";
import { makeBriefs } from "./ops/briefs";
import { remindInPages, roundDay } from "./ops/round";
import { movePapersToAccounts, recheckOpenFiles, retariffOpenFiles } from "./ops/papers";
import { drainPage } from "./ops/pages";
import { drainJobs, type Lane } from "./ops/jobs";
import { heavyWork, packagesAheadOn } from "./ops/heavy";
import { fillAgenciesLive, fillAgencyDesks } from "./ops/columns";
import { sandboxOn } from "./auth/sandbox";
import { sealFrom } from "./pdf/seal";
import { awake, restAfter, wakeFor, windowOpens } from "./ops/idle";
import { alertOps, alertServices } from "./ops/alerts";
import type { Jobs } from "./ops/status";
import { homeClock } from "../../web/src/lib/format";
import { PERIODS } from "@core/periods";
import { gateway, usePayments } from "./pay/setup";
import { recheckPayments } from "./pay/record";

// Start: check the configuration, install the rules' server environment and Kuwait's tariff, connect and migrate,
// then serve (ROLE=web), work the outbox (ROLE=worker), or both (ROLE=all, the default).

const config = loadConfig();
installServerEnv();
// a sandbox lists Sila's test bank beside the licensed ones (core/banks.ts)
if (sandboxOn(config)) setEnv({ sandbox: true });
// no eBLs in Sila until its rulebook is in force, where the deployment says so
if (config.EBL === "off") setEnv({ ebl: false });
if (config.HELP === "off") setEnv({ help: false });
// what importers pay per file, through the payment gateway, where the deployment charges (pay/setup.ts)
usePayments(config);
// the agencies' desks in preview, where the deployment says so (Test): nothing they do reaches the trade
if (config.AGENCY_PREVIEW === "on" || (config.AGENCY_PREVIEW === "sandbox" && sandboxOn(config))) setEnv({ agencyPreview: true });
// (each agency desk's own setting: audit R8)
if (config.AGENCY_DESKS) setEnv({ agencyDesks: agencyDesksFrom(config.AGENCY_DESKS) });
loadTariffFile(tariffPath(config.TARIFF_FILE));
useFilesKey(config);
useRowSecret(config.APP_SECRET, config.APP_SECRET_PREVIOUS);
const { db, pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, config.DB_POOL);
if (process.env.MIGRATE_ON_START !== "false") await migrate(db, config.DB_DRIVER);
await ensureGenesis(pool);
// (once: what was written beside the rules before every such row had its event, recorded as found: ops/ledger-check.ts)
{ const n = await adoptUnrecorded(pool); if (n) console.log(`ledger: ${n} rows written beside the rules before now recorded as found`); }
// the keys Sila was given open what it keeps, before anything reads a row: a wrong secret is said once, plainly, and
// Sila stops without changing anything (ops/keys.ts, docs/build/MOVING-SERVERS.md)
{
  const k = await keysHold(pool);
  if (k.wrongKey) { console.error(keysMessage(k)); await close(); process.exit(78); }
  if (k.files.lost || k.links.lost) console.warn(`keys: ${k.files.lost} document${k.files.lost === 1 ? "" : "s"} and ${k.links.lost} request link${k.links.lost === 1 ? "" : "s"} (of those checked) open under no key Sila holds`);
  if (config.APP_SECRET_PREVIOUS && !k.links.previousOnly) console.log("keys: no request link checked still needs APP_SECRET_PREVIOUS (the start's moves below finish the rest)");
}
// Sila's owner: its first admin on a deployment from before there were permissions (ops/owner.ts)
{
  const named = await ensureOwner(pool);
  if (named) console.log(`owner: ${named}, Sila's first admin, now holds every permission and can't be removed`);
}
// the tariff the rules read is the active version in the reference tables too
const tariff = await importTariff(pool, tariffPath(config.TARIFF_FILE));
if (tariff.imported) console.log(`tariff version ${tariff.id} imported and active: ${tariff.lines} lines (${tariff.checksum.slice(0, 12)})`);
// and the exchange rates it converts with: the Central Bank of Kuwait's latest table, once fetched
await installRates(pool);
// and FATF's lists the due diligence weighs countries by, as last read
await installCountryRisk(pool);
// the document rules every checklist is built from, as this release carries them
{
  const r = await publishRules(pool);
  const n = r.added.length + r.changed.length + r.retired.length;
  if (n) console.log(`document rules ${r.release.slice(0, 12)} published: ${r.added.length} added, ${r.changed.length} updated, ${r.retired.length} retired`);
}
// and the holidays it carries, into Sila's calendar (which Sila's admin keeps between releases: audit 228 KTF-03)
{
  const h = await publishHolidays(pool);
  if (h.added.length + h.changed.length) console.log(`calendar: ${h.added.length} holidays added, ${h.changed.length} updated`);
}
// a new version of the tariff reaches the files not yet declared, under the rules just published: what their lines now
// call for is asked of whoever owes it, what they no longer do leaves them
// (queued: the worker takes them a page at a time once the server listens, ops/pages.ts)
if (tariff.imported) await retariffOpenFiles(pool, tariff.id);
// the company papers are the account's: files still being prepared that listed them as shipment documents lose them
{
  const n = await movePapersToAccounts(pool);
  if (n) console.log(`company papers moved off ${n} file${n === 1 ? "" : "s"} still being prepared`);
}
// each file's agencies still acting on it, on the files saved before it was written (ops/columns.ts)
{
  const n = await fillAgenciesLive(pool);
  if (n) console.log(`the agencies still acting on ${n} file${n === 1 ? "" : "s"} written`);
}
// the agency desks the files already shared reach, preview or acting (ops/columns.ts)
{
  const n = await fillAgencyDesks(pool);
  if (n) console.log(`the agency desks reached by ${n} file${n === 1 ? "" : "s"} written`);
}
// every live file's checks as this release's rules read them, once per release, a page at a time
await recheckOpenFiles(pool);

const bus = new Bus();
// eBLs between platforms (DCSA PINT), when interop is turned on and Sila has its platform code and signing key
const dcsa = await dcsaFrom(config, (c) => bus.publish(c));
// reading uploads into fields: Sila's own rules, or a model when one is configured (research/21)
const reader = readerFrom(config);
// sanctions screening, when it is on: the lists fetched daily, everyone screened against them
const screening = screeningFrom(config);
const diligence = diligenceFrom(config);
const app = await buildApp(config, pool, bus, dcsa, reader, screening, undefined, diligence);
const log = app.log;
// rest while nobody uses Sila, so a database that sleeps when idle can (ops/idle.ts)
restAfter(config.IDLE_AFTER_MINUTES);
// changes travel between the instances through Postgres, when there is more than one
if (config.BUS === "pg") await bus.overPostgres(pool, log);
let stopping = false;
// the e-mail being sent when Sila is told to stop: it finishes, and is recorded, before the database closes
let sending: Promise<void> = Promise.resolve();
// the worker's PDF thread, ended when Sila stops
let stopWorker: () => Promise<void> = async () => {};

if (config.ROLE !== "worker") await app.listen({ port: config.PORT, host: config.HOST });

if (config.ROLE !== "web") {
  // files kept before files were encrypted, encrypted now, a few at a time while Sila serves (core/blobs.ts)
  void (async () => {
    let n = 0, k;
    try { while (!stopping && (k = await sealOldFiles(pool, 20)) > 0) n += k; } catch (e) { log.error({ err: (e as Error).message }, "encrypting older files"); }
    if (n) log.info(`${n} older file${n === 1 ? "" : "s"} encrypted`);
    // files whose key is wrapped under an earlier files key (FILES_KEY set or changed), moved to the current one
    let w = 0;
    try { while (!stopping && (k = await rewrapFiles(pool, 200)) > 0) w += k; } catch (e) { log.error({ err: (e as Error).message }, "rewrapping files' keys"); }
    if (w) log.info(`${w} file key${w === 1 ? "" : "s"} moved to the current files key`);
    // and the links' tokens stored before they were sealed (core/sealed.ts)
    let t = 0;
    try { while (!stopping && (k = await sealOldTokens(pool, 200)) > 0) t += k; } catch (e) { log.error({ err: (e as Error).message }, "sealing older links"); }
    if (t) log.info(`${t} stored link${t === 1 ? "" : "s"} sealed`);
    // after a change of secret: what the previous one sealed, moved to the current one (APP_SECRET_PREVIOUS)
    if (config.APP_SECRET_PREVIOUS) {
      let r = 0;
      try { while (!stopping && (k = await resealTokens(pool, 200)) > 0) r += k; } catch (e) { log.error({ err: (e as Error).message }, "resealing links under the current secret"); }
      if (r) log.info(`${r} stored link${r === 1 ? "" : "s"} moved to the current secret`);
      // (and the year keys the command log and the signatures are sealed under: audit SC-01)
      let y = 0;
      try { while (!stopping && (k = await resealYearKeys(pool, 200)) > 0) y += k; } catch (e) { log.error({ err: (e as Error).message }, "resealing the year keys under the current secret"); }
      if (y) log.info(`${y} year key${y === 1 ? "" : "s"} moved to the current secret`);
      try { const g = await relockGmail(pool, config); if (g === "moved") log.info("the Gmail connection moved to the current secret"); if (g === "lost") log.warn("the Gmail connection opens under neither secret: connect Gmail again"); } catch (e) { log.error({ err: (e as Error).message }, "moving the Gmail connection"); }
      log.info("APP_SECRET_PREVIOUS: once the lines above say nothing is left to move, remove it (docs/build/MOVING-SERVERS.md)");
    }
  })();
  let running = false, again = false;
  const work = async () => {
    if (running) { again = true; return; }
    running = true;
    let finished = () => {};
    sending = new Promise((r) => { finished = r; });
    // (three at a time: each claims its own e-mail, so a provider's slow answer doesn't hold up a signing code behind it)
    const sender = async () => { while ((await drainOutbox(pool, config, log, 20, () => stopping)) > 0 && !stopping); };
    try { do { again = false; await Promise.all([sender(), sender(), sender()]); } while (again && !stopping); }
    catch (e) { log.error({ err: (e as Error).message }, "outbox"); }
    finally { running = false; finished(); }
  };
  // eBLs on their way to other platforms, beside the e-mail so a slow platform never holds up a message
  let moving = false, more = false;
  const transfers = async () => {
    if (!dcsa) return;
    if (moving) { more = true; return; }
    moving = true;
    try { do { more = false; while ((await drainTransfers(pool, dcsa, log)) > 0 && !stopping); } while (more && !stopping); }
    catch (e) { log.error({ err: (e as Error).message }, "eBL transfers"); }
    finally { moving = false; }
  };
  // the heavy work in lanes (ops/jobs.ts LANES): documents read, a company's at a time each, several companies at once,
  // their OCR a page at a time in turns between them (ops/turns.ts), and the PDFs made, one at a time on their thread;
  // a company's work waits only behind its own company's, and a document read never behind a PDF being made (audit run 2
  // t8-03: one company's 26-minute package held every other company's reads for 19 minutes). The OCR and the PDF thread
  // each hold one piece at a time, so the two together are what one page and one PDF take (audit t2-01)
  const READERS = 3;
  // documents stated from uploaded files, measured against what the reader reads (set aside when no reader is on)
  let reading = false;
  const reads = async () => {
    if (reading) return;
    reading = true;
    try { while ((await drainReads(pool, reader, log, 1)) > 0 && !stopping); }
    catch (e) { log.error({ err: (e as Error).message }, "reader"); }
    finally { reading = false; }
  };
  // what a request asked of the worker (ops/jobs.ts): the PDFs Sila joins or draws, a file read for a form, screening
  // and the regulation watcher read now; and each prepared declaration's filing package, made ahead (audit SC-08)
  const heavyJobs = heavyWork({ pool, config, publish: (c) => bus.publish(c), reader, screening, regulation: regulationFrom(config), log });
  stopWorker = heavyJobs.close;
  // each lane's runners: a runner takes a job of a company with none running, until none is left; a wake while they run
  // runs them again after
  const laneOf = (lane: Lane, runners: number) => {
    let on = false, again = false;
    const one = async () => { while (!stopping && (await drainJobs(pool, heavyJobs.run, log, 1, () => stopping, lane)) > 0); };
    return async () => {
      if (on) { again = true; return; }
      on = true;
      try { do { again = false; await Promise.all(Array.from({ length: runners }, one)); } while (again && !stopping); }
      catch (e) { log.error({ err: (e as Error).message, lane }, "jobs"); }
      finally { on = false; }
    };
  };
  const lanes = [laneOf("read", READERS), laneOf("make", 1)];
  const asked = async () => { await Promise.all(lanes.map((l) => l())); };
  if (config.PDF_AHEAD) packagesAheadOn(pool, bus, () => void asked(), log);
  // the sanctions lists when they are due, then whoever is due to be screened (new, renamed, or the lists changed)
  let screeningNow = false, screenAgain = false;
  const screen = async () => {
    if (!screening) return;
    if (screeningNow) { screenAgain = true; return; }
    screeningNow = true;
    try {
      do {
        screenAgain = false;
        await refreshLists(pool, screening, log, false, (c) => bus.publish(c));
        const r = await screenDue(pool, log, (c) => bus.publish(c));
        if (r.screened) log.info(r, "screening");
      } while (screenAgain && !stopping);
      releaseIndex();
    } catch (e) { log.error({ err: (e as Error).message }, "screening"); }
    finally { screeningNow = false; }
  };
  const screens = screening ? setInterval(() => { if (awake()) void screen(); }, 120_000) : undefined;
  // due diligence on every party (docs/adr/0021): those due (new, changed, or a month on), a few at a time, until none
  // is left; a wake while it runs runs it again after
  let diligent = false, diligenceAgain = false;
  const diligenceRun = async () => {
    if (!diligence) return;
    if (diligent) { diligenceAgain = true; return; }
    diligent = true;
    try {
      do {
        diligenceAgain = false;
        while (!stopping && (await diligenceDue(pool, diligence, log, (c) => bus.publish(c))).checked.length > 0);
      } while (diligenceAgain && !stopping);
    } catch (e) { log.error({ err: (e as Error).message }, "due diligence"); }
    finally { diligent = false; }
  };
  const diligences = diligence ? setInterval(() => { if (awake()) void diligenceRun(); }, 120_000) : undefined;
  // a company came into play or changed: screened and checked now, not at the next round (a burst of changes runs once)
  let checksSoon: ReturnType<typeof setTimeout> | null = null;
  bus.onChecks(() => {
    if (checksSoon) return;
    checksSoon = setTimeout(() => { checksSoon = null; void screen().then(() => diligenceRun()); }, 300);
  });
  // valuation benchmarks for the products and origins on files, a few at a time (Comtrade's public rate limit)
  const comtrade = config.BENCHMARKS === "on" ? benchmarksFrom(config.COMTRADE_BASE) : null;
  let valuing = false;
  const value = async () => {
    if (!comtrade || valuing) return;
    valuing = true;
    try { await refreshBenchmarks(pool, comtrade, log); }
    catch (e) { log.error({ err: (e as Error).message }, "valuation benchmarks"); }
    finally { valuing = false; }
  };
  const values = comtrade ? setInterval(() => { if (awake()) void value(); }, 600_000) : undefined;
  // the Central Bank of Kuwait's exchange rates: its table once a day (checked hourly, so a missed day is soon made up)
  const fx = config.FX_RATES === "on" ? fxFrom(config.FX_BASE, undefined, config.FX_CBK_URL === "off" ? undefined : config.FX_CBK_URL) : null;
  let rating = false;
  const rate = async () => {
    if (!fx || rating) return;
    rating = true;
    try {
      // (read less than 20 hours ago by the database's clock, which wrote it: FB-117)
      const last = await pool.query<{ fresh: boolean | null }>("select max(fetched_at) > now() - interval '20 hours' as fresh from ref_fx_rates");
      if (last.rows[0].fresh) return;
      const r = await refreshRates(pool, fx);
      log.info({ day: r.day, currencies: r.currencies, source: r.source }, "exchange rates");
      if (r.bankFailed) log.warn({ err: r.bankFailed }, "exchange rates: the Central Bank's own table not read; the mirror's kept, named as the mirror");
    } catch (e) { log.error({ err: (e as Error).message }, "exchange rates"); }
    finally { rating = false; }
  };
  const rates = fx ? setInterval(() => { if (awake()) void rate(); }, 3_600_000) : undefined;
  // FATF's lists, as HM Treasury republishes them after each plenary: read once a day (checked hourly, and soon after
  // starting), applied as read; a change is logged with what came and went
  const risk = config.COUNTRY_RISK === "on" ? riskFrom(config.COUNTRY_RISK_URL) : null;
  let weighing = false;
  const weigh = async () => {
    if (!risk || weighing) return;
    weighing = true;
    try {
      // (read less than 20 hours ago by the database's clock, which wrote it: FB-117)
      const last = await pool.query<{ fresh: boolean | null }>("select max(fetched_at) > now() - interval '20 hours' as fresh from ref_country_risk");
      if (last.rows[0].fresh) return;
      const r = await refreshCountryRisk(pool, risk);
      log.info({ asOf: r.asOf, callForAction: r.callForAction.length, monitored: r.monitored.length, changed: r.changed }, "country risk");
    } catch (e) { log.error({ err: (e as Error).message }, "country risk"); }
    finally { weighing = false; }
  };
  const weighs = risk ? setInterval(() => { if (awake()) void weigh(); }, 3_600_000) : undefined;
  if (risk) setTimeout(() => void weigh(), 60_000).unref();
  // the regulation watcher: the government sources Sila's rules rest on, each read when due (a week apart unless set)
  const regulation = regulationFrom(config);
  if (regulation) { watchingEvery(regulation.everyHours); waitingFor(regulation); }
  let watching = false;
  const watch = async () => {
    if (!regulation || watching) return;
    watching = true;
    try {
      const r = await checkSources(pool, regulation, log, false, (c) => bus.publish(c));
      if (r.changed.length || r.failed.length || r.first.length) log.info(r, "regulation watch");
    } catch (e) { log.error({ err: (e as Error).message }, "regulation watch"); }
    finally { watching = false; }
  };
  const watches = regulation ? setInterval(() => { if (awake()) void watch(); }, 600_000) : undefined;
  // Sila's daily round, from 07:00 in Kuwait: each post's integrity brief for the month just ended (once, the first
  // round of the month), the day's reminders on open files, then the day's e-mail to the people working in Sila (which
  // tells a head their brief is in). Each runs once a day (its command's key carries the date, a brief's its month), and
  // a server that was asleep through the morning runs it when it wakes.
  const SYSTEM = systemCaller("system");
  const seal = sealFrom(config);
  let rounding = false;
  const round = async () => {
    if (rounding || homeClock().hour < PERIODS.dailyRoundHour) return;
    rounding = true;
    const day = roundDay();
    try {
      // a brief that fails to make is tried again at the next round, without holding up the reminders
      await makeBriefs(pool, { publicUrl: config.PUBLIC_URL, seal }, (c) => bus.publish(c))
        .then((briefs) => { if (briefs.length) log.info({ briefs }, "integrity briefs"); }, (e) => log.error({ err: (e as Error).message }, "integrity briefs"));
      // the reminders a page of open files at a time (ops/round.ts), then the day's e-mail
      const r = await remindInPages(pool, day, { publicUrl: config.PUBLIC_URL });
      log.info({ day, step: "remindDue", files: r.files, pages: r.pages, reminded: r.shipments.length }, "daily round");
      const out = await execute(pool, SYSTEM, "sendDigests", [], `round:sendDigests:${day}`, { publicUrl: config.PUBLIC_URL });
      if (!out.replay) log.info({ day, step: "sendDigests", changed: out.changed }, "daily round");
      // a sign-in whose every seat has ended goes, as it does when the last one ends (core/hooks.ts)
      const ended = await endedSignIns(pool, config);
      if (ended) log.info({ day, step: "endedSignIns", users: ended }, "daily round");
      // what the round changed is heard by the reads kept (http/kept.ts); the screens are told nothing new
      if (r.shipments.length || out.changed) bus.publish({ orgs: ["*"], shipments: [], quiet: true });
      void work();
    } catch (e) { log.error({ err: (e as Error).message }, "daily round"); }
    finally { rounding = false; }
  };
  const rounds = setInterval(() => { if (awake()) void round(); }, 600_000);
  // a payment still pending ten minutes after it started is read again from the gateway, and one still pending after a
  // day ends as failed (pay/record.ts; audit 228 KBS-02): a payer who closed the tab before the notice came is credited
  let rechecking = false;
  const recheck = async () => {
    const g = gateway();
    if (!g || rechecking) return;
    rechecking = true;
    try { const n = await recheckPayments(pool, config, bus, g); if (n) log.info({ payments: n }, "payments read again"); }
    catch (e) { log.error({ err: (e as Error).message }, "payments sweep"); }
    finally { rechecking = false; }
  };
  const rechecks = setInterval(() => { if (awake()) void recheck(); }, 120_000);
  void round();
  // a check on the monitoring page that goes red, or comes back, is told to Sila's admin (ops/alerts.ts): every ten
  // minutes while awake, and in each window
  const jobs: Jobs = {
    anchoring: !!(config.ANCHOR_RPC_URL && config.ANCHOR_CONTRACT && config.ANCHOR_KEY), screening: !!screening, benchmarks: config.BENCHMARKS === "on", fx: config.FX_RATES === "on",
    screeningHours: config.SCREENING_EVERY_HOURS, regulationHours: regulation ? config.REGULATION_WATCH_EVERY_HOURS : undefined, diligenceDays: diligence ? config.DILIGENCE_EVERY_DAYS : undefined,
  };
  let alerting = false;
  const alert = async () => {
    if (alerting) return;
    alerting = true;
    try { const told = await alertOps(pool, config, jobs, (c) => bus.publish(c)); if (told.length) log.warn({ told }, "monitoring alerts"); }
    catch (e) { log.error({ err: (e as Error).message }, "monitoring alerts"); }
    finally { alerting = false; }
  };
  const alerts = setInterval(() => { if (awake()) void alert(); }, 600_000);
  // (and the services uploads depend on, each minute: audit 228 KDR-12)
  let asking = false;
  const services = setInterval(() => {
    if (!awake() || asking) return;
    asking = true;
    void alertServices(pool, config, (c) => bus.publish(c)).then((told) => { if (told.length) log.warn({ told }, "monitoring alerts"); }, (e) => log.error({ err: (e as Error).message }, "monitoring alerts")).finally(() => { asking = false; });
  }, 60_000);
  // work over every file, a page at a time (ops/pages.ts): what each page changed is heard by the reads kept and the screens
  let paging = false;
  const pages = async () => {
    if (paging) return;
    paging = true;
    try {
      for (let p = await drainPage(pool, { publicUrl: config.PUBLIC_URL }); p && !stopping; p = await drainPage(pool, { publicUrl: config.PUBLIC_URL })) {
        // (to the screens open on what it wrote, as a command's own change goes, routes/api.ts: a ban, its lift or a rules
        // change reaching a file was heard only by the reads kept, so a party with the file open saw it only on reload;
        // the full live run of 22 December, a lifted suspension still on the importer's open page)
        if (p.changed) bus.publish({ ...changeOf(p), ...(p.quiet ? { quiet: true } : {}) });
        void work();
      }
    } catch (e) { log.error({ err: (e as Error).message }, "work over every file"); }
    finally { paging = false; }
  };
  // (the web's wake for a job travels as the mailer's: ops/jobs.ts)
  bus.onMail(() => { void work(); void transfers(); void reads(); void asked(); });
  const tick = setInterval(() => { if (awake()) { void work(); void transfers(); void reads(); void pages(); void asked(); } }, 5_000);
  void pages();
  // (registrations nobody confirmed in their days: ops/unconfirmed.ts)
  const sweepRegistrations = (p: typeof pool) => sweepUnconfirmed(p, config);
  const sweep = setInterval(() => {
    if (!awake()) return;
    // (a sweep that fails says so in the log; the retention sweep's parts are also on the status page: audit SC-02)
    for (const f of [sweepSessions, sweepRateLimits, sweepMail, sweepSignatures, sweepBlobs, sweepRegistrations]) void f(pool).catch((e) => log.error({ err: (e as Error).message, sweep: f.name }, "a sweep failed"));
    // (the ledger checked whole once a day, its result on the monitoring page: ops/ledger-check.ts, FB-112)
    void checkLedgerDaily(pool).then((r) => { if (r && (r.problems || r.error)) log.error({ problems: r.problems, first: r.first.slice(0, 3), err: r.error }, "the ledger check found problems"); }).catch((e) => log.error({ err: (e as Error).message }, "the ledger check failed"));
    void sweepRetention(pool).then((r) => { if (r.errors.length) log.error({ errors: r.errors }, "the retention sweep failed in part"); }).catch((e) => log.error({ err: (e as Error).message }, "the retention sweep failed"));
  }, 3_600_000);
  // resting, the day's jobs still run: a short window every six hours, each job once as it opens
  const windows = config.IDLE_AFTER_MINUTES ? setInterval(() => {
    if (!windowOpens() || awake()) return;
    wakeFor(15 * 60_000);
    void round(); void screen(); void diligenceRun(); void rate(); void weigh(); void value(); void watch(); void work(); void alert(); void recheck();
  }, 60_000) : undefined;
  // the evidence ledger: waiting events into a Merkle batch every few minutes
  const batchNow = () => void buildBatch(pool).then((b) => b && log.info({ batch: b.n, size: b.size, root: b.root }, "ledger batch")).catch((e) => log.error({ err: (e as Error).message }, "ledger batch"));
  const batch = config.LEDGER_BATCH_SECONDS > 0 ? setInterval(() => { if (awake()) batchNow(); }, config.LEDGER_BATCH_SECONDS * 1000) : undefined;
  // and once shortly after starting, so a run of restarts (deploys) doesn't keep events waiting
  if (config.LEDGER_BATCH_SECONDS > 0) setTimeout(batchNow, 30_000).unref();
  // and each batch's root onto the public chain, in order, when anchoring is configured
  const anchoring = anchoringFrom(config);
  const anchor = anchoring ? setInterval(() => {
    if (!awake()) return;
    void anchorPending(pool, anchoring, log).catch((e) => log.error({ err: (e as Error).message }, "ledger anchoring"));
  }, config.ANCHOR_INTERVAL_SECONDS * 1000) : undefined;
  // and each document's delivery, and each eBL's title, as tokens on the same chain (docs/adr/0022): recorded from now
  // on, published whenever a chain is connected (the backlog first, in order)
  const chain = chainFrom(config), records = recordsFrom(config);
  let chaining = false;
  const chained = chain || records ? setInterval(() => {
    if (chaining || !awake()) return;
    chaining = true;
    const round = chain ? chainRound(pool, chain, log) : recordRound(pool, records!);
    void round.then((r) => r && Object.values(r).some(Boolean) && log.info(r, chain ? "chain round" : "chain records"))
      .catch((e) => log.error({ err: (e as Error).message }, "chain round")).finally(() => { chaining = false; });
  }, config.CHAIN_INTERVAL_SECONDS * 1000) : undefined;
  if (config.SANDBOX === "on") log.warn({}, "sandbox: Sila's admins can open any seat and read every e-mail sent (test data only, ADR 0017)");
  if (anchoring) log.info({ chainId: anchoring.chainId, contract: anchoring.contract, from: anchoring.signer.address }, "ledger anchoring on");
  if (chain) log.info({ documents: chain.documents, titles: chain.titles ?? null, every: `${config.CHAIN_INTERVAL_SECONDS} s` }, "deliveries on chain on");
  else if (records) log.info({ network: config.CHAIN_NETWORK ?? null, every: `${config.CHAIN_INTERVAL_SECONDS} s` }, "chain records kept, to publish once a chain is connected");
  if (dcsa) log.info({ platform: dcsa.platform, kid: dcsa.signer.kid }, "eBL interop on");
  else if (config.DCSA_PLATFORM && !interopOn(config)) log.info({}, "eBL interop set aside: DCSA_PLATFORM is not used");
  log.info({ reader: reader.id }, "reader on");
  if (comtrade) log.info({ from: new URL(comtrade.base).host }, "valuation benchmarks on");
  if (fx) log.info({ from: new URL(fx.base).host }, "exchange rates on");
  if (screening) log.info({ every: `${screening.everyHours} h`, from: [...new Set(Object.values(screening.urls).map((u) => new URL(u).host))] }, "sanctions screening on");
  if (regulation) log.info({ every: `${regulation.everyHours} h`, sources: regulation.sources.length }, "regulation watcher on");
  if (diligence) log.info({ every: `${diligence.everyDays} d`, from: [diligence.src.wikidata, diligence.src.gleif, diligence.src.rdap].map((u) => new URL(u).host) }, "due diligence on");
  process.once("beforeExit", () => { clearInterval(alerts); clearInterval(services); clearInterval(tick); clearInterval(sweep); clearInterval(batch); clearInterval(anchor); clearInterval(chained); clearInterval(screens); clearInterval(diligences); clearInterval(values); clearInterval(rates); clearInterval(weighs); clearInterval(watches); clearInterval(rounds); clearInterval(rechecks); clearInterval(windows); });
  void work();
  void transfers();
  void asked();
  void screen();
  void value();
  void rate();
  void watch();
}

for (const sig of ["SIGTERM", "SIGINT"] as const) process.once(sig, async () => {
  stopping = true;
  log.info({ sig }, "stopping");
  // at most one e-mail is in flight (each is claimed on its own): it goes and is recorded, within the host's grace period
  await Promise.race([sending, new Promise((r) => setTimeout(r, 25_000))]);
  await app.close().catch(() => {});
  await stopWorker();
  bus.stop();
  await close().catch(() => {});
  process.exit(0);
});
