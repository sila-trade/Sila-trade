import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { Pool } from "pg";
import { createWalletClient, http, keccak256, stringToHex, type Address, type Hex } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { deliveryActs } from "@core/deliveries";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { Slice } from "../src/core/slice";
import type { Q } from "../src/db/q";
import { blId, chainRound, companyKeys, digestOf, docId, type Chain } from "../src/chain/chain";
import { SILA_DOCUMENTS_ABI, SILA_TITLES_ABI } from "../src/chain/abi";
import { clients } from "../src/ledger/anchor";
import { freshDb } from "./db";

// Deliveries and eBL titles on a real chain (docs/adr/0022): a local node (`npx hardhat node` in contracts/) with
// SilaDocuments and SilaTitles deployed from their compiled artifacts, the demo's files read with the rule that decides
// who sees what, and every delivery and title move checked on the chain itself. Runs when ANCHOR_TEST_RPC is set.

const RPC = process.env.ANCHOR_TEST_RPC;
const rpc = async <T>(method: string, params: unknown[] = []) =>
  ((await (await fetch(RPC!, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) })).json()) as { result: T }).result;
const art = (name: string) => JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, `../../contracts/artifacts/contracts/${name}.sol/${name}.json`), "utf8"));

describe.skipIf(!RPC)("deliveries and titles on a chain", () => {
  let pool: Pool, close: () => Promise<void>, ch: Chain;
  beforeAll(async () => {
    ({ pool, close } = await freshDb());
    installServerEnv();
    loadTariffFile(tariffPath());
    await loadScenario(pool, "demo");
    const chainId = Number(await rpc<string>("eth_chainId"));
    const [deployer] = await rpc<Hex[]>("eth_accounts");
    const relayer = privateKeyToAccount(generatePrivateKey());
    const a = { rpcUrl: RPC!, chainId, contract: "0x0000000000000000000000000000000000000000" as Hex, signer: relayer, confirmations: 1 };
    const { pub } = clients(a);
    const wallet = createWalletClient({ account: deployer, chain: pub.chain, transport: http(RPC!) });
    await pub.waitForTransactionReceipt({ hash: await wallet.sendTransaction({ to: relayer.address, value: 10n ** 20n }) });
    const deploy = async (name: string, args: unknown[]) =>
      (await pub.waitForTransactionReceipt({ hash: await wallet.deployContract({ abi: art(name).abi, bytecode: art(name).bytecode, args }) })).contractAddress! as Address;
    const documents = await deploy("SilaDocuments", [deployer, relayer.address, relayer.address]);
    const titles = await deploy("SilaTitles", [deployer, documents, relayer.address, relayer.address]);
    ch = { a, documents, titles, seed: Buffer.from(generatePrivateKey().slice(2), "hex"), perTx: 60, files: 500 };
  }, 60_000);
  afterAll(async () => { await close?.(); });

  it("puts every delivery on the demo's files on chain, each held by its recipient and signed by its sender", async () => {
    let r = await chainRound(pool, ch);
    while (r && r.sent) r = await chainRound(pool, ch); // eBL moves go one per round
    const acts = (await pool.query<{ state: string; n: number }>("select state, count(*)::int as n from chain_acts group by state")).rows;
    expect(acts.filter((x) => x.state !== "done")).toEqual([]);
    // the demo's 20-odd files: hundreds of deliveries, in one signed act per release or document sent
    const n = (await pool.query<{ acts: number; tokens: number }>("select count(*)::int as acts, (select count(*)::int from chain_tokens) as tokens from chain_acts where kind = 'delivery'")).rows[0];
    expect(n.tokens).toBeGreaterThan(200);
    expect(n.acts).toBeLessThan(n.tokens);
    const { pub } = clients(ch.a);
    // every delivery the rule finds on every file is a token held by its recipient's inbox, carrying the document's file
    const files = (await pool.query<{ id: string }>("select id from shipments")).rows.map((x) => x.id);
    let checked = 0;
    for (const id of files) {
      const sl = new Slice(pool as unknown as Q);
      await sl.base();
      await sl.loadFiles([id]);
      const s = sl.st.shipments[0];
      await sl.orgs((s.releases ?? []).flatMap((x) => x.to));
      for (const act of deliveryActs(sl.st, s)) for (const d of act.deliveries.slice(0, 2)) {
        const doc = sl.st.docs[d.doc];
        const from = companyKeys(ch.seed, act.from).inbox, to = companyKeys(ch.seed, d.to).inbox;
        const token = await pub.readContract({ address: ch.documents, abi: SILA_DOCUMENTS_ABI, functionName: "tokenIdOf", args: [docId(d.doc), from, to] });
        expect((await pub.readContract({ address: ch.documents, abi: SILA_DOCUMENTS_ABI, functionName: "ownerOf", args: [token] })).toLowerCase()).toBe(to.toLowerCase());
        expect(await pub.readContract({ address: ch.documents, abi: SILA_DOCUMENTS_ABI, functionName: "digestOf", args: [token] })).toBe(digestOf(doc.fingerprint));
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(20);
    // the sender's key signed it: the Delivered event names the sending company's approved key
    const [ev] = await pub.getContractEvents({ address: ch.documents, abi: SILA_DOCUMENTS_ABI, eventName: "Delivered", fromBlock: 0n, strict: true });
    expect((await pub.readContract({ address: ch.documents, abi: SILA_DOCUMENTS_ABI, functionName: "companyOf", args: [ev.args.signer] })).toLowerCase()).toBe(ev.args.from.toLowerCase());
    // a second round has nothing new
    expect(await chainRound(pool, ch)).toEqual({ queued: 0, sent: 0, failed: 0 });
  }, 300_000);

  it("mirrors the surrendered eBL: issued, surrendered to the carrier's agent, accepted when it issued the delivery order", async () => {
    const { pub } = clients(ch.a);
    const ebl = (await pool.query<{ id: string; data: { ebl: { steps: { kind: string }[]; state: string } } }>("select id, data from docs where data ? 'ebl' and data->'ebl'->>'state' = 'surrendered' limit 1")).rows[0];
    expect(ebl).toBeTruthy();
    const token = await pub.readContract({ address: ch.titles!, abi: SILA_TITLES_ABI, functionName: "tokenIdOf", args: [blId(ebl.id)] });
    const [t, holder] = await pub.readContract({ address: ch.titles!, abi: SILA_TITLES_ABI, functionName: "titleOf", args: [token] });
    expect(holder).toBe("0x0000000000000000000000000000000000000000");
    expect(t.moves).toBeGreaterThanOrEqual(2n);
    const actions = (await pub.getContractEvents({ address: ch.titles!, abi: SILA_TITLES_ABI, eventName: "Action", args: { tokenId: token }, fromBlock: 0n, strict: true })).map((e) => e.args.action);
    const hash = (x: string) => keccak256(stringToHex(x));
    expect(actions[0]).toBe(hash("ISSUE"));
    expect(actions.slice(-2)).toEqual([hash("REQUEST_SURRENDER_FOR_DELIVERY"), hash("ACCEPT_SURRENDER_FOR_DELIVERY")]);
  });
});
