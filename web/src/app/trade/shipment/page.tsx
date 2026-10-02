"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTx } from "@/components/sila/bits";
import { FileView } from "@/components/sila/file-view";
import { Card, Empty, btn } from "@/components/ui";
import { partiesOf } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

// /trade/shipment/?id=SF-… : a query parameter, so files opened at runtime work in the static export.
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const s = me.st.shipments.find((x) => x.id === id && partiesOf(x).includes(me.org.id));
  if (!s) return <Card><Empty icon="queue" title={tx("Shipment not found", "الشحنة غير موجودة")} sub={tx("It may belong to another company.", "قد تكون لشركة أخرى.")} action={<Link href="/trade/shipments/" className={btn.secondary}>{tx("All shipments", "كل الشحنات")}</Link>} /></Card>;
  return <FileView s={s} me={me} back={{ href: "/trade/shipments/", label: tx("All shipments", "كل الشحنات") }} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
