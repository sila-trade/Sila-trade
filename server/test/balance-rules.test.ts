import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { accountOf, fileFee, PAY_LEAST, PAY_MOST, refundAsked, toPay } from "@core/billing";
import { resetEnv, setEnv } from "@core/env";
import { canAskRefund, paysForFiles } from "@core/policy";
import { isAdmin } from "@core/roles";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A company's balance with Sila (billing.ts; audit 228 KBS-05): what a payment for one more file asks, short of its fee,
// and what becomes of what is left: given back on the company's ask, or as it closes by its choice, given back or given
// up; never kept unsaid. Held over every fee and balance, and every admin of every company that pays for files in the
// example scenario.

const AT = "2026-10-01T09:00:00.000Z";
const refusal = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; throw e; } return null; };

describe("a payment for one more file", () => {
  it("asks what the balance lacks, at least the least payment and at most the most, so the file opens on it", () => {
    installServerEnv(); resetEnv();
    const off: string[] = [];
    for (const fee of [500, 1000, 2500, 25000, 6_000_000]) {
      setEnv({ billing: { fee, free: 0 } });
      for (const balance of [0, 1, 400, 999, 1000, fee - 1, fee, fee + 1].filter((n) => n >= 0)) {
        const st = { orgs: { o: { billing: { files: 0, balance } } } } as unknown as Pick<State, "orgs">;
        const f = fileFee(st, "o"), pay = toPay(f);
        if (f.kind === "short") {
          if (pay < PAY_LEAST || pay > PAY_MOST) off.push(`fee ${fee}, balance ${balance}: asks ${pay}, outside ${PAY_LEAST}–${PAY_MOST}`);
          if (pay < PAY_MOST && balance + pay < fee) off.push(`fee ${fee}, balance ${balance}: asks ${pay}, short of the fee after it`);
          if (pay > PAY_LEAST && balance + pay > fee) off.push(`fee ${fee}, balance ${balance}: asks ${pay}, more than it lacks`);
        } else if (f.kind === "fee" ? pay !== f.fee : pay !== 0) off.push(`fee ${fee}, balance ${balance} (${f.kind}): asks ${pay}`);
      }
    }
    expect(off).toEqual([]);
  });
});

describe("what is left of a balance", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT), billing: { fee: 2500, free: 0 } });
  const base = seed(AT);
  const admins = Object.values(base.people).filter((p) => !p.left && paysForFiles(base, { org: p.org, person: p.id }) && isAdmin(p));
  const withBalance = (balance: number) => { const st = structuredClone(base); for (const o of Object.values(st.orgs)) o.billing = { files: 0, balance }; return st; };

  it(`${admins.length} admins: the balance is asked back while there is one, once, and the ask ends when refunds leave nothing`, () => {
    const off: string[] = [];
    for (const p of admins) {
      const a = { org: p.org, person: p.id };
      if (canAskRefund(withBalance(0), a)) off.push(`${p.id}: may ask with nothing left`);
      const st = withBalance(0);
      COMMANDS.toppedUp(st, null, p.org, { ref: `chg_${p.id.replace(/\W/g, "")}x1`, amount: 4000, method: "knet", by: p.id });
      if (!canAskRefund(st, a)) { off.push(`${p.id}: may not ask with a balance`); continue; }
      COMMANDS.askBalanceRefund(st, a);
      if (!refundAsked(st.orgs[p.org])) off.push(`${p.id}: the ask isn't kept`);
      if (refusal(() => COMMANDS.askBalanceRefund(structuredClone(st), a)) !== "no_refund") off.push(`${p.id}: asked twice`);
      const pay = `chg_${p.id.replace(/\W/g, "")}x1`;
      COMMANDS.paymentReversed(st, null, p.org, { kind: "refund", payment: pay, ref: `${pay}r1`, amount: 1000 });
      if (!refundAsked(st.orgs[p.org])) off.push(`${p.id}: the ask ended with money left`);
      COMMANDS.paymentReversed(st, null, p.org, { kind: "refund", payment: pay, ref: `${pay}r2`, amount: 3000 });
      if (refundAsked(st.orgs[p.org]) || accountOf(st.orgs[p.org]).balance !== 0) off.push(`${p.id}: the ask stands after the balance is refunded`);
    }
    expect(off).toEqual([]);
  });

  it(`${admins.length} admins: a company closing with money left says what becomes of it, given back or given up`, () => {
    const off: string[] = [];
    let closed = 0;
    for (const p of admins) {
      const a = { org: p.org, person: p.id };
      const code = refusal(() => COMMANDS.closeCompany(withBalance(3000), a));
      // (a company with files in progress closes once they're done: the balance rule is what refuses the rest)
      if (code === "files_in_progress" || code === "not_closable") continue;
      if (code !== "balance_left") { off.push(`${p.id}: closed with money left and nothing said (${code})`); continue; }
      closed++;
      const back = withBalance(3000);
      COMMANDS.closeCompany(back, a, "refund");
      if (!refundAsked(back.orgs[p.org]) || accountOf(back.orgs[p.org]).balance !== 3000) off.push(`${p.id}: "given back" left no ask, or touched the balance`);
      const up = withBalance(3000);
      COMMANDS.closeCompany(up, a, "forgo");
      const line = (up.charges ?? []).find((c) => c.org === p.org && c.kind === "forgone");
      if (accountOf(up.orgs[p.org]).balance !== 0 || line?.amount !== -3000) off.push(`${p.id}: "given up" didn't take the balance to nothing on the statement`);
      if (!up.orgs[p.org].removed || !back.orgs[p.org].removed) off.push(`${p.id}: not closed`);
      if (refusal(() => COMMANDS.closeCompany(withBalance(0), a)) !== null) off.push(`${p.id}: refused with nothing left`);
    }
    expect(off).toEqual([]);
    // (the example scenario holds companies that may close: the rule is held on them, not skipped)
    expect(closed).toBeGreaterThan(0);
  });
});
