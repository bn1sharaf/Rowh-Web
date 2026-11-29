import Image from "next/image";
import Link from "next/link";
import type { ProductView } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { IconNeedle } from "./icons";
import { Price } from "./price";

export function ProductCard({ product, locale, priority = false }: { product: ProductView; locale: Locale; priority?: boolean }) {
  const t = dictionaries[locale];
  const [img, img2] = product.images;
  const onSale = product.salePrice != null && product.salePrice < product.price;
  const soldOut = product.stock <= 0;
  return (
    <article className="group relative">
      <Link href={`/p/${product.slug}`} className="block">
        <div className="arch relative aspect-[3/4] bg-blush/60">
          {img && (
            <Image
              src={img.url}
              alt={img.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className={`object-cover transition duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.03] ${img2 ? "group-hover:opacity-0" : ""}`}
            />
          )}
          {img2 && (
            <Image src={img2.url} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover opacity-0 transition duration-700 group-hover:opacity-100" />
          )}
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5">
            {soldOut ? (
              <span className="rounded-full bg-paper/90 px-2.5 py-0.5 text-xs text-muted">{t.product.outOfStock}</span>
            ) : onSale ? (
              <span className="rounded-full bg-plum-800 px-2.5 py-0.5 text-xs text-paper">{t.product.sale}</span>
            ) : product.isNew ? (
              <span className="rounded-full bg-paper/90 px-2.5 py-0.5 text-xs text-plum-800">{t.product.new}</span>
            ) : null}
          </div>
        </div>
        <div className="mt-4 space-y-1 px-1">
          <h3 className="font-sans text-[0.98rem] font-normal leading-7 text-ink">{product.name}</h3>
          <Price price={product.price} salePrice={product.salePrice} locale={locale} className="text-[0.95rem] text-plum-800" />
          {product.embroidery && (
            <p className="flex items-center gap-1.5 pt-0.5 text-[0.8rem] text-sage">
              <IconNeedle width={15} height={15} />
              {t.product.personalisable}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
