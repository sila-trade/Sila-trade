import { CompanyFilingDetail } from "@/components/company/filing-detail";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CompanyFilingDetail id={id} />;
}
