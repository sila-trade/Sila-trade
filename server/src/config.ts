import { z } from "zod";
import { SILA_ENTITY } from "@core/entity";
import { PRICE } from "@core/price";
import { AGENCY_BODIES } from "@core/law";

// Every setting the server reads, checked once at start. Secrets come from the environment only (docs/adr/0006).

const bool = z.union([z.boolean(), z.string()]).transform((v) => v === true || v === "true" || v === "1");

const Schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /**
   * Which deployment this is, named by its settings and never guessed (audit 228 KSEC-04): `production` (real companies'
   * data: no sandbox, test sign-in, payment simulation or Tap test key), `test`, or `development`. Needed wherever the
   * server runs built (NODE_ENV=production, as every image does).
   */
  SILA_ENV: z.enum(["production", "test", "development"]).optional(),
  /** Production's addresses besides those below, comma-separated, as the deployment's settings name them (a new domain). */
  PRODUCTION_HOSTS: z.string().optional(),
  PORT: z.coerce.number().int().default(8080),
  HOST: z.string().default("0.0.0.0"),
  DATABASE_URL: z.string().min(1),
  DB_DRIVER: z.enum(["pg", "neon"]).default("pg"),
  DB_POOL: z.coerce.number().int().default(10),
  APP_SECRET: z.string().min(32, "APP_SECRET must be at least 32 characters"),
  /** the app's secret before the current one, while a change of secret settles (docs/build/MOVING-SERVERS.md): what it
   * sealed (request links, sign-ins kept, the Gmail connection, files' keys derived from it) still opens, and is moved
   * to the current secret as it is read or at start; remove it once the start log says nothing is left under it */
  APP_SECRET_PREVIOUS: z.string().min(32, "APP_SECRET_PREVIOUS must be at least 32 characters").optional(),
  /** the key every file's own key is wrapped under (core/blobs.ts): 32 bytes, 64 hex characters or base64; one derived
   * from APP_SECRET where none is set. The one before it (FILES_KEY_PREVIOUS) opens what it wrapped while rewrapFiles runs */
  FILES_KEY: z.string().optional(),
  FILES_KEY_PREVIOUS: z.string().optional(),
  /** the token the stack's monitor sends to /api/health/jobs to hear which checks are stuck; anyone else hears only
   * how many (the names stay with Sila's team: Monitoring, and the alerts) */
  MONITOR_TOKEN: z.string().min(24, "MONITOR_TOKEN must be at least 24 characters").optional(),
  PUBLIC_URL: z.string().url().default("http://localhost:8080"),
  /** how long a download waits for a PDF Sila is making before it answers that it is being made (audit SC-08) */
  PDF_WAIT_MS: z.coerce.number().int().min(0).default(20_000),
  /** a prepared declaration's filing package made ahead, before anyone asks for it (off in the tests' lane, but where
   * a test proves it: it would write to the ledger at moments of its own) */
  PDF_AHEAD: bool.default(true),
  // which proxies in front of the server are trusted to say the client's address: a number of hops (the hosted app
  // sits behind Cloudflare and Render's balancer: 2), a list of their addresses, or "true" for every proxy (a client
  // can then name its own address, so only where the last proxy overwrites the header). None by default, and never "true"
  // in production: a client would walk past every per-address limit (audit SEC-A004)
  TRUST_PROXY: z.string().default("false"),
  WEB_ROOT: z.string().optional(),
  MAIL_TRANSPORT: z.enum(["log", "smtp", "brevo", "gmail"]).default("log"),
  MAIL_FROM: z.string().default("Sila <no-reply@sila.example>"),
  /** where replies to Sila's e-mail go, when not to MAIL_FROM */
  MAIL_REPLY_TO: z.string().optional(),
  SMTP_URL: z.string().optional(),
  /** Brevo's transactional e-mail API (HTTPS, for hosts that block outbound SMTP, such as Render's free plan) */
  BREVO_API_KEY: z.string().optional(),
  BREVO_BASE: z.string().url().default("https://api.brevo.com"),
  /** a Gmail account's API (HTTPS): the Google OAuth client Sila's admin connects the account through, once */
  GMAIL_CLIENT_ID: z.string().optional(),
  GMAIL_CLIENT_SECRET: z.string().optional(),
  GOOGLE_AUTH_BASE: z.string().url().default("https://accounts.google.com"),
  GOOGLE_TOKEN_BASE: z.string().url().default("https://oauth2.googleapis.com"),
  GMAIL_API_BASE: z.string().url().default("https://gmail.googleapis.com"),
  /** Sila's seal on the PDFs it makes: its key and certificate (PEM, or PEM in base64), the key's passphrase (none: unsealed) */
  SEAL_KEY: z.string().optional(),
  SEAL_CERT: z.string().optional(),
  SEAL_PASSPHRASE: z.string().optional(),
  SEAL_NAME: z.string().default("Sila"),
  TEST_ROUTES: bool.default(false),
  /** where the app serves under its own login (server/src/db/roles.ts): the schema owner's connection, for the test
   * reset alone, which empties the evidence tables past their guards; never set where TEST_ROUTES is off */
  TEST_RESET_DATABASE_URL: z.string().optional(),
  /** e-mails about one file to one address go out as one (mail/burst.ts): this many minutes after the last of them, and
   * at most MAIL_BATCH_MAX_MINUTES after the first; 0 sends each at once (the default where the test routes are on) */
  MAIL_BATCH_MINUTES: z.coerce.number().min(0).max(60).optional(),
  MAIL_BATCH_MAX_MINUTES: z.coerce.number().min(0).max(120).default(15),
  ROLE: z.enum(["all", "web", "worker"]).default("all"),
  // how a change reaches the viewers: within this instance, or through Postgres for more than one (or a worker apart)
  BUS: z.enum(["memory", "pg"]).default("memory"),
  TARIFF_FILE: z.string().optional(),
  /** rest the background work after this many minutes without a request, so a database that sleeps when idle can
   * (ops/idle.ts); 0: never rest */
  IDLE_AFTER_MINUTES: z.coerce.number().int().min(0).default(0),
  /** how often waiting ledger events go into a Merkle batch, in seconds (0: never, by hand only) */
  LEDGER_BATCH_SECONDS: z.coerce.number().int().min(0).default(600),
  /** anchoring the ledger's batches on a public chain: all four set, or none (no anchoring) */
  ANCHOR_RPC_URL: z.string().url().optional(),
  ANCHOR_CHAIN_ID: z.coerce.number().int().positive().optional(),
  ANCHOR_CONTRACT: z.string().regex(/^0x[0-9a-fA-F]{40}$/).optional(),
  /** the anchoring key (development and testnet); production signs through the HSM behind the same interface */
  ANCHOR_KEY: z.string().regex(/^0x[0-9a-fA-F]{64}$/).optional(),
  /** a public node anyone can ask about the anchors (the verify page asks it directly), and the chain's explorer */
  ANCHOR_EXPLORER_URL: z.string().url().optional(),
  ANCHOR_CONFIRMATIONS: z.coerce.number().int().min(1).default(2),
  ANCHOR_INTERVAL_SECONDS: z.coerce.number().int().min(10).default(600),
  /** skip a round when the network asks more than this per gas (gwei); unset: no cap */
  ANCHOR_MAX_FEE_GWEI: z.coerce.number().positive().optional(),
  /** each delivery of a document, and each eBL's title, on the same chain (docs/adr/0022): SilaDocuments' address and,
   * for eBLs, SilaTitles'; the anchoring key relays (and pays) for them. Companies' keys are derived from
   * CHAIN_KEY_SEED here (development and testnet); production holds them in the HSM behind the same interface */
  CHAIN_DOCUMENTS: z.string().regex(/^0x[0-9a-fA-F]{40}$/).optional(),
  CHAIN_TITLES: z.string().regex(/^0x[0-9a-fA-F]{40}$/).optional(),
  CHAIN_KEY_SEED: z.string().min(32, "CHAIN_KEY_SEED is a secret of 32 characters or more (32 random bytes in hex, or any long random string)").optional(),
  /** the public chain Sila publishes to, by name: its chain id, public node and explorer come with it (CargoX uses
   * Polygon PoS). Without a funded key and the contracts it is only the network planned: records are kept, not sent */
  CHAIN_NETWORK: z.enum(["polygon", "polygon-amoy", "base", "base-sepolia", "local"]).optional(),
  CHAIN_INTERVAL_SECONDS: z.coerce.number().int().min(10).default(120),
  /** eBLs between platforms (DCSA PINT): Sila's platform code from DCSA's list and the key it signs with (PKCS #8
   * PEM, or that PEM in base64); both, or none (no interop) */
  DCSA_PLATFORM: z.string().regex(/^[A-Z0-9]{1,4}$/, "DCSA_PLATFORM is the code DCSA registered (up to 4 letters or digits)").optional(),
  DCSA_SIGNING_KEY: z.string().min(1).optional(),
  DCSA_SIGNING_ALG: z.enum(["RS256", "PS256", "ES256"]).default("RS256"),
  /** reading uploads into fields (research/21, ADR 0012): Sila's own rules on the PDF's text, and its OCR for scans;
   * never a model (the owner, 6 December: audit DR-12) */
  /** a type is read onto the sender's form only once readings agree this often with what senders state, over this many */
  READER_BAR: z.coerce.number().min(0.5).max(1).default(0.98),
  READER_MIN: z.coerce.number().int().min(1).default(50),
  /** below this confidence, a field read onto the form is marked for the sender to check */
  READER_CHECK_BELOW: z.coerce.number().min(0).max(1).default(0.9),
  /** the pages Sila's OCR reads for one sender in a day (a scan's pages, once each, whatever it is read as): past it, the
   * sender types the day's further scans (audit 228 KRD-17) */
  READER_PAGES_PER_DAY: z.coerce.number().int().min(1).default(300),
  /** Sila's OCR on its own server (reader/engine.ts: Tesseract, Arabic and English), for scans, photos and pages with
   * Arabic: their text read by the same rules; off, or where the engine isn't installed, a scan is typed */
  READER_OCR: z.enum(["local", "off"]).default("local"),
  /** or Sila's OCR service at an address (infra/ocr) instead */
  READER_OCR_URL: z.string().url().optional(),
  READER_OCR_TOKEN: z.string().min(1).optional(),
  // sanctions screening: the UN, EU, US and UK lists fetched every SCREENING_EVERY_HOURS, from each body or a mirror
  // (unset: on where the server runs built, Production's and Test's; off on a developer's machine, which fetches nothing
  // unasked. Production refuses it off: the lists load on every deploy, their dates shown; audit 228 KRC-04)
  SCREENING: z.enum(["off", "on"]).optional(),
  SCREENING_EVERY_HOURS: z.coerce.number().min(1).max(168).default(24),
  /** a mirror serving un.xml, eu.xml, ofac.xml, uk.xml and us.csv (an in-country copy, or a stand-in in tests) */
  SANCTIONS_MIRROR: z.string().url().optional(),
  // the regulation watcher (ADR 0016): the government sources Sila's rules rest on, read every
  // REGULATION_WATCH_EVERY_HOURS (a week; 24 reads them daily), from each publisher or a mirror serving them by id
  REGULATION_WATCH: z.enum(["off", "on"]).default("off"),
  REGULATION_WATCH_EVERY_HOURS: z.coerce.number().min(1).max(24 * 31).default(168),
  REGULATION_MIRROR: z.string().url().optional(),
  /** where Sila's server runs (ISO country): KGAC's sites answer only from Kuwait, so they are read when this is KW */
  HOST_COUNTRY: z.string().length(2).toUpperCase().optional(),
  /** GLEIF's API (the due diligence's look-up), or a stand-in in tests */
  GLEIF_BASE: z.string().url().default("https://api.gleif.org/api/v1"),
  /** the EU's VAT register (VIES), the European Commission's REST service */
  VIES_BASE: z.string().url().default("https://ec.europa.eu/taxation_customs/vies/rest-api"),
  // due diligence on every party (docs/adr/0021): politically exposed people (Wikidata), the registry and ownership
  // (GLEIF), the contact domain (RDAP, DNS) and the papers, the moment a party comes into play or changes and every
  // DILIGENCE_EVERY_DAYS; a source that can't be read is tried again after DILIGENCE_RETRY_HOURS
  DILIGENCE: z.enum(["off", "on"]).default("off"),
  DILIGENCE_EVERY_DAYS: z.coerce.number().min(1).max(365).default(30),
  DILIGENCE_RETRY_HOURS: z.coerce.number().min(1).max(168).default(1),
  /** Wikidata's query service and the RDAP bootstrap, or stand-ins in tests */
  WIKIDATA_SPARQL: z.string().url().default("https://query.wikidata.org/sparql"),
  RDAP_BASE: z.string().url().default("https://rdap.org"),
  /** a DNS-over-HTTPS resolver's JSON API: whether a company's e-mail domain exists */
  DOH_BASE: z.string().url().default("https://dns.google/resolve"),
  // a sandbox (ADR 0017): a deployment holding test data only, where Sila's admins can open any party's seat and read
  // every e-mail Sila sent. Never on a deployment that holds real companies' data.
  SANDBOX: z.enum(["off", "on"]).default("off"),
  /** the sandbox's own sign-in (routes/test-sign-in.ts): on a test platform whose Keycloak is asleep or off, everyone
   * signs in with the e-mail and the password they already have, checked against the password Keycloak keeps for them in
   * its schema of the same database (the owner, 30 November). Refused outside a sandbox, and on Production's address or
   * database whatever else its settings say */
  TEST_SIGN_IN: z.enum(["off", "on"]).default("off"),
  /** the schema Keycloak's tables are in, in the app's own database (the test platform: `keycloak`) */
  TEST_SIGN_IN_SCHEMA: z.string().regex(/^[a-z_][a-z0-9_]{0,62}$/).default("keycloak"),
  /** eBLs issued, received and passed on in Sila (core env.ts); production keeps them off until Sila's eBL rulebook is in
   * force, and a file's bill is then on paper or a sea waybill. Left unset: off on Production, on elsewhere (the owner, 24
   * December: "until further notice, on Production we don't enable eBL") */
  EBL: z.enum(["off", "on"]).optional(),
  // agency desks in preview: the agencies act on their own desks and nothing they do reaches anyone else (core env.ts);
  // on a sandbox (Test) unless set, never on a deployment with real companies' data
  AGENCY_PREVIEW: z.enum(["off", "on", "sandbox"]).default("sandbox"),
  /** help inside the product: a company or a brokerage asks Sila's team from the header (core env.ts helpOn; OD-24, on at
   * launch); `off` takes the header's Help and Sila's Help page away */
  HELP: z.enum(["off", "on"]).default("on"),
  /** the days of shelf life food should still have on arrival, for PAFN's inspection and laboratory (core env.ts
   * shelfMargin; audit 228 KRG-06): fewer is a warning */
  SHELF_MARGIN_DAYS: z.coerce.number().int().min(0).max(365).default(14),
  /** what importers pay Sila per shipment file (core billing.ts; OD-42, the owner: KD 10 from 10 December, the first 3 free, no refund),
   * through the payment gateway: `tap`, with TAP_SECRET_KEY (a test key off Production, a live key on it); `sim`, the
   * payment simulation (pay/sim.ts), refused on Production. Off until the gateway's account is open: every file free,
   * nothing recorded */
  PAYMENTS: z.enum(["off", "tap", "sim"]).default("off"),
  /** the fee per file, in fils (the owner, 10 December: KD 10, 10000) */
  PAYMENT_FEE_FILS: z.coerce.number().int().min(1000).max(1_000_000).default(PRICE.feeFils),
  /** the files each company sets up free before the fee applies (the owner, 24 December 2026: 5 per company) */
  PAYMENT_FREE: z.coerce.number().int().min(0).max(100).default(PRICE.free),
  /** the code that opens one file without its fee, at the new file's payment step (the owner, 24 December 2026: 1377);
   * checked by the server, never sent to a browser */
  PAYMENT_CODE: z.string().trim().min(3).max(40).default("1377"),
  TAP_SECRET_KEY: z.string().regex(/^sk_(test|live)_[A-Za-z0-9]{8,}$/, "TAP_SECRET_KEY is Tap's secret key, sk_test_… or sk_live_…").optional(),
  TAP_API: z.string().url().default("https://api.tap.company/v2"),
  TAP_MERCHANT_ID: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/).optional(),
  /** eBLs with other platforms and carriers' systems (DCSA PINT; dcsa/pint.ts): off until a carrier or platform agrees a
   * pilot (OD-25); on, with DCSA_PLATFORM and DCSA_SIGNING_KEY given */
  EBL_INTEROP: z.enum(["off", "on"]).default("off"),
  /** Each agency desk's own setting, by its body as core law.ts names it: "pafn=act,pai=preview" (core env.ts agencyDesks).
   * A desk set to act sees its files reach it and acts on Sila; a real agency only with its written agreement to a pilot
   * (audit R8). A body with no desk on Sila is refused at start. */
  AGENCY_DESKS: z.string().regex(/^(\s*[a-z0-9-]+\s*=\s*(act|preview)\s*)(,\s*[a-z0-9-]+\s*=\s*(act|preview)\s*)*$/, "AGENCY_DESKS is body=act|preview, comma-separated").optional(),
  /** an antivirus daemon (ClamAV's clamd, host:port) every upload is scanned by before it is kept; unset or `off`, PDFs
   * are still refused when they carry active content (lib/scan.ts). Production needs it given, `off` included */
  CLAMAV: z.string().regex(/^([\w.-]+:\d{2,5}|off)$/, "CLAMAV is host:port, or off").optional(),
  /** the storage the database may use, in MB (the hosting plan's; uploads are kept in the database): Sila's admin is
   * warned from 80%, and uploads stop at 95% so every other change still writes (ops/storage.ts). Unset: no limit known */
  STORAGE_LIMIT_MB: z.coerce.number().int().positive().optional(),
  // valuation benchmarks from UN Comtrade's public data, for the products and origins on files
  BENCHMARKS: z.enum(["off", "on"]).default("off"),
  /** Comtrade's address, or a stand-in in tests */
  COMTRADE_BASE: z.string().url().default("https://comtradeapi.un.org"),
  // the Central Bank of Kuwait's exchange rates, fetched daily for duty estimates and the valuation checks
  FX_RATES: z.enum(["off", "on"]).default("off"),
  /** where the bank's daily table is read (Frankfurter's mirror of it), or a stand-in in tests */
  FX_BASE: z.string().url().default("https://api.frankfurter.dev"),
  // the Bank's own exchange-rates page, read first; "off" reads the mirror alone (audit DT-05)
  FX_CBK_URL: z.union([z.literal("off"), z.string().url()]).default("https://www.cbk.gov.kw/en/monetary-policy/market-operations/exchange-rates?showAll=yes"),
  // FATF's lists of high-risk and monitored jurisdictions, as HM Treasury republishes them, read daily for the due
  // diligence (server/src/reference/country-risk.ts)
  COUNTRY_RISK: z.enum(["off", "on"]).default("on"),
  /** where HM Treasury's notice is read (GOV.UK's content API), or a stand-in in tests */
  COUNTRY_RISK_URL: z.string().url().optional(),
  // sign-in through Keycloak (docs/adr/0015): the realm's address as the server reaches it, and as the browser does
  KEYCLOAK_URL: z.string().url().optional(),
  KEYCLOAK_PUBLIC_URL: z.string().url().optional(),
  KEYCLOAK_REALM: z.string().min(1).default("sila"),
  /** the app server as Keycloak's client, for people signing in */
  KEYCLOAK_CLIENT_ID: z.string().min(1).default("sila-app"),
  KEYCLOAK_CLIENT_SECRET: z.string().min(16).optional(),
  /** the app server's own client for Keycloak's admin API (creating sign-ins, setting passwords) */
  KEYCLOAK_ADMIN_CLIENT_ID: z.string().min(1).default("sila-server"),
  KEYCLOAK_ADMIN_CLIENT_SECRET: z.string().min(16).optional(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});

