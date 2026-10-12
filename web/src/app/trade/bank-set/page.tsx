"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BankSetScreen } from "@/components/sila/bank-set";
import { useTx } from "@/components/sila/bits";
import { btn, Card, Empty } from "@/components/ui";
import { partiesOf } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";

// /trade/bank-set/?id=SF-…[&set=BDS-…]: a new document set for the bank, or one already made.
function Inner() {
  const q = useSearchParams();
  const id = q.get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  // the file's parties, and a bank named on it (it opens the sets presented to it or through it from its desk)
  const bank = me.org.kind === "bank";
  const s = me.st.shipments.find((x) => x.id === id && (partiesOf(x).includes(me.org.id) || (bank && [x.bank, x.sellerBank, x.bankHold?.bank].includes(me.org.id))));
  if (!s) return waiting ? null : <Card><Empty icon="queue" title={tx("Shipment not found", "الشحنة غير موجودة")} action={<Link href="/trade/shipments/" className={btn.secondary}>{tx("All shipments", "كل الشحنات")}</Link>} /></Card>;
  return <BankSetScreen key={q.get("set") ?? "new"} s={s} me={me} setId={q.get("set") ?? undefined} back={bank ? { href: "/trade/", label: tx("Back to your desk", "العودة إلى مكتبكم") } : { href: `/trade/shipment/?id=${s.id}#documents`, label: tx("Back to the file", "العودة إلى الملف") }} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
