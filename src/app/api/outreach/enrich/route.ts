import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { addActivity, getLead, patchLead } from "@/lib/outreach/db";
import { enrichLeadContacts } from "@/lib/outreach/sources";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rate = checkRateLimit(req, "outreach-enrich", 40, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json({ error: "معرّف الليد مطلوب" }, { status: 400 });
    }

    const lead = await getLead(id);
    if (!lead) {
      return NextResponse.json({ error: "الليد غير موجود" }, { status: 404 });
    }

    const found = await enrichLeadContacts({ name: lead.name, area: lead.area });

    const patch: Record<string, unknown> = {};
    const added: string[] = [];
    if (!lead.phone && found.phones[0]) {
      patch.phone = found.phones[0];
      added.push("تليفون");
    }
    if (!lead.facebook && found.facebook) {
      patch.facebook = found.facebook;
      added.push("فيسبوك");
    }
    if (!lead.instagram && found.instagram) {
      patch.instagram = found.instagram;
      added.push("إنستجرام");
    }
    if (!lead.tiktok && found.tiktok) {
      patch.tiktok = found.tiktok;
      added.push("تيك توك");
    }

    const activities = addActivity(
      { activities: lead.activities },
      "enriched",
      added.length > 0 ? `تم العثور على: ${added.join("، ")}` : "لم يتم العثور على وسيلة تواصل جديدة"
    );
    patch.activities = activities;

    const updated = await patchLead(id, patch);
    return NextResponse.json({ lead: updated, found, events: found.events, added });
  } catch (error) {
    console.error("API POST /outreach/enrich error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
