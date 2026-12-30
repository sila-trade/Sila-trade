import type { ProofBundle } from "./proof";

// What the chain itself says about a bundle's batch, asked through whichever JSON-RPC endpoint the verifier chooses
// (a public node, their own): the contract holds the root and hasn't revoked it, and the anchoring transaction's own
// event names this batch and this root. Nothing here goes through Sila.

export type Rpc = (method: string, params: unknown[]) => Promise<unknown>;
export type ChainCheck = { ok: boolean | null; detail: string; block?: number; at?: string };

/** SilaAnchor's selectors and event topic (checked against the compiled contract in a test). */
export const SELECTORS = { isIssued: "0x163aa631", isRevoked: "0x4294857f", documentIssued: "0x33358d2d", batchRoot: "0x623263e9" } as const;
export const BATCH_ANCHORED = "0xf4fbe1d4c8daa98ffc883c563908e9371e79af7e03be11f52c7f627e72511998";

/**
 * Sila's anchor contracts as Sila publishes them outside Sila, in advance (its Rules, its public repository, its letters
 * to customs and the banks), built into the verifier: an anchor on any other contract fails, whatever Sila's server says,
 * so a server taken over cannot answer with a contract of its own (audit 228 KCH-02). Empty until anchoring goes on a
 * public chain; a local node is the checker's own, any contract on it theirs to judge.
 */
export const LOCAL_CHAIN = 31337;
export const PUBLISHED: readonly { chainId: number; contract: string }[] = [];
export const published = (chainId: number, contract: string) =>
  chainId === LOCAL_CHAIN || PUBLISHED.some((p) => p.chainId === chainId && p.contract.toLowerCase() === contract.toLowerCase());
/** A public node of each chain the verifier asks when its user names none: the verifier's own list, never Sila's word. */
export const PUBLIC_NODES: Readonly<Record<number, string>> = {
  137: "https://polygon-rpc.com", 80002: "https://rpc-amoy.polygon.technology", 8453: "https://mainnet.base.org", 84532: "https://sepolia.base.org", [LOCAL_CHAIN]: "http://127.0.0.1:8545",
};

type Receipt = { status?: string; blockNumber?: string; logs?: { address: string; topics: string[] }[] } | null;

/** JSON-RPC over fetch, for the browser and Node alike. */
export function httpRpc(url: string, fetcher: typeof fetch = fetch): Rpc {
  let id = 0;
  return async (method, params) => {
    const res = await fetcher(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) });
    const j = (await res.json()) as { result?: unknown; error?: { message?: string } };
    if (j.error) throw new Error(j.error.message ?? "RPC error");
    return j.result;
  };
}

export async function checkOnChain(b: ProofBundle, rpc: Rpc): Promise<ChainCheck> {
  const a = b.batch.anchor;
  if (!a) return { ok: null, detail: "the batch isn't anchored yet" };
  if (!published(a.chainId, a.contract)) return { ok: false, detail: `the anchor's contract ${a.contract} is not one Sila has published for chain ${a.chainId}` };
  try {
    const chainId = parseInt(String(await rpc("eth_chainId", [])), 16);
    if (chainId !== a.chainId) return { ok: false, detail: `the node serves chain ${chainId}; the anchor is on chain ${a.chainId}` };
    const call = async (sel: string) => String(await rpc("eth_call", [{ to: a.contract, data: sel + b.batch.root }, "latest"]));
    const issuedIn = BigInt(await call(SELECTORS.documentIssued));
    if (issuedIn === BigInt(0)) return { ok: false, detail: "the contract doesn't hold this batch's root" };
    if (BigInt(await call(SELECTORS.isRevoked)) !== BigInt(0)) return { ok: false, detail: "the contract holds this root, but it has been revoked" };
    const r = (await rpc("eth_getTransactionReceipt", [a.tx])) as Receipt;
    const log = r?.logs?.find((l) => l.address.toLowerCase() === a.contract.toLowerCase() && l.topics[0] === BATCH_ANCHORED
      && BigInt(l.topics[1]) === BigInt(b.batch.n) && l.topics[2]?.toLowerCase() === `0x${b.batch.root}`);
    if (!r || r.status !== "0x1" || !log) return { ok: false, detail: "the anchoring transaction doesn't record this batch and root" };
    const block = Number(BigInt(r.blockNumber ?? "0x0"));
    const blk = (await rpc("eth_getBlockByNumber", [r.blockNumber, false])) as { timestamp?: string } | null;
    const at = blk?.timestamp ? new Date(Number(BigInt(blk.timestamp)) * 1000).toISOString() : undefined;
    if (BigInt(block) !== issuedIn) return { ok: false, detail: "the contract and the transaction disagree on the block" };
    return { ok: true, detail: `anchored in block ${block} on chain ${chainId}`, block, at };
  } catch (e) {
    return { ok: null, detail: `the chain couldn't be asked: ${(e as Error).message}` };
  }
}
