"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BankSetScreen } from "@/components/sila/bank-set";
import { useTx } from "@/components/sila/bits";
import { btn, Card, Empty } from "@/components/ui";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";

// /broker/bank-set/?id=SF-…[&set=BDS-…]: a document set for the importer's bank, made by its broker.
function Inner() {
  const q = useSearchParams();
  const id = q.get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  const s = me.st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return waiting ? null : <Card><Empty icon="drafts" title={tx("File not found", "الملف غير موجود")} action={<Link href="/broker/" className={btn.secondary}>{tx("Back to the desk", "العودة إلى المكتب")}</Link>} /></Card>;
  return <BankSetScreen key={q.get("set") ?? "new"} s={s} me={me} setId={q.get("set") ?? undefined} back={{ href: `/broker/file/?id=${s.id}#documents`, label: tx("Back to the file", "العودة إلى الملف") }} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
