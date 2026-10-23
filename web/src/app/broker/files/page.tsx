"use client";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { brokerFiles } from "@/components/sila/broker";
import { OlderFiles, ShipmentTable } from "@/components/sila/table";
import { btn, PageHeader } from "@/components/ui";
import { useMe } from "@/lib/sila/me";

/** Every file the brokerage works or has worked, for every client: searchable, the past ones under Archive. */
export default function Files() {
  const me = useMe();
  const tx = useTx();
  if (!me) return null;
  return (
    <>
      <PageHeader title={tx("All files", "كل الملفات")}
        actions={<Link href="/broker/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("Open a file", "افتحوا ملفاً")}</Link>} />
      <ShipmentTable rows={brokerFiles(me.st, me.org.id)} st={me.st} href={(s) => `/broker/file/?id=${s.id}`} />
      <OlderFiles className="mt-3 px-1" />
    </>
  );
}
