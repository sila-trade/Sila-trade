import { network } from "hardhat";
import { parseAbi } from "viem";

// Deploy SilaAnchor, SilaDocuments and SilaTitles to the network Hardhat is pointed at (`--network localhost` for a local
// node; a testnet once a funded deployer is configured). The addresses it prints go into the server's ANCHOR_CONTRACT,
// CHAIN_DOCUMENTS and CHAIN_TITLES and are recorded in the ledger docs.
//
// A key for each role (audit 228 KCH-01): ADMIN grants and revokes roles; ANCHORER anchors the ledger's roots; REGISTRAR
// registers companies and approves their keys; RELAYER sends what a company signed; PLATFORM records an eBL arriving from
// another platform. No two are the same address. Beyond a local node, ADMIN is a multisig (a contract, never one key)
// and REGISTRAR a timelock that waits 24 to 48 hours (OpenZeppelin's TimelockController, getMinDelay): a company is
// registered, and a key approved, only by several signatures, after the delay.

const LOCAL = 31337;
const { viem } = await network.create();
const wallets = await viem.getWalletClients();
const pub = await viem.getPublicClient();
const chainId = await pub.getChainId();
const local = chainId === LOCAL;
// (on a local node, each role defaults to its own development account)
const role = (name: string, i: number) => (process.env[name] ?? (local ? wallets[i]?.account.address : undefined)) as `0x${string}` | undefined;
const roles = { admin: role("ADMIN", 0), anchorer: role("ANCHORER", 1), registrar: role("REGISTRAR", 2), relayer: role("RELAYER", 3), platform: role("PLATFORM", 4) };
for (const [k, v] of Object.entries(roles)) if (!v) throw new Error(`${k.toUpperCase()} is needed beyond a local node`);
const set = Object.values(roles).map((a) => a!.toLowerCase());
if (new Set(set).size !== set.length) throw new Error("Each role needs its own address: ADMIN, ANCHORER, REGISTRAR, RELAYER and PLATFORM");
if (!local) {
  const code = async (a: `0x${string}`) => (await pub.getCode({ address: a })) ?? "0x";
  if ((await code(roles.admin!)) === "0x") throw new Error("ADMIN must be a multisig contract beyond a local node, not one key");
  const delay = await pub.readContract({ address: roles.registrar!, abi: parseAbi(["function getMinDelay() view returns (uint256)"]), functionName: "getMinDelay" }).catch(() => undefined);
  if (delay === undefined || delay < 86_400n || delay > 172_800n) throw new Error("REGISTRAR must be a timelock that waits 24 to 48 hours beyond a local node");
}
const { admin, anchorer, registrar, relayer, platform } = roles as Record<keyof typeof roles, `0x${string}`>;
const name = process.env.NAME ?? "Sila evidence ledger";
const anchor = await viem.deployContract("SilaAnchor", [name, admin, anchorer]);
const documents = await viem.deployContract("SilaDocuments", [admin, registrar, relayer]);
const titles = await viem.deployContract("SilaTitles", [admin, documents.address, relayer, platform]);
console.log(JSON.stringify({ chainId, contract: anchor.address, documents: documents.address, titles: titles.address, ...roles, name }, null, 2));
