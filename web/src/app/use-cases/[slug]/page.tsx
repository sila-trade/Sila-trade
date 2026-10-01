import type { Metadata } from "next";
import { UseCaseView } from "@/components/site/use-case";
import { FILMS, filmBySlug, OLD_SLUGS } from "@/lib/films";

/** One page per film, built at export time; the old use-case addresses forward to the film that replaced them. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [...FILMS.map((f) => f.slug), ...Object.keys(OLD_SLUGS)].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = filmBySlug(OLD_SLUGS[slug] ?? slug);
  return f ? { title: f.title.en, description: f.line.en } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <UseCaseView slug={(await params).slug} />;
}
