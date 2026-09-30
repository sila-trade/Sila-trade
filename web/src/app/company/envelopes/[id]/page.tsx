import { EnvelopeDetail } from "@/components/company/envelope-detail";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EnvelopeDetail id={id} />;
}
