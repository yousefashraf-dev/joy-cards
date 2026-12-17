import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase";
import { isValidAdminPassword } from "@/lib/admin-auth";
import {
  DEFAULT_HERO_INTERVAL_SECONDS,
  clampHeroInterval,
} from "@/lib/hero";

export const dynamic = "force-dynamic";

function requestPassword(request: Request): string | null {
  return (
    request.headers.get("x-admin-password") ||
    new URL(request.url).searchParams.get("password")
  );
}

// GET /api/hero-config — public, read-only.
export async function GET() {
  try {
    const db = getAdminDb();
    const doc = await db.collection("heroConfig").doc("general").get();
    const data = doc.data();

    return NextResponse.json({
      intervalSeconds: doc.exists
        ? clampHeroInterval(data?.intervalSeconds)
        : DEFAULT_HERO_INTERVAL_SECONDS,
    });
  } catch (error) {
    console.error("Error fetching hero config:", error);
    return NextResponse.json({ intervalSeconds: DEFAULT_HERO_INTERVAL_SECONDS });
  }
}

// POST /api/hero-config — protected.
export async function POST(request: Request) {
  try {
    if (!isValidAdminPassword(requestPassword(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const intervalSeconds = clampHeroInterval(body.intervalSeconds);

    const db = getAdminDb();
    await db
      .collection("heroConfig")
      .doc("general")
      .set({ intervalSeconds, updatedAt: new Date() }, { merge: true });

    return NextResponse.json({ intervalSeconds });
  } catch (error) {
    console.error("Error saving hero config:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
