import { AsyncLocalStorage } from "node:async_hooks";

// Heavy work shared between companies (audit run 2 t8-03: one company's 5,000-line package held every other company's
// document reads for 19 minutes). Each company's work waits only behind its own: the worker takes a job for a company
// that has none running (ops/jobs.ts), and work that one engine does a piece at a time, as the OCR reads a page, takes
// its pieces in turns, the company served longest ago first, each company's pieces in their order.

const whose = new AsyncLocalStorage<string>();
/** `f` run as `company`'s work: what it asks of a shared engine takes that company's turns. */
export const forCompany = <T>(company: string, f: () => Promise<T>): Promise<T> => whose.run(company, f);
/** The company whose work is running here ("" where none is named: Sila's own). */
export const companyNow = () => whose.getStore() ?? "";

/**
 * One piece of work at a time, in turns between companies: of the companies with a piece waiting, the one served longest
 * ago (never served: first, in the order they came) goes next, and each company's pieces go in the order they came.
 * A company with a long file waits between its pages while another's page goes, never the other way round.
 */
export class Turns {
  private waiting = new Map<string, (() => void)[]>();
  private served = new Map<string, number>();
  private tick = 0;
  private busy = false;

  run<T>(company: string, piece: () => Promise<T>): Promise<T> {
    return new Promise<void>((go) => {
      const q = this.waiting.get(company);
      if (q) q.push(go); else this.waiting.set(company, [go]);
      this.next();
    }).then(async () => {
      try { return await piece(); } finally { this.busy = false; this.next(); }
    });
  }

  /** The company whose piece goes next, of those waiting: served longest ago, first come among those never served. */
  private next() {
    if (this.busy) return;
    let pick: string | undefined;
    for (const c of this.waiting.keys()) if (pick === undefined || (this.served.get(c) ?? -1) < (this.served.get(pick) ?? -1)) pick = c;
    if (pick === undefined) return;
    const q = this.waiting.get(pick)!, go = q.shift()!;
    if (!q.length) this.waiting.delete(pick);
    this.served.set(pick, ++this.tick);
    this.busy = true;
    go();
  }
}
