import { cache } from "react";
import { prisma } from "./db";

export type StoreSettings = {
  storeNameAr: string;
  storeNameEn: string;
  whatsapp: string;
  instagram: string;
  tiktok: string;
  announcementAr: string;
  announcementEn: string;
  shippingFee: number;
  freeShippingThreshold: number;
  deliveryInfoAr: string;
  deliveryInfoEn: string;
};

const defaults: StoreSettings = {
  storeNameAr: "روح",
  storeNameEn: "Rowh",
  whatsapp: "",
  instagram: "",
  tiktok: "",
  announcementAr: "",
  announcementEn: "",
  shippingFee: 0,
  freeShippingThreshold: 0,
  deliveryInfoAr: "",
  deliveryInfoEn: "",
};

/** Store-wide settings, editable from the admin dashboard (Setting table). */
export const getSettings = cache(async (): Promise<StoreSettings> => {
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    ...defaults,
    ...Object.fromEntries(
      Object.entries(map).filter(([k]) => k in defaults && typeof defaults[k as keyof StoreSettings] === "string"),
    ),
    shippingFee: Number(map.shippingFee ?? defaults.shippingFee) || 0,
    freeShippingThreshold: Number(map.freeShippingThreshold ?? defaults.freeShippingThreshold) || 0,
  };
});

export function shippingFor(subtotal: number, s: Pick<StoreSettings, "shippingFee" | "freeShippingThreshold">) {
  if (subtotal <= 0) return 0;
  if (s.freeShippingThreshold > 0 && subtotal >= s.freeShippingThreshold) return 0;
  return s.shippingFee;
}
