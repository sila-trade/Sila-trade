import { counted, msg, inLang } from "./msg";
import type { Entered } from "./actions";
import { ENTERED_LIMITS, LINE_MAX } from "./types";

type Range = readonly [number, number];
const L0 = ENTERED_LIMITS, AMOUNT: Range = [0, L0.amountMax], PACKAGES: Range = [0, L0.packagesMax];
/** The figures a document's details state, each with the range the server holds on it (core/registry.ts): the details
 *  themselves, what a certificate covers, and each goods line. A figure past its range is said with its field before
 *  signing; the server's own refusal reads only that something isn't in the form it expects (audit FC-101). */
export const FIGURES: { top: Record<string, Range>; covers: Record<string, Range>; line: Record<string, Range> } = {
  top: { total: AMOUNT, grossKg: AMOUNT, netKg: AMOUNT, premium: AMOUNT, afterImport: AMOUNT, packages: PACKAGES, usanceDays: [L0.usanceMin, L0.usanceMax], toleranceLess: [0, L0.toleranceMax] },
  covers: { qty: AMOUNT, netKg: AMOUNT, grossKg: AMOUNT, packages: PACKAGES },
  line: { qty: AMOUNT, unitPrice: AMOUNT, value: AMOUNT, netKg: AMOUNT, grossKg: AMOUNT, packages: PACKAGES, year: [L0.yearMin, L0.yearMax], duty: AMOUNT },
};
const outside = (v: unknown, [min, max]: Range) => typeof v === "number" && (v < min || v > max);
/** The first figure past its range: its field, its line (where it is a line's), and the range. */
function figureOut(e: Entered): { key: string; range: Range; line?: number } | undefined {
  for (const [k, r] of Object.entries(FIGURES.top)) if (outside((e as Record<string, unknown>)[k], r)) return { key: k, range: r };
  for (const [k, r] of Object.entries(FIGURES.covers)) if (outside((e.covers as Record<string, unknown> | undefined)?.[k], r)) return { key: k, range: r };
  for (const [i, l] of (e.lines ?? []).entries()) for (const [k, r] of Object.entries(FIGURES.line)) if (outside((l as Record<string, unknown>)[k], r)) return { key: k, range: r, line: i };
}

/** The counts and ranges Sila takes beyond a field's length (ENTERED_LIMITS), as the server holds them, each said with
 *  its field before signing (the server's refusal reads only that something isn't in the form it expects). */
export function overLimit(e: Entered, tx: (en: string, ar: string) => string): string | null {
  const L = ENTERED_LIMITS;
  if ((e.lines?.length ?? 0) > L.lines) return inLang(tx, msg("limits.overLimit.1", { lines: { n: L.lines } }));
  const bad = (e.lines ?? []).findIndex((l) => l.packages !== undefined && !Number.isInteger(l.packages));
  if (bad >= 0) return inLang(tx, msg("limits.overLimit.2", { bad: { n: bad + 1 } }));
  if (e.packages !== undefined && !Number.isInteger(e.packages)) return inLang(tx, msg("limits.x1"));
  const c = e.covers;
  if (c?.packages !== undefined && !Number.isInteger(c.packages)) return inLang(tx, msg("limits.x2"));
  if ((c?.batches?.length ?? 0) > L.batches) return inLang(tx, msg("limits.overLimit.3", { batches: { n: L.batches } }));
  const longBatch = c?.batches?.find((x) => x.length > LINE_MAX.batch);
  if (longBatch) return inLang(tx, msg("limits.overLimit.4", { count: counted("character", LINE_MAX.batch), slice: { code: `${longBatch.slice(0, 20)}` } }));
  if ((c?.models?.length ?? 0) > L.models) return inLang(tx, msg("limits.overLimit.5", { models: { n: L.models } }));
  const longModel = c?.models?.find((x) => x.length > LINE_MAX.model);
  if (longModel) return inLang(tx, msg("limits.overLimit.6", { count: counted("character", LINE_MAX.model), slice: { code: `${longModel.slice(0, 20)}` } }));
  if ((e.ter?.number?.length ?? 0) > L.terNumber) return inLang(tx, msg("limits.overLimit.7", { count: counted("character", L.terNumber) }));
  if ((e.calls?.length ?? 0) > L.calls) return inLang(tx, msg("limits.overLimit.8", { count: counted("document", L.calls) }));
  if (e.cover !== undefined && (e.cover < L.coverMin || e.cover > L.coverMax)) return inLang(tx, msg("limits.overLimit.9", { coverMin: { n: L.coverMin }, coverMax: { n: L.coverMax } }));
  if (e.presentationDays !== undefined && (!Number.isInteger(e.presentationDays) || e.presentationDays < L.presentationMin || e.presentationDays > L.presentationMax))
    return inLang(tx, msg("limits.overLimit.10", { presentationMin: { n: L.presentationMin }, presentationMax: { n: L.presentationMax } }));
  if (e.tolerance !== undefined && (e.tolerance < 0 || e.tolerance > L.toleranceMax)) return inLang(tx, msg("limits.overLimit.11", { toleranceMax: { n: L.toleranceMax } }));
  const out = figureOut(e);
  if (out) {
    const said = { line: { code: out.line !== undefined ? String(out.line + 1) : "" }, field: { msg: msg("entry.fieldName", { f: { key: out.key } }), noun: true as const }, max: { n: out.range[1] } };
    return inLang(tx, out.range[0] > 0 ? msg("entry.range", { ...said, min: { n: out.range[0] } }) : msg("entry.tooBig", said));
  }
  return null;
}

