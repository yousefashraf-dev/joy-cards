import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getSettings, saveSettings } from "@/lib/outreach/db";
import type { OutreachSettings } from "@/lib/outreach/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const settings = await getSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("API GET /outreach/settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const patch: Partial<OutreachSettings> = {};
    const keys: (keyof OutreachSettings)[] = [
      "demoUrl",
      "pageUrl",
      "senderName",
      "contactPhone",
      "defaultArea",
      "extraNote",
    ];
    for (const key of keys) {
      if (typeof body?.[key] === "string") {
        patch[key] = body[key].slice(0, 500);
      }
    }
    const settings = await saveSettings(patch);
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("API PUT /outreach/settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
