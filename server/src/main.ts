import { loadConfig } from "./config";
import { buildApp } from "./app";
import { connect } from "./db/client";
import { migrate } from "./db/migrate";
import { installServerEnv, loadTariffFile, tariffPath } from "./core/env";
import { Bus } from "./http/bus";
import { dcsaFrom } from "./dcsa/pint";
import { drainTransfers } from "./dcsa/worker";
import { drainReads, readerFrom } from "./reader/reader";
import { refreshLists, releaseIndex, screenDue, screeningFrom } from "./screening/screening";
import { benchmarksFrom, refreshBenchmarks } from "./reference/comtrade";
import { importTariff } from "./reference/tariff";
import { fxFrom, installRates, refreshRates } from "./reference/fx";
import { publishRules } from "./reference/rules";
import { drainOutbox } from "./mail/outbox";
import { sweepRateLimits } from "./auth/ratelimit";
import { sweepSessions } from "./auth/sessions";
import { anchoringFrom, anchorPending } from "./ledger/anchor";
import { chainFrom, chainRound, recordRound, recordsFrom } from "./chain/chain";
import { buildBatch } from "./ledger/batch";
import { ensureGenesis } from "./ledger/genesis";
import { checkSources, regulationFrom, watchingEvery } from "./regulation/watch";
import { registryFrom, watchRegistry } from "./registries/watch";
import { diligenceDue, diligenceFrom } from "./diligence/diligence";
import { execute, type Caller } from "./core/execute";
import { makeBriefs } from "./ops/briefs";
import { furnishSimulation, movePapersToAccounts } from "./ops/papers";
import { sandboxOn } from "./auth/sandbox";
import { sealFrom } from "./pdf/seal";
import { awake, restAfter, wakeFor, windowOpens } from "./ops/idle";

// Start: check the configuration, install the rules' server environment and Kuwait's tariff, connect and migrate,
// then serve (ROLE=web), work the outbox (ROLE=worker), or both (ROLE=all, the default).

const config = loadConfig();
installServerEnv();
loadTariffFile(tariffPath(config.TARIFF_FILE));
const { db, pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, config.DB_POOL);
if (process.env.MIGRATE_ON_START !== "false") await migrate(db, config.DB_DRIVER);
await ensureGenesis(pool);
// the tariff the rules read is the active version in the reference tables too
{
  const v = await importTariff(pool, tariffPath(config.TARIFF_FILE));
  if (v.imported) console.log(`tariff version ${v.id} imported and active: ${v.lines} lines (${v.checksum.slice(0, 12)})`);
}
// and the exchange rates it converts with: the Central Bank of Kuwait's latest table, once fetched
await installRates(pool);
// the document rules every checklist is built from, as this release carries them
{
  const r = await publishRules(pool);
  const n = r.added.length + r.changed.length + r.retired.length;
  if (n) console.log(`document rules ${r.release.slice(0, 12)} published: ${r.added.length} added, ${r.changed.length} updated, ${r.retired.length} retired`);
}
// the company papers are the account's: files still being prepared that listed them as shipment documents lose them
{
  const n = await movePapersToAccounts(pool);
  if (n) console.log(`company papers moved off ${n} file${n === 1 ? "" : "s"} still being prepared`);
}

const bus = new Bus();
// eBLs between platforms (DCSA PINT), when Sila has its platform code and signing key
const dcsa = await dcsaFrom(config, (c) => bus.publish(c));
// reading uploads into fields: Sila's own rules, or a model when one is configured (research/21)
const reader = readerFrom(config);
// sanctions screening, when it is on: the lists fetched daily, everyone screened against them
const screening = screeningFrom(config);
const diligence = diligenceFrom(config);
const app = await buildApp(config, pool, bus, dcsa, reader, screening, undefined, diligence);
// in a sandbox, the workflow simulation's companies carry their papers, as they would have given them registering
if (sandboxOn(config)) {
  const added = await furnishSimulation(pool);
  if (added.length) console.log(`the simulation's companies got their papers: ${added.join("; ")}`);
}
const log = app.log;
// rest while nobody uses Sila, so a database that sleeps when idle can (ops/idle.ts)
restAfter(config.IDLE_AFTER_MINUTES);
// changes travel between the instances through Postgres, when there is more than one
if (config.BUS === "pg") await bus.overPostgres(pool, log);
let stopping = false;

if (config.ROLE !== "worker") await app.listen({ port: config.PORT, host: config.HOST });

