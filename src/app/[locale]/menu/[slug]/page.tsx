"use client";

export const dynamic = "force-dynamic";

import { useParams } from "next/navigation";
import ConciergeMenu from "@/components/menu/concierge/ConciergeMenu";

export default function MenuPage() {
  const params = useParams();
  const slug = typeof params.slug === "string" ? params.slug : "";

  return <ConciergeMenu key={slug} slug={slug} />;
}
