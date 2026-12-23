"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Inbox } from "@/components/sila/messages";
import { cx, PageEmpty, PageHeader } from "@/components/ui";
import { helpOn } from "@/lib/sila/env";
import { useMe } from "@/lib/sila/me";
import { AD_HELP_UI } from "@/lib/sila/admin-ui";
import { useSay } from "@/components/sila/bits";

/** The questions companies ask Sila's team from the header's Help (help.tsx), each company's in one conversation. */
function Help() {
  const me = useMe();
  const say = useSay();
  const params = useSearchParams();
  const other = params.get("with") ?? undefined, file = params.get("file") ?? undefined;
  if (!me) return null;
  // (help switched off: the page's title, never a blank page, audit r2 FC-102)
  if (!helpOn()) return <PageEmpty icon="inbox" title={say(AD_HELP_UI.help)} sub={say(AD_HELP_UI.helpOff)} />;
  return (
    <>
      <div className={cx(file && "max-lg:hidden")}>
        <PageHeader title={say(AD_HELP_UI.help)} sub={say(AD_HELP_UI.questionsCompaniesAskSilaS)} />
      </div>
      <Inbox me={me} base="/admin/help/" file={file} other={other} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Help /></Suspense>;
}
