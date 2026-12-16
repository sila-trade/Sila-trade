import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { nameContact } from "@core/actions";
import type { Person } from "@core/types";

// A link's contact Sila knows only by its mailbox is named by the name it gives, signing on its link (server
// execute.ts) or claiming its account (claimAccount): one formula, which drops the mailbox's "Supplier contact" with the
// mailbox name, so the title the company gives (giveKyb) is the one it signs under. Run C25: Somchai Wongsakul, named by
// signing on his link, still signed as "Supplier contact" after Andaman named him its Export manager.
describe("naming a link's contact", () => {
  it("drops the mailbox's placeholder role with its name", () => {
    const p = { id: "p-x", org: "x", name: { en: "export", ar: "export" }, admin: true, email: "export@x.example", unnamed: true,
      role: { en: "Supplier contact", ar: "جهة اتصال المورد" } } as Person;
    nameContact(p, " Somchai Wongsakul ");
    expect(p).toMatchObject({ name: { en: "Somchai Wongsakul" }, role: { en: "" } });
    expect(p.unnamed).toBeUndefined();
  });
  it("leaves a named person as they are", () => {
    const p = { id: "p-y", org: "y", name: { en: "Giulia Esposito", ar: "Giulia Esposito" }, admin: true, role: { en: "Export manager", ar: "Export manager" } } as Person;
    nameContact(p, "Someone Else");
    expect(p).toMatchObject({ name: { en: "Giulia Esposito" }, role: { en: "Export manager" } });
  });
  it("is the only way a contact is named: nothing else clears unnamed after setting a name", () => {
    const src = ["../src/core/execute.ts", "../../web/src/lib/sila/actions.ts"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(src).not.toMatch(/\.name = \{[^}]*\};\s*delete [\w.]+\.unnamed/);
  });
});
