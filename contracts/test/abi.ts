import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { SILA_ANCHOR_ABI } from "../../web/src/lib/ledger/abi.ts";

// The ABI the server anchors with and the verifier reads (web/src/lib/ledger/abi.ts) must be the compiled contract's.

type Item = { type: string; name?: string; stateMutability?: string; inputs?: { type: string; indexed?: boolean }[]; outputs?: { type: string }[] };
const sig = (x: Item) => `${x.type} ${x.name}(${(x.inputs ?? []).map((i) => `${i.type}${i.indexed ? " indexed" : ""}`).join(",")})${x.stateMutability ? ` ${x.stateMutability}` : ""} -> (${(x.outputs ?? []).map((o) => o.type).join(",")})`;

describe("the shared SilaAnchor ABI", () => {
  it("is the compiled contract's, for every function and event it names", () => {
    const art = JSON.parse(readFileSync(new URL("../artifacts/contracts/SilaAnchor.sol/SilaAnchor.json", import.meta.url), "utf8")) as { abi: Item[] };
    const compiled = new Map(art.abi.filter((x) => x.name).map((x) => [`${x.type}:${x.name}`, sig(x)]));
    for (const x of SILA_ANCHOR_ABI as readonly Item[]) assert.equal(sig(x), compiled.get(`${x.type}:${x.name}`), `${x.type} ${x.name}`);
  });
});
