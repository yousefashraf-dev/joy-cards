import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase";
import { isAdminRequest } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeSurpriseTheme } from "@/lib/surprise-schema";

export async function POST(req: NextRequest) {
  try {
    const rate = checkRateLimit(req, "surprise-create", 20, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }
    const body = await req.json();
    const db = getAdminDb();
    const isAdmin = isAdminRequest(req);
    const createdVia: "admin" | "link" = body.createdVia === "link" || !isAdmin ? "link" : "admin";
    const active = createdVia === "link" ? false : body.active !== false;
    const docRef = await db.collection("surprises").add({
      ...body,
      theme: normalizeSurpriseTheme(body.theme),
      songTitle: typeof body.songTitle === "string" ? body.songTitle : "",
      songArtist: typeof body.songArtist === "string" ? body.songArtist : "",
      createdVia,
      active,
      createdAt: new Date(),
    });
    return NextResponse.json({ id: docRef.id, active }, { status: 201 });
  } catch (error) {
    console.error("API POST /surprises error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = getAdminDb();
    const snapshot = await db
      .collection("surprises")
      .orderBy("createdAt", "desc")
      .get();

    const surprises = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        theme: normalizeSurpriseTheme(data.theme),
        title: data.title,
        message: data.message,
        password: data.password,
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
        createdAt: data.createdAt?.toMillis() || Date.now(),
        createdVia: data.createdVia || "admin",
      };
    });

    return NextResponse.json(surprises);
  } catch (error) {
    console.error("API /surprises error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
