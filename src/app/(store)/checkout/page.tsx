import type { Metadata } from "next";
import { Checkout } from "@/components/store/Checkout";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "إتمام الطلب", robots: { index: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  return <Checkout deliveryInfo={s.deliveryInfo} />;
}
