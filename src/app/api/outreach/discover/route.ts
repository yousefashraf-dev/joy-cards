import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSettings, listLeads } from "@/lib/outreach/db";
import { nameKey } from "@/lib/outreach/extract";
import { runDiscovery } from "@/lib/outreach/sources";
import type { DiscoveredLead, LeadCategory } from "@/lib/outreach/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rate = checkRateLimit(req, "outreach-discover", 20, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const settings = await getSettings();
    const area = (typeof body?.area === "string" ? body.area : "").trim() || settings.defaultArea;

    const rawCategories: unknown[] = Array.isArray(body?.categories) ? body.categories : ["cafe", "restaurant"];
    const categories = rawCategories.filter(
      (c): c is LeadCategory => c === "cafe" || c === "restaurant"
    );
    if (categories.length === 0) categories.push("cafe", "restaurant");

    const rawRound = Number(body?.round);
    const round = Number.isFinite(rawRound) ? Math.max(0, Math.min(200, Math.floor(rawRound))) : 0;

    const { candidates, events } = await runDiscovery({ area, categories, round });

    // Flag candidates that already exist in the leads list.
    const existing = await listLeads();
    const existingNameKeys = new Set(existing.map((l) => nameKey(l.name, l.area)).filter(Boolean));
    const existingPhones = new Set(existing.map((l) => l.phone).filter(Boolean) as string[]);
    const existingSocials = new Set(
      existing.flatMap((l) => [l.facebook, l.instagram, l.tiktok].filter(Boolean) as string[])
    );

    const flagged: DiscoveredLead[] = candidates.map((candidate) => {
      const key = nameKey(candidate.name, candidate.area);
      const exists =
        (!!key && existingNameKeys.has(key)) ||
        (!!candidate.phone && existingPhones.has(candidate.phone)) ||
        [candidate.facebook, candidate.instagram, candidate.tiktok]
          .filter(Boolean)
          .some((u) => existingSocials.has(u as string));
      return { ...candidate, exists };
    });

    return NextResponse.json({ candidates: flagged, events, area });
  } catch (error) {
    console.error("API POST /outreach/discover error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
