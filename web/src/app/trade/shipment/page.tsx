"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useSay, useTx } from "@/components/sila/bits";
import { FileView } from "@/components/sila/file-view";
import { PartyScreen } from "@/components/sila/party-screen";
import { Card, Empty, btn } from "@/components/ui";
import { fileParties } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";
import type { Bi } from "@/lib/i18n";

// /trade/shipment/?id=SF-… : a query parameter, so files opened at runtime work in the static export.
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx(), say = useSay();
  // declined from its account what it was asked: the file is no longer its, and the page says so as the link's does
  const [declined, setDeclined] = useState<{ title: Bi; sub: Bi } | null>(null);
  if (!me) return null;
  if (declined) return <Card><Empty icon="inbox" title={say(declined.title)} sub={say(declined.sub)} action={<Link href="/trade/shipments/" className={btn.secondary}>{tx("All shipments", "كل الشحنات")}</Link>} /></Card>;
  const s = me.st.shipments.find((x) => x.id === id && fileParties(x).includes(me.org.id));
  if (!s) return waiting ? null : <Card><Empty icon="queue" title={tx("Shipment not found", "الشحنة غير موجودة")} sub={tx("It may belong to another company.", "قد تكون لشركة أخرى.")} action={<Link href="/trade/shipments/" className={btn.secondary}>{tx("All shipments", "كل الشحنات")}</Link>} /></Card>;
  // a supplier, forwarder, shipping line, shipping agent or bank in its account: what it is asked for on the file, the
  // same screen as its link's, signed as the person at the keys
  const asked = s.importer !== me.org.id && (me.org.kind === "trading" || me.org.kind === "carrier" || me.org.kind === "bank") ? me.st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id && r.token) : [];
  const req = asked.find((r) => r.state === "open") ?? asked.at(-1);
  if (req) return (
    <>
      <Link href="/trade/" className="-mt-2 mb-2 inline-flex items-center gap-1.5 py-2 text-[13px] font-medium text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("All shipments", "كل الشحنات")}</Link>
      <PartyScreen token={req.token} seat={me} onDeclined={setDeclined} />
    </>
  );
  return <FileView s={s} me={me} back={{ href: "/trade/shipments/", label: tx("All shipments", "كل الشحنات") }} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
