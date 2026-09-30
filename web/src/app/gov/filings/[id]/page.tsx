import { FILINGS } from "@/lib/mock";
import { GovReview } from "@/components/gov/review";

export const dynamicParams = false;
export function generateStaticParams() {
  return FILINGS.map((f) => ({ id: f.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GovReview id={id} />;
}
