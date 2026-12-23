import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The partners permission Sila's admin can give has its control on the screen: the health page's card checks what would
// come back, then restores it, through the server's own route (round 2 FD-121: no screen sent it).
const WEB = path.resolve(__dirname, "../../web/src");
describe("restoring companies' partners has a control (FD-121)", () => {
  it("the health page shows the card, for the permission, on the route", () => {
    expect(fs.readFileSync(path.join(WEB, "app/admin/health/page.tsx"), "utf8")).toMatch(/<PartnersCard \/>/);
    const card = fs.readFileSync(path.join(WEB, "components/sila/platform.tsx"), "utf8");
    expect(card).toMatch(/staffCan\(me\.st, me\.actor, "partners"\)/);
    expect(card).toMatch(/"\/api\/admin\/partners\/restore", \{ preview \}/);
  });
});
