import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./globals.css";
import { I18nProvider } from "@/components/i18n-provider";
import { LiveErrors } from "@/components/live";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name.en} · One system connecting trade and customs`, template: `%s · ${BRAND.name.en}` },
  description: "Trade and customs on one platform: importers, exporters, forwarders, customs brokers, banks, customs and the approving agencies work from the same shipment file, with every document checked as it is submitted.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f5f8fc" };

// Applies the saved language direction before first paint, so Arabic users don't see a flash of LTR.
const setDir = `try{if(localStorage.getItem("lang")==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl"}}catch(e){}`;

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
