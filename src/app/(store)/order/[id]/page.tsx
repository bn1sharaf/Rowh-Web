import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconWhatsapp } from "@/components/icons";
import { prisma } from "@/lib/db";
import { getDictionary } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/money";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "تم استلام طلبك · Order received", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { locale, t } = await getDictionary();
  // The id is an unguessable cuid, so this page is only reachable by the customer who placed the order.
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  const settings = await getSettings();

  const L = locale === "ar";
  const lines = order.items.map((it) => {
    const name = L ? it.nameAr : it.nameEn || it.nameAr;
    const variant = L ? it.variantNameAr : it.variantNameEn || it.variantNameAr;
    return [
      `• ${name}${variant ? ` (${variant})` : ""} × ${it.quantity} = ${formatPrice(it.lineTotal, locale)}`,
      it.embroideryName ? `   ${t.order.waName}: ${it.embroideryName}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  });
  const message = [
    t.order.waGreeting,
    `${t.order.number}: ${order.number}`,
    "",
    `${t.order.waItems}:`,
    ...lines,
    "",
    `${t.cart.subtotal}: ${formatPrice(order.subtotal, locale)}`,
    order.discount ? `${t.cart.discount}${order.couponCode ? ` (${order.couponCode})` : ""}: −${formatPrice(order.discount, locale)}` : null,
    `${t.cart.shipping}: ${order.shippingFee ? formatPrice(order.shippingFee, locale) : t.cart.shippingFree}`,
    `${t.order.waTotal}: ${formatPrice(order.total, locale)}`,
    "",
    `${t.order.waCustomer}:`,
    order.customerName,
    order.phone,
    `${order.city}، ${order.district}`,
    order.address,
    order.notes ? `${t.checkout.notes}: ${order.notes}` : null,
    "",
    t.order.waPayment,
  ]
    .filter((x) => x !== null)
    .join("\n");
  const waHref = settings.whatsapp ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}` : null;

  return (
    <div className="container-x max-w-3xl pt-12 md:pt-16">
      <div className="text-center">
        <div className="arch girih mx-auto grid aspect-[3/4] w-24 place-items-end bg-plum-100 pb-5" aria-hidden>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="mx-auto text-plum-800">
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="mt-8 font-display text-4xl">{t.order.title}</h1>
        <p className="mx-auto mt-4 max-w-md leading-8 text-muted">{t.order.body}</p>
        <p className="mt-6 inline-flex items-center gap-3 rounded-full bg-paper px-5 py-2">
          <span className="text-sm text-muted">{t.order.number}</span>
          <span dir="ltr" className="font-display text-lg tracking-wide text-plum-800">
            {order.number}
          </span>
        </p>
      </div>

      {waHref && (
        <section className="mt-10 rounded-[1.75rem] border border-[#1f7a4d]/25 bg-paper p-6 text-center md:p-8">
          <h2 className="font-display text-xl">{t.order.whatsappTitle}</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">{t.order.whatsappBody}</p>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp mt-6">
            <IconWhatsapp /> {t.order.whatsappCta}
          </a>
          <p className="mt-4 text-xs text-muted">{t.order.whatsappNote}</p>
        </section>
      )}

      <section className="mt-10 rounded-[1.75rem] bg-paper p-6 md:p-8" aria-labelledby="sum-h">
        <h2 id="sum-h" className="font-display text-xl">
          {t.order.summary}
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {order.items.map((it) => (
            <li key={it.id} className="flex gap-4 py-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-blush">{it.image && <Image src={it.image} alt="" fill sizes="64px" className="object-cover" />}</div>
              <div className="flex-1 text-sm">
                <p className="leading-6">{L ? it.nameAr : it.nameEn}</p>
                <p className="text-muted">× {it.quantity}</p>
                {it.embroideryName && (
                  <p className="mt-1 text-plum-700">
                    {t.cart.embroidery}: <span className="thread text-base">{it.embroideryName}</span>
                  </p>
                )}
              </div>
              <span className="text-sm">{formatPrice(it.lineTotal, locale)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line pt-4 text-[0.95rem]">
          <div className="flex justify-between">
            <dt className="text-muted">{t.cart.subtotal}</dt>
            <dd>{formatPrice(order.subtotal, locale)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-sage">
              <dt>{t.cart.discount}</dt>
              <dd>− {formatPrice(order.discount, locale)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted">{t.cart.shipping}</dt>
            <dd>{order.shippingFee ? formatPrice(order.shippingFee, locale) : t.cart.shippingFree}</dd>
          </div>
          <div className="flex justify-between pt-2 font-display text-lg text-plum-900">
            <dt>{t.cart.total}</dt>
            <dd>{formatPrice(order.total, locale)}</dd>
          </div>
        </dl>
        <div className="mt-6 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted">{t.order.deliverTo}</p>
            <p className="mt-1 leading-7">
              {order.customerName}
              <br />
              <span dir="ltr">{order.phone}</span>
              <br />
              {order.city}، {order.district}
              <br />
              {order.address}
            </p>
          </div>
          <div>
            <p className="text-muted">{t.checkout.payment}</p>
            <p className="mt-1">{t.order.payment}</p>
          </div>
        </div>
      </section>

      <div className="mt-10 text-center">
        <Link href="/" className="btn btn-outline">
          {t.order.continue}
        </Link>
      </div>
    </div>
  );
}
