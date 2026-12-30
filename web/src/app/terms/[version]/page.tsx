import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { LegalPage } from "@/components/site/legal";
import { LEGAL_ARCHIVE } from "@/lib/legal-archive";
import { GTC_EARLIER } from "@/lib/sila/gtc";

/** An earlier version of the general terms and conditions, as it was published (lib/legal-archive; audit 228 KBS-12). */
export const dynamicParams = false;
export const generateStaticParams = () => GTC_EARLIER.map((version) => ({ version }));

// (its own address, in English only: an earlier text is a record, not a page in both languages)
export async function generateMetadata({ params }: { params: Promise<{ version: string }> }): Promise<Metadata> {
  const url = `/terms/${(await params).version}/`;
  return { title: { absolute: `Terms · ${BRAND.name.en}` }, alternates: { canonical: url, languages: {} }, openGraph: { url, locale: "en_GB", alternateLocale: [] } };
}

export default async function Earlier({ params }: { params: Promise<{ version: string }> }) {
  const { version } = await params;
  return <LegalPage doc={LEGAL_ARCHIVE[version].terms} earlier={version} home="/terms/" />;
}
