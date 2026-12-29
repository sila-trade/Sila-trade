import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./globals.css";
import { I18nProvider } from "@/components/i18n-provider";
import { LiveErrors } from "@/components/live";
import { BRAND } from "@/lib/brand";
import { chainLang } from "@/lib/lang-chain";
import { HOME } from "@/lib/sila/home";
import { langOfCountry } from "@/lib/sila/countries";

const DESCRIPTION = "Trade and customs on one platform: importers, exporters, forwarders, customs brokers, banks, customs and the approving agencies work from the same shipment file, with every document checked as it is submitted.";

export const metadata: Metadata = {
  // a link to the site, shared in a chat or a post, shows its card (app/opengraph-image.png) and name: the image's address
  // is the public domain's, whichever deployment serves the page
  metadataBase: new URL("https://sila-trading.com"),
  title: { default: `${BRAND.name.en} · One system connecting trade and customs`, template: `%s · ${BRAND.name.en}` },
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: BRAND.name.en, title: `${BRAND.name.en} · One system connecting trade and customs`, description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: `${BRAND.name.en} · One system connecting trade and customs`, description: DESCRIPTION },
  // what search engines may read is the server's to say (server/src/http/search.ts): the same build serves Test, hidden
  // whole, and Production, whose public pages are searched
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f5f8fc" };

// The language and its direction set before the first paint, by the same chain the app reads (lib/lang-chain.ts): an
// Arabic reader never sees the page laid out left to right first.
const setDir = `try{var l=(${chainLang.toString()})(${JSON.stringify(langOfCountry(HOME.country))});document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setDir }} />
      </head>
      <body className="min-h-full">
        <I18nProvider>{children}<LiveErrors /></I18nProvider>
      </body>
    </html>
  );
}
