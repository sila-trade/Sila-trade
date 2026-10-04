"use client";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import type { Me } from "@/lib/sila/me";
import { surrenderEbl, waiveDiscrepancies } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";

/** Surrendering an eBL to the agent at the port for the delivery order: the holder's title ends with its signature. */
export function SurrenderSign({ s, me, doc, onClose }: { s: Shipment; me: Me; doc: string | null; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const d = doc ? me.st.docs[doc] : undefined;
  const name = (org?: string) => L(me.st.orgs[org ?? ""]?.name ?? { en: "", ar: "" });
  return (
    <SignDrawer open={!!d?.ebl} onClose={onClose} tone={me.ws === "broker" ? "broker" : "company"}
      title={tx(`Surrender the eBL for ${s.id} for delivery`, `تسليم البوليصة الإلكترونية للملف ${s.id} لاستلام البضاعة`)}
      fields={[{ label: tx("eBL", "البوليصة"), value: d?.number ?? "", mono: true }, { label: tx("Carrier", "الناقل"), value: name(d?.ebl?.carrier) }, { label: tx("Surrender to", "التسليم إلى"), value: name(s.agent) }]}
      confirmLabel={tx("Surrender for delivery", "تسليم مقابل الإفراج")}
      onSigned={() => { if (d) surrenderEbl(me.actor, s.id, d.id); onClose(); }} />
  );
}

/**
 * The importer waives a credit's discrepancies (UCP 600 Art. 16 b): it accepts the documents as they are and asks the
 * bank to; the bank decides. Signed, like the bank's own decision.
 */
export function WaiveSign({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const k = s.bank;
  const bank = L(me.st.orgs[k?.org ?? ""]?.short ?? { en: "", ar: "" });
  return (
    <SignDrawer open={open && !!k} onClose={onClose} tone="company"
      title={tx(`Waive the discrepancies under ${k?.ref ?? ""}`, `التنازل عن الاختلافات بموجب ${k?.ref ?? ""}`)}
      fields={[{ label: tx("Credit", "الاعتماد"), value: k?.ref ?? "", mono: true }, { label: tx("Bank", "البنك"), value: bank }, { label: tx("Discrepancies", "الاختلافات"), value: k?.discrepancies ?? "" },
        { label: tx("Meaning", "المعنى"), value: tx(`You accept the documents with these discrepancies and ask ${bank} to accept them; ${bank} decides`, `تقبل المستندات بهذه الاختلافات وتطلب من ${bank} قبولها؛ والقرار لـ${bank}`) }]}
      confirmLabel={tx("Sign the waiver", "وقّع التنازل")}
      onSigned={() => { waiveDiscrepancies(me.actor, s.id); onClose(); }} />
  );
}
