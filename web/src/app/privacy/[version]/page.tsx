import { LegalPage } from "@/components/site/legal";
import { LEGAL_ARCHIVE } from "@/lib/legal-archive";
import { GTC_EARLIER } from "@/lib/sila/gtc";

/** An earlier version of the privacy policy, as it was published (lib/legal-archive; audit 228 KBS-12). */
export const dynamicParams = false;
export const generateStaticParams = () => GTC_EARLIER.map((version) => ({ version }));

export default async function Earlier({ params }: { params: Promise<{ version: string }> }) {
  const { version } = await params;
  return <LegalPage doc={LEGAL_ARCHIVE[version].privacy} earlier={version} home="/privacy/" />;
}
