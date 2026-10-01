import type { Metadata } from "next";
import { UseCaseView } from "@/components/site/use-case";
import { USE_CASES, caseBySlug } from "@/lib/use-cases";

/** One page per use case, built at export time. */
export const dynamicParams = false;

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const u = caseBySlug((await params).slug);
  return u ? { title: u.title.en, description: u.short.en } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <UseCaseView slug={(await params).slug} />;
}
