import { EblDetail } from "@/components/company/ebl-detail";
export default async function Page({ params }: { params: Promise<{ bl: string }> }) {
  const { bl } = await params;
  return <EblDetail bl={decodeURIComponent(bl)} />;
}
