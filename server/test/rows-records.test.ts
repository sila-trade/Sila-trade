import { describe, expect, it } from "vitest";
import { deletedNotice, questionMessages, requestDeclined, requestTakenBack, requestUntil, requestWithdrawn } from "@core/rows";
import { linkLive } from "@core/view";
import { seed } from "@core/seed";
import type { Request, Shipment, State } from "@core/types";

// The records the screens and the server read through rows.ts, each as its reader takes it: why a link ended (the server's
// link page, http/caller.ts), the notice a file was deleted by (the file pages), a question's messages (questions.tsx).

const file = seed().shipments.find((x) => !x.cancelled) as Shipment;
const link = (x: Partial<Request>) => ({ to: "org-b", state: "closed", ...x }) as Request;
// (as http/caller.ts reads a link's record)
const live = (r: Request, holds = false) => linkLive(file, { to: r.to, state: r.state, until: requestUntil(r), withdrawn: requestWithdrawn(r), declined: requestDeclined(r), takenBack: requestTakenBack(r) }, undefined, holds);

describe("why a link ended, from its record", () => {
  it("withdrawn, declined or taken back, each said as such", () => {
    expect(live(link({ withdrawn: "2026-12-01T00:00:00Z" }))).toBe("withdrawn");
    expect(live(link({ declined: "2026-12-01T00:00:00Z" }))).toBe("declined");
    expect(live(link({ takenBack: "2026-12-01T00:00:00Z" }))).toBe("taken_back");
  });
  it("a link still open, or holding the file's eBL, is none of these", () => {
    for (const x of [{ withdrawn: "2026-12-01T00:00:00Z" }, { declined: "2026-12-01T00:00:00Z" }, { takenBack: "2026-12-01T00:00:00Z" }]) {
      expect(live(link({ ...x, state: "open" }))).not.toMatch(/withdrawn|declined|taken_back/);
      expect(live(link(x), true)).not.toMatch(/withdrawn|declined|taken_back/);
    }
  });
});

describe("the notice a file was deleted by", () => {
  const n = (org: string, id: string, title = "notice.deleteShipment.1") => ({ org, say: { title: { id: title, p: { file: { code: id } } } } });
  const st = { notices: [n("org-a", "SF-2", "notice.other"), n("org-b", "SF-1"), n("org-a", "SF-1")] } as unknown as Pick<State, "notices">;
  it("the reader's own, for that file, by the deletion's notice alone", () => {
    expect(deletedNotice(st, "org-a", "SF-1")).toBe(st.notices[2]);
    expect(deletedNotice(st, "org-a", "SF-2")).toBeUndefined();
    expect(deletedNotice(st, "org-c", "SF-1")).toBeUndefined();
  });
});

describe("a question's messages", () => {
  const t = (en: string) => ({ en, ar: en });
  it("the question first, then the replies in time order, an answer already in the thread shown once", () => {
    const answer = { by: "org-b", at: "2026-12-02T00:00:00Z", text: t("Yes") };
    const q = { by: "org-a", at: "2026-12-01T00:00:00Z", text: t("Is it?"), answer, thread: [{ by: "org-a", at: "2026-12-03T00:00:00Z", text: t("Thanks") }, answer] };
    const m = questionMessages(q as never);
    expect(m.map((x) => x.text.en)).toEqual(["Is it?", "Yes", "Thanks"]);
    expect(m.map((x) => x.asker)).toEqual([true, false, true]);
  });
  it("an answer outside the thread is added to it", () => {
    const q = { by: "org-a", at: "2026-12-01T00:00:00Z", text: t("Is it?"), answer: { by: "org-b", at: "2026-12-02T00:00:00Z", text: t("No") } };
    expect(questionMessages(q as never).map((x) => x.text.en)).toEqual(["Is it?", "No"]);
  });
});

// (customs' desk and brief: the files a post can't open, withdrawn after they reached it, and the counts of those never
// shared; brief.ts)
describe("the files a post can't open", () => {
  it("by the posts asked: those their importer withdrew, with when; of those never shared, the counts", async () => {
    const { expectedAt, noAccessAt, withdrawnAt } = await import("@core/brief");
    const st = { noAccess: [{ id: "SF-2", post: "shuwaikh", withdrawnAt: "2026-12-02T00:00:00Z" }, { id: "SF-3", post: "nuwaiseeb", withdrawnAt: "2026-12-03T00:00:00Z" }],
      expected: [{ post: "shuwaikh", day: "2026-12-04", n: 2 }, { post: "nuwaiseeb", day: "2026-12-04", n: 1 }] } as unknown as State;
    expect(noAccessAt(st, "shuwaikh").map((w) => w.id)).toEqual(["SF-2"]);
    expect(noAccessAt(st, ["shuwaikh", "nuwaiseeb"]).length).toBe(2);
    expect(expectedAt(st, "shuwaikh")).toEqual([{ post: "shuwaikh", day: "2026-12-04", n: 2 }]);
    expect(withdrawnAt(st, ["shuwaikh", "nuwaiseeb"])).toEqual([{ id: "SF-2", post: "shuwaikh", at: "2026-12-02T00:00:00Z" }, { id: "SF-3", post: "nuwaiseeb", at: "2026-12-03T00:00:00Z" }]);
    expect(noAccessAt({} as State, "shuwaikh")).toEqual([]);
  });
  it("the files shared with a post in a month, none cancelled", async () => {
    const { sharedAt, sharedIn, monthOf } = await import("@core/brief");
    const st = seed();
    for (const s of sharedAt(st, s0Post(st))) expect(s.cancelled).toBeFalsy();
    const month = monthOf(st.shipments[0].createdAt);
    expect(sharedIn(st, s0Post(st), month).every((s) => !s.cancelled)).toBe(true);
  });
});
const s0Post = (st: State) => st.shipments.find((s) => s.post)?.post ?? "shuwaikh";
