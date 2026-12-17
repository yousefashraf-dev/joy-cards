import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase";
import { isValidAdminPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function requestPassword(request: Request): string | null {
  return (
    request.headers.get("x-admin-password") ||
    new URL(request.url).searchParams.get("password")
  );
}

// PATCH /api/hero-slides/[id] — protected
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isValidAdminPassword(requestPassword(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.imageUrl === "string") updates.imageUrl = body.imageUrl.trim();
    if (typeof body.eyebrow === "string") updates.eyebrow = body.eyebrow.trim();
    if (typeof body.title === "string") updates.title = body.title.trim();
    if (typeof body.text === "string") updates.text = body.text.trim();
    if (typeof body.subtitle === "string") updates.subtitle = body.subtitle.trim();
    if (typeof body.ctaLabel === "string") updates.ctaLabel = body.ctaLabel.trim();
    if (typeof body.link === "string") updates.link = body.link.trim();
    if (body.order !== undefined && Number.isFinite(Number(body.order))) {
      updates.order = Number(body.order);
    }
    if (typeof body.active === "boolean") updates.active = body.active;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    updates.updatedAt = new Date();

    const db = getAdminDb();
    await db.collection("heroSlides").doc(id).update(updates);

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Error updating hero slide:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/hero-slides/[id] — protected
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isValidAdminPassword(requestPassword(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const db = getAdminDb();
    await db.collection("heroSlides").doc(id).delete();

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Error deleting hero slide:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
