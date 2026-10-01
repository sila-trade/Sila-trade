"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTx } from "@/components/sila/bits";
import { Inbox } from "@/components/sila/messages";
import { cx, PageHeader } from "@/components/ui";
import { useMe } from "@/lib/sila/me";

/** The brokerage's conversations with its clients, their suppliers and forwarders, each message tied to its file. */
function Messages() {
  const me = useMe();
  const tx = useTx();
  const other = useSearchParams().get("with") ?? undefined;
  if (!me) return null;
  return (
    <>
      <div className={cx(other && "max-lg:hidden")}>
        <PageHeader title={tx("Messages", "الرسائل")} sub={tx("Talk to clients, suppliers and forwarders in Sila. Every message stays with its file.", "تواصل مع العملاء والموردين ووكلاء الشحن في صلة، وتبقى كل رسالة مع ملفها.")} />
      </div>
      <Inbox me={me} base="/broker/messages/" other={other} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Messages /></Suspense>;
}