/** Every setting the server reads, by name (the example settings file lists each: test/env-example.test.ts). */
export const CONFIG_KEYS = Object.keys(Schema.shape);

export type Config = z.infer<typeof Schema> & { secure: boolean };

/**
 * The database URL as given: the driver prefix some tools write (postgresql+psycopg://) is dropped, and DB_NAME, when
 * set, names the database (so the provider's connection string can be pasted as it is).
 */
/** Production's addresses (CLAUDE.md, Hosted), and the Kuwaiti domain it moves to (LAUNCH.md, sila.kw): the sandbox's
 * own sign-in never runs at one of them. Only today's two were held, so on sila.kw Production took SANDBOX=on,
 * PAYMENTS=sim and the preview desks (audit R3-6-003). */
export const PRODUCTION_HOSTS = ["sila-trading.com", "sila-production.onrender.com", "sila.kw"];
/** Production by its address or its database (sila_production), whatever its other settings say. */
export function onProduction(c: Pick<Config, "PUBLIC_URL" | "DATABASE_URL"> & Partial<Pick<Config, "SILA_ENV" | "PRODUCTION_HOSTS">>): boolean {
  return c.SILA_ENV === "production" || looksLikeProduction(c);
}
/** Production by its address or its database, whatever SILA_ENV says: the net under the setting. */
function looksLikeProduction(c: Pick<Config, "PUBLIC_URL" | "DATABASE_URL"> & Partial<Pick<Config, "PRODUCTION_HOSTS">>): boolean {
  const host = (() => { try { return new URL(c.PUBLIC_URL).hostname.toLowerCase(); } catch { return ""; } })();
  const db = (() => { try { return decodeURIComponent(new URL(c.DATABASE_URL).pathname.slice(1)).toLowerCase(); } catch { return c.DATABASE_URL.toLowerCase(); } })();
  const hosts = [...PRODUCTION_HOSTS, ...(c.PRODUCTION_HOSTS ?? "").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean)];
  return hosts.some((h) => host === h || host.endsWith(`.${h}`)) || db.includes("production");
}

