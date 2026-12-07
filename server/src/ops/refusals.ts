import type { Check } from "./status";

// Attacks show as refusals: wrong passwords at Keycloak, refused sessions and keys (401, 403), and requests over their
// limits (429). Each is logged already; this counts them minute by minute, in this process, so a spike turns the
// monitoring page's check red and Sila's admin is told (ops/alerts.ts; audit SEC-A023, ASVS V8.1.4, V11.1.7).

const MINUTE = 60_000;
/** The minutes kept: the window the check reads, and no more. */
export const WINDOW_MIN = 15;
/** Past these in the window, the check is red: well above what people mistyping or a page left open give. */
export const LIMITS = { refused: 60, limited: 30, signIns: 30 };

type Minute = { at: number; refused: number; limited: number };
const minutes: Minute[] = [];

/** A response to note: 401 and 403 are refusals, 429 a limit reached; anything else isn't counted. */
export function noteRefusal(status: number, now = Date.now()) {
  if (status !== 401 && status !== 403 && status !== 429) return;
  const at = Math.floor(now / MINUTE);
  let m = minutes.at(-1);
  if (!m || m.at !== at) { m = { at, refused: 0, limited: 0 }; minutes.push(m); }
  if (status === 429) m.limited++; else m.refused++;
  while (minutes.length && minutes[0].at <= at - WINDOW_MIN) minutes.shift();
}

/** The refusals and limits reached in the last window. */
export function refusalsIn(now = Date.now()) {
  const from = Math.floor(now / MINUTE) - WINDOW_MIN;
  return minutes.filter((m) => m.at > from).reduce((t, m) => ({ refused: t.refused + m.refused, limited: t.limited + m.limited }), { refused: 0, limited: 0 });
}
/** (tests: start again) */
export const clearRefusals = () => { minutes.length = 0; };

/** The check on the monitoring page: red past any limit; `signIns` is Keycloak's failed sign-ins, when it was read. */
export function refusalsCheck(c: { refused: number; limited: number }, signIns: number | null): Check {
  const over = c.refused >= LIMITS.refused || c.limited >= LIMITS.limited || (signIns ?? 0) >= LIMITS.signIns;
  const kc = signIns === null ? { en: "failed sign-ins not read from Keycloak", ar: "لم تُقرأ محاولات الدخول الفاشلة من Keycloak" }
    : { en: `${signIns} failed sign-in${signIns === 1 ? "" : "s"} at Keycloak`, ar: `محاولات دخول فاشلة في Keycloak: ${signIns}` };
  return { name: "security:refusals", ok: !over,
    detail: `In the last ${WINDOW_MIN} min: ${c.refused} request${c.refused === 1 ? "" : "s"} refused (401, 403), ${c.limited} over a limit (429), ${kc.en}${over ? ". Above the usual: see the server's log for where they come from" : ""}`,
    ar: `في آخر ${WINDOW_MIN} دقيقة: طلبات مرفوضة (401، 403): ${c.refused}؛ طلبات تجاوزت الحد (429): ${c.limited}؛ ${kc.ar}${over ? ". أعلى من المعتاد: راجعوا سجل الخادم لمعرفة مصدرها" : ""}` };
}
