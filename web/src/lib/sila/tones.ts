import type { Tone } from "../labels";

/**
 * Every badge's tone, from one place: a status is one colour on every screen (a risk read "low" was green on the
 * diligence card and grey on customs' list and the agency's line). Screens call these and decide no tone of their own
 * (server/scripts/check-facts.mjs badge-tones). Badges are for real status only (CLAUDE.md, Design).
 */
type Badged = Extract<Tone, "ok" | "warn" | "bad" | "neutral">;
/** A risk or a customs signal level: high looks closely (bad), medium is worth a check (warn), low is minor (neutral),
 *  none is clear (ok). */
export const riskTone = (r?: string): Badged => (r === "high" ? "bad" : r === "medium" ? "warn" : r === "low" ? "neutral" : "ok");
/** Something still waiting on an answer (a question, a request): open is warn, answered ok. */
export const openTone = (open: boolean): Badged => (open ? "warn" : "ok");
/** A test or a check's result: passed ok, failed bad. */
export const passTone = (pass: boolean): Badged => (pass ? "ok" : "bad");
/** A finding's severity: high bad, anything less warn. */
export const severityTone = (s?: string): Badged => (s === "high" ? "bad" : "warn");
/** A company's verification, or a review of it: verified ok, waiting warn, rejected bad, none yet neutral. */
export const verifiedTone = (v?: string): Badged => (v === "verified" ? "ok" : v === "pending" || v === "pending_review" ? "warn" : v === "rejected" ? "bad" : "neutral");
/** A body's decision on goods, as recorded: a refusal (refused, re-export, destruction) bad, released ok, anything
 *  conditional warn (agency.ts isRefusal). */
export const decisionTone = (refusal: boolean, released: boolean): "ok" | "warn" | "bad" => (refusal ? "bad" : released ? "ok" : "warn");
/** A broker's appointment: in force ok, waiting on a signature or an answer warn, ended neutral. */
export const mandateTone = (state?: string): Badged => (state === "active" ? "ok" : state === "pending" || state === "requested" ? "warn" : "neutral");
/** A paper with a validity: expired bad, expiring soon warn, valid ok. */
export const validityTone = (expired: boolean, soon: boolean): Badged => (expired ? "bad" : soon ? "warn" : "ok");
/** A company's due diligence and monitoring status (kyb.ts KybStatus): verified ok, held or refused bad, under review warn. */
export const kybTone = (s?: string): Badged => (s === "verified" ? "ok" : s === "hold" || s === "refused" ? "bad" : s === "review" ? "warn" : "neutral");
