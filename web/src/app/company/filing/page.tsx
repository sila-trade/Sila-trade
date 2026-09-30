"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FilingDetail, FilingSkeleton } from "@/components/company/filing-detail";

// /company/filing/?id=KW-PAF-… — a query parameter (not a dynamic segment) so filings submitted at
// runtime open in the static export.
function Inner() {
  const q = useSearchParams();
  const id = q.get("id") ?? "";
  return <FilingDetail key={id} id={id} justFiled={q.get("new") === "1"} />;
}

export default function Page() {
  return (
    <Suspense fallback={<FilingSkeleton />}>
      <Inner />
    </Suspense>
  );
}
