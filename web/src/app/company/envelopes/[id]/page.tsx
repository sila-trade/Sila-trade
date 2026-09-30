import { ENVELOPES } from "@/lib/mock";
import { EnvelopeDetail } from "@/components/company/envelope-detail";

export const dynamicParams = false;
export function generateStaticParams() {
  return ENVELOPES.map((e) => ({ id: e.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EnvelopeDetail id={id} />;
}
