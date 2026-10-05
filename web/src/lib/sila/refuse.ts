import type { Bi } from "../i18n";

/**
 * A command the rules refuse: who may not do it, or what has to happen first. Every action says why in plain words;
 * the browser shows it, the server answers 409 with it and logs the command as refused, and nothing changes. A command
 * that finds the change already made (a link opened twice, a page seen again) is not refused: it changes nothing.
 */
export class Refused extends Error {
  constructor(public code: string, public reason: Bi) { super(reason.en); }
}

/** Go on only if `ok`; otherwise refuse with the reason. */
export function need(ok: unknown, code: string, en: string, ar: string): asserts ok {
  if (!ok) throw new Refused(code, { en, ar });
}

/** The first of a step's blockers, refused. */
export function needNone(blockers: readonly { code: string; reason: Bi }[]) {
  const first = blockers[0];
  if (first) throw new Refused(first.code, first.reason);
}

/** What stands in the way of a step, in order: its code and the reason in both languages. */
export type Blocker = { code: string; reason: Bi };
export const blocker = (code: string, en: string, ar: string): Blocker => ({ code, reason: { en, ar } });
