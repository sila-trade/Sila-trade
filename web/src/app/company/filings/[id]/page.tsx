import { FILINGS } from "@/lib/mock";
import { CompanyFilingDetail } from "@/components/company/filing-detail";

export const dynamicParams = false;
export function generateStaticParams() {
  return FILINGS.map((f) => ({ id: f.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CompanyFilingDetail id={id} />;
}
