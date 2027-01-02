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
import { SITE_PAGES } from "@/lib/site-pages";
import { HOME } from "@/lib/sila/home";
import { langOfCountry } from "@/lib/sila/countries";

const DESCRIPTION = "Trade and customs on one platform: importers, exporters, forwarders, customs brokers, banks, customs and the approving agencies work from the same shipment file, with every document checked as it is submitted.";

export const metadata: Metadata = {
  // a link to the site, shared in a chat or a post, shows its card (app/opengraph-image.png) and name: the image's address
  // is the public domain's, whichever deployment serves the page
  metadataBase: new URL("https://sila-trading.com"),
  title: { default: `${BRAND.name.en} · One system connecting trade and customs`, template: `%s · ${BRAND.name.en}` },
  description: DESCRIPTION,
  // Sila is a platform of Arkan Labs (the owner, 2 January 2027)
  authors: [{ name: "Arkan Labs", url: "https://arkanlabs.ae" }],
  creator: "Arkan Labs",
  publisher: "Arkan Labs AI Ltd",
  openGraph: { type: "website", siteName: BRAND.name.en, title: `${BRAND.name.en} · One system connecting trade and customs`, description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: `${BRAND.name.en} · One system connecting trade and customs`, description: DESCRIPTION },
  // what search engines may read is the server's to say (server/src/http/search.ts): the same build serves Test, hidden
  // whole, and Production, whose public pages are searched
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f5f8fc" };

// The language and its direction set before the first paint, by the same chain the app reads (lib/lang-chain.ts): an
// Arabic reader never sees the page laid out left to right first.
// A page of the public site is in its address's language (lib/site-pages.ts; audit 228 KBS-11): one at its English
// address, opened by a reader whose language is Arabic, opens at its Arabic address instead.
const setDir = `try{var P=${JSON.stringify(Object.keys(SITE_PAGES))},p=location.pathname;if(p.slice(-1)!=="/")p+="/";`
  + `var ar=p.indexOf("/ar/")===0,en=ar?p.slice(3):p,site=P.indexOf(en)>=0;`
  + `var c=(${chainLang.toString()})(${JSON.stringify(langOfCountry(HOME.country))},${JSON.stringify(HOME.timeZone)});`
  + `if(site&&!ar&&c==="ar")location.replace("/ar"+en+location.search+location.hash);`
  + `var l=site?(ar?"ar":"en"):c;document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr"}catch(e){}`;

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
