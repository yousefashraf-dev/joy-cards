import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  addActivity,
  deleteLead,
  getLead,
  patchLead,
} from "@/lib/outreach/db";
import {
  isValidLeadName,
  normalizePhone,
  normalizeSocialUrl,
} from "@/lib/outreach/extract";
import { statusLabel, type LeadStatus, type SocialPlatform } from "@/lib/outreach/types";

export const dynamic = "force-dynamic";

const STATUSES: LeadStatus[] = ["new", "contacted", "replied", "interested", "customer", "rejected"];
const CATEGORIES = ["cafe", "restaurant", "other"] as const;
const PLATFORMS: SocialPlatform[] = ["facebook", "instagram", "tiktok"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const existing = await getLead(id);
    if (!existing) {
      return NextResponse.json({ error: "الليد غير موجود" }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const patch: Record<string, unknown> = {};
    let activities = existing.activities || [];

    if ("name" in body) {
      const name = String(body.name || "").replace(/\s+/g, " ").trim();
      if (!isValidLeadName(name)) {
        return NextResponse.json({ error: "الاسم غير صالح" }, { status: 400 });
      }
      patch.name = name;
    }
    if ("area" in body) patch.area = String(body.area || "").trim();
    if ("category" in body) {
      if (!CATEGORIES.includes(body.category)) {
        return NextResponse.json({ error: "تصنيف غير صالح" }, { status: 400 });
      }
      patch.category = body.category;
    }
    if ("address" in body) patch.address = String(body.address || "").trim();
    if ("notes" in body) patch.notes = String(body.notes || "").trim();
    if ("messageDraft" in body) patch.messageDraft = String(body.messageDraft || "");

    if ("phone" in body) {
      const raw = String(body.phone || "").trim();
      patch.phone = raw ? normalizePhone(raw) || raw : "";
    }
    for (const platform of PLATFORMS) {
      if (platform in body) {
        const raw = String(body[platform] || "").trim();
        patch[platform] = raw ? normalizeSocialUrl(raw, platform)?.url || raw : "";
      }
    }

    if ("lastMessageType" in body) {
      if (["first", "short", "followup", "reply"].includes(body.lastMessageType)) {
        patch.lastMessageType = body.lastMessageType;
      }
    }

    if ("followUpAt" in body) {
      const value = body.followUpAt;
      patch.followUpAt = typeof value === "number" && Number.isFinite(value) ? value : null;
    }
    if ("lastContactedAt" in body) {
      const value = body.lastContactedAt;
      patch.lastContactedAt = typeof value === "number" && Number.isFinite(value) ? value : null;
    }

    if ("status" in body) {
      if (!STATUSES.includes(body.status)) {
        return NextResponse.json({ error: "حالة غير صالحة" }, { status: 400 });
      }
      const status = body.status as LeadStatus;
      patch.status = status;
      if (status !== existing.status) {
        activities = addActivity({ activities }, "status", `الحالة: ${statusLabel(status)}`);
        patch.activities = activities;
        if (status === "contacted" && !("lastContactedAt" in body)) {
          patch.lastContactedAt = Date.now();
        }
      }
    }

    const lead = await patchLead(id, patch);
    return NextResponse.json({ lead });
  } catch (error) {
    console.error("API PATCH /outreach/leads/[id] error:", error);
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
    const removed = await deleteLead(id);
    if (!removed) {
      return NextResponse.json({ error: "الليد غير موجود" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("API DELETE /outreach/leads/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
