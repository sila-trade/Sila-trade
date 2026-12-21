import { describe, expect, it } from "vitest";
import { LOCATION_KEY, rememberedPost } from "@core/customs-card";

// An officer's desk opens on the post they last picked on this device, never on another officer's pick at a desk
// computer shared by shifts (run C12: the pre-arrival officer's desk opened on the Shuaiba head's last pick and hid the
// Abdali file).
describe("the post a customs desk opens on (run C12)", () => {
  const store = new Map<string, string>([[`${LOCATION_KEY}:p-shuaiba`, "shuaiba"], [LOCATION_KEY, "shuaiba"]]);
  const read = (k: string) => store.get(k) ?? null;

  it("is the officer's own last pick", () => {
    expect(rememberedPost("p-shuaiba", read)).toBe("shuaiba");
  });
  it("is none for another officer, who opens on their own post", () => {
    expect(rememberedPost("p-noura", read)).toBeNull();
  });
  it("is none before the officer is known, and none for a post Sila doesn't have", () => {
    expect(rememberedPost(undefined, read)).toBeNull();
    expect(rememberedPost("p-x", () => "atlantis")).toBeNull();
    expect(rememberedPost("p-x", () => "all")).toBe("all");
    expect(rememberedPost("p-x", () => { throw new Error("blocked"); })).toBeNull();
  });
});
