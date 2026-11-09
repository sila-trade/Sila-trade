"use client";
import { EBL_RULEBOOK_VERSION, rulebookAccepted } from "@/lib/sila/parties";
import type { Org } from "@/lib/sila/types";
import type { SignField } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { useSay, useTx } from "./bits";
import { rulebookAcceptWords, rulebookAcceptedWords } from "@/lib/sila/sign-words";

/**
 * Before a company's first act on an eBL under the Rulebook in force: the signature on that act accepts Sila's eBL
 * Rulebook for it (eBL Rulebook, 2.2), and the Rulebook opens from here to be read first. Nothing once accepted.
 */
export function RulebookNote({ org, className }: { org: Org; className?: string }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  if (rulebookAccepted(org)) return null;
  return (
    <p className={className ?? "text-[12.5px] text-muted"}>
      {say(rulebookAcceptWords(EBL_RULEBOOK_VERSION, L(org.short)))}
      <a href="/ebl-rulebook/" target="_blank" rel="noreferrer" className="font-medium text-accent-text">{tx("Read it", "اقرؤوها")}</a>
    </p>
  );
}

/** What the signature shows for it, while the company hasn't accepted the Rulebook in force. */
export function useRulebookField(org: Org): SignField[] {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  return rulebookAccepted(org) ? [] : [{ label: tx("eBL Rulebook", "قواعد سند الشحن الإلكتروني"), value: say(rulebookAcceptedWords(EBL_RULEBOOK_VERSION, L(org.short))) }];
}
