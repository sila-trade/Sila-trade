import { network } from "hardhat";

// Deploy SilaAnchor to the network Hardhat is pointed at (`--network localhost` for a local node; a testnet once a
// funded deployer is configured). ADMIN is the admin (a Safe multisig beyond development), ANCHORER the anchoring
// service's address. The address it prints goes into the server's ANCHOR_CONTRACT and is recorded in the ledger docs.

const { viem } = await network.create();
const [deployer] = await viem.getWalletClients();
const admin = (process.env.ADMIN ?? deployer.account.address) as `0x${string}`;
const anchorer = (process.env.ANCHORER ?? "0x0000000000000000000000000000000000000000") as `0x${string}`;
const name = process.env.NAME ?? "Sila evidence ledger";
const anchor = await viem.deployContract("SilaAnchor", [name, admin, anchorer]);
const pub = await viem.getPublicClient();
console.log(JSON.stringify({ chainId: await pub.getChainId(), contract: anchor.address, admin, anchorer, name }, null, 2));
