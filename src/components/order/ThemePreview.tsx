"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Camera,
  ThumbsUp,
  Music2,
  Ghost,
  Send,
  MessageCircle,
  Phone,
  Mail,
  Globe,
  MapPin,
  Star,
  Wifi,
} from "lucide-react";
import { CAFE_THEMES, type CafeTheme } from "@/lib/cafe-themes";
import type { PageMenuType } from "@/lib/page-order";

export interface ThemePreviewData {
  theme: CafeTheme;
  placeName?: string;
  bio?: string | null;
  logo?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  facebook?: string | null;
  snapchat?: string | null;
  telegram?: string | null;
  whatsapp?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  googleMapsUrl?: string | null;
  googleReviewsUrl?: string | null;
  wifiName?: string | null;
  wifiPassword?: string | null;
  menuType?: PageMenuType;
  menuUrl?: string | null;
  menuImages?: string[];
}

interface ThemePreviewProps {
  data: ThemePreviewData;
  mode?: "preview" | "page";
}

function ensureHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  if (trimmed.includes("@") && !trimmed.includes("/")) return `mailto:${trimmed}`;
  return `https://${trimmed}`;
}

export default function ThemePreview({ data, mode = "preview" }: ThemePreviewProps) {
  const t = useTranslations("orderBuilder");
  const [wifiOpen, setWifiOpen] = useState(false);

  const themeCfg = CAFE_THEMES[data.theme] ?? CAFE_THEMES.cafe;
  const accent = themeCfg.accent;
  const placeName = data.placeName?.trim() || t("previewEmptyName");

  const socialItems: { key: string; label: string; href: string; icon: React.ReactNode }[] = [
    { key: "instagram", label: "Instagram", href: data.instagram || "", icon: <Camera className="h-5 w-5" /> },
    { key: "tiktok", label: "TikTok", href: data.tiktok || "", icon: <Music2 className="h-5 w-5" /> },
    { key: "facebook", label: "Facebook", href: data.facebook || "", icon: <ThumbsUp className="h-5 w-5" /> },
    { key: "snapchat", label: "Snapchat", href: data.snapchat || "", icon: <Ghost className="h-5 w-5" /> },
    { key: "googleMapsUrl", label: "Google Maps", href: data.googleMapsUrl || "", icon: <MapPin className="h-5 w-5" /> },
    { key: "googleReviewsUrl", label: "Google Reviews", href: data.googleReviewsUrl || "", icon: <Star className="h-5 w-5" /> },
    { key: "whatsapp", label: "WhatsApp", href: data.whatsapp || "", icon: <MessageCircle className="h-5 w-5" /> },
    { key: "phone", label: "Phone", href: data.phone || "", icon: <Phone className="h-5 w-5" /> },
    { key: "telegram", label: "Telegram", href: data.telegram || "", icon: <Send className="h-5 w-5" /> },
    { key: "email", label: "Email", href: data.email || "", icon: <Mail className="h-5 w-5" /> },
  ].filter((item) => !!item.href);

  const rows: { items: typeof socialItems; cols: number }[] = [];
  const n = socialItems.length;
  if (n > 0) {
    if (n <= 2) rows.push({ items: socialItems, cols: n });
    else if (n === 3) rows.push({ items: socialItems, cols: 3 });
    else if (n % 2 === 0) {
      for (let i = 0; i < n; i += 2) rows.push({ items: socialItems.slice(i, i + 2), cols: 2 });
    } else {
      let i = 0;
      for (; i < n - 3; i += 2) rows.push({ items: socialItems.slice(i, i + 2), cols: 2 });
      rows.push({ items: socialItems.slice(i), cols: 3 });
    }
  }

  const menuImages = (data.menuImages || []).filter(Boolean).slice(0, 6);
  const hasMenu =
    data.menuType === "link"
      ? !!data.menuUrl
      : data.menuType === "images"
        ? menuImages.length > 0
        : data.menuType === "digital";
  const hasWifi = !!(data.wifiName || data.wifiPassword);

  const fullButtonStyle = {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: `${accent}4D`,
    color: accent,
  } as React.CSSProperties;

  const content = (
    <div className="relative mx-auto w-full max-w-lg px-4 py-10 sm:py-12">
      {/* Header: logo + name + bio (same layout as existing customer pages) */}
      <div className="mb-10 text-center">
        <div className="mb-5 flex justify-center">
          <div
            className="grid h-28 w-28 place-items-center rounded-full border-2 p-1"
            style={{
              borderColor: accent,
              boxShadow: `0 0 30px ${accent}66`,
              backgroundColor: "rgba(255,255,255,0.05)",
            }}
          >
            {data.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.logo}
                alt={placeName}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="grid h-full w-full place-items-center rounded-full text-4xl font-bold" style={{ color: accent }}>
                {placeName.charAt(0)}
              </span>
            )}
          </div>
        </div>
        <h2
          className="text-3xl font-bold tracking-wide"
          style={{
            color: accent,
            fontFamily: "var(--font-heading)",
            textShadow: `0 0 15px ${accent}80`,
          }}
        >
          {placeName}
        </h2>
        {(data.bio?.trim() || !data.placeName?.trim()) && (
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed opacity-80" style={{ color: accent }}>
            {data.bio?.trim() || t("previewEmptyBio")}
          </p>
        )}
      </div>

      {/* Menu */}
      {hasMenu && (
        <div className="mb-8">
          {data.menuType === "link" && data.menuUrl ? (
            <a
              href={ensureHref(data.menuUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-3 rounded-2xl border py-5 text-lg font-bold backdrop-blur-md transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,255,255,0.12)]"
              style={{
                backgroundColor: "rgba(255,255,255,0.1)",
                borderColor: `${accent}80`,
                color: accent,
              }}
            >
              <span className="text-xl">🔗</span>
              Menu
            </a>
          ) : (
            <button
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-2xl border py-5 text-lg font-bold backdrop-blur-md transition-all duration-300"
              style={{
                backgroundColor: "rgba(255,255,255,0.1)",
                borderColor: `${accent}80`,
                color: accent,
              }}
            >
              <span className="text-xl">🔗</span>
              Menu
            </button>
          )}
          {data.menuType === "images" && menuImages.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {menuImages.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt="Menu"
                  className="aspect-square w-full rounded-xl border object-cover"
                  style={{ borderColor: `${accent}44` }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Follow us: circular icon grid + labels (same as existing customer pages) */}
      {socialItems.length > 0 && (
        <div className="mb-8">
          <p className="mb-6 text-center text-xs uppercase tracking-widest" style={{ color: `${accent}99` }}>
            Follow Us
          </p>
          <div className="flex flex-col gap-6">
            {rows.map((row, idx) => (
              <div
                key={idx}
                className="grid justify-items-center gap-x-4 gap-y-6"
                style={{ gridTemplateColumns: `repeat(${row.cols}, 1fr)` }}
              >
                {row.items.map((item) => (
                  <a
                    key={item.key}
                    href={ensureHref(item.href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex flex-col items-center gap-2 transition-all duration-300 ${row.cols === 3 ? "scale-90" : ""}`}
                  >
                    <div
                      className="flex h-20 w-20 items-center justify-center rounded-full border-2 backdrop-blur-md transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        borderColor: `${accent}4D`,
                        color: accent,
                      }}
                    >
                      <div className="flex h-10 w-10 items-center justify-center">{item.icon}</div>
                    </div>
                    <span className="text-center text-xs font-semibold text-white/90 transition-opacity group-hover:opacity-80">
                      {item.label}
                    </span>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Website */}
      {data.website && (
        <div className="mb-8">
          <a
            href={ensureHref(data.website)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-3 rounded-2xl border py-4 backdrop-blur-md transition-all duration-300"
            style={fullButtonStyle}
          >
            <Globe className="h-5 w-5" />
            <span className="text-sm font-semibold">Our Website</span>
          </a>
        </div>
      )}

      {/* WiFi */}
      {hasWifi && (
        <div className="mb-8">
          <button
            type="button"
            onClick={() => setWifiOpen((open) => !open)}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border py-4 backdrop-blur-md transition-all duration-300"
            style={fullButtonStyle}
          >
            <Wifi className="h-5 w-5" />
            <span className="text-sm font-semibold">Connect to Wi-Fi</span>
          </button>
          {wifiOpen && (
            <div
              className="mt-3 space-y-3 rounded-2xl border p-4 text-start backdrop-blur-md"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                borderColor: `${accent}33`,
                color: accent,
              }}
            >
              {data.wifiName && (
                <div>
                  <p className="mb-1 text-[10px] uppercase tracking-wider opacity-60">Network Name</p>
                  <p className="break-all font-mono text-sm">{data.wifiName}</p>
                </div>
              )}
              {data.wifiPassword && (
                <div>
                  <p className="mb-1 text-[10px] uppercase tracking-wider opacity-60">Password</p>
                  <p className="break-all font-mono text-sm tracking-widest">{data.wifiPassword}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="text-center text-xs" style={{ color: `${accent}4D` }}>
        Powered by <span style={{ color: accent }}>Go Tap</span>
      </div>
    </div>
  );

  if (mode === "page") {
    return (
      <main className="relative min-h-screen overflow-hidden" style={{ background: themeCfg.bg }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-24 top-16 h-64 w-64 rounded-full blur-3xl"
          style={{ backgroundColor: accent, opacity: 0.12 }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-20 bottom-10 h-72 w-72 rounded-full blur-3xl"
          style={{ backgroundColor: accent, opacity: 0.1 }}
        />
        <div className="relative z-10">{content}</div>
      </main>
    );
  }

  return (
    <div className="overflow-hidden rounded-[32px] border-[6px] border-[#1D1D1F] bg-black shadow-[0_20px_50px_rgba(0,0,0,0.22)]">
      <div
        className="relative max-h-[600px] min-h-[420px] overflow-y-auto scrollbar-none"
        style={{ background: themeCfg.bg }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-16 top-10 h-48 w-48 rounded-full blur-3xl"
          style={{ backgroundColor: accent, opacity: 0.14 }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-16 bottom-10 h-52 w-52 rounded-full blur-3xl"
          style={{ backgroundColor: accent, opacity: 0.1 }}
        />
        <div className="relative z-10">{content}</div>
      </div>
    </div>
  );
}
