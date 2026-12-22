import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { getAdminDb } from "@/lib/firebase";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeSurpriseTheme } from "@/lib/surprise-schema";

export const dynamic = "force-dynamic";

function safeEqualNormalized(a: string, b: string): boolean {
  const ha = createHmac("sha256", "gotap-surprise-unlock").update(a).digest();
  const hb = createHmac("sha256", "gotap-surprise-unlock").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const rate = checkRateLimit(req, "surprise-unlock", 30, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many attempts" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const input = typeof body?.password === "string" ? body.password.trim().toLowerCase() : "";

    const db = getAdminDb();
    const doc = await db.collection("surprises").doc(id).get();
    if (!doc.exists) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const data = doc.data()!;
    if (data.active === false) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const stored = String(data.password || "").trim().toLowerCase();
    if (stored && !safeEqualNormalized(input, stored)) {
      return NextResponse.json({ error: "Wrong password" }, { status: 401 });
    }

    return NextResponse.json({
      id: doc.id,
      theme: normalizeSurpriseTheme(data.theme),
      title: data.title,
      message: data.message,
      senderName: data.senderName || "",
      recipientName: data.recipientName || "",
      musicUrl: data.musicUrl || "",
      songTitle: data.songTitle || "",
      songArtist: data.songArtist || "",
      coverPhoto: data.coverPhoto || "",
      caption: data.caption || "",
      startDate: data.startDate || "",
      startDateLabel: data.startDateLabel || "",
      confessionDate: data.confessionDate || "",
      confessionLabel: data.confessionLabel || "",
      photos: data.photos || [],
      finalLetter: data.finalLetter || "",
      active: data.active,
      createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
      createdVia: data.createdVia || "admin",
    });
  } catch (error) {
    console.error("API POST /surprises/[id]/unlock error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
