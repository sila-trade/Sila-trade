"use client";
import { EBL_RULEBOOK_VERSION, rulebookAccepted } from "@/lib/sila/parties";
import { cx, tap } from "../ui";
import type { Org, State } from "@/lib/sila/types";
import type { SignField } from "../sign-drawer";
import { useSay } from "./bits";
import { rulebookAcceptWords, rulebookAcceptedWords } from "@/lib/sila/sign-words";
import { L_RULEBOOK_UI } from "@/lib/sila/library-ui";

/**
 * Before a company's first act on an eBL under the Rulebook in force: the signature on that act accepts Sila's eBL
 * Rulebook for it (eBL Rulebook, 2.2), and the Rulebook opens from here to be read first. Nothing once accepted.
 */
export function RulebookNote({ st, org, className }: { st: Pick<State, "orgs">; org: Org; className?: string }) {
  const say = useSay();
  if (rulebookAccepted(org)) return null;
  return (
    <p className={className ?? "text-[12.5px] text-muted"}>
      {say(rulebookAcceptWords(EBL_RULEBOOK_VERSION, st, org.id))}
      <a href="/ebl-rulebook/" target="_blank" rel="noreferrer" className={cx(tap, "font-medium text-accent-text")}>{say(L_RULEBOOK_UI.readIt)}</a>
    </p>
  );
}

/** What the signature shows for it, while the company hasn't accepted the Rulebook in force. */
export function useRulebookField(st: Pick<State, "orgs">, org: Org): SignField[] {
  const say = useSay();
  return rulebookAccepted(org) ? [] : [{ label: say(L_RULEBOOK_UI.eblRulebook), value: say(rulebookAcceptedWords(EBL_RULEBOOK_VERSION, st, org.id)) }];
}
