import { Announcement } from "@/components/announcement";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getLocale } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [locale, settings] = await Promise.all([getLocale(), getSettings()]);
  return (
    <>
      <Announcement text={locale === "ar" ? settings.announcementAr : settings.announcementEn} />
      <Header logo={settings.logoUrl || null} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
