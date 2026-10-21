// The configurations a file can be opened with, generated rather than picked: every choice a file is opened with
// (payment, Incoterms rule, carriage, goods, who sells), and the paces the parties may keep. Walking every combination
// is out of reach (thousands, at over a second each), so the walks cover every pair of choices at least once: a defect
// that needs two choices together to show (a credit with a sea waybill, a collection by road) is met by some walk. A
// full product, for a night run, is `every`.

/** The values of each choice, and whether a combination of them can be opened at all. */
export type Dims = Record<string, readonly string[]>;
export type Combo = Record<string, string>;

/** Every combination of the choices that `valid` lets through. */
export function every(dims: Dims, valid: (c: Combo) => boolean = () => true): Combo[] {
  let out: Combo[] = [{}];
  for (const [k, vs] of Object.entries(dims)) out = out.flatMap((c) => vs.map((v) => ({ ...c, [k]: v })));
  return out.filter(valid);
}

/**
 * Combinations that together meet every pair of values two choices can take together (of the pairs some valid
 * combination has), greedily: each pick the one meeting most pairs not met yet, ties to the first, so the set is the
 * same on every run. The pairs `covered` (walks made elsewhere) meet count as met.
 */
export function pairwise(dims: Dims, valid: (c: Combo) => boolean = () => true, covered: Combo[] = []): Combo[] {
  const keys = Object.keys(dims), all = every(dims, valid);
  const pairs = (c: Combo) => keys.flatMap((a, i) => keys.slice(i + 1).map((b) => `${a}=${c[a]}|${b}=${c[b]}`));
  // (each pair as a number, each combination's pairs once, and which combinations hold each pair: a pick then only
  // lowers the gain of the combinations sharing a pair it met, rather than every combination being counted again)
  const ids = new Map<string, number>(), holders: number[][] = [];
  const of = all.map((c, ci) => pairs(c).map((p) => { let id = ids.get(p); if (id === undefined) { id = ids.size; ids.set(p, id); holders.push([]); } holders[id].push(ci); return id; }));
  const open = new Uint8Array(ids.size).fill(1);
  for (const c of covered) for (const p of pairs(c)) { const id = ids.get(p); if (id !== undefined) open[id] = 0; }
  const gain = of.map((ps) => ps.filter((p) => open[p]).length);
  const out: Combo[] = [];
  for (;;) {
    let best = 0;
    for (let ci = 1; ci < all.length; ci++) if (gain[ci] > gain[best]) best = ci;
    if (!all.length || gain[best] <= 0) break;
    out.push(all[best]);
    for (const p of of[best]) if (open[p]) { open[p] = 0; for (const ci of holders[p]) gain[ci]--; }
  }
  return out;
}

/** The pairs of values a set of combinations leaves unmet, of those some valid combination has. */
export function unmet(dims: Dims, walked: Combo[], valid: (c: Combo) => boolean = () => true): string[] {
  const keys = Object.keys(dims);
  const pairs = (c: Combo) => keys.flatMap((a, i) => keys.slice(i + 1).map((b) => `${a}=${c[a]}|${b}=${c[b]}`));
  const met = new Set(walked.flatMap(pairs));
  return [...new Set(every(dims, valid).flatMap(pairs))].filter((p) => !met.has(p)).sort();
}
