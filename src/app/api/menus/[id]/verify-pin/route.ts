import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { getAdminDb } from "@/lib/firebase";
import { adminCookieOptions, createScopedToken } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string): boolean {
  const ha = createHmac("sha256", "gotap-menu-pin").update(a).digest();
  const hb = createHmac("sha256", "gotap-menu-pin").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const rate = checkRateLimit(req, "menu-verify-pin", 30, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many attempts" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const pin = typeof body?.pin === "string" ? body.pin.trim() : "";
    if (!pin) {
      return NextResponse.json({ error: "Missing PIN" }, { status: 400 });
    }

    const db = getAdminDb();
    const doc = await db.collection("menus").doc(id).get();
    if (!doc.exists) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const storedPin = String(doc.data()?.adminPin || "").trim();
    if (!storedPin) {
      return NextResponse.json({ error: "No edit PIN configured for this menu" }, { status: 400 });
    }
    if (!safeEqual(pin, storedPin)) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    const ttl = 60 * 60 * 12;
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      `gotap_menu_${id}`,
      createScopedToken(`menu:${id}`, ttl),
      adminCookieOptions(ttl)
    );
    return response;
  } catch (error) {
    console.error("API POST /menus/[id]/verify-pin error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
