"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, FileSignature } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { FileView } from "@/components/sila/file-view";
import { btn, Card, Empty } from "@/components/ui";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

// /broker/file/?id=SF-… : the shared file with the broker's tools (return, remind, answer customs, share).
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const s = me.st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return <Card><Empty icon="queue" title={tx("File not found", "الملف غير موجود")} sub={tx("It may belong to another brokerage.", "قد يكون لمكتب تخليص آخر.")} /></Card>;
  const k = stage(s);
  return <FileView s={s} me={me} actions={<>
    <Link href="/broker/" className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Desk", "المكتب")}</Link>
    {(k === "ready" || k === "declared" || k === "released") && <Link href={`/broker/declaration/?id=${s.id}`} className={btn.primary}><FileSignature className="size-4" />{tx("Declaration sheet", "ورقة البيان")}</Link>}
  </>} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
