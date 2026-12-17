import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import type { PageMenuType, PageOrderData } from "@/lib/page-order";
import type { CatalogOrderType, LocalizedText, ProductColor } from "@/lib/catalog-schema";
import type { CafeTheme } from "@/lib/cafe-themes";

const ALLOWED_MENU_TYPES: PageMenuType[] = ["none", "link", "images", "digital"];
const ALLOWED_ORDER_TYPES: CatalogOrderType[] = ["shipping", "pickup"];
const ALLOWED_COLORS: ProductColor[] = ["silver", "black", "transparent", "white"];

function str(value: unknown, max = 2000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function nullableStr(value: unknown, max = 2000): string | null {
  const s = str(value, max);
  return s ? s : null;
}

function localized(value: unknown): LocalizedText {
  const v = (value ?? {}) as Record<string, unknown>;
  return { ar: str(v.ar, 200), en: str(v.en, 200) };
}

// POST /api/page-orders — public customer order builder submission.
// Writes ONLY to the isolated "pageOrders" collection; never touches profiles/cafes/orders.
export async function POST(req: NextRequest) {
  try {
    const rate = checkRateLimit(req, "page-order", 30, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }
    const body = (await req.json()) as Record<string, unknown>;
    const placeName = str(body.placeName, 200);
    const customerName = str(body.customerName, 200);
    const customerPhone = str(body.customerPhone, 30);

    if (!placeName || !customerName || !customerPhone) {
      return NextResponse.json(
        { error: "placeName, customerName and customerPhone are required" },
        { status: 400 }
      );
    }

    const orderType: CatalogOrderType = ALLOWED_ORDER_TYPES.includes(body.orderType as CatalogOrderType)
      ? (body.orderType as CatalogOrderType)
      : "shipping";
    const menuType: PageMenuType = ALLOWED_MENU_TYPES.includes(body.menuType as PageMenuType)
      ? (body.menuType as PageMenuType)
      : "none";
    const rawColor = body.color as ProductColor | null | undefined;
    const color = rawColor && ALLOWED_COLORS.includes(rawColor) ? rawColor : null;

    const menuImages = Array.isArray(body.menuImages)
      ? body.menuImages.filter((item): item is string => typeof item === "string" && !!item.trim()).slice(0, 30)
      : [];
    const features = Array.isArray(body.features)
      ? body.features.filter((item): item is string => typeof item === "string" && !!item.trim()).slice(0, 40)
      : [];

    const data: PageOrderData = {
      orderType,
      productId: str(body.productId, 100),
      productSlug: str(body.productSlug, 100),
      productName: localized(body.productName),
      variantId: nullableStr(body.variantId, 100),
      variantLabel: body.variantLabel ? localized(body.variantLabel) : null,
      color,
      qty: Math.max(1, Math.round(Number(body.qty) || 1)),
      unitPrice: Math.max(0, Math.round(Number(body.unitPrice) || 0)),
      discountPercent: Math.max(0, Math.min(100, Math.round(Number(body.discountPercent) || 0))),
      totalPrice: Math.max(0, Math.round(Number(body.totalPrice) || 0)),
      customerName,
      customerPhone,
      customerEmail: nullableStr(body.customerEmail, 200),
      notes: nullableStr(body.notes, 4000),
      shippingGovernorate: orderType === "shipping" ? nullableStr(body.shippingGovernorate, 100) : null,
      shippingCity: orderType === "shipping" ? nullableStr(body.shippingCity, 100) : null,
      shippingAddress: orderType === "shipping" ? nullableStr(body.shippingAddress, 500) : null,
      businessType: nullableStr(body.businessType, 60),
      theme: (str(body.theme, 60) || "cafe") as CafeTheme,
      placeName,
      bio: nullableStr(body.bio, 1000),
      logo: nullableStr(body.logo, 1000),
      instagram: nullableStr(body.instagram, 500),
      tiktok: nullableStr(body.tiktok, 500),
      facebook: nullableStr(body.facebook, 500),
      snapchat: nullableStr(body.snapchat, 500),
      telegram: nullableStr(body.telegram, 500),
      whatsapp: nullableStr(body.whatsapp, 500),
      phone: nullableStr(body.phone, 100),
      email: nullableStr(body.email, 200),
      website: nullableStr(body.website, 500),
      googleMapsUrl: nullableStr(body.googleMapsUrl, 1000),
      googleReviewsUrl: nullableStr(body.googleReviewsUrl, 1000),
      wifiName: nullableStr(body.wifiName, 200),
      wifiPassword: nullableStr(body.wifiPassword, 200),
      menuType,
      menuUrl: menuType === "link" ? nullableStr(body.menuUrl, 1000) : null,
      menuImages: menuType === "images" ? menuImages : [],
      features,
    };

    const db = getAdminDb();
    const docRef = await db.collection("pageOrders").add({
      ...data,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({ id: docRef.id }, { status: 201 });
  } catch (error) {
    console.error("API POST /page-orders error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// GET /api/page-orders — used by the admin dashboard orders tab.
export async function GET(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = getAdminDb();
    const snapshot = await db.collection("pageOrders").orderBy("createdAt", "desc").limit(200).get();
    const orders = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
      };
    });
    return NextResponse.json(orders);
  } catch (error) {
    console.error("API GET /page-orders error:", error);
    return NextResponse.json([]);
  }
}
