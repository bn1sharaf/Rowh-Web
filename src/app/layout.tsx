import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Announcement } from "@/components/announcement";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Providers } from "@/components/providers";
import { getDictionary } from "@/lib/i18n/server";
import { jsonLd, siteUrl } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import "./globals.css";

// One plain typeface for the whole site; Aref Ruqaa is kept only for the embroidered-name preview.
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-plex", display: "swap" });
const ruqaa = Aref_Ruqaa({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-ruqaa", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.title, template: locale === "ar" ? "%s | روح" : "%s | Rowh" },
    description: t.meta.description,
    applicationName: locale === "ar" ? "روح" : "Rowh",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: locale === "ar" ? "روح" : "Rowh",
      locale: locale === "ar" ? "ar_SA" : "en_US",
      title: t.meta.title,
      description: t.meta.description,
      images: [{ url: "/products/sunbula-1.webp", width: 1200, height: 1600 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#3d0c31" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getDictionary();
  const settings = await getSettings();
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: locale === "ar" ? settings.storeNameAr : settings.storeNameEn,
    url: siteUrl(),
    logo: `${siteUrl()}/brand/logo-square.jpg`,
    sameAs: [settings.instagram && `https://instagram.com/${settings.instagram}`, settings.tiktok && `https://www.tiktok.com/@${settings.tiktok}`].filter(Boolean),
  };
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${plex.variable} ${ruqaa.variable}`}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2">
          {t.nav.skip}
        </a>
        <Providers locale={locale}>
          <Announcement text={locale === "ar" ? settings.announcementAr : settings.announcementEn} />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(orgLd)} />
      </body>
    </html>
  );
}
