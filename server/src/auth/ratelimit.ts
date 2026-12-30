import type { Pool } from "pg";
import { HOME } from "@core/home";
import { HttpError } from "../core/execute";

// Counters in Postgres, so a limit holds across every instance of the server: a window under a day slides (counted).

/** How far Kuwait's clock is ahead of UTC at `at`, in milliseconds (Kuwait keeps no summer time: +3 hours). */
const homeOffset = (at: number) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: HOME.timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(at)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(at / 1000) * 1000;
};
/**
 * The start of the fixed window `at` falls in. A window of whole days starts at midnight in Kuwait, the day the person
 * is told to "try again tomorrow" in; a shorter one at the epoch's hour (audit CR11-011: a day's limits reset at 03:00).
 */
export function windowStart(windowSeconds: number, at = Date.now()): string {
  const w = windowSeconds * 1000;
  const shift = windowSeconds % 86_400 === 0 ? homeOffset(at) : 0;
  return new Date(Math.floor((at + shift) / w) * w - shift).toISOString();
}

export type Limit = { key: string; max: number; windowSeconds: number };

/**
 * A window shorter than a day slides: what the window before held counts for the part of it still within the window's
 * length back from now (the sliding-window counter), so a limit reached at a window's end isn't reset a moment later,
 * nor one reached at its start held for the whole of it (audit 228 KDR-10). A day's limits stay the calendar day in
 * Kuwait, the day the person is told to try again on.
 */
const slides = (windowSeconds: number) => windowSeconds < 86_400;
const countIn = async (pool: Pool, key: string, window: string) =>
  (await pool.query<{ count: number }>("select count from rate_limits where key = $1 and \"window\" = $2", [key, window])).rows[0]?.count ?? 0;
/** A sliding limit's count at `at`: the window's own, and the window before's for the part of it still in reach. */
export const slidCount = (own: number, before: number, at: number, start: number, w: number) =>
  Math.round((own + before * (1 - (at - start) / w)) * 1e6) / 1e6; // (to a millionth: a share falls in no finer steps)
/** The limit's count now, `add` counted first: the window's own, with the window before's share where it slides. */
async function counted(pool: Pool, { key, windowSeconds }: Limit, add: number, at = Date.now()): Promise<number> {
  const window = windowStart(windowSeconds, at);
  const own = add
    ? (await pool.query<{ count: number }>("insert into rate_limits (key, \"window\", count) values ($1, $2, $3) on conflict (key, \"window\") do update set count = rate_limits.count + $3 returning count", [key, window, add])).rows[0].count
    : await countIn(pool, key, window);
  if (!slides(windowSeconds)) return own;
  const w = windowSeconds * 1000, start = Date.parse(window);
  return slidCount(own, await countIn(pool, key, new Date(start - w).toISOString()), at, start, w);
}

/** Count one more attempt; true while still within the limit. */
export async function hit(pool: Pool, limit: Limit): Promise<boolean> {
  return (await counted(pool, limit, 1)) <= limit.max;
}

/** Whether `limit` is used up, counting nothing (for a limit that counts only failures: `hit` on each). */
export async function spent(pool: Pool, limit: Limit): Promise<boolean> {
  return (await counted(pool, limit, 0)) >= limit.max;
}

/**
 * When one more is taken again, nothing more being counted meanwhile: the minute the window before's share has fallen
 * far enough, or, where the window's own count is over, the minute its share in the next has; the next day for a day's
 * limit. Said to the person as the time to try again (audit 228 KDR-10).
 */
export async function retryAt(pool: Pool, { key, max, windowSeconds }: Limit, at = Date.now()): Promise<string> {
  const w = windowSeconds * 1000, window = windowStart(windowSeconds, at), start = Date.parse(window);
  const own = await countIn(pool, key, window);
  const before = slides(windowSeconds) ? await countIn(pool, key, new Date(start - w).toISOString()) : 0;
  return new Date(freeAt(max, own, before, at, start, w, slides(windowSeconds))).toISOString();
}
/**
 * The first whole minute after `at` at which one more is within `max` (the count, `slidCount`, then at most max - 1),
 * nothing more being counted meanwhile: within this window as the window before's share falls, else in the next, where
 * this window's count is the one before. A window that doesn't slide frees at its end.
 */
