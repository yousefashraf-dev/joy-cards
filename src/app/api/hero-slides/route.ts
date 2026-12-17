import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase";
import { isValidAdminPassword } from "@/lib/admin-auth";
import type { HeroSlide } from "@/lib/hero";

export const dynamic = "force-dynamic";

function requestPassword(request: Request): string | null {
  return (
    request.headers.get("x-admin-password") ||
    new URL(request.url).searchParams.get("password")
  );
}

function toSlide(id: string, data: Record<string, unknown>): HeroSlide {
  return {
    id,
    imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : "",
    eyebrow: typeof data.eyebrow === "string" ? data.eyebrow : undefined,
    text: typeof data.text === "string" ? data.text : undefined,
    title: typeof data.title === "string" ? data.title : undefined,
    subtitle: typeof data.subtitle === "string" ? data.subtitle : undefined,
    ctaLabel: typeof data.ctaLabel === "string" ? data.ctaLabel : undefined,
    link: typeof data.link === "string" ? data.link : undefined,
    order: typeof data.order === "number" ? data.order : 0,
    active: data.active !== false,
  };
}

// GET /api/hero-slides
// Public: active slides only. Dashboard can pass ?all=1 with the admin password.
export async function GET(request: Request) {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("heroSlides").orderBy("order", "asc").get();
    const slides: HeroSlide[] = [];
    snapshot.forEach((doc) => slides.push(toSlide(doc.id, doc.data())));

    const url = new URL(request.url);
    const wantsAll = url.searchParams.get("all") === "1";
    const canSeeAll = wantsAll && isValidAdminPassword(requestPassword(request));

    return NextResponse.json({
      slides: canSeeAll ? slides : slides.filter((slide) => slide.active),
    });
  } catch (error) {
    console.error("Error fetching hero slides:", error);
    // Public page falls back to the static hero when the list cannot be loaded.
    return NextResponse.json({ slides: [] });
  }
}

// POST /api/hero-slides — protected
export async function POST(request: Request) {
  try {
    if (!isValidAdminPassword(requestPassword(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const legacyText = typeof body.text === "string" ? body.text.trim() : "";

    if (!imageUrl && !title && !legacyText) {
      return NextResponse.json(
        { error: "A hero slide needs an image or a title." },
        { status: 400 }
      );
    }

    const payload = {
      imageUrl,
      eyebrow: typeof body.eyebrow === "string" ? body.eyebrow.trim() : "",
      title,
      text: legacyText,
      subtitle: typeof body.subtitle === "string" ? body.subtitle.trim() : "",
      ctaLabel: typeof body.ctaLabel === "string" ? body.ctaLabel.trim() : "",
      link: typeof body.link === "string" ? body.link.trim() : "",
      order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
      active: body.active !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = getAdminDb();
    const ref = await db.collection("heroSlides").add(payload);

    return NextResponse.json({
      id: ref.id,
      ...payload,
      createdAt: undefined,
      updatedAt: undefined,
    });
  } catch (error) {
    console.error("Error creating hero slide:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