if (config.ROLE !== "web") {
  let running = false, again = false;
  const work = async () => {
    if (running) { again = true; return; }
    running = true;
    try { do { again = false; while ((await drainOutbox(pool, config, log)) > 0 && !stopping); } while (again && !stopping); }
    catch (e) { log.error({ err: (e as Error).message }, "outbox"); }
    finally { running = false; }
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
  // documents stated from uploaded files, measured against what the reader reads (set aside when no reader is on)
  let reading = false;
  const reads = async () => {
    if (reading) return;
    reading = true;
    try { while ((await drainReads(pool, reader, log)) > 0 && !stopping); }
    catch (e) { log.error({ err: (e as Error).message }, "reader"); }
    finally { reading = false; }
  };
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
  const fx = config.FX_RATES === "on" ? fxFrom(config.FX_BASE) : null;
  let rating = false;
  const rate = async () => {
    if (!fx || rating) return;
    rating = true;
    try {
      const last = await pool.query<{ at: string | null }>("select max(fetched_at) as at from ref_fx_rates");
      if (last.rows[0].at && Date.now() - Date.parse(last.rows[0].at) < 20 * 3_600_000) return;
      const r = await refreshRates(pool, fx);
      log.info({ day: r.day, currencies: r.currencies }, "exchange rates");
    } catch (e) { log.error({ err: (e as Error).message }, "exchange rates"); }
    finally { rating = false; }
  };
  const rates = fx ? setInterval(() => { if (awake()) void rate(); }, 3_600_000) : undefined;
  // the regulation watcher: the government sources Sila's rules rest on, each read when due (a week apart unless set)
  const regulation = regulationFrom(config);
  if (regulation) watchingEvery(regulation.everyHours);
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
  // the registry watch: verified companies' records at the Global LEI register, each read again when due (a day apart)
  const registry = registryFrom(config);
  let rereading = false;
  const reread = async () => {
    if (!registry || rereading) return;
    rereading = true;
    try {
      const r = await watchRegistry(pool, registry, log, false, (c) => bus.publish(c));
      if (r.changed.length || r.failed.length || r.first.length) log.info(r, "registry watch");
    } catch (e) { log.error({ err: (e as Error).message }, "registry watch"); }
    finally { rereading = false; }
  };
  const rereads = registry ? setInterval(() => { if (awake()) void reread(); }, 600_000) : undefined;
  // Sila's daily round, from 07:00 in Kuwait: each post's integrity brief for the month just ended (once, the first
  // round of the month), the day's reminders on open files, then the day's e-mail to the people working in Sila (which
  // tells a head their brief is in). Each runs once a day (its command's key carries the date, a brief's its month), and
  // a server that was asleep through the morning runs it when it wakes.
  const SYSTEM: Caller = { kind: "system", actor: { org: "sila", person: "system" } };
  const seal = sealFrom(config);
  let rounding = false;
  const round = async () => {
    const kw = new Date(Date.now() + 3 * 3_600_000); // Kuwait is UTC+3 all year
    if (rounding || kw.getUTCHours() < 7) return;
    rounding = true;
    const day = kw.toISOString().slice(0, 10);
    try {
      // a brief that fails to make is tried again at the next round, without holding up the reminders
      await makeBriefs(pool, { publicUrl: config.PUBLIC_URL, seal }, (c) => bus.publish(c))
        .then((briefs) => { if (briefs.length) log.info({ briefs }, "integrity briefs"); }, (e) => log.error({ err: (e as Error).message }, "integrity briefs"));
      for (const name of ["remindDue", "sendDigests"] as const) {
        const out = await execute(pool, SYSTEM, name, [], `round:${name}:${day}`, { publicUrl: config.PUBLIC_URL });
        if (!out.replay) log.info({ day, step: name, changed: out.changed }, "daily round");
      }
      void work();
    } catch (e) { log.error({ err: (e as Error).message }, "daily round"); }
    finally { rounding = false; }
  };
  const rounds = setInterval(() => { if (awake()) void round(); }, 600_000);
  void round();
  bus.onMail(() => { void work(); void transfers(); void reads(); });
  const tick = setInterval(() => { if (awake()) { void work(); void transfers(); void reads(); } }, 5_000);
  const sweep = setInterval(() => { if (awake()) { void sweepSessions(pool).catch(() => {}); void sweepRateLimits(pool).catch(() => {}); } }, 3_600_000);
  // resting, the day's jobs still run: a short window every six hours, each job once as it opens
  const windows = config.IDLE_AFTER_MINUTES ? setInterval(() => {
    if (!windowOpens() || awake()) return;
    wakeFor(15 * 60_000);
    void round(); void screen(); void diligenceRun(); void rate(); void value(); void watch(); void reread(); void work();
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
  log.info({ reader: reader.id, ...(reader.cfg ? { endpoint: new URL(reader.cfg.baseUrl).host } : {}) }, "reader on");
  if (comtrade) log.info({ from: new URL(comtrade.base).host }, "valuation benchmarks on");
  if (fx) log.info({ from: new URL(fx.base).host }, "exchange rates on");
  if (screening) log.info({ every: `${screening.everyHours} h`, from: [...new Set(Object.values(screening.urls).map((u) => new URL(u).host))] }, "sanctions screening on");
  if (regulation) log.info({ every: `${regulation.everyHours} h`, sources: regulation.sources.length }, "regulation watcher on");
  if (registry) log.info({ every: `${registry.everyHours} h`, from: new URL(registry.base).host }, "registry watch on");
  if (diligence) log.info({ every: `${diligence.everyDays} d`, from: [diligence.src.wikidata, diligence.src.gleif, diligence.src.rdap].map((u) => new URL(u).host) }, "due diligence on");
  process.once("beforeExit", () => { clearInterval(tick); clearInterval(sweep); clearInterval(batch); clearInterval(anchor); clearInterval(chained); clearInterval(screens); clearInterval(diligences); clearInterval(values); clearInterval(rates); clearInterval(watches); clearInterval(rereads); clearInterval(rounds); clearInterval(windows); });
  void work();
  void transfers();
  void screen();
  void value();
  void rate();
  void watch();
  void reread();
}

for (const sig of ["SIGTERM", "SIGINT"] as const) process.once(sig, async () => {
  stopping = true;
  log.info({ sig }, "stopping");
  await app.close().catch(() => {});
  bus.stop();
  await close().catch(() => {});
  process.exit(0);
});