export function freeAt(max: number, own: number, before: number, at: number, start: number, w: number, slide: boolean): number {
  const room = Math.max(0, max - 1);
  const t = !slide ? start + w
    : own <= room ? (before ? start + w * (1 - (room - own) / before) : at)
    : start + w + w * (1 - room / own);
  return Math.ceil(Math.max(t - 1e-3, at + 1) / 60_000) * 60_000; // (a thousandth of a millisecond: the division's last digit)
}
/** The refusal of one more past `limit`, with the time to try again (the answer's Retry-After and `retryAt`). */
export const tooMany = async (pool: Pool, limit: Limit, code = "too_many_attempts") =>
  Object.assign(new HttpError(429, code), { retryAt: await retryAt(pool, limit) });
/** Count one more, refused past the limit with the time to try again. */
export async function take(pool: Pool, limit: Limit): Promise<void> {
  if (!(await hit(pool, limit))) throw await tooMany(pool, limit);
}
/** Count `n` more (bytes, say), refused past the limit with the time to try again. */
export async function takeBy(pool: Pool, limit: Limit, n: number): Promise<void> {
  if (!(await hitBy(pool, limit, n))) throw await tooMany(pool, limit);
}
/** Refused while the limit is used up, counting nothing, with the time to try again. */
export async function notSpent(pool: Pool, limit: Limit): Promise<void> {
  if (!(await within(pool, limit))) throw await tooMany(pool, limit);
}
export const LIMITS = {
  // signing in and the second factor are held off by Keycloak's brute-force protection (docs/adr/0015)
  // (a per-address limit is shared by everyone behind one address: a large company's office, a ministry, a hotel at a
  // launch event. It holds off a script, not a room of people; what stops abuse is the limit per mailbox, the e-mail
  // confirmed before anything else, and Sila checking every company by hand)
  register: (ip: string): Limit => ({ key: `register:${ip}`, max: 100, windowSeconds: 3600 }),
  mail: (email: string): Limit => ({ key: `mail:${email}`, max: 5, windowSeconds: 3600 }),
  /** account e-mails one person (`user:<id>`) or one address (`ip:<ip>`) has Sila send, whatever the addresses */
  mailBy: (who: string): Limit => ({ key: `mailby:${who}`, max: who.startsWith("user:") ? 5 : 100, windowSeconds: 3600 }),
  /** an account asked for from a request link: the e-mail to the company's contact, a few times an hour at most */
  claim: (request: string): Limit => ({ key: `claim:${request}`, max: 3, windowSeconds: 3600 }),
  /** asks to join customs sent from one head's link, an hour: a link passed too far stops taking them */
  join: (link: string): Limit => ({ key: `join:${link}`, max: 30, windowSeconds: 3600 }),
  /** a holder checking who a party code names on another platform, before sending an eBL there */
  receiver: (org: string): Limit => ({ key: `receiver:${org}`, max: 60, windowSeconds: 3600 }),
  /** a company named by its e-mail looked up on Sila before it is named (routes/api.ts /api/companies/at), an hour */
  companyAt: (org: string): Limit => ({ key: `companyat:${org}`, max: 120, windowSeconds: 3600 }),
  /** the sandbox's own sign-ins tried, per address (routes/test-sign-in.ts) */
  testSignIn: (ip: string): Limit => ({ key: `testsignin:${ip}`, max: 30, windowSeconds: 900 }),
  /** and wrong passwords per account, an hour, as Keycloak's brute-force protection counts them: a good sign-in counts
   * none, so an account several people share (the demo account) isn't shut by its own use (20 December: ten good
   * sign-ins in an hour shut it) */
  testSignInAccount: (email: string): Limit => ({ key: `testsignin:account:${email}`, max: 10, windowSeconds: 3600 }),
  /** sign-ins started, per address (a flow is kept ten minutes for each) */
  oidc: (ip: string): Limit => ({ key: `oidc:${ip}`, max: 3000, windowSeconds: 600 }),
  /** links that don't exist, per address */
  link: (ip: string): Limit => ({ key: `link:${ip}`, max: 100, windowSeconds: 900 }),
  /** API keys that aren't good, per address */
  apiKey: (ip: string): Limit => ({ key: `apikey:${ip}`, max: 30, windowSeconds: 900 }),
  /** the gateway's notices and payers' returns, per address, a minute (routes/pay.ts; audit 228 KBS-14) */
  payBack: (ip: string): Limit => ({ key: `payback:${ip}`, max: 60, windowSeconds: 60 }),
  /** payments started, per person, an hour (routes/pay.ts) */
  pay: (person: string): Limit => ({ key: `pay:${person}`, max: 20, windowSeconds: 3600 }),
  /** API keys made, per person */
  apiKeyMade: (user: string): Limit => ({ key: `apikeymade:${user}`, max: 10, windowSeconds: 86400 }),
  /** what one person or link uploads, in bytes, an hour: a document's pages and the PDF they are joined into are one
   * document's worth, never so many uploads (audit 228 KDR-10) */
  upload: (who: string): Limit => ({ key: `uploadb:${who}`, max: (who.startsWith("link:") ? 500 : 2048) * 1024 * 1024, windowSeconds: 3600 }),
  /** suggestions sent from the corner of the screen, per person (`user:`) or request link (`link:`) */
  suggestion: (who: string): Limit => ({ key: `suggest:${who}`, max: 30, windowSeconds: 3600 }),
  /** commands, per person (`user:`) or request link (`link:`): a link does one party's few acts on one file */
  commands: (who: string): Limit => ({ key: `cmd:${who}`, max: who.startsWith("link:") ? 120 : 600, windowSeconds: 60 }),
  /** what the commands carry, in bytes, per person or link: far above any day's real work */
  commandBytes: (who: string): Limit => ({ key: `cmdb:${who}`, max: 50 * 1024 * 1024, windowSeconds: 3600 }),
  /** state reads, per person or link (a screen reads it as it opens and when something it shows changes) */
  state: (who: string): Limit => ({ key: `state:${who}`, max: 600, windowSeconds: 300 }),
  /** signings started: a company's own people sign a day's documents (300 an hour); a request link, a few (audit 228
   * KDR-10) */
  signBegin: (who: string): Limit => (who.startsWith("link:") ? { key: `signbegin:${who}`, max: 60, windowSeconds: 900 } : { key: `signbegin:${who}`, max: 300, windowSeconds: 3600 }),
  /** changes to one file's dates */
  fileDates: (file: string): Limit => ({ key: `dates:${file}`, max: 60, windowSeconds: 3600 }),
  /** files downloaded, per person or link */
  download: (who: string): Limit => ({ key: `download:${who}`, max: 1200, windowSeconds: 3600 }),
  /** a history read link by link, per person or link */
  history: (who: string): Limit => ({ key: `history:${who}`, max: 120, windowSeconds: 300 }),
  /** files read onto a form, per uploader */
  read: (who: string): Limit => ({ key: `read:${who}`, max: 60, windowSeconds: 3600 }),
  /** attempts to sign with a typed name, per request link */
  sign: (who: string): Limit => ({ key: `sign:${who}`, max: 20, windowSeconds: 900 }),
  /** the codes Sila e-mails a bank to sign with, for each link */
  signCode: (request: string): Limit => ({ key: `signcode:${request}`, max: 10, windowSeconds: 3600 }),
  /** other eBL platforms calling Sila (DCSA PINT), per address */
  dcsa: (ip: string): Limit => ({ key: `dcsa:${ip}`, max: 600, windowSeconds: 300 }),
  /** the verifier's look-ups, per person signed in (`user:`; a customs officer checking documents) or per address */
  proof: (who: string): Limit => ({ key: `proof:${who}`, max: who.startsWith("user:") ? 120 : 300, windowSeconds: 300 }),
  /** look-ups in Kuwait's tariff (public data), per person signed in or per address */
  tariff: (who: string): Limit => ({ key: `tariff:${who}`, max: who.startsWith("user:") ? 300 : 1200, windowSeconds: 300 }),
};

/** Whom a look-up counts against: the person signed in, or else the address it comes from. */
export const lookerOf = (session: { userId: string } | null, ip: string) => (session ? `user:${session.userId}` : `ip:${ip}`);

/** Count `n` more (bytes, say) at once; true while still within the limit. */
export async function hitBy(pool: Pool, limit: Limit, n: number): Promise<boolean> {
  return (await counted(pool, limit, n)) <= limit.max;
}

/** Where a limit stands, without counting an attempt: true while more are allowed. */
export async function within(pool: Pool, limit: Limit): Promise<boolean> {
  return (await counted(pool, limit, 0)) < limit.max;
}

export async function sweepRateLimits(pool: Pool) {
  await pool.query("delete from rate_limits where \"window\" < now() - interval '1 day'");
}
