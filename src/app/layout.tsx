import type { Metadata, Viewport } from "next";
import { BackToTop } from "@/components/enhance/BackToTop";
import { DsScript } from "@/components/enhance/DsScript";
import { MenuEnhancer } from "@/components/enhance/MenuEnhancer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/layout/JsonLd";
import { getCompanyInfo } from "@/db/queries/shared";
import { organizationLd } from "@/lib/seo/jsonld";
import { siteUrl } from "@/lib/site";
import "@/styles/fonts.css";
import "@/styles/design-system/tokens.css";
import "@/styles/design-system/bundle.css";
import "@/styles/ds-extensions.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  icons: { icon: "/favicon.svg" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#eff3f6" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const company = await getCompanyInfo();
  return (
    <html lang="en-GB">
      <head>
        <link rel="preload" href="/fonts/jost-latin-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="tg">
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <BackToTop />
        <JsonLd data={organizationLd(company)} />
        <DsScript />
        <MenuEnhancer />
      </body>
    </html>
  );
}
