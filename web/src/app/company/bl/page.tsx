"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EblDetail, EblSkeleton } from "@/components/company/ebl-detail";

// /company/bl/?no=ASLU-… — a query parameter (not a dynamic segment) so bills of lading that reach
// the workspace at runtime open in the static export.
function Inner() {
  const no = useSearchParams().get("no") ?? "";
  return <EblDetail key={no} no={no} />;
}

export default function Page() {
  return (
    <Suspense fallback={<EblSkeleton />}>
      <Inner />
    </Suspense>
  );
}
