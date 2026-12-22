/**
 * A figure over a set of things, and none over an empty set: an average or a share of nothing is no figure, never 0
 * ("files were sent on the day of arrival on average" over none, SIM-S3-013; an empty chart's "avg 0", FL-03; "0%" of no
 * documents on Sila's overview). Every average and share a screen shows is made here.
 */
export const meanOf = (xs: number[]): number | undefined => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : undefined);
/** A whole-number percentage of `of`, none where there is nothing to take it of. */
export const shareOf = (n: number, of: number): number | undefined => (of > 0 ? Math.round((n / of) * 100) : undefined);
