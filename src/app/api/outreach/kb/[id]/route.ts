import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deleteKbEntry, patchKbEntry } from "@/lib/outreach/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const patch: Record<string, unknown> = {};

    if (typeof body?.title === "string") {
      const title = body.title.trim();
      if (!title) return NextResponse.json({ error: "العنوان مطلوب" }, { status: 400 });
      patch.title = title.slice(0, 200);
    }
    if (typeof body?.content === "string") {
      const content = body.content.trim();
      if (!content) return NextResponse.json({ error: "المحتوى مطلوب" }, { status: 400 });
      patch.content = content.slice(0, 6000);
    }
    if (Array.isArray(body?.tags)) {
      patch.tags = body.tags
        .filter((t: unknown): t is string => typeof t === "string")
        .map((t: string) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
    } else if (typeof body?.tags === "string") {
      patch.tags = body.tags
        .split(",")
        .map((t: string) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
    }
    if (["features", "pricing", "faq", "objections", "links"].includes(body?.category)) {
      patch.category = body.category;
    }
    if (typeof body?.enabled === "boolean") patch.enabled = body.enabled;

    const entry = await patchKbEntry(id, patch);
    if (!entry) {
      return NextResponse.json({ error: "العنصر غير موجود" }, { status: 404 });
    }
    return NextResponse.json({ entry });
  } catch (error) {
    console.error("API PATCH /outreach/kb/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const removed = await deleteKbEntry(id);
    if (!removed) {
      return NextResponse.json({ error: "العنصر غير موجود" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("API DELETE /outreach/kb/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
