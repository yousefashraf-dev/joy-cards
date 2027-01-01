import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase";
import { isAdminRequest } from "@/lib/admin-auth";
import type { MenuItem, MenuItemImageStatus } from "@/lib/cafe-schema";

export const dynamic = "force-dynamic";

const STATUSES: MenuItemImageStatus[] = ["pending", "done", "failed", "skipped"];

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

    const status = typeof body?.imageStatus === "string" ? (body.imageStatus as MenuItemImageStatus) : undefined;
    if (status && !STATUSES.includes(status)) {
      return NextResponse.json({ error: "حالة صورة غير صالحة" }, { status: 400 });
    }
    const image = body?.image;
    if (image !== undefined && image !== null && image !== "") {
      if (typeof image !== "string" || !/^https?:\/\//i.test(image) || image.length > 800) {
        return NextResponse.json({ error: "رابط صورة غير صالح" }, { status: 400 });
      }
    }
    const imagePrompt =
      typeof body?.imagePrompt === "string" ? body.imagePrompt.trim().slice(0, 1500) : undefined;

    const index = typeof body?.index === "number" && Number.isInteger(body.index) ? body.index : -1;
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    const db = getAdminDb();
    const ref = db.collection("menus").doc(id);

    const result = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) return { notFound: true as const, itemNotFound: false as const };
      const data = snap.data() || {};
      const items: MenuItem[] = Array.isArray(data.items) ? [...(data.items as MenuItem[])] : [];

      let target = -1;
      if (index >= 0 && index < items.length) {
        const candidate = items[index];
        if (!name || (candidate?.name || "").trim() === name) target = index;
      }
      if (target === -1 && name) {
        target = items.findIndex((item) => (item?.name || "").trim() === name);
      }
      if (target === -1) return { notFound: false as const, itemNotFound: true as const };

      const current = items[target] || ({} as MenuItem);
      const next: MenuItem = { ...current };
      if (status) next.imageStatus = status;
      if (image === null || image === "") {
        delete next.image;
      } else if (typeof image === "string") {
        next.image = image;
        next.imageStatus = status || "done";
      }
      if (imagePrompt !== undefined) {
        if (imagePrompt) next.imagePrompt = imagePrompt;
      }
      next.imageUpdatedAt = Date.now();
      items[target] = next;
      tx.update(ref, { items });
      return { notFound: false as const, itemNotFound: false as const, item: next, index: target };
    });

    if (result.notFound) {
      return NextResponse.json({ error: "المنيو غير موجود" }, { status: 404 });
    }
    if (result.itemNotFound) {
      return NextResponse.json({ error: "الصنف غير موجود" }, { status: 404 });
    }
    return NextResponse.json({ item: result.item, index: result.index });
  } catch (error) {
    console.error("API PATCH /menus/[id]/item-image error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
