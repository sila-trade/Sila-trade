"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTx } from "@/components/sila/bits";
import { BlScreen } from "@/components/sila/bl-screen";
import { Card, Empty, btn } from "@/components/ui";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";

// /trade/bl/?id=SF-… : the bill of lading's page for a shipping line or forwarder in its own account, the same screen as
// its request link's (components/sila/bl-screen), signed as the person at the keys.
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const req = me.st.requests.filter((r) => r.shipment === id && r.to === me.org.id && r.token).pop();
  if (!req) return waiting ? null : <Card><Empty icon="queue" title={tx("Shipment not found", "الشحنة غير موجودة")} sub={tx("It may belong to another company.", "قد تكون لشركة أخرى.")} action={<Link href="/trade/shipments/" className={btn.secondary}>{tx("All shipments", "كل الشحنات")}</Link>} /></Card>;
  return <BlScreen token={req.token} seat={me} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
