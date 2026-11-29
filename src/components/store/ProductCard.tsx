import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { sar } from "@/lib/format";
import { availableStock, type CardProduct } from "@/lib/catalog";

export function ProductCard({ p, priority, index = 0 }: { p: CardProduct; priority?: boolean; index?: number }) {
  const onSale = p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price;
  const stock = availableStock(p);
  const [a, b] = p.images;
  return (
    <Link href={`/product/${p.slug}`} className="group block" data-reveal style={{ ["--d" as string]: `${(index % 4) * 70}ms` }}>
      <div className="relative aspect-[3/4] overflow-hidden arch bg-sand">
        {a ? (
          <Image src={a.url} alt={a.alt || p.name} fill priority={priority} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${b ? "group-hover:opacity-0" : ""}`} />
        ) : (
          <div className="grid h-full place-items-center text-plum-200"><Icon name="image" className="h-10 w-10" /></div>
        )}
        {b && <Image src={b.url} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
        <div className="absolute inset-x-0 top-6 flex flex-col items-center gap-1.5">
          {p.embroideryEnabled && <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11.5px] text-plum-700 backdrop-blur"><Icon name="needle" className="h-3.5 w-3.5" /> يُطرّز بالاسم</span>}
        </div>
        <div className="absolute bottom-3 right-3 flex flex-col items-start gap-1.5">
          {onSale && <span className="rounded-full bg-plum-700 px-2.5 py-1 text-[11.5px] text-white">خصم {Math.round((1 - p.salePrice! / p.price) * 100)}٪</span>}
          {stock === 0 && <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[11.5px] text-white">نفدت الكمية</span>}
          {stock > 0 && p.isNew && !onSale && <span className="rounded-full bg-gold px-2.5 py-1 text-[11.5px] text-white">جديد</span>}
        </div>
      </div>
      <div className="px-1 pt-4 text-center">
        <h3 className="font-display text-[17px] leading-7 text-ink transition-colors group-hover:text-plum-700">{p.name}</h3>
        <p className="mt-1 flex items-center justify-center gap-2 text-[15px]">
          <span className="text-plum-700">{sar(onSale ? p.salePrice! : p.price)}</span>
          {onSale && <s className="text-[13px] text-ink-muted">{sar(p.price)}</s>}
        </p>
        {p.variants.length > 1 && (
          <div className="mt-2 flex justify-center gap-1.5" aria-label="الألوان المتوفرة">
            {p.variants.slice(0, 5).map((v) => <span key={v.id} title={v.name} className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: v.colorHex || "#ddd" }} />)}
          </div>
        )}
      </div>
    </Link>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: CardProduct[]; priorityCount?: number }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${products.length <= 2 ? "mx-auto max-w-2xl" : products.length === 3 ? "mx-auto max-w-4xl md:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-4"}`}>
      {products.map((p, i) => <ProductCard key={p.id} p={p} index={i} priority={i < priorityCount} />)}
    </div>
  );
}
