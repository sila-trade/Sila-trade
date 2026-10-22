"use client";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { OlderFiles, ShipmentTable } from "@/components/sila/table";
import { btn, PageHeader } from "@/components/ui";
import { partiesOf } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

export default function Shipments() {
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const rows = me.st.shipments.filter((s) => partiesOf(s).includes(me.org.id));
  const importer = me.org.profile === "importer";
  return (
    <>
      <PageHeader title={tx("All shipments", "كل الشحنات")}
        sub={tx("Every shipment file you're a party to.", "كل ملفات الشحنات التي أنتم طرف فيها.")}
        actions={importer ? <Link href="/trade/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("New shipment", "شحنة جديدة")}</Link> : undefined} />
      <ShipmentTable rows={rows} st={me.st} href={(s) => `/trade/shipment/?id=${s.id}`} self={me.org.id} />
      <OlderFiles className="mt-3 px-1" />
    </>
  );
}
