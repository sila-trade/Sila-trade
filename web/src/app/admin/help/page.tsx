"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTx } from "@/components/sila/bits";
import { Inbox } from "@/components/sila/messages";
import { cx, PageHeader } from "@/components/ui";
import { helpOn } from "@/lib/sila/env";
import { useMe } from "@/lib/sila/me";

/** The questions companies ask Sila's team from the header's Help (help.tsx), each company's in one conversation. */
function Help() {
  const me = useMe();
  const tx = useTx();
  const params = useSearchParams();
  const other = params.get("with") ?? undefined, file = params.get("file") ?? undefined;
  if (!me || !helpOn()) return null;
  return (
    <>
      <div className={cx(file && "max-lg:hidden")}>
        <PageHeader title={tx("Help", "المساعدة")} sub={tx("Questions companies ask Sila's team. The answer reaches them in Sila and by e-mail.", "أسئلة الشركات لفريق صلة. يصلهم الرد في صلة وبالبريد الإلكتروني.")} />
      </div>
      <Inbox me={me} base="/admin/help/" file={file} other={other} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Help /></Suspense>;
}
