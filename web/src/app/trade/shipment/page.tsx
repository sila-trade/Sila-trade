"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { FileView } from "@/components/sila/file-view";
import { btn, Card, Empty } from "@/components/ui";
import { useMe } from "@/lib/sila/me";

// /trade/shipment/?id=SF-… : a query parameter, so files opened at runtime work in the static export.
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const s = me.st.shipments.find((x) => x.id === id && [x.importer, x.exporter, x.forwarder].includes(me.org.id));
  if (!s) return <Card><Empty icon="queue" title={tx("Shipment not found", "الشحنة غير موجودة")} sub={tx("It may belong to another company.", "قد تكون لشركة أخرى.")} /></Card>;
  return <FileView s={s} me={me} actions={<Link href="/trade/shipments/" className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("All shipments", "كل الشحنات")}</Link>} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
