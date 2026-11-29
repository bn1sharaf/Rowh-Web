import type { Metadata } from "next";
import { CartView } from "@/components/store/CartView";
import { getSettings, num } from "@/lib/settings";

export const metadata: Metadata = { title: "سلة التسوق", robots: { index: false } };

export default async function CartPage() {
  const s = await getSettings();
  return <CartView freeShippingThreshold={num(s.freeShippingThreshold)} shippingFee={num(s.shippingFee)} />;
}
