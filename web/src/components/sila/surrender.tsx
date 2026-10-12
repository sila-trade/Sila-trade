"use client";
import { tidy } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import type { Me } from "@/lib/sila/me";
import { surrenderEbl } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";

/** Surrendering an eBL to the agent at the port for the delivery order: the holder's title ends with its signature. */
export function SurrenderSign({ s, me, doc, onClose }: { s: Shipment; me: Me; doc: string | null; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  const d = doc ? me.st.docs[doc] : undefined;
  const name = (org?: string) => L(me.st.orgs[org ?? ""]?.name ?? { en: "", ar: "" });
  return (
    <SignDrawer open={!!d?.ebl} onClose={onClose} tone={me.ws === "broker" ? "broker" : "company"} act={{ name: "surrenderEbl", subject: s.id }}
      title={tx(`Surrender the eBL for ${s.id} for delivery`, `تسليم البوليصة الإلكترونية للملف ${s.id} لاستلام البضاعة`)}
      fields={[{ label: tx("eBL", "البوليصة"), value: d?.number ?? "", mono: true }, { label: tx("Carrier", "الناقل"), value: name(d?.ebl?.carrier) }, { label: tx("Surrender to", "التسليم إلى"), value: name(s.agent ?? d?.ebl?.carrier) }]}
      confirmLabel={tx("Surrender for delivery", "تسليم لاستلام البضاعة")}
      onSigned={() => { if (d) surrenderEbl(me.actor, s.id, d.id); onClose(); }} />
  );
}
