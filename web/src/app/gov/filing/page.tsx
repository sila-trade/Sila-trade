"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GovReview, ReviewSkeleton } from "@/components/gov/review";

// /gov/filing/?id=KW-PAF-… — a query parameter (not a dynamic segment) so filings submitted at
// runtime open in the static export.
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  return <GovReview key={id} id={id} />;
}

export default function Page() {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <Inner />
    </Suspense>
  );
}
