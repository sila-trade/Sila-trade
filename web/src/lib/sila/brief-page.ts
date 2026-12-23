import type { Bi } from "../i18n";
import { shareOf } from "./stats";
import { briefOf, PROBLEMS, type Problem, SIGNALS, type SignalKind } from "./brief";
import { briefSummaryWords, reviewedOfWords, stakeOnWords, thisWeekWords } from "./brief-words";
import { customsSide, DAY, reachedCustomsAt } from "./engine";
import type { Shipment, State } from "./types";

// The integrity brief for the head of a post (customs/brief), as data: every figure counted from the files shared with
// the post, the summary, the files per week, the problems the checks found and the signals on the files. The page lays
// it out and draws its charts, and counts nothing.

/** The brief over `files` (those shared with the post) as `now` reads it. */
export function briefPage(st: State, files: Shipment[], now: number) {
  const g = briefOf(st, files, now);
  // files shared with the post in each of the last eight weeks, oldest first, this week last
  const weekly = Array.from({ length: 8 }, (_, i) => files.filter((s) => {
    const ago = Math.floor((now - new Date(reachedCustomsAt(s) ?? customsSide(s).sharedAt ?? s.createdAt).getTime()) / (7 * DAY));
    return ago === 7 - i;
  }).length);
  const problems = (Object.keys(PROBLEMS) as Problem[]).map((k) => ({ data: { key: k, n: g.problems[k] }, label: PROBLEMS[k] }));
  const signals = (Object.keys(SIGNALS) as SignalKind[]).map((k) => ({ data: { key: k, n: g.signals[k] }, label: SIGNALS[k] }));
  const flagged = signals.reduce((n, k) => n + k.data.n, 0);
  return {
    data: { g, weekly, flagged, sent: weekly.reduce((a, x) => a + x, 0), reviewedShare: shareOf(g.reviewed, g.files) },
    // (a hint over no files says nothing: "0 of 0 current files", "on 0 files" said nothing a reader could use, audit r2
    // FF-109)
    hints: {
      ...(weekly.some((n) => n > 0) && { week: thisWeekWords(weekly[7]) }),
      ...(g.files > 0 && { reviewed: reviewedOfWords(g.reviewed, g.files) }),
      ...(g.staked > 0 && { stake: stakeOnWords(g.staked) }),
    } as Partial<Record<"week" | "reviewed" | "stake", Bi>>,
    summary: briefSummaryWords(st, g),
    problems, signals,
  };
}
export type BriefPage = ReturnType<typeof briefPage>;
