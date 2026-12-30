import type { Metadata } from "next";
import { SITE_PAGES, siteMetadata } from "@/lib/site-pages";
import Home from "../../(home)/page";
import About from "../../about/page";
import Analytics from "../../analytics/page";
import Contact from "../../contact/page";
import Faq from "../../faq/page";
import Pricing from "../../pricing/page";
import Terms from "../../terms/page";
import Privacy from "../../privacy/page";
import EblRulebook from "../../ebl-rulebook/page";
import PlatformChecks from "../../platform/checks/page";
import PlatformEbl from "../../platform/ebl/page";
import PlatformSecurity from "../../platform/security/page";
import PlatformShipmentFiles from "../../platform/shipment-files/page";
import SolutionsAgencies from "../../solutions/agencies/page";
import SolutionsBanks from "../../solutions/banks/page";
import SolutionsBrokers from "../../solutions/brokers/page";
import SolutionsExporters from "../../solutions/exporters/page";
import SolutionsGovernment from "../../solutions/government/page";
import SolutionsImporters from "../../solutions/importers/page";
import SolutionsLogistics from "../../solutions/logistics/page";

/**
 * Each page of the public site at its Arabic address, built in Arabic and right to left: the same page as at its English
 * address, its language given by the address (i18n-provider.tsx, lib/site-pages.ts; audit 228 KBS-11).
 */
const PAGES: Record<string, () => React.ReactNode> = {
  "/": Home,
  "/about/": About,
  "/analytics/": Analytics,
  "/contact/": Contact,
  "/faq/": Faq,
  "/pricing/": Pricing,
  "/terms/": Terms,
  "/privacy/": Privacy,
  "/ebl-rulebook/": EblRulebook,
  "/platform/checks/": PlatformChecks,
  "/platform/ebl/": PlatformEbl,
  "/platform/security/": PlatformSecurity,
  "/platform/shipment-files/": PlatformShipmentFiles,
  "/solutions/agencies/": SolutionsAgencies,
  "/solutions/banks/": SolutionsBanks,
  "/solutions/brokers/": SolutionsBrokers,
  "/solutions/exporters/": SolutionsExporters,
  "/solutions/government/": SolutionsGovernment,
  "/solutions/importers/": SolutionsImporters,
  "/solutions/logistics/": SolutionsLogistics,
};
const pathOf = (path?: string[]) => (path?.length ? `/${path.join("/")}/` : "/");

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SITE_PAGES).map((p) => ({ path: p.split("/").filter(Boolean) }));
export async function generateMetadata({ params }: { params: Promise<{ path?: string[] }> }): Promise<Metadata> {
  return siteMetadata(pathOf((await params).path), "ar");
}

export default async function ArabicPage({ params }: { params: Promise<{ path?: string[] }> }) {
  const Page = PAGES[pathOf((await params).path)];
  return <Page />;
}
