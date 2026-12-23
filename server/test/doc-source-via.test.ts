import { describe, expect, it } from "vitest";
import { COMMANDS, VIA_ARG } from "@core/actions";
import fs from "node:fs";
import path from "node:path";
import { withVia, type Caller } from "../src/core/execute";
import { REGISTRY } from "../src/core/registry";

// How a document came in (inside Sila from an account, or on a request link) is the server's to say, from who sent the
// command, and the document records it as its source (audit FC-111: Sila Test Bank's request for payment, sent on its
// link, read "Inside Sila, from a verified account"). Held over every command a link may send: one that makes a document
// from what its sender uploads takes how it came in from the server (VIA_ARG), and the server sets it for a link and for
// an account alike.

const LINK: Caller = { kind: "link", requestId: "REQ-X", shipment: "SF-X", actor: { org: "bank", person: "p-bank" } };
const SEAT: Caller = { kind: "seat", userId: "u", sessionId: "s", ws: "trade", actor: { org: "kap", person: "p-kap" } };
// (an eBL's arrival is said from the eBL itself, never from its source: doc-words.ts docDetailsWords)
const SAID_ELSEWHERE = new Set(["issueBl"]);

describe("a document's source is the server's to say (FC-111)", () => {
  // (each command's own body in actions.ts: COMMANDS wraps them, so the wrapper's text says nothing of what it does)
  const src = fs.readFileSync(path.join(__dirname, "../../web/src/lib/sila/actions.ts"), "utf8");
  const body = (name: string) => { const at = src.search(new RegExp(`\\n(?:export )?function ${name}\\(`)); if (at < 0) return ""; const next = src.slice(at + 1).search(/\n(?:export )?function \w+\(/); return src.slice(at, next < 0 ? undefined : at + 1 + next); };
  const makers = Object.keys(COMMANDS).filter((name) => (REGISTRY as Record<string, { link?: boolean }>)[name]?.link && /readDocument\(/.test(body(name)));
  it("every command a link may send that makes a document from an upload is told how it came in", () => {
    expect(makers.length).toBeGreaterThan(2);
    for (const name of makers) if (!SAID_ELSEWHERE.has(name)) expect(Object.keys(VIA_ARG), name).toContain(name);
  });
  for (const [name, at] of Object.entries(VIA_ARG)) it(`${name}: the server sets argument ${at} from the sender, whatever it sent`, () => {
    for (const sent of [undefined, "member", "link"]) {
      const args = Array.from({ length: at + 1 }, (_, i) => (i === at ? sent : `a${i}`));
      expect(withVia(name, args, LINK)[at]).toBe("link");
      expect(withVia(name, args, SEAT)[at]).toBe("member");
      expect(withVia(name, args.slice(0, at), LINK)[at]).toBe("link");
    }
  });
});
