"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTx } from "@/components/sila/bits";
import { Inbox } from "@/components/sila/messages";
import { cx, PageHeader } from "@/components/ui";
import { useMe } from "@/lib/sila/me";

/** A trading company's conversations with its broker, suppliers and buyers, each message tied to its file. */
function Messages() {
  const me = useMe();
  const tx = useTx();
  const other = useSearchParams().get("with") ?? undefined;
  if (!me) return null;
  return (
    <>
      <div className={cx(other && "max-lg:hidden")}>
        <PageHeader title={tx("Messages", "الرسائل")} />
      </div>
      <Inbox me={me} base="/trade/messages/" other={other} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Messages /></Suspense>;
}
