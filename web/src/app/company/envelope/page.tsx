"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EnvelopeDetail, EnvelopeSkeleton } from "@/components/company/envelope-detail";

// /company/envelope/?id=ENV-… — a query parameter (not a dynamic segment) so envelopes created at
// runtime open in the static export.
function Inner() {
  const q = useSearchParams();
  const id = q.get("id") ?? "";
  return <EnvelopeDetail key={id} id={id} justSent={q.get("sent") === "1"} />;
}

export default function Page() {
  return (
    <Suspense fallback={<EnvelopeSkeleton />}>
      <Inner />
    </Suspense>
  );
}
