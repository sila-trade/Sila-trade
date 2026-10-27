"use client";
import { originalsOwed, originalsWhat } from "@/lib/sila/originals";
import type { Me } from "@/lib/sila/me";
import { receiveBills } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Modal } from "../ui";
import { useTx } from "./bits";

/**
 * Outside the banks, the importer records the original bills of lading received, by courier (or with the truck): the
 * delivery order is collected with one, endorsed by it.
 */
export function ReceiveBills({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const owed = originalsOwed(me.st, s);
  if (!owed) return null;
  const what = originalsWhat(s, owed), sent = s.originalsSent;
  return (
    <Modal open={open} onClose={onClose} title={tx("Record the original bills of lading received", "سجّلوا استلام أصول بوليصة الشحن")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button onClick={() => { receiveBills(me.actor, s.id); onClose(); }} className={btn.primary}>{tx("Record them received", "سجّلوا استلامها")}</button>
      </>}>
      <p className="text-[13px] text-muted">{tx(`${what.en.charAt(0).toUpperCase()}${what.en.slice(1)}${sent?.courier ? `, sent by ${sent.courier}${sent.ref ? ` (${sent.ref})` : ""}` : ""}, reached you from ${L(me.st.orgs[owed.from]?.short ?? { en: "", ar: "" })}.`,
        `وصلتكم ${what.ar}${sent?.courier ? `، المرسلة عبر ${sent.courier}${sent.ref ? ` (${sent.ref})` : ""}` : ""}، من ${L(me.st.orgs[owed.from]?.short ?? { en: "", ar: "" })}.`)}</p>
    </Modal>
  );
}
