import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { FoodImageError, generateFoodImage, isFoodImageGenerationConfigured } from "@/lib/ai/food-image";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rate = checkRateLimit(req, "menu-image-generate", 240, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    if (!isFoodImageGenerationConfigured()) {
      return NextResponse.json(
        {
          error: "خدمة توليد الصور غير مفعّلة — أضف CLOUDFLARE_ACCOUNT_ID و CLOUDFLARE_API_TOKEN",
          code: "CONFIG_ERROR",
        },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return NextResponse.json({ error: "وصف الصورة مطلوب" }, { status: 400 });
    }

    const result = await generateFoodImage(prompt);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof FoodImageError) {
      if (error.code === "quota") {
        return NextResponse.json(
          {
            error: error.message,
            code: "QUOTA_EXCEEDED",
            resetAt: error.resetAt,
          },
          { status: 429 }
        );
      }
      if (error.code === "config") {
        return NextResponse.json(
          { error: error.message, code: "CONFIG_ERROR" },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: error.message, code: "GENERATION_ERROR" },
        { status: 502 }
      );
    }
    console.error("API POST /menus/generate-image error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
