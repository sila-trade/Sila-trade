import { EBLS } from "@/lib/mock";
import { EblDetail } from "@/components/company/ebl-detail";

export const dynamicParams = false;
export function generateStaticParams() {
  return EBLS.map((e) => ({ bl: e.blNo }));
}

export default async function Page({ params }: { params: Promise<{ bl: string }> }) {
  const { bl } = await params;
  return <EblDetail bl={decodeURIComponent(bl)} />;
}
