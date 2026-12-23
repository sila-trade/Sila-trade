import type { Perm, Person, State } from "@core/types";

/**
 * The demo account's seats on a test platform: one for each role (the owner, 17 December: "I need one of each role"),
 * each a person of the demo's cast. The demo packs (scripts/packs/demo-53-57.cjs) are written for these companies.
 */
export const DEMO_SEATS = {
  importer: "p-fatima", // Gulf Horizon Trading
  supplier: "p-rashid", // Jebel Ali Distribution FZE, a trader that resells
  broker: "p-khalid", // Al-Mirqab Customs Brokerage, its licensed broker
  line: "p-pearl", // Pearl Gulf Line
  shippingAgent: "p-gma", // Gulf Maritime Agencies
  airCargoAgent: "p-sahraa", // Al-Sahraa Air Cargo Services
  forwarder: "p-bader", // Al-Wafra Logistics & Freight
  bank: "p-dalal", // Qibla Bank
  customs: "p-noura", // the pre-arrival desk, every post
  foodAuthority: "p-dana", // PAFN
  industryAuthority: "p-sara", // PAI
  sila: "p-mariam", // Sila's reviewer
} as const;

/** The seats' people and their companies in the cast; a seat the cast doesn't have is an error, never skipped. */
export function demoSeats(cast: Pick<State, "people" | "orgs">): { people: string[]; orgs: Set<string> } {
  const people = Object.values(DEMO_SEATS) as string[];
  for (const id of people) if (!cast.people[id] || cast.people[id].left || !cast.orgs[cast.people[id].org]) throw new Error(`demo seat ${id}: not in the cast`);
  return { people, orgs: new Set(people.map((id) => cast.people[id].org)) };
}

/**
 * What the demo account's seat at Sila may do: a reviewer's work, the companies waiting to be verified, and nothing
 * else. Its sign-in is published (demo / demo), so its Sila seat never holds what Sila's own staff hold: the e-mails
 * with every party's links on a sandbox, accounts, removals, the desks' previews, the rules (final audit round 2,
 * FB-116: the cast's reviewer is an admin with no list, which reads as every permission).
 */
export const DEMO_SILA_PERMS: readonly Perm[] = ["companies"];

/** A demo seat's person as the demo account holds it: at Sila, with the reviewer's permissions alone. */
export function demoPerson(cast: Pick<State, "people" | "orgs">, id: string): Person {
  const p = cast.people[id];
  if (cast.orgs[p.org]?.kind !== "operator") return p;
  const { admin: _admin, owner: _owner, ...rest } = p;
  return { ...rest, perms: [...DEMO_SILA_PERMS] };
}
