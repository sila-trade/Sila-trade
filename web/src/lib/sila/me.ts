"use client";
import { useSession } from "../auth";
import { useSila } from "./store";
import type { Org, Person, State, Ws } from "./types";
import type { Actor } from "./store";
import { isLicensed } from "./roles";

/** `admin`: adds and removes people (the head, at a customs post). `licensed`: approves declarations (brokerages). */
export type Me = { ws: Ws; org: Org; person: Person; actor: Actor; admin: boolean; licensed: boolean; st: State };

/** The signed-in persona (workspace, organisation, person), or null before sign-in. */
export function useMe(): Me | null {
  const s = useSession();
  const st = useSila();
  if (!s?.ws || !s.org || !s.person) return null;
  const org = st.orgs[s.org];
  const person = st.people[s.person];
  if (!org || !person) return null;
  return { ws: s.ws, org, person, actor: { org: org.id, person: person.id }, admin: !!person.admin, licensed: s.ws === "broker" && isLicensed(person), st };
}
