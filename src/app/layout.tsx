import type { Metadata, Viewport } from "next";
import { El_Messiri, IBM_Plex_Sans_Arabic, Cormorant_Garamond } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const display = El_Messiri({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-display", display: "swap" });
const sans = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600"], variable: "--font-sans", display: "swap" });
const latin = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-latin", display: "swap" });

import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.seoTitle, template: `%s | ${s.storeName}` },
    description: s.seoDescription,
    applicationName: s.storeName,
    alternates: { canonical: "/" },
    openGraph: { type: "website", locale: "ar_SA", siteName: s.storeName, title: s.seoTitle, description: s.seoDescription, images: [{ url: "/og-image.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: s.seoTitle, description: s.seoDescription, images: ["/og-image.jpg"] },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: "#5B1046", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${display.variable} ${sans.variable} ${latin.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
