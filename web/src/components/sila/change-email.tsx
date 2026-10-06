"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { btn, cx, field } from "../ui";
import { useTx } from "./bits";
import type { Me } from "@/lib/sila/me";
import { canChangeEmail } from "@/lib/sila/policy";
import { changeEmail } from "@/lib/sila/store";
import type { Org } from "@/lib/sila/types";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/**
 * The address Sila writes to, for a company not on Sila yet, and the way to correct it for whoever brought the
 * company in: the new address gets what was sent again, with new links; the old links stop working.
 */
export function EmailLine({ org, me, className }: { org: Org; me: Me; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const [v, setV] = useState<string | null>(null);
  if (org.member || !org.email) return null;
  const may = canChangeEmail(me.st, me.actor, org.id);
  if (v === null) return (
    <span className={cx("flex min-w-0 flex-wrap items-baseline gap-x-2 text-[12px] text-muted", className)}>
      <span className="ltr break-all">{org.email}</span>
      {may && <button type="button" onClick={() => setV(org.email)} className="font-medium text-accent-text hover:underline">{tx("Change e-mail", "غيّر البريد")}</button>}
    </span>
  );
  const resend = me.st.requests.some((r) => r.to === org.id && r.state === "open") || me.st.mandates.some((m) => m.state === "pending" && (m.broker === org.id || m.importer === org.id));
  const ok = isEmail(v) && v.trim().toLowerCase() !== org.email.trim().toLowerCase();
  return (
    <span className={cx("mt-1 flex flex-wrap items-center gap-2", className)}>
      <input type="email" value={v} onChange={(e) => setV(e.target.value)} autoComplete="off" autoFocus aria-label={tx(`${L(org.short)}'s e-mail`, `بريد ${L(org.short)}`)}
        className={cx(field, "ltr min-w-[220px] flex-1 py-1.5 text-[13px]")} />
      <button type="button" disabled={!ok} onClick={async () => { await changeEmail(me.actor, org.id, v.trim()); setV(null); }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>
        {resend ? tx("Save and send again", "احفظ وأرسل مجدداً") : tx("Save", "حفظ")}
      </button>
      <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{tx("Cancel", "إلغاء")}</button>
    </span>
  );
}
