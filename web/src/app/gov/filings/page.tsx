"use client";
import { useState } from "react";
import { FILINGS, type FilingStatus } from "@/lib/mock";
import { FILING_STATUS } from "@/lib/labels";
import { useT } from "@/components/i18n-provider";
import { Card, PageHeader, cx } from "@/components/ui";
import { GovFilingsTable } from "@/components/gov/filings-table";

export default function AllFilings() {
  const { t, L } = useT();
  const [f, setF] = useState<FilingStatus | "all">("all");
  const rows = FILINGS.filter((x) => x.status !== "draft" && (f === "all" || x.status === f));
  const opts: (FilingStatus | "all")[] = ["all", "review", "rfi", "accepted", "rejected"];
  return (
    <>
      <PageHeader title={t("navAllFilings")} />
      <div className="mb-4 flex flex-wrap gap-2">
        {opts.map((o) => (
          <button key={o} onClick={() => setF(o)} className={cx("rounded-full px-3 py-1.5 text-sm font-medium ring-1", f === o ? "bg-gov-600 text-white ring-gov-600" : "bg-white text-muted ring-line hover:text-ink")}>
            {o === "all" ? (t("viewAll")) : L(FILING_STATUS[o].label)}
          </button>
        ))}
      </div>
      <Card><GovFilingsTable rows={rows} /></Card>
    </>
  );
}
