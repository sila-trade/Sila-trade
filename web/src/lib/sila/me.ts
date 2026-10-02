"use client";
import { useSession } from "../auth";
import { useSila } from "./store";
import type { Org, Person, State, Ws } from "./types";
import type { Actor } from "./store";
import { ROLES } from "./roles";

export type Me = { ws: Ws; org: Org; person: Person; actor: Actor; role: string; st: State };

/**
 * The signed-in persona (workspace, organisation, person), or null before sign-in. A new signatory or licensed broker
 * Sila is still checking works in the other role (staff or clerk) until the check passes.
 */
export function useMe(): Me | null {
  const s = useSession();
  const st = useSila();
  if (!s?.ws || !s.org || !s.person) return null;
  const org = st.orgs[s.org];
  const person = st.people[s.person];
  if (!org || !person) return null;
  const role = person.checking ? ROLES[s.ws].find((r) => !r.manages)?.key ?? person.roleKey : person.roleKey;
  return { ws: s.ws, org, person, actor: { org: org.id, person: person.id }, role, st };
}
