import Link from "next/link";
import StoreLayout from "./(store)/layout";
import { getDictionary } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getDictionary();
  return (
    <StoreLayout>
    <div className="container-x py-24 text-center md:py-32">
      <div className="arch girih mx-auto aspect-[3/4] w-28 bg-blush/60" aria-hidden />
      <h1 className="mt-8 font-display text-3xl md:text-4xl">{t.notFound.title}</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">{t.notFound.body}</p>
      <Link href="/" className="btn btn-primary mt-8">
        {t.notFound.cta}
      </Link>
    </div>
    </StoreLayout>
  );
}
