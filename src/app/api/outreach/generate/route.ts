import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  addActivity,
  getLead,
  getSettings,
  listKb,
  patchLead,
} from "@/lib/outreach/db";
import { generateOutreachMessage } from "@/lib/outreach/llm";
import type { MessageType } from "@/lib/outreach/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const TYPE_LABELS: Record<MessageType, string> = {
  first: "أول تواصل",
  short: "أول تواصل قصير",
  followup: "متابعة",
  reply: "رد",
};

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rate = checkRateLimit(req, "outreach-generate", 40, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const id = typeof body?.id === "string" ? body.id : "";
    const type: MessageType =
      body?.type === "short" || body?.type === "followup" || body?.type === "reply"
        ? body.type
        : "first";
    const note = typeof body?.note === "string" ? body.note.slice(0, 1000).trim() : "";

    if (!id) {
      return NextResponse.json({ error: "معرّف الليد مطلوب" }, { status: 400 });
    }

    const lead = await getLead(id);
    if (!lead) {
      return NextResponse.json({ error: "الليد غير موجود" }, { status: 404 });
    }

    const [settings, kb] = await Promise.all([getSettings(), listKb()]);

    const result = await generateOutreachMessage({
      lead,
      settings,
      kb,
      type,
      note: note || undefined,
    });

    const activities = addActivity(
      { activities: lead.activities },
      "message_generated",
      `${TYPE_LABELS[type]}${result.fallback ? " (قالب جاهز)" : ""}`
    );
    const updated = await patchLead(id, {
      messageDraft: result.message,
      lastMessageType: type,
      activities,
    });

    return NextResponse.json({
      message: result.message,
      model: result.model,
      usedKb: result.usedKb,
      fallback: result.fallback,
      fallbackReason: result.fallbackReason,
      lead: updated,
    });
  } catch (error) {
    console.error("API POST /outreach/generate error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
