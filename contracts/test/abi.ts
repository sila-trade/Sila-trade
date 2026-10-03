import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { toEventSelector, toFunctionSelector, type AbiEvent, type AbiFunction } from "viem";
import { SILA_ANCHOR_ABI } from "../../web/src/lib/ledger/abi.ts";
import { BATCH_ANCHORED, SELECTORS } from "../../web/src/lib/ledger/chain.ts";

// The ABI the server anchors with and the verifier reads (web/src/lib/ledger/abi.ts) must be the compiled contract's.

type Item = { type: string; name?: string; stateMutability?: string; inputs?: { type: string; indexed?: boolean }[]; outputs?: { type: string }[] };
const sig = (x: Item) => `${x.type} ${x.name}(${(x.inputs ?? []).map((i) => `${i.type}${i.indexed ? " indexed" : ""}`).join(",")})${x.stateMutability ? ` ${x.stateMutability}` : ""} -> (${(x.outputs ?? []).map((o) => o.type).join(",")})`;

describe("the shared SilaAnchor ABI", () => {
  it("is the compiled contract's, for every function and event it names", () => {
    const art = JSON.parse(readFileSync(new URL("../artifacts/contracts/SilaAnchor.sol/SilaAnchor.json", import.meta.url), "utf8")) as { abi: Item[] };
    const compiled = new Map(art.abi.filter((x) => x.name).map((x) => [`${x.type}:${x.name}`, sig(x)]));
    for (const x of SILA_ANCHOR_ABI as readonly Item[]) assert.equal(sig(x), compiled.get(`${x.type}:${x.name}`), `${x.type} ${x.name}`);
  });
  it("gives the verifier's raw selectors and event topic", () => {
    const art = JSON.parse(readFileSync(new URL("../artifacts/contracts/SilaAnchor.sol/SilaAnchor.json", import.meta.url), "utf8")) as { abi: (AbiFunction | AbiEvent)[] };
    for (const [name, sel] of Object.entries(SELECTORS)) assert.equal(toFunctionSelector(art.abi.find((x) => x.type === "function" && x.name === name) as AbiFunction), sel, name);
    assert.equal(toEventSelector(art.abi.find((x) => x.type === "event" && x.name === "BatchAnchored") as AbiEvent), BATCH_ANCHORED);
  });
});
