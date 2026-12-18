"use client";

import Image from "next/image";
import { Lock } from "lucide-react";
import { PALETTE, FONT_SERIF, FONT_AR, FONT_LATIN } from "./palette";
import type { ConciergeLabels } from "./labels";

export function Ornament({
  color = "var(--c-accent)",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-hidden="true">
      <span
        className="h-px w-12 sm:w-16"
        style={{ background: `linear-gradient(to left, transparent, ${color})` }}
      />
      <span className="h-1.5 w-1.5 rotate-45" style={{ backgroundColor: color }} />
      <span
        className="h-px w-12 sm:w-16"
        style={{ background: `linear-gradient(to right, transparent, ${color})` }}
      />
    </div>
  );
}

export function MenuLogo({
  src,
  name,
  size = 84,
  dark = false,
}: {
  src?: string;
  name: string;
  size?: number;
  dark?: boolean;
}) {
  const ring = dark ? PALETTE.gold : "var(--c-accent)";
  return (
    <div
      className="relative shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        padding: size > 44 ? 2.5 : 2,
        background: `conic-gradient(from 140deg, ${ring}, ${dark ? PALETTE.goldLight : "#E9D7B0"}, ${ring}, ${dark ? PALETTE.goldLight : "#E9D7B0"}, ${ring})`,
        boxShadow: dark
          ? `0 0 38px ${PALETTE.gold}30`
          : "0 4px 16px rgba(36,27,20,0.10)",
      }}
    >
      <div
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: dark ? PALETTE.espresso : "var(--c-card)" }}
      >
        {src ? (
          <Image
            src={src}
            alt={name}
            width={size}
            height={size}
            priority
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            style={{
              color: dark ? PALETTE.gold : "var(--c-accent-dark)",
              fontFamily: FONT_SERIF,
              fontSize: size * 0.42,
              lineHeight: 1,
            }}
          >
            {(name || "M").trim().charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
}

export function FooterBar({
  isAr,
  labels,
  onEditClick,
  isAdminMode,
}: {
  isAr: boolean;
  labels: ConciergeLabels;
  onEditClick: () => void;
  isAdminMode: boolean;
}) {
  const uiFont = isAr ? FONT_AR : FONT_LATIN;
  return (
    <footer
      className="relative z-[2] border-t px-4 py-6 pb-9"
      style={{ borderColor: PALETTE.border, backgroundColor: "var(--c-page)" }}
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
        <Ornament color={PALETTE.border} />
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
          <button
            type="button"
            onClick={onEditClick}
            className="inline-flex items-center gap-1.5 font-medium transition-opacity hover:opacity-70"
            style={{
              color: isAdminMode ? "var(--c-accent-dark)" : PALETTE.mutedSoft,
              fontFamily: uiFont,
            }}
          >
            <Lock className="h-3.5 w-3.5" />
            {isAdminMode ? labels.editActive : labels.edit}
          </button>
          <span
            className="text-[11px] tracking-wide"
            style={{ color: PALETTE.mutedSoft, fontFamily: uiFont }}
          >
            {labels.poweredBy}{" "}
            <a
              href="https://gotap.vercel.app/ar"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold hover:underline"
              style={{ color: "var(--c-accent-dark)" }}
            >
              GoTap
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
