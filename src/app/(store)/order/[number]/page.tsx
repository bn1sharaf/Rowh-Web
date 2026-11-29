import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { sar, dateAr, displayPhone } from "@/lib/format";
import { statusLabel } from "@/lib/constants";
import { whatsappLink, whatsappMessage } from "@/lib/orders";
import { Icon } from "@/components/ui/Icon";
import { WhatsAppAutoOpen } from "@/components/store/WhatsAppAutoOpen";

export const metadata: Metadata = { title: "تم استلام طلبك", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const safeEq = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string; new?: string }> }) {
  const { number } = await params;
  const { t, new: isNew } = await searchParams;
  const o = await db.order.findUnique({ where: { number }, include: { items: true } });
  if (!o || !t || !safeEq(t, o.accessToken)) notFound();
  const s = await getSettings();
  const wa = s.whatsapp ? whatsappLink(s.whatsapp, whatsappMessage(o, s.storeName)) : null;
  const prep = Math.max(0, ...o.items.filter((i) => i.embroideryName).map(() => 1));

  return (
    <div className="container-x max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <div className="mx-auto grid h-20 w-20 animate-rise place-items-center rounded-full bg-plum-50 text-plum-700"><Icon name="check" className="h-9 w-9" strokeWidth={2} /></div>
        <p className="eyebrow mt-6">Thank you</p>
        <h1 className="mt-2 font-display text-4xl text-plum-800">وصلنا طلبك، شكراً لثقتك</h1>
        <p className="mt-3 text-ink-soft">رقم طلبك <b className="font-latin text-xl text-plum-700" dir="ltr">{o.number}</b> · {dateAr(o.createdAt)}</p>
      </div>

      {wa && (
        <div className="mt-10 rounded-3xl border border-[#1f9e55]/20 bg-[#f1faf4] p-6 text-center">
          <p className="font-medium text-ink">الخطوة الأخيرة: أكدي طلبك معنا عبر واتساب</p>
          <p className="mt-1 text-sm text-ink-soft">رسالة جاهزة فيها كل تفاصيل الطلب{prep ? " والاسم المطرز" : ""}. يكفي أن تضغطي إرسال.</p>
          <a href={wa} target="_blank" rel="noopener" className="btn mt-5 bg-[#1f9e55] px-8 text-white hover:bg-[#188247]"><Icon name="whatsapp" /> إرسال الطلب عبر واتساب</a>
          <p className="mt-3 text-xs text-ink-muted">لا يعمل واتساب لديك؟ لا مشكلة، طلبك محفوظ وسنتواصل معك على {displayPhone(o.phone)}.</p>
          {isNew && <WhatsAppAutoOpen number={o.number} url={wa} />}
        </div>
      )}

      <section className="card mt-8 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-plum-800">تفاصيل الطلب</h2>
          <span className="rounded-full bg-plum-50 px-3 py-1 text-sm text-plum-700">{statusLabel(o.status)}</span>
        </div>
        <ul className="mt-5 divide-y divide-sand-200">
          {o.items.map((i) => (
            <li key={i.id} className="flex gap-4 py-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden arch-sm bg-sand">{i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}</div>
              <div className="flex-1 text-[15px]">
                <p className="font-medium">{i.productName} <span className="text-ink-muted">× {i.quantity}</span></p>
                {i.variantName && <p className="text-sm text-ink-muted">اللون: {i.variantName}</p>}
                {i.embroideryName && <p className="text-sm text-plum-700">✦ تطريز: «{i.embroideryName}»</p>}
              </div>
              <span>{sar(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-sand-200 pt-4 text-[15px]">
          <div className="flex justify-between"><dt className="text-ink-soft">المجموع الفرعي</dt><dd>{sar(o.subtotal + o.embroideryFee)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between text-sage"><dt>الخصم</dt><dd>-{sar(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink-soft">الشحن</dt><dd>{o.shippingFee ? sar(o.shippingFee) : "مجاني"}</dd></div>
          <div className="flex justify-between text-lg"><dt>الإجمالي عند الاستلام</dt><dd className="font-display text-2xl text-plum-800">{sar(o.total)}</dd></div>
        </dl>
        <div className="mt-6 rounded-2xl bg-sand p-4 text-sm leading-7 text-ink-soft">
          <p className="font-medium text-ink">التوصيل إلى</p>
          <p>{o.customerName} · <span dir="ltr">{displayPhone(o.phone)}</span></p>
          <p>{o.city}، حي {o.district}، {o.address}</p>
        </div>
      </section>

      <div className="mt-8 text-center">
        <Link href="/shop" className="btn-outline">العودة للتسوق</Link>
      </div>
    </div>
  );
}
