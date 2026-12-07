import { describe, expect, it } from "vitest";
import { NOT_DONE, notDone, sent } from "@core/outcome";

// A screen moves on only once Sila took the act (audit CR3-003, CR7-006, CR10-004, DEF-007): each action says whether it
// was done (store.ts attempt), false when the rules refuse it here, or the server refuses it or never answers
// (live/state.ts answers NOT_DONE), so a dialog stays open with what was typed.

describe("an action says whether it was done", () => {
  it("done when the server took it, with its result", async () => {
    expect(await sent(Promise.resolve(undefined))).toEqual({ ok: true, out: undefined });
    expect(await sent(Promise.resolve("SF-26-0500"))).toEqual({ ok: true, out: "SF-26-0500" });
  });
  it("not done when the server refused it or never answered", async () => {
    expect(await sent(Promise.resolve(NOT_DONE))).toEqual({ ok: false });
  });
  it("not done when the rules refuse it here", async () => {
    expect(await notDone()).toEqual({ ok: false });
  });
});
