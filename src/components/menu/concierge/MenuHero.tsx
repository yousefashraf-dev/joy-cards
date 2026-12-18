"use client";

import { motion } from "framer-motion";
import { Lock, Search } from "lucide-react";
import { PALETTE, FONT_AR, FONT_LATIN, NOISE_BG } from "./palette";
import type { ConciergeLabels } from "./labels";
import { MenuLogo, Ornament } from "./ConciergeParts";
import { withAlpha, type ConciergeLook } from "./concierge-theme";

/* ------------------------------------------------------------------ */
/*  Botanical (Tree-style) hero                                        */
/* ------------------------------------------------------------------ */

function BotanicalBranch({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 260 320"
      fill="none"
      className={className}
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
      aria-hidden="true"
    >
      <path
        d="M18 308 C52 230 118 140 232 50"
        stroke="rgba(217,180,91,0.26)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {[
        [48, 264, 55],
        [74, 226, 20],
        [92, 196, 65],
        [112, 166, 25],
        [134, 140, 70],
        [156, 112, 30],
        [182, 88, 75],
        [204, 68, 35],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path
            d="M0 0 C12 -18 38 -20 50 -2 C36 16 12 16 0 0Z"
            fill={i % 2 === 0 ? "rgba(26,72,54,0.85)" : "rgba(38,88,64,0.7)"}
            stroke="rgba(217,180,91,0.18)"
            strokeWidth="1"
          />
          <path d="M4 0 C18 -4 32 -4 46 -1" stroke="rgba(217,180,91,0.22)" strokeWidth="1" />
        </g>
      ))}
      <ellipse cx="232" cy="46" rx="10" ry="6" fill="rgba(217,180,91,0.22)" transform="rotate(-35 232 46)" />
      <ellipse cx="222" cy="62" rx="8" ry="5" fill="rgba(217,180,91,0.18)" transform="rotate(-55 222 62)" />
    </svg>
  );
}