export function databaseUrl(raw: string, name?: string) {
  let u = raw.trim().replace(/^postgres(ql)?\+[a-z0-9]+:\/\//, "postgresql://");
  if (name) u = u.replace(/^(postgres(?:ql)?:\/\/[^/]+\/)([^?]*)/, `$1${name}`);
  return u;
}

/** The public chains Sila can publish to: Polygon PoS as CargoX does, Base, their test networks, a local node. */
export const NETWORKS: Record<string, { name: string; chainId: number; rpc: string; explorer: string; currency: string }> = {
  polygon: { name: "Polygon PoS", chainId: 137, rpc: "https://polygon-rpc.com", explorer: "https://polygonscan.com", currency: "POL" },
  "polygon-amoy": { name: "Polygon Amoy (test)", chainId: 80002, rpc: "https://rpc-amoy.polygon.technology", explorer: "https://amoy.polygonscan.com", currency: "POL" },
  base: { name: "Base", chainId: 8453, rpc: "https://mainnet.base.org", explorer: "https://basescan.org", currency: "ETH" },
  "base-sepolia": { name: "Base Sepolia (test)", chainId: 84532, rpc: "https://sepolia.base.org", explorer: "https://sepolia.basescan.org", currency: "ETH" },
  local: { name: "Local node", chainId: 31337, rpc: "http://127.0.0.1:8545", explorer: "", currency: "ETH" },
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  // a variable left empty (as .env.example has them, or a blank field in a host's dashboard) is not set
  env = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined && v.trim() !== ""));
  // on Render the public address is known: no need to set it by hand
  if (!env.PUBLIC_URL && env.RENDER_EXTERNAL_URL) env = { ...env, PUBLIC_URL: env.RENDER_EXTERNAL_URL };
  if (env.DATABASE_URL) env = { ...env, DATABASE_URL: databaseUrl(env.DATABASE_URL, env.DB_NAME) };
  const parsed = Schema.safeParse(env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Configuration is incomplete:\n${lines}`);
  }
  const c = parsed.data;
  // (the deployment names what it is: a built server without SILA_ENV doesn't start, and "test" or "development" on
  // Production's address or database is refused, audit 228 KSEC-04)
  if (c.NODE_ENV === "production" && !c.SILA_ENV) throw new Error("SILA_ENV is needed where the server runs built: production or test");
  if (c.SILA_ENV && c.SILA_ENV !== "production" && looksLikeProduction(c)) throw new Error(`SILA_ENV=${c.SILA_ENV} is refused on Production's address or database`);
  if (!c.EBL) c.EBL = onProduction(c) ? "off" : "on";
  if (c.NODE_ENV === "production" && c.TEST_ROUTES) throw new Error("TEST_ROUTES is refused in production");
  // test data only (ADR 0017): on Production's address or database whatever NODE_ENV and the rest say (final audit FB-02)
  if (c.TEST_ROUTES && onProduction(c)) throw new Error("TEST_ROUTES is refused on Production");
  if (c.SANDBOX === "on" && onProduction(c)) throw new Error("SANDBOX=on is refused on Production: a sandbox holds test data only");
  // (the agencies' desks in preview: never on a deployment with real companies' data, as its setting says; final audit
  // round 2, FB-103, a sibling of FB-02)
  if (c.AGENCY_PREVIEW === "on" && onProduction(c)) throw new Error("AGENCY_PREVIEW=on is refused on Production: the agencies' preview desks are for test data only");
  // (and a desk set to preview by name, the same preview: audit R3-6-002, AGENCY_DESKS=pafn=preview started)
  if (/=\s*preview\b/.test(c.AGENCY_DESKS ?? "") && onProduction(c)) throw new Error("AGENCY_DESKS: a desk in preview is refused on Production: the agencies' preview desks are for test data only");
  if (c.SCREENING === "off" && onProduction(c)) throw new Error("SCREENING=off is refused on Production: parties are screened against the sanctions lists");
  if (c.NODE_ENV === "production" && c.TRUST_PROXY.trim() === "true") throw new Error("TRUST_PROXY \"true\" is refused in production: name the hops (2 behind Cloudflare and Render) or the proxies' addresses");
  if (c.TEST_SIGN_IN === "on" && c.SANDBOX !== "on") throw new Error("TEST_SIGN_IN needs SANDBOX=on: the sandbox's own sign-in is for test data only");
  if (c.TEST_SIGN_IN === "on" && onProduction(c)) throw new Error("TEST_SIGN_IN is refused on Production");
  // Production with real companies' data never rests its background work (deadlines, reminders and the daily e-mail
  // run whether or not anyone is signed in), never writes its e-mail only to the log, and keeps its files under a key of
  // their own, not one derived from APP_SECRET (audit 228 KAR-12, KAR-23)
  if (onProduction(c) && c.IDLE_AFTER_MINUTES > 0) throw new Error("IDLE_AFTER_MINUTES is refused on Production: its background work never rests (0)");
  if (onProduction(c) && c.MAIL_TRANSPORT === "log") throw new Error("MAIL_TRANSPORT=log is refused on Production: its e-mail is sent (gmail, brevo or smtp)");
  if (onProduction(c) && !c.FILES_KEY) throw new Error("FILES_KEY is needed on Production: its files' key of their own (FILES_KEY_PREVIOUS opens what the one before wrapped while rewrapFiles runs)");
  if (c.PAYMENTS === "tap" && !c.TAP_SECRET_KEY) throw new Error("PAYMENTS=tap needs TAP_SECRET_KEY");
  if (c.PAYMENTS === "sim" && onProduction(c)) throw new Error("PAYMENTS=sim: the payment simulation is refused on Production");
  if (c.PAYMENTS === "tap" && c.TAP_SECRET_KEY && (onProduction(c) ? c.TAP_SECRET_KEY.startsWith("sk_test_") : c.TAP_SECRET_KEY.startsWith("sk_live_")))
    throw new Error(onProduction(c) ? "TAP_SECRET_KEY: a test key is refused on Production" : "TAP_SECRET_KEY: a live key is refused off Production");
  // (no real money taken before the company behind Sila is named in its Terms and on its receipts: audit 228 KBS-08)
  if (c.PAYMENTS === "tap" && onProduction(c) && !SILA_ENTITY) throw new Error("PAYMENTS=tap on Production needs the company behind Sila (web/src/lib/sila/entity.ts)");
  // where the test routes read each e-mail as it is sent, nothing waits unless asked to
  c.MAIL_BATCH_MINUTES ??= c.TEST_ROUTES ? 0 : 5;
  // (a deployed server screens unless switched off on purpose: Test may, Production refuses above)
  c.SCREENING ??= c.SILA_ENV ? "on" : "off";
  if (c.MAIL_TRANSPORT === "smtp" && !c.SMTP_URL) throw new Error("MAIL_TRANSPORT=smtp needs SMTP_URL");
  if (c.MAIL_TRANSPORT === "brevo" && !c.BREVO_API_KEY) throw new Error("MAIL_TRANSPORT=brevo needs BREVO_API_KEY");
  if (c.MAIL_TRANSPORT === "gmail" && !(c.GMAIL_CLIENT_ID && c.GMAIL_CLIENT_SECRET)) throw new Error("MAIL_TRANSPORT=gmail needs GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET");
  // a named network fills in its chain id, public node and explorer, once there is a key and a contract to use them with
  const net = c.CHAIN_NETWORK ? NETWORKS[c.CHAIN_NETWORK] : undefined;
  if (net && c.ANCHOR_KEY && c.ANCHOR_CONTRACT) {
    c.ANCHOR_CHAIN_ID ??= net.chainId;
    c.ANCHOR_RPC_URL ??= net.rpc;
    c.ANCHOR_EXPLORER_URL ??= net.explorer || undefined;
  }
  if (net && c.ANCHOR_CHAIN_ID !== undefined && c.ANCHOR_CHAIN_ID !== net.chainId) throw new Error(`CHAIN_NETWORK ${c.CHAIN_NETWORK} is chain ${net.chainId}, not ANCHOR_CHAIN_ID ${c.ANCHOR_CHAIN_ID}`);
  const anchoring = [c.ANCHOR_RPC_URL, c.ANCHOR_CHAIN_ID, c.ANCHOR_CONTRACT, c.ANCHOR_KEY].filter((x) => x !== undefined).length;
  if (anchoring !== 0 && anchoring !== 4) throw new Error("Anchoring needs ANCHOR_RPC_URL, ANCHOR_CHAIN_ID, ANCHOR_CONTRACT and ANCHOR_KEY together");
  if ((c.CHAIN_DOCUMENTS || c.CHAIN_TITLES) && !(anchoring === 4 && c.CHAIN_DOCUMENTS && c.CHAIN_KEY_SEED))
    throw new Error("Deliveries on chain need anchoring set up, CHAIN_DOCUMENTS and CHAIN_KEY_SEED (CHAIN_TITLES for eBLs)");
  // a public network carries the ledger's roots only (ADR 0009, back in force: audit 228 KCH-05): deliveries, document
  // types, company addresses and staff keys stay in Sila's own register (Law 20/2014 Art. 32 and 35; erasure under
  // Art. 36 cannot be done on a chain). Deliveries and titles as tokens run on a local node only, for their tests.
  if ((c.CHAIN_DOCUMENTS || c.CHAIN_TITLES) && c.ANCHOR_CHAIN_ID !== NETWORKS.local.chainId)
    throw new Error(`Deliveries and titles go on a local node only (chain ${NETWORKS.local.chainId}): a public network carries the ledger's roots and nothing else`);
  if (!c.DCSA_PLATFORM !== !c.DCSA_SIGNING_KEY) throw new Error("eBL interop needs DCSA_PLATFORM and DCSA_SIGNING_KEY together");
  const kc = [c.KEYCLOAK_URL, c.KEYCLOAK_CLIENT_SECRET, c.KEYCLOAK_ADMIN_CLIENT_SECRET].filter((x) => x !== undefined).length;
  if (kc !== 0 && kc !== 3) throw new Error("Sign-in needs KEYCLOAK_URL, KEYCLOAK_CLIENT_SECRET and KEYCLOAK_ADMIN_CLIENT_SECRET together");
  if (c.NODE_ENV === "production" && kc === 0) throw new Error("Sign-in needs Keycloak in production: KEYCLOAK_URL, KEYCLOAK_CLIENT_SECRET, KEYCLOAK_ADMIN_CLIENT_SECRET");
  // cookies marked Secure and HSTS come from an https address: production never runs without them
  if (c.NODE_ENV === "production" && !c.PUBLIC_URL.startsWith("https://")) throw new Error("PUBLIC_URL must be https in production");
  if (c.NODE_ENV === "production" && c.READER_OCR_URL && !c.READER_OCR_TOKEN) throw new Error("READER_OCR_URL needs READER_OCR_TOKEN in production");
  // every upload is scanned in production: a host without an antivirus says so outright (CLAMAV=off), never by leaving it out
  if (c.NODE_ENV === "production" && !c.CLAMAV) throw new Error("CLAMAV is needed in production: clamd's host:port, or off where the host has no antivirus");
  if (c.CLAMAV === "off") c.CLAMAV = undefined;
  return { ...c, secure: c.PUBLIC_URL.startsWith("https://") };
}

/** AGENCY_DESKS read: each desk's body and its setting; a body with no desk on Sila (core law.ts AGENCY_BODIES) refused. */
export function agencyDesksFrom(v: string): Record<string, "preview" | "act"> {
  const desks = Object.fromEntries(v.split(",").map((x) => x.split("=").map((y) => y.trim())).filter(([o, m]) => !!o && (m === "act" || m === "preview"))) as Record<string, "preview" | "act">;
  const unknown = Object.keys(desks).filter((k) => !AGENCY_BODIES.some((x) => x.id === k));
  if (unknown.length) throw new Error(`AGENCY_DESKS names no agency desk: ${unknown.join(", ")} (one of ${AGENCY_BODIES.map((x) => x.id).join(", ")})`);
  return desks;
}
