import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { L_VERIFY_BOX_UI } from "@core/library-ui";

// UI audit (the first audit's WRD-010, widened by the SEC-A017 change of 7 December): the public verify page tells
// anyone holding a document that "Its number shows who sent and signed it" (app/verify/page.tsx) and "You will see who
// sent the document, who signed it, when" (library-ui.ts youWillSeeWhoSent, live-verify.tsx). The service names the
// signer to no one without a seat on the file: by a number it returns the sender only, and by the file's fingerprint
// the signer only to a company on the file, customs or an agency (server/src/routes/verify.ts describe/readsSigner).
// Seen on the stand: the invoice MSE/EX/26/0457 by number and by its fingerprint shows "Sent by Mumbai Spice Exports",
// no signer (docs/audit/2/shots/UI/verify-no-signer.png).

const WEB = path.resolve(import.meta.dirname, "../../../../web/src");

describe("the public verify page", () => {
  it("doesn't promise the signer the service withholds from the public", () => {
    const page = readFileSync(path.join(WEB, "app/verify/page.tsx"), "utf8");
    expect(page).not.toMatch(/who sent and signed it/);
    expect(JSON.stringify(L_VERIFY_BOX_UI ?? {})).not.toMatch(/who signed it/);
  });
});
