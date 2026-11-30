import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { IconInstagram, IconTiktok, IconWhatsapp } from "./icons";

export async function Footer() {
  const { locale, t } = await getDictionary();
  const s = await getSettings();
  const shop = [
    { href: "/c/prayer-mats", label: t.nav.mats },
    { href: "/c/name-embroidered-mats", label: t.nav.named },
    { href: "/c/prayer-gifts", label: t.nav.gifts },
    { href: "/c/incense-burners", label: t.nav.burners },
    { href: "/c/gifts-decor", label: t.nav.decor },
  ];
  const help = [
    { href: "/info/shipping", label: t.footer.shipping },
    { href: "/info/returns", label: t.footer.returns },
    { href: "/info/privacy", label: t.footer.privacy },
    { href: "/info/terms", label: t.footer.terms },
  ];
  return (
    <footer className="mt-24 bg-plum-900 text-plum-100">
      <div className="girih">
        <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Image src="/brand/logo-light.png" alt={locale === "ar" ? "روح" : "Rowh"} width={1120} height={1012} className="h-16 w-auto" />
            <p className="mt-5 text-[0.95rem] leading-8 text-plum-100/80">{t.footer.about}</p>
          </div>
          <FooterCol title={t.footer.shop} links={shop} />
          <FooterCol title={t.footer.help} links={help} />
          <div>
            <h2 className="font-display text-base text-gold-soft">{t.footer.contact}</h2>
            <ul className="mt-4 space-y-3 text-[0.95rem]">
              {s.whatsapp && (
                <li>
                  <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-paper">
                    <IconWhatsapp width={18} height={18} /> {t.footer.whatsapp}
                    <span dir="ltr" className="text-plum-100/60">+{s.whatsapp}</span>
                  </a>
                </li>
              )}
              {s.instagram && (
                <li>
                  <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-paper">
                    <IconInstagram width={18} height={18} /> {t.footer.instagram}
                    <span dir="ltr" className="text-plum-100/60">@{s.instagram}</span>
                  </a>
                </li>
              )}
              {s.contactEmail && (
                <li>
                  <a href={`mailto:${s.contactEmail}`} className="hover:text-paper" dir="ltr">
                    {s.contactEmail}
                  </a>
                </li>
              )}
              {s.tiktok && (
                <li>
                  <a href={`https://www.tiktok.com/@${s.tiktok}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-paper">
                    <IconTiktok width={18} height={18} /> {t.footer.tiktok}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-plum-100/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-sm text-plum-100/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}
          </p>
          <p>{t.footer.handmade}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="font-display text-base text-gold-soft">{title}</h2>
      <ul className="mt-4 space-y-3 text-[0.95rem]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-paper">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