function BotanicalHero({
  menuName,
  logo,
  labels,
  look,
  isAdminMode,
  onExplore,
  onSearch,
  onEditClick,
}: HeroProps) {
  const isArabicName = /[\u0600-\u06FF]/.test(menuName || "");
  const nameLength = (menuName || "").trim().length;
  const nameSize = isArabicName
    ? "clamp(3.4rem, 18vw, 6.8rem)"
    : nameLength > 8
      ? "clamp(4rem, 17vw, 7.4rem)"
      : "clamp(5.2rem, 23vw, 9.6rem)";
  const accent = look.accent;
  const accentLight = look.accentLight;

  return (
    <header
      className="relative flex min-h-[100dvh] flex-col overflow-hidden"
      style={{
        minHeight: "100svh",
        background:
          "radial-gradient(ellipse 85% 55% at 50% 28%, rgba(217,180,91,0.20), transparent 60%), radial-gradient(ellipse 70% 60% at 12% 92%, rgba(27,78,58,0.55), transparent 58%), radial-gradient(ellipse 60% 55% at 92% 8%, rgba(22,62,47,0.45), transparent 55%), linear-gradient(170deg, #1B130D 0%, #101511 48%, #090705 100%)",
        color: PALETTE.ivory,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: NOISE_BG, backgroundSize: "170px 170px" }}
        aria-hidden="true"
      />

      <BotanicalBranch className="pointer-events-none absolute -left-14 -top-10 h-[300px] w-[260px] opacity-80 sm:h-[380px] sm:w-[330px]" />
      <BotanicalBranch
        className="pointer-events-none absolute -right-16 bottom-[-40px] h-[260px] w-[230px] opacity-70 sm:h-[340px] sm:w-[300px]"
        flip
      />

      <div
        className="pointer-events-none absolute left-[18%] top-[22%] h-24 w-24 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(217,180,91,0.16)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[16%] top-[60%] h-32 w-32 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(60,140,100,0.16)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-[42%] h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border sm:h-[480px] sm:w-[480px]"
        style={{ borderColor: withAlpha(accent, 0.09) }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-[42%] h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border sm:h-[360px] sm:w-[360px]"
        style={{ borderColor: withAlpha(accent, 0.12) }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-4 bottom-4 top-4 rounded-[28px] border sm:inset-x-6 sm:bottom-6 sm:top-6"
        style={{ borderColor: withAlpha(accent, 0.20) }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-[22px] bottom-[22px] top-[22px] rounded-[22px] border sm:inset-x-[30px] sm:bottom-[30px] sm:top-[30px]"
        style={{ borderColor: withAlpha(accent, 0.08) }}
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-end gap-2 px-5 pt-5 sm:px-8 sm:pt-7">
        <button
          type="button"
          onClick={onSearch}
          aria-label={labels.search}
          title={labels.search}
          className="grid h-10 w-10 place-items-center rounded-full border backdrop-blur-sm transition-colors hover:bg-white/10"
          style={{
            borderColor: withAlpha(accent, 0.30),
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "rgba(248,244,236,0.85)",
          }}
        >
          <Search className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onEditClick}
          aria-label={isAdminMode ? labels.editActive : labels.edit}
          title={isAdminMode ? labels.editActive : labels.edit}
          className="grid h-10 w-10 place-items-center rounded-full border backdrop-blur-sm transition-colors hover:bg-white/10"
          style={{
            borderColor: isAdminMode ? withAlpha(accent, 0.6) : withAlpha(accent, 0.30),
            backgroundColor: isAdminMode ? withAlpha(accent, 0.14) : "rgba(255,255,255,0.05)",
            color: isAdminMode ? accentLight : "rgba(248,244,236,0.85)",
          }}
        >
          <Lock className="h-4 w-4" />
        </button>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-14 pt-20 text-center"
      >
        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <MenuLogo src={logo} name={menuName} size={96} dark />
        </motion.div>

        <h1
          className="mt-4 max-w-[95vw] text-balance leading-[1.02]"
          style={{
            fontFamily: isArabicName
              ? FONT_AR
              : 'var(--font-signature), "Dancing Script", var(--font-heading), cursive',
            fontSize: nameSize,
            fontWeight: isArabicName ? 700 : 600,
            background: `linear-gradient(180deg, #FFF9EA 8%, ${accentLight} 55%, ${accent} 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0 10px 28px rgba(0,0,0,0.45)) drop-shadow(0 0 36px ${withAlpha(accent, 0.18)})`,
            paddingBottom: "0.08em",
          }}
        >
          {menuName}
        </h1>

        <Ornament color={accent} className="mt-1 opacity-80" />

        <motion.button
          type="button"
          onClick={onExplore}
          whileTap={{ scale: 0.97 }}
          className="group mt-12 flex flex-col items-center gap-3 text-center"
          aria-label={labels.tapToOpen}
        >
          <span className="relative grid h-14 w-14 place-items-center">
            <motion.span
              className="absolute inset-0 rounded-full border"
              style={{ borderColor: withAlpha(accent, 0.45) }}
              animate={{ scale: [1, 1.45, 1.7], opacity: [0.7, 0.25, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            />
            <span
              className="absolute inset-0 rounded-full border"
              style={{ borderColor: withAlpha(accent, 0.35) }}
            />
            <span
              className="grid h-10 w-10 place-items-center rounded-full"
              style={{
                background: `linear-gradient(135deg, ${accentLight}, ${accent})`,
                color: PALETTE.espressoDeep,
                boxShadow: `0 6px 22px ${withAlpha(accent, 0.3)}`,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12" />
                <path d="M11 11.5V4.5a1.5 1.5 0 0 1 3 0V12" />
                <path d="M14 11.5V6.5a1.5 1.5 0 0 1 3 0V13" />
                <path d="M17 12.5V9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L5 14.5a1.6 1.6 0 0 1 2.6-1.8L8 13" />
              </svg>
            </span>
          </span>
          <span
            className="text-[12px] font-semibold tracking-[0.2em]"
            style={{ color: withAlpha(accentLight, 0.85) }}
          >
            Tap to open
          </span>
        </motion.button>
      </motion.main>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Classic poster hero (general for any other menu)                   */
/* ------------------------------------------------------------------ */

function Sparkle({
  className = "",
  color,
}: {
  className?: string;
  color: string;
}) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <path
        d="M20 1 L24 16 L39 20 L24 24 L20 39 L16 24 L1 20 L16 16 Z"
        fill={color}
      />
    </svg>
  );
}

function CheckerBlock({
  color,
  accent,
  className = "",
}: {
  color: string;
  accent: string;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none grid grid-cols-4 gap-1 ${className}`} aria-hidden="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-[1px] sm:h-2.5 sm:w-2.5"
          style={{ backgroundColor: i % 2 === (i < 4 ? 1 : 0) ? accent : color }}
        />
      ))}
    </div>
  );
}

function PosterHero({
  menuName,
  logo,
  labels,
  look,
  isAdminMode,
  onExplore,
  onSearch,
  onEditClick,
}: HeroProps) {
  const ink = look.posterInk || "#1D1713";
  const paper = look.posterPaper || "#F7F0E4";
  const accent = look.accent;
  const accentDark = look.accentDark;
  const accentLight = look.accentLight;
  const accentSoft = look.accentSoft;

  const isArabicName = /[\u0600-\u06FF]/.test(menuName || "");
  const words = (menuName || "").trim().split(/\s+/).filter(Boolean);
  const hasTwoParts = !isArabicName && words.length > 1;
  const primary = hasTwoParts ? words.slice(0, -1).join(" ") : menuName;
  const secondary = hasTwoParts ? words[words.length - 1] : "";
  const primarySize =
    primary.length <= 5
      ? "clamp(4.6rem, 23vw, 9rem)"
      : primary.length <= 8
        ? "clamp(3.6rem, 18vw, 7.4rem)"
        : "clamp(2.8rem, 14vw, 5.8rem)";
  const secondarySize =
    secondary.length <= 5 ? "clamp(3.3rem, 17vw, 6.8rem)" : "clamp(2.4rem, 12vw, 5rem)";
  const arabicSize =
    menuName.length <= 8 ? "clamp(3.3rem, 17vw, 6.6rem)" : "clamp(2.6rem, 12vw, 5rem)";

  return (
    <header
      className="relative flex min-h-[100dvh] flex-col overflow-hidden"
      style={{
        minHeight: "100svh",
        backgroundColor: paper,
        color: ink,
      }}
    >
      {/* paper grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-multiply"
        style={{ backgroundImage: NOISE_BG, backgroundSize: "170px 170px" }}
        aria-hidden="true"
      />

      {/* bold accent sun + outline ring */}
      <div
        className="pointer-events-none absolute -right-24 -top-28 h-[290px] w-[290px] rounded-full sm:h-[460px] sm:w-[460px]"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 -top-20 h-[290px] w-[290px] rounded-full border sm:h-[460px] sm:w-[460px]"
        style={{ borderColor: ink, opacity: 0.22 }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-10 h-[240px] w-[240px] rounded-full border sm:h-[360px] sm:w-[360px]"
        style={{ borderColor: ink, opacity: 0.14 }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-10 -left-8 h-[190px] w-[190px] rounded-full sm:h-[280px] sm:w-[280px]"
        style={{ backgroundColor: accentSoft, opacity: 0.85 }}
        aria-hidden="true"
      />

      {/* dotted halftone patch */}
      <div
        className="pointer-events-none absolute -bottom-6 -left-6 h-52 w-52 rotate-6 sm:h-72 sm:w-72"
        style={{
          backgroundImage: `radial-gradient(${ink} 1.4px, transparent 1.4px)`,
          backgroundSize: "14px 14px",
          opacity: 0.45,
          maskImage: "radial-gradient(circle at 45% 55%, black, transparent 72%)",
          WebkitMaskImage: "radial-gradient(circle at 45% 55%, black, transparent 72%)",
        }}
        aria-hidden="true"
      />

      {/* thin outlined ring behind the wordmark */}
      <div
        className="pointer-events-none absolute left-1/2 top-[46%] h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full border sm:h-[520px] sm:w-[520px]"
        style={{ borderColor: ink, opacity: 0.1 }}
        aria-hidden="true"
      />

      {/* checker strip */}
      <CheckerBlock
        color={ink}
        accent={accent}
        className="absolute right-6 top-[86px] rotate-[-6deg] sm:right-10 sm:top-[110px]"
      />

      {/* wavy squiggle */}
      <svg
        className="pointer-events-none absolute bottom-[16%] right-[-14px] w-[140px] sm:w-[220px]"
        viewBox="0 0 200 60"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 30 Q 15 6 30 30 T 60 30 T 90 30 T 120 30 T 150 30 T 180 30 T 210 30"
          stroke={accent}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* top actions */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <Sparkle className="h-6 w-6 sm:h-8 sm:w-8" color={accent} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSearch}
            aria-label={labels.search}
            title={labels.search}
            className="grid h-10 w-10 place-items-center rounded-full border-[1.5px] transition-transform hover:-translate-y-0.5"
            style={{
              borderColor: withAlpha(ink, 0.25),
              backgroundColor: "#FFFDF8",
              color: ink,
              boxShadow: `2px 2px 0 0 ${withAlpha(ink, 0.12)}`,
            }}
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onEditClick}
            aria-label={isAdminMode ? labels.editActive : labels.edit}
            title={isAdminMode ? labels.editActive : labels.edit}
            className="grid h-10 w-10 place-items-center rounded-full border-[1.5px] transition-transform hover:-translate-y-0.5"
            style={{
              borderColor: isAdminMode ? accentDark : withAlpha(ink, 0.25),
              backgroundColor: isAdminMode ? accentSoft : "#FFFDF8",
              color: isAdminMode ? accentDark : ink,
              boxShadow: `2px 2px 0 0 ${withAlpha(ink, 0.12)}`,
            }}
          >
            <Lock className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* poster composition */}
      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-16 pt-24 text-center"
      >
        <div className="relative flex flex-col items-center">
          {/* logo sticker */}
          <motion.div
            initial={{ rotate: -14, scale: 0.82, opacity: 0 }}
            animate={{ rotate: -7, scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 -mb-3 sm:-mb-5"
          >
            <div
              className="rounded-full border-[3px] p-1.5 sm:p-2"
              style={{
                borderColor: ink,
                backgroundColor: paper,
                boxShadow: `5px 5px 0 0 ${accent}`,
              }}
            >
              <MenuLogo src={logo} name={menuName} size={84} />
            </div>
          </motion.div>

          {isArabicName ? (
            <div className="relative z-10 flex flex-col items-center">
              <h1
                dir="rtl"
                className="max-w-[92vw] text-balance leading-[1.12]"
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 800,
                  color: ink,
                  fontSize: arabicSize,
                  letterSpacing: "-0.01em",
                }}
              >
                {menuName}
              </h1>
              <svg
                className="mt-1 w-[58%] max-w-[210px]"
                viewBox="0 0 220 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 10 C 22 2, 38 16, 58 8 C 78 0, 96 15, 116 8 C 136 1, 156 14, 176 8 C 194 3, 206 9, 217 6"
                  stroke={accent}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          ) : hasTwoParts ? (
            <div className="relative z-10 flex flex-col items-center">
              <span
                className="text-balance uppercase"
                style={{
                  fontFamily: FONT_LATIN,
                  fontWeight: 900,
                  letterSpacing: "-0.05em",
                  lineHeight: 0.84,
                  color: ink,
                  fontSize: primarySize,
                }}
              >
                {primary}
              </span>
              <span
                className="relative -mt-2 sm:-mt-4"
                style={{
                  fontFamily: 'var(--font-signature), "Dancing Script", var(--font-heading), cursive',
                  fontWeight: 600,
                  color: accent,
                  fontSize: secondarySize,
                  lineHeight: 0.95,
                  transform: "rotate(-4deg)",
                  textShadow: `2px 2px 0 ${withAlpha(ink, 0.12)}`,
                }}
              >
                {secondary}
              </span>
              <svg
                className="mt-1 w-[60%] max-w-[220px]"
                viewBox="0 0 220 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 10 C 22 2, 38 16, 58 8 C 78 0, 96 15, 116 8 C 136 1, 156 14, 176 8 C 194 3, 206 9, 217 6"
                  stroke={accent}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          ) : (
            <h1
              className="relative z-10 max-w-[92vw] uppercase leading-[0.86]"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                letterSpacing: "-0.05em",
                color: ink,
                fontSize: primarySize,
              }}
            >
              {menuName}
            </h1>
          )}
        </div>

        {/* decorative stickers */}
        <Sparkle
          className="pointer-events-none absolute left-[9%] top-[30%] h-7 w-7 sm:h-11 sm:w-11"
          color={accent}
        />
        <svg
          className="pointer-events-none absolute right-[10%] top-[24%] h-6 w-6 sm:h-9 sm:w-9"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path d="M20 4 V36 M4 20 H36 M9 9 L31 31 M31 9 L9 31" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </svg>

        <motion.button
          type="button"
          onClick={onExplore}
          whileTap={{ scale: 0.97 }}
          className="group relative mt-10 inline-flex items-center gap-3 rounded-full border-2 px-7 py-3.5 text-sm font-bold tracking-[0.04em] transition-transform hover:-translate-y-0.5 sm:mt-12"
          aria-label={labels.tapToOpen}
          style={{
            backgroundColor: ink,
            borderColor: ink,
            color: paper,
            boxShadow: `5px 5px 0 0 ${accent}`,
            fontFamily: FONT_LATIN,
          }}
        >
          Tap to open
          <span
            className="grid h-7 w-7 place-items-center rounded-full"
            style={{ backgroundColor: accent, color: ink }}
          >
            <motion.svg
              animate={{ y: [0, 3, 0] }}
              transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </motion.svg>
          </span>
        </motion.button>

        {/* tiny accent underline dot pair */}
        <div className="mt-6 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentLight }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentDark }} />
        </div>

        {/* rotated accent ticket shape */}
        <div
          className="pointer-events-none absolute bottom-[8%] left-[8%] hidden h-10 w-16 rotate-[-12deg] rounded-md border-[2px] sm:block"
          style={{ borderColor: ink, backgroundColor: accentLight, opacity: 0.55 }}
          aria-hidden="true"
        />
      </motion.main>
    </header>
  );
}

interface HeroProps {
  menuName: string;
  logo?: string;
  isAr: boolean;
  labels: ConciergeLabels;
  look: ConciergeLook;
  isAdminMode: boolean;
  onExplore: () => void;
  onSearch: () => void;
  onEditClick: () => void;
}

export default function MenuHero(props: HeroProps) {
  return props.look.style === "botanical" ? (
    <BotanicalHero {...props} />
  ) : (
    <PosterHero {...props} />
  );
}
