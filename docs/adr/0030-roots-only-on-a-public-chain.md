# 0030: A public chain carries the ledger's roots and nothing else

Date: 30 December 2026. Status: accepted. Supersedes 0022; puts 0009 back in force (audit 228 KCH-05, the owner's
decision).

## Context

ADR 0022 put every delivery of a document on a public chain as a token minted to the receiving company's inbox, and
every eBL's title as a token that moves with possession. Anyone reading the chain would see how many documents, and of
which types (HALAL, HEALTH, INV), each importer sends to customs, PAFN, PAI and its bank, under addresses that are
stable for each company, signed by keys that are stable for each person. Law 20/2014 (electronic transactions)
Art. 32 and 35 hold Sila to the confidentiality of that data. A public chain cannot erase it, as Art. 36 requires.

## Decision

- A public network carries the ledger's Merkle roots only, as 0009 decided: one fingerprint for each batch of records.
  No company, document, document type, delivery, address or key is on it.
- Deliveries and title moves stay in Sila's own register: the queue the chain round writes (`chain_acts`,
  `chain_tokens`). They are recorded with no chain connected (`recordRound`).
- The configuration refuses `CHAIN_DOCUMENTS` and `CHAIN_TITLES` on any chain but a local node (chain 31337). The
  contracts and the round that sends to them are kept for their tests, and for a permissioned network, should one
  ever be decided.
- The security page says what the network shows.
- eBL titles on a chain also wait on the conditions of audit 228 KCH-01 and KCH-02: separate keys for each role,
  multisig with a delay for registering companies and approving keys, and the platform key in a hardware store (the
  deploy script refuses a public network without the first two).
- The verifier trusts no address from Sila's server (KCH-02). Sila's anchor contracts are published outside Sila and
  built into the ledger code (`web/src/lib/ledger/chain.ts` PUBLISHED); an anchor on any other contract fails. The node
  it asks comes from its own list for the anchor's chain, or one its user names (`verify-proof --rpc`).

## Costs

The chain shows no trade party's tokens, as CargoX's does. A check of a single delivery is a Merkle proof against an
anchored root (0009), not a token look-up.
