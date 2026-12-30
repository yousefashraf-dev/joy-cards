import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { ensureSeeded, insertLeads, listLeads, type LeadInput } from "@/lib/outreach/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await ensureSeeded();
    const leads = await listLeads();
    return NextResponse.json({ leads });
  } catch (error) {
    console.error("API GET /outreach/leads error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rate = checkRateLimit(req, "outreach-leads-create", 120, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const rawLeads: unknown[] = Array.isArray(body?.leads)
      ? body.leads
      : body && typeof body === "object" && body.name
        ? [body]
        : [];

    if (rawLeads.length === 0) {
      return NextResponse.json({ error: "لا توجد بيانات لإضافتها" }, { status: 400 });
    }
    if (rawLeads.length > 300) {
      return NextResponse.json({ error: "الحد الأقصى 300 ليد في المرة" }, { status: 400 });
    }

    const inputs: LeadInput[] = rawLeads
      .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
      .map((item) => ({
        name: typeof item.name === "string" ? item.name : "",
        category:
          item.category === "cafe" || item.category === "restaurant" || item.category === "other"
            ? item.category
            : "other",
        area: typeof item.area === "string" ? item.area : "",
        phone: typeof item.phone === "string" ? item.phone : undefined,
        facebook: typeof item.facebook === "string" ? item.facebook : undefined,
        instagram: typeof item.instagram === "string" ? item.instagram : undefined,
        tiktok: typeof item.tiktok === "string" ? item.tiktok : undefined,
        address: typeof item.address === "string" ? item.address : undefined,
        notes: typeof item.notes === "string" ? item.notes : undefined,
        source: typeof item.source === "string" ? item.source : undefined,
        sourceUrl: typeof item.sourceUrl === "string" ? item.sourceUrl : undefined,
      }));

    const result = await insertLeads(inputs);
    return NextResponse.json(
      { added: result.added, skipped: result.skipped, addedCount: result.added.length },
      { status: 201 }
    );
  } catch (error) {
    console.error("API POST /outreach/leads error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
