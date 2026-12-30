import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { createKbEntry, listKb } from "@/lib/outreach/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const entries = await listKb();
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("API GET /outreach/kb error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const content = typeof body?.content === "string" ? body.content.trim() : "";
    if (!title || !content) {
      return NextResponse.json({ error: "العنوان والمحتوى مطلوبان" }, { status: 400 });
    }

    const rawTags: unknown[] = Array.isArray(body?.tags)
      ? body.tags
      : typeof body?.tags === "string"
        ? body.tags.split(",")
        : [];
    const tags: string[] = rawTags.filter((t): t is string => typeof t === "string");

    const entry = await createKbEntry({
      title: title.slice(0, 200),
      content: content.slice(0, 6000),
      tags: tags.map((t) => t.trim()).filter(Boolean).slice(0, 20),
      category: typeof body?.category === "string" ? body.category : "features",
      enabled: body?.enabled !== false,
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("API POST /outreach/kb error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
