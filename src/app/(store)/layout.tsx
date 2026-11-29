import { CartProvider } from "@/components/store/CartContext";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Reveal } from "@/components/store/Reveal";
import { WhatsAppFloat } from "@/components/store/WhatsAppFloat";
import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";

// Rendered per request: always shows live prices, stock and settings, and the build needs no database.
export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [s, cats] = await Promise.all([getSettings(), db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } })]);
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">تخطي إلى المحتوى</a>
      <Header settings={{ announcement: s.announcementActive === "true" ? s.announcement : "", storeName: s.storeName }} categories={cats} />
      <main id="main">{children}</main>
      <Footer settings={s} categories={cats} />
      <CartDrawer freeShippingThreshold={Number(s.freeShippingThreshold) || 0} />
      <WhatsAppFloat number={s.whatsapp} />
      <Reveal />
    </CartProvider>
  );
}
