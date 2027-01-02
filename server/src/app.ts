import { diligenceFrom, type DiligenceCtx } from "./diligence/diligence";
import fs from "node:fs";
import { batchMail } from "./mail/burst";
import { useFilesKey } from "./core/blobs";
import { useRowSecret } from "./core/sealed";
import path from "node:path";
import Fastify, { type FastifyInstance, LogController } from "fastify";
import cookie from "@fastify/cookie";
import fastifyStatic from "@fastify/static";
import type { Pool } from "pg";
import type { Config } from "./config";
import { PUBLIC_NODES } from "@ledger/index";
import { Bus } from "./http/bus";
import { hidden, movedTo, publicPages, robotsTxt, searchHost, sitemapXml } from "./http/search";
import { apiRoutes } from "./routes/api";
import { authRoutes } from "./routes/auth";
import { oidcRoutes } from "./routes/oidc";
import { keycloakOn } from "./auth/accounts";
import { idpCheck, idpEnd } from "./auth/kc-session";
import { wakeIdp, wakeUrlOf } from "./auth/oidc";
import { checkSessionsWith, endSessionsWith, secureSessionCookie } from "./auth/sessions";
import { noteRefusal } from "./ops/refusals";
import { useSecrets } from "./auth/yearly";
import { dcsaFrom, type DcsaCtx } from "./dcsa/pint";
import { dcsaRoutes } from "./routes/dcsa";
import { ledgerRoutes } from "./routes/ledger";
import { signRoutes } from "./routes/sign";
import { readerRoutes } from "./routes/reader";
import { readerFrom, type ReaderCtx } from "./reader/reader";
import { opsRoutes } from "./routes/ops";
import { screeningRoutes } from "./routes/screening";
import { screeningFrom, type ScreeningCtx } from "./screening/screening";
import { regulationRoutes } from "./routes/regulation";
import { regulationFrom, type RegulationCtx } from "./regulation/watch";
import { suggestionRoutes } from "./routes/suggestions";
import { payRoutes } from "./routes/pay";
import { testRoutes } from "./routes/test";
import { testSignInRoutes } from "./routes/test-sign-in";
import { touch } from "./ops/idle";

// The app server (docs/adr/0005): the API and the live web build from one origin.

// the browser may connect to two other places: the public chain node, where a page asks it directly, and Keycloak,
// which the browser wakes on a host that sleeps when idle (auth/oidc wakeUrlOf)
/** The node the browser's verifier asks: its own for the anchor's chain (ledger/chain.ts PUBLIC_NODES), never one Sila sets. */
const verifierNode = (c: Config) => (c.ANCHOR_CHAIN_ID !== undefined ? PUBLIC_NODES[c.ANCHOR_CHAIN_ID] : undefined);
const csp = (rpc?: string, secure = false, idp?: string, own?: { scripts: string; styles?: string }) => [
  "default-src 'self'", own?.scripts ?? "script-src 'self' 'unsafe-inline'", own?.styles ?? "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:",
  "media-src 'self' blob:", `connect-src 'self'${rpc ? ` ${new URL(rpc).origin}` : ""}${idp ? ` ${new URL(idp).origin}` : ""}`, "frame-src 'self' blob:", "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
  // over HTTPS only (a local server on http://localhost would ask for itself over HTTPS)
  ...(secure ? ["upgrade-insecure-requests"] : []),
].join("; ");

/** A page's own policy, as the build pinned its inline scripts and styles by hash in its <head> (web/scripts/csp.mjs): read once. */
const pagePolicies = new Map<string, { scripts: string; styles?: string } | undefined>();
function ownPolicy(file: string) {
  if (!pagePolicies.has(file)) {
    const meta = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(fs.readFileSync(file, "utf8"))?.[1].split(";").map((d) => d.trim());
    const scripts = meta?.find((d) => d.startsWith("script-src ")), styles = meta?.find((d) => d.startsWith("style-src "));
    pagePolicies.set(file, scripts ? { scripts, styles } : undefined);
  }
  return pagePolicies.get(file);
}

/**
 * What the log never writes: a person's e-mail address, under any of the names a line may carry it by, at the top or one
 * level down. Audit SEC-A008, PS-07: the log transport wrote each recipient and subject to the host's log, and the fix
 * changed a health line, not the log; the rule now holds for every line, whatever its author passes.
 */
