import { GovReview } from "@/components/gov/review";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GovReview id={id} />;
}
