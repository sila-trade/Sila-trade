import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Gate, KeptReads } from "../src/http/kept";
import type { Bus } from "../src/http/bus";

// A whole read kept for a desk is let go once it is a minute old, whether or not that desk reads again: a desk that
// never comes back doesn't keep its megabytes until sixteen newer reads push it out (Test ran out of memory, 6 November).

const bus = { onChange() {} } as unknown as Bus;
const read = Promise.resolve({ cursor: "", snap: "", bytes: Buffer.from("{}") });
const take = (k: KeptReads, key: string, r = read) => (k as unknown as { take: (key: string, heard: number, r: typeof read) => unknown }).take(key, 0, r);

describe("reads kept for a desk", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("are let go after their minute, with no read to push them out", () => {
    const k = new KeptReads(bus);
    take(k, "admin|sila|||0|");
    take(k, "trade|gulf|||0|");
    expect(k.size).toBe(2);
    vi.advanceTimersByTime(30_000);
    take(k, "trade|kap|||0|");
    expect(k.size).toBe(3);
    // the first two past their minute, the third not yet: the sweep alone lets the two go (within ten seconds)
    vi.advanceTimersByTime(41_000);
    expect(k.size).toBe(1);
    vi.advanceTimersByTime(60_000);
    expect(k.size).toBe(0);
    k.stop();
  });

  it("a new read lets go of the ones past their minute too", () => {
    const k = new KeptReads(bus);
    take(k, "admin|sila|||0|");
    vi.setSystemTime(Date.now() + 61_000);
    take(k, "trade|gulf|||0|");
    expect(k.size).toBe(1);
    k.stop();
  });

  it("hold 24 MB of text at most: the oldest let go first, the newest kept whatever its size", async () => {
    const k = new KeptReads(bus);
    const big = (mb: number) => Promise.resolve({ cursor: "", snap: "", bytes: Buffer.alloc(mb * 1024 * 1024) });
    take(k, "admin|sila|||0|", big(10));
    take(k, "customs|kgac|||0|", big(10));
    await Promise.resolve(); await Promise.resolve();
    expect(k.size).toBe(2);
    take(k, "agency|pafn|||0|", big(10));
    await Promise.resolve(); await Promise.resolve();
    expect(k.size).toBe(2);
    take(k, "admin|sila|||0|", big(40));
    await Promise.resolve(); await Promise.resolve();
    expect(k.size).toBe(1);
    k.stop();
  });
});

describe("whole reads made at once", () => {
  it("two at most; the next starts as one ends, in the order asked", async () => {
    const g = new Gate(2), ends: (() => void)[] = [], started: number[] = [];
    const job = (n: number) => g.run(() => { started.push(n); return new Promise<number>((ok) => ends.push(() => ok(n))); });
    const all = [1, 2, 3, 4].map(job);
    await Promise.resolve();
    expect(started).toEqual([1, 2]);
    ends[0]();
    await vi.waitFor(() => expect(started).toEqual([1, 2, 3]));
    ends[1](); ends[2]();
    await vi.waitFor(() => expect(started).toEqual([1, 2, 3, 4]));
    ends[3]();
    expect(await Promise.all(all)).toEqual([1, 2, 3, 4]);
  });

  it("a job that fails gives its turn on", async () => {
    const g = new Gate(1);
    await expect(g.run(() => Promise.reject(new Error("no")))).rejects.toThrow("no");
    expect(await g.run(async () => 5)).toBe(5);
  });
});
