import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { generatePromptsForItems } from "@/lib/ai/food-image";
import type { FoodPromptItem } from "@/lib/ai/food-prompt";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rate = checkRateLimit(req, "menu-image-prompts", 120, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 12) {
      return NextResponse.json({ error: "عدد الأصناف يجب أن يكون بين 1 و 12" }, { status: 400 });
    }

    const items: FoodPromptItem[] = rawItems
      .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
      .map((item) => ({
        name: typeof item.name === "string" ? item.name.trim().slice(0, 160) : "",
        description: typeof item.description === "string" ? item.description.trim().slice(0, 600) : undefined,
        category: typeof item.category === "string" ? item.category.trim().slice(0, 120) : undefined,
      }))
      .filter((item) => item.name.length > 0);

    if (items.length === 0) {
      return NextResponse.json({ error: "لا توجد أصناف صالحة" }, { status: 400 });
    }

    const prompts = await generatePromptsForItems(items);
    return NextResponse.json({ prompts });
  } catch (error) {
    console.error("API POST /menus/generate-prompts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
