"use client";
import { sha256 } from "@noble/hashes/sha2.js";
import { checkOnChain, httpRpc, installSha256, verifyBundle, type ChainCheck, type Check, type ProofBundle } from "@/lib/ledger";
import { api } from "./api";

// The verifier in the browser: the same ledger code the server runs, with an audited SHA-256, and the chain asked
// directly through a public node, never through Sila.

installSha256((d) => sha256(d));

export type Pending = { pending: true; event: ProofBundle["event"] };
export type Proven = { bundle: ProofBundle | null; pending: boolean; checks: Check[]; chain: ChainCheck | null; explorer: string | null };

export async function proveFile(file: string): Promise<Proven> {
  const [{ proofs }, chain] = await Promise.all([
    api<{ proofs: (ProofBundle | Pending)[] }>("GET", `/api/ledger/proof?file=${file}`),
    api<{ chainId: number | null; contract: string | null; rpc: string | null; explorer: string | null }>("GET", "/api/ledger/chain"),
  ]);
  const bundle = proofs.find((p): p is ProofBundle => !("pending" in p)) ?? null;
  if (!bundle) return { bundle: null, pending: proofs.length > 0, checks: [], chain: null, explorer: chain.explorer };
  const checks = verifyBundle(bundle, file);
  const onChain = bundle.batch.anchor && chain.rpc ? await checkOnChain(bundle, httpRpc(chain.rpc)) : null;
  return { bundle, pending: false, checks, chain: onChain, explorer: chain.explorer };
}

/** The bundle as a file anyone can check again later, with Sila's open verifier or their own code. */
export function downloadBundle(b: ProofBundle, name: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
