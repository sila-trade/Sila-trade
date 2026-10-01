"use client";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { ShipmentTable } from "@/components/sila/table";
import { btn, PageHeader } from "@/components/ui";
import { useMe } from "@/lib/sila/me";

export default function Shipments() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const rows = me.st.shipments.filter((s) => [s.importer, s.exporter, s.forwarder].includes(me.org.id));
  const importer = me.org.profile === "importer";
  return (
    <>
      <PageHeader eyebrow={L(me.org.short)} title={lang === "ar" ? <>كل <em>الشحنات</em></> : <>All <em>shipments</em></>}
        sub={tx("Every file you are a party to. The stage comes from the checklist, the checks and the declaration, never set by hand.", "كل ملف أنت طرف فيه. تُحسب المرحلة من القائمة والتحققات والبيان، ولا تُضبط يدوياً.")}
        actions={importer ? <Link href="/trade/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("New shipment", "شحنة جديدة")}</Link> : undefined} />
      <ShipmentTable rows={rows} st={me.st} href={(s) => `/trade/shipment/?id=${s.id}`} party={importer ? "importer" : "exporter"} />
    </>
  );
}