export const LOG_REDACT = { paths: ["to", "cc", "bcc", "email", "emails", "recipient", "*.to", "*.cc", "*.bcc", "*.email", "*.emails", "*.recipient"], censor: "-" };

/**
 * An e-mail address as it sits in a written log line (JSON text): never across a quote or a backslash, and never
 * starting at an escape's letter ("\nfatima@…" masks "fatima@…"), so the line stays JSON.
 */
const ADDRESS = /(?<!\\)[^\s@<>()[\]"',;:\\]+@[^\s@<>()[\]"',;:\\]+/g;
/**
 * The logger's rules, for every line: the names above redacted, and then any address masked in the line as written,
 * whatever its key, depth or place (the message included). Audit 4 PS-18: a provider's error ("550 … fatima@example.com
 * …") went to the log under `err`, which no name reaches; the rule is the text's, not the key's. On the written line,
 * after every serializer: masking the values before them rewrote Fastify's request object, and the request lines lost
 * their method and address (release run 453).
 */
/**
 * The address of a person's machine (IPv4, or IPv6 of three colons or more: a time of day has two), masked on every
 * line as an e-mail address is: the log keeps the request's number and its user, never where it came from (audit 228
 * KSEC-10). The rate limits and sessions that need it read it from the request, not the log.
 */
const MACHINE = /\b(?:\d{1,3}\.){3}\d{1,3}\b|(?<![\w:])(?:[0-9a-f]{0,4}:){3,7}[0-9a-f]{0,4}(?![\w:])/gi;
export const maskAddresses = (line: string) => line.replace(ADDRESS, "-").replace(MACHINE, "-");
export const LOG_RULES = { redact: LOG_REDACT, hooks: { streamWrite: maskAddresses } };

/** A request as the log keeps it: the query's values never written (links, invitations and resets carry tokens there),
 * and not where it came from (audit 228 KSEC-10). */
export const logReq = (r: { method: string; url: string }) =>
  ({ method: r.method, url: String(r.url).replace(/([?&][^=&#]*=)[^&#]*/g, "$1-") });

/**
 * TRUST_PROXY as Fastify takes it: every proxy, the trusted proxies' addresses, or a hop count (the nearest n hops
 * trusted, counted from the socket; Fastify refuses a bare number, so it goes as a function)
 */
export function proxies(v: string): boolean | string[] | ((address: string, hop: number) => boolean) {
  if (v === "true" || v === "false") return v === "true";
  if (/^\d+$/.test(v)) { const n = Number(v); return (_address: string, hop: number) => hop < n; }
  return v.split(",").map((x) => x.trim()).filter(Boolean);
}

export async function buildApp(config: Config, pool: Pool, bus = new Bus(), dcsa?: DcsaCtx | null, reader?: ReaderCtx | null, screening?: ScreeningCtx | null, regulation?: RegulationCtx | null, diligence?: DiligenceCtx | null): Promise<FastifyInstance> {
  // a file's e-mails to one address wait together this long (mail/burst.ts)
  batchMail({ quiet: config.MAIL_BATCH_MINUTES ?? 0, max: config.MAIL_BATCH_MAX_MINUTES });
  // the key files are kept under (core/blobs.ts)
  useFilesKey(config);
  // and the key a request link's token is sealed under where it is stored (core/sealed.ts)
  useRowSecret(config.APP_SECRET, config.APP_SECRET_PREVIOUS);
  const app = Fastify({
    // a request is logged by its method, its path and the names of its query values, never the values: links,
    // invitations and resets carry their one-time tokens there
    logger: config.LOG_LEVEL === "silent" ? false : { level: config.LOG_LEVEL, serializers: { req: logReq }, ...LOG_RULES },
    bodyLimit: 1024 * 1024,
    trustProxy: proxies(config.TRUST_PROXY),
    // a request has five minutes to arrive (a 25 MB upload over a slow line), so a trickled body can't hold a socket
    requestTimeout: 300_000,
    logController: new LogController({ disableRequestLogging: config.NODE_ENV === "test" }),
  });
  // anything the routes didn't answer themselves: Fastify's own refusals as they are, everything else a plain 500 with
  // the detail in the log, not in the answer
  app.setErrorHandler((e: Error & { statusCode?: number; code?: string }, req, reply) => {
    const status = typeof e.statusCode === "number" && e.statusCode >= 400 && e.statusCode < 500 ? e.statusCode : 500;
    if (status === 500) { req.log.error({ err: e }, "unhandled"); return reply.code(500).send({ error: "internal" }); }
    // (a body past the route's limit, said by its own code the screens word, not Fastify's English: audit t8-12)
    // (an upload past its own limit by the code the screens word for a file, never the command's: final audit FB-10)
    const upload = req.url.split("?")[0] === "/api/blobs";
    if (e.code === "FST_ERR_CTP_BODY_TOO_LARGE") return reply.code(413).send({ error: upload ? "file_too_large" : "body_too_large" });
    // (a body of a type the route doesn't take, an HTML page or an SVG sent as an upload among them: the file refusal the
    // screens word, never Fastify's English; audit run 2 t8-11. Any other refusal of Fastify's own is said by Sila's code
    // for a malformed request, its detail in the log)
    if (e.code === "FST_ERR_CTP_INVALID_MEDIA_TYPE") return reply.code(415).send({ error: upload ? "unsupported_file" : "invalid_request" });
    if (e.code?.startsWith("FST_")) { req.log.info({ code: e.code }, "refused by the framework"); return reply.code(status).send({ error: "invalid_request" }); }
    return reply.code(status).send({ error: e.code ?? "invalid", message: e.message });
  });
  await app.register(cookie);
  const CSP = csp(verifierNode(config), config.secure, keycloakOn(config) ? wakeUrlOf(config) : undefined);
  // the host search engines may read, if any (http/search.ts): Production's own domain; never Test
  const SEARCH = searchHost(config);

  // refused requests and limits reached, counted for the monitoring check on attacks (ops/refusals.ts; audit SEC-A023)
  // (a page whose session ended asks for its event stream again, a minute apart: not an attack, SIM-S3-010)
  app.addHook("onResponse", async (req, reply) => { if (req.url.startsWith("/api/") && !(reply.statusCode === 401 && req.url.split("?")[0] === "/api/events")) noteRefusal(reply.statusCode); });
  app.addHook("onSend", async (req, reply, payload) => {
    if (hidden(SEARCH, req)) reply.header("x-robots-tag", "noindex, nofollow");
    reply.header("x-content-type-options", "nosniff");
    reply.header("referrer-policy", "strict-origin-when-cross-origin");
    reply.header("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()");
    if (config.secure) reply.header("strict-transport-security", "max-age=31536000; includeSubDomains");
    if (!req.url.startsWith("/api/")) {
      // a page carries its own inline scripts' and styles' hashes here too (pageCsp below); what has none of its own (a script, an
      // image, a build without the pinning) gets the general one, which a page's own <meta> narrows where it has one
      if (!reply.hasHeader("content-security-policy")) reply.header("content-security-policy", CSP);
      // Sila's pages keep the signing window they open able to answer them (Keycloak's sign-in, docs/adr/0015). The
      // API's redirects carry no opener policy: one on the way back from Keycloak would cut the window off
      reply.header("cross-origin-opener-policy", "same-origin-allow-popups");
      // Sila's own pages may frame its pages (the site shows real product screens, app/show); no other site may
      reply.header("x-frame-options", "SAMEORIGIN");
    } else {
      reply.header("x-frame-options", "DENY");
      // a page the API serves (the signing window's, sign-in's waiting page) sets its own policy; anything else runs nothing
      if (!reply.hasHeader("content-security-policy")) reply.header("content-security-policy", "default-src 'none'; frame-ancestors 'none'");
      // what the API answers is someone's trade data: never kept by a browser or a proxy, never read by another site
      if (!reply.hasHeader("cache-control")) reply.header("cache-control", "no-store");
      if (!reply.hasHeader("cross-origin-resource-policy")) reply.header("cross-origin-resource-policy", "same-origin");
    }
    return payload;
  });

  // a request to the API is someone using Sila: the background work runs again (ops/idle.ts); the health check isn't
  app.addHook("onRequest", async (req) => { if (req.url.startsWith("/api/") && !req.url.startsWith("/api/health")) touch(); });
  // a request to Sila wakes Keycloak too, on a host that sleeps when idle, before anyone presses "Sign in"
  if (keycloakOn(config)) app.addHook("onRequest", async () => { wakeIdp(config); });
  authRoutes(app, pool, config, bus);
  // the sandbox's own sign-in, where its settings hold the code (refused on Production: config.ts)
  testSignInRoutes(app, pool, config);
  // a Sila session lives as long as the Keycloak session it came from (docs/adr/0015)
  // (the session cookie with the __Host- prefix on an https site: audit SEC-A024)
  secureSessionCookie(config.secure);
  // (the years' keys for the personal data kept for a period, opened with the app's secrets: OD-73)
  useSecrets(config.APP_SECRET, config.APP_SECRET_PREVIOUS);
  checkSessionsWith(keycloakOn(config) ? idpCheck(pool, config) : null);
  endSessionsWith(keycloakOn(config) ? idpEnd(config) : null);
  // Keycloak's back channel posts a form: only these routes read one, so a form posted anywhere else is still refused
  await app.register(async (kc) => {
    kc.addContentTypeParser("application/x-www-form-urlencoded", { parseAs: "string", bodyLimit: 16 * 1024 }, (_req, body, done) => done(null, body));
    oidcRoutes(kc, pool, config);
  });
  const interop = dcsa === undefined ? await dcsaFrom(config, (c) => bus.publish(c)) : dcsa;
  apiRoutes(app, pool, config, bus, !!interop);
  dcsaRoutes(app, pool, config, interop);
  ledgerRoutes(app, pool, config);
  signRoutes(app, pool, config, bus);
  readerRoutes(app, pool, config, reader === undefined ? readerFrom(config) : reader, bus);
  screeningRoutes(app, pool, config, bus, screening === undefined ? screeningFrom(config) : screening, diligence === undefined ? diligenceFrom(config) : diligence);
  regulationRoutes(app, pool, config, bus, regulation === undefined ? regulationFrom(config) : regulation);
  opsRoutes(app, pool, config, {
    anchoring: !!(config.ANCHOR_RPC_URL && config.ANCHOR_CONTRACT && config.ANCHOR_KEY),
    screening: screening === undefined ? config.SCREENING === "on" : !!screening,
    benchmarks: config.BENCHMARKS === "on", fx: config.FX_RATES === "on", screeningHours: config.SCREENING_EVERY_HOURS,
    regulationHours: (regulation === undefined ? config.REGULATION_WATCH === "on" : !!regulation) ? config.REGULATION_WATCH_EVERY_HOURS : undefined,
    diligenceDays: (diligence === undefined ? config.DILIGENCE === "on" : !!diligence) ? config.DILIGENCE_EVERY_DAYS : undefined,
  });
  suggestionRoutes(app, pool, config);
  payRoutes(app, pool, config, bus);
  testRoutes(app, pool, config, bus);
  app.decorate("bus", bus);
  app.get("/robots.txt", async (req, reply) => reply.type("text/plain; charset=utf-8").header("cache-control", "public, max-age=3600").send(robotsTxt(SEARCH, req)));

  // the live web build, when there is one
  const root = config.WEB_ROOT ? path.resolve(config.WEB_ROOT) : "";
  if (root && fs.existsSync(path.join(root, "index.html"))) {
    // a page's policy names its own inline scripts by hash, as its <meta> does: no inline script runs otherwise
    const pageCsp = (file: string) => { const own = ownPolicy(file); return own ? csp(verifierNode(config), config.secure, keycloakOn(config) ? wakeUrlOf(config) : undefined, own) : undefined; };
    // the public pages, for search engines at the domain (http/search.ts); none anywhere else
    const pages = publicPages(root);
    app.get("/sitemap.xml", async (req, reply) => SEARCH && !hidden(SEARCH, { headers: req.headers, url: "/" })
      ? reply.type("application/xml; charset=utf-8").header("cache-control", "public, max-age=3600").send(sitemapXml(SEARCH, pages))
      : reply.callNotFound());
    await app.register(fastifyStatic, {
      root, index: ["index.html"], redirect: true, wildcard: true, extensions: ["html"],
      setHeaders: (res, file) => {
        res.header("cache-control", file.includes(`${path.sep}_next${path.sep}static${path.sep}`) ? "public, max-age=31536000, immutable" : "no-cache");
        const own = file.endsWith(".html") ? pageCsp(file) : undefined;
        if (own) res.header("content-security-policy", own);
      },
    });
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith("/api/")) return reply.code(404).send({ error: "not_found" });
      const moved = movedTo(req.url);
      if (moved) return reply.redirect(moved, 301);
      const own = pageCsp(path.join(root, "404.html"));
      if (own) reply.header("content-security-policy", own);
      return reply.code(404).type("text/html").send(fs.createReadStream(path.join(root, "404.html")));
    });
  } else {
    app.setNotFoundHandler((_req, reply) => reply.code(404).send({ error: "not_found" }));
  }
  return app;
}
