import { declStage, dutyOf, goodsLines, isClosed, originClaim } from "./engine";
import { codesBlockedWhy, govChecks, sheetDuty } from "./filing";
import { GOODS_UI } from "./broker-ui";
import { checksCountWords, claimWords, codesConfirmedWords, dutyGapWords, goodsWaitingWords, moreChecksWords, shortCodeWords, specificDutyWords, unlistedCodeWords } from "./goods-words";
import { antiDumpingSaid } from "./regulation/words";
import { isFileBroker } from "./policy";
import { customsSettles, dutyGap, postponedSaid } from "./tariff";
import type { Shipment, State } from "./types";
import { codesConfirmed, rowDoc, rowDocId } from "./rows";

// The goods and duty card on the importer's and the broker's file (goods.tsx GoodsCard), as one reader sees it: whether
// the invoice's lines are in, each line's notes, the duty-free claim, the customs system's figure against the estimate,
// and the codes. The screen lays it out and decides nothing; the walks read the same with the page that draws it (page.ts), so the same
// scenario reads the same, for every company (the owner, 5 November). What it carries to lay itself out is under `data`.

/** The goods and duty card, for one reader (`org`, in its workspace `ws`). */
export function dutyCard(st: State, s: Shipment, org: string, ws?: string) {
  const inv = s.checklist.find((i) => i.type === "INV" && rowDocId(i));
  // the goods as the declaration states them: the file's lines (of an invoice shipped in parts, the part it carries)
  const lines = inv && rowDoc(st, inv)?.lines?.length ? goodsLines(st, s) : [];
  if (!lines.length) return { waiting: goodsWaitingWords(st, s) };
  // the duty as the declaration sheet estimates it; duty-free on a GCC or Arab origin only once its certificate backs it
  const est = sheetDuty(st, s), claim = est.kwd === 0 ? originClaim(st, s) : undefined;
  const unbacked = claim && claim.state !== "pass" && claim.state !== "warn" && claim.stake > 0 ? claim.stake : 0;
  const gap = dutyOf(s) && est.rated ? dutyGap(dutyOf(s)!.amount, est.kwd) : undefined;
  return {
    waiting: undefined,
    data: { lines, est },
    rows: est.each.map((x, i) => ({
      short: lines[i].hs.length !== 12 ? shortCodeWords(lines[i].hs) : undefined,
      unlisted: x.tariff?.unlisted ? unlistedCodeWords() : undefined,
      specific: x.specific ? specificDutyWords(x.tariff?.note ?? "") : undefined,
      postponed: x.postponed ? postponedSaid(x.postponed, x.tariff?.rate) : undefined,
      settles: !x.free && !x.exempt ? customsSettles(lines[i].hs) : undefined,
      antiDumping: x.antiDumping ?? x.uninstructed ? antiDumpingSaid((x.antiDumping ?? x.uninstructed)!) : undefined,
    })),
    claim: unbacked > 0 ? { fails: claim!.state === "fail", words: claim!.state === "fail" ? claimWords(unbacked, claim!.problems) : claimWords(unbacked) } : undefined,
    gap: dutyOf(s) && gap !== undefined ? dutyGapWords(gap) : undefined,
    // the codes: confirmed (by whom, when); the file's broker confirms them; or the importer waits for it to. Once the
    // declaration is approved (its codes signed off with it), filed, or the file closed, nothing is left to confirm
    codes: codesConfirmed(s) ? { confirmed: codesConfirmedWords(st, s) }
      : isClosed(s) || declStage(s) === "approved" ? undefined
      : ws === "broker" && isFileBroker(s, { org, person: "" }) ? { confirm: true, blocked: lines.length > 0 && lines.some((l) => l.hs.length !== 12) ? GOODS_UI.codesShort : codesBlockedWhy(st, s) }
      : { byBroker: true },
  };
}

/** The file's checks card (checks.tsx Checks), for a reader in its workspace (`ws`): customs and the agencies don't see
 * Sila's comparison with the credit, the parties' and the banks' business. Only what needs attention is listed; the
 * rest opens on demand, its count in the line under the title. */
export function checksCard(s: Shipment, ws?: string) {
  const checks = ws === "customs" || ws === "agency" ? govChecks(s) : s.checks;
  const n = (k: string) => checks.filter((c) => c.state === k).length;
  const fails = n("fail"), warns = n("warn"), waiting = n("pending"), passed = n("pass");
  const RANK = { fail: 0, warn: 1, pending: 2, pass: 3 } as const, issues = fails + warns, rest = checks.length - issues;
  return {
    data: { checks: [...checks].sort((x, y) => RANK[x.state] - RANK[y.state]) }, fails, warns, waiting, issues, rest,
    count: checksCountWords({ fails, warns, passed, waiting }),
    more: rest > 0 ? moreChecksWords(rest, !!issues) : undefined,
  };
}
