"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FileSignature } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { shipmentsAskedOf } from "@/components/sila/appoint";
import { FileView } from "@/components/sila/file-view";
import { btn, Card, Empty } from "@/components/ui";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";

// /broker/file/?id=SF-… : the shared file with the broker's tools (return, remind, answer customs, share).
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const s = me.st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  // (a shipment a client asked this brokerage to take on is in its requests until it answers)
  if (!s && shipmentsAskedOf(me.st, me.org.id).some((x) => x.id === id)) return <Card><Empty icon="queue" title={tx(`Shipment ${id} waits for your answer`, `الشحنة ${id} بانتظار ردّكم`)} sub={tx("Your client asked you to take it on. Accept it in your requests to open its file.", "طلب منكم عميلكم تولّيها. اقبلوها في طلباتكم لتفتحوا ملفها.")} action={<Link href="/broker/requests/" className={btn.secondary}>{tx("Open your requests", "افتحوا طلباتكم")}</Link>} /></Card>;
  if (!s) return waiting ? null : <Card><Empty icon="queue" title={tx("File not found", "الملف غير موجود")} sub={tx("It may belong to another brokerage.", "قد يكون لمكتب تخليص آخر.")} action={<Link href="/broker/" className={btn.secondary}>{tx("Back to the desk", "العودة إلى المكتب")}</Link>} /></Card>;
  const k = stage(s);
  return <FileView s={s} me={me} back={{ href: "/broker/", label: tx("Client files", "ملفات العملاء") }}
    // until it is declared the next step leads to the sheet; after, the sheet stays a tap away
    actions={k === "declared" && <Link href={`/broker/declaration/?id=${s.id}`} className={btn.primary}><FileSignature className="size-4" />{tx("Declaration sheet", "ورقة البيان")}</Link>} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
