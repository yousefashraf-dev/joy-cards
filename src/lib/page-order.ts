import { WHATSAPP_ORDERS_NUMBER } from "./constants";
import type { CafeTheme } from "./cafe-themes";
import type { CatalogOrderType, LocalizedText, ProductColor } from "./catalog-schema";

export type PageMenuType = "none" | "link" | "images" | "digital";

export const PAGE_FEATURE_IDS = [
  "instagram",
  "tiktok",
  "facebook",
  "snapchat",
  "telegram",
  "whatsapp",
  "phone",
  "email",
  "website",
  "googleMapsUrl",
  "googleReviewsUrl",
  "wifi",
  "menu",
] as const;

export type PageFeatureId = (typeof PAGE_FEATURE_IDS)[number];

export interface PageOrderData {
  orderType: CatalogOrderType;
  productId: string;
  productSlug: string;
  productName: LocalizedText;
  variantId: string | null;
  variantLabel: LocalizedText | null;
  color: ProductColor | null;
  qty: number;
  unitPrice: number;
  discountPercent: number;
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  notes: string | null;
  shippingGovernorate: string | null;
  shippingCity: string | null;
  shippingAddress: string | null;
  businessType: string | null;
  theme: CafeTheme;
  placeName: string;
  bio: string | null;
  logo: string | null;
  instagram: string | null;
  tiktok: string | null;
  facebook: string | null;
  snapchat: string | null;
  telegram: string | null;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  googleMapsUrl: string | null;
  googleReviewsUrl: string | null;
  wifiName: string | null;
  wifiPassword: string | null;
  menuType: PageMenuType;
  menuUrl: string | null;
  menuImages: string[];
  features: string[];
}

export interface PageOrderDoc extends PageOrderData {
  id: string;
  status: string;
  createdAt: number;
}

export function whatsappPageOrderUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_ORDERS_NUMBER}?text=${encodeURIComponent(message)}`;
}

export async function submitPageOrder(payload: PageOrderData): Promise<{ id: string }> {
  const res = await fetch("/api/page-orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Page order API failed");
  }
  return res.json();
}
