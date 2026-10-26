"use client";
import { Card, Empty, PageHeader } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { ChainCard, MailCard, System } from "@/components/sila/platform";
import { LIVE } from "@/lib/mode";

/** Whether what Sila does by itself keeps up: its e-mail, every job by area, the public chain. */
export default function Health() {
  const tx = useTx();
  return (
    <>
      <PageHeader title={tx("Platform health", "سلامة المنصة")}
        sub={tx("What Sila does by itself, and whether each keeps up. Anything behind comes first.", "ما تقوم به صلة وحدها، وهل يسير كل منه في موعده. ويظهر المتأخر أولاً.")} />
      {!LIVE ? <Card><Empty icon="drafts" title={tx("Available on the live platform", "متاح على المنصة الفعلية")} /></Card> : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <System />
          <div className="space-y-6">
            <MailCard />
            <ChainCard />
          </div>
        </div>
      )}
    </>
  );
}
