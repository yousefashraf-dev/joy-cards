export type ConciergeHeroStyle = "botanical" | "classic";

export interface ConciergeLook {
  style: ConciergeHeroStyle;
  /** Bright accent used in the hero / shapes */
  accent: string;
  /** Lighter companion accent */
  accentLight: string;
  /** Readable accent on light backgrounds (prices, eyebrows, active states) */
  accentDark: string;
  /** Soft tint background for chips/highlights */
  accentSoft: string;
  /** Page background */
  pageBg: string;
  /** Card background */
  cardBg: string;
  /** Poster hero ink + paper (classic style) */
  posterInk?: string;
  posterPaper?: string;
}

const BOTANICAL_LOOK: ConciergeLook = {
  style: "botanical",
  accent: "#D9B45B",
  accentLight: "#EAD196",
  accentDark: "#8A6420",
  accentSoft: "#F3ECDD",
  pageBg: "#F8F4EC",
  cardBg: "#FFFDF8",
};

const CLASSIC_PALETTES: Record<string, Omit<ConciergeLook, "style">> = {
  classic: {
    accent: "#D9533A",
    accentLight: "#F4A28F",
    accentDark: "#A23A26",
    accentSoft: "#F7E3DA",
    pageBg: "#FBF5EC",
    cardBg: "#FFFDF9",
    posterInk: "#1D1713",
    posterPaper: "#F7F0E4",
  },
  sage: {
    accent: "#3E8E66",
    accentLight: "#9DCFB1",
    accentDark: "#276347",
    accentSoft: "#DFEEE5",
    pageBg: "#F7F8F0",
    cardBg: "#FFFEF9",
    posterInk: "#1B2A21",
    posterPaper: "#F3F4EA",
  },
  indigo: {
    accent: "#3D5CC9",
    accentLight: "#9FB2EE",
    accentDark: "#2A429B",
    accentSoft: "#E1E7F8",
    pageBg: "#F6F8FC",
    cardBg: "#FFFFFF",
    posterInk: "#171C2F",
    posterPaper: "#F2F4FA",
  },
  restaurant: {
    accent: "#D94A32",
    accentLight: "#F4A18E",
    accentDark: "#A43724",
    accentSoft: "#F8E4DD",
    pageBg: "#FBF5EC",
    cardBg: "#FFFDF9",
  },
  cafe: {
    accent: "#B9763F",
    accentLight: "#E7BD94",
    accentDark: "#85512A",
    accentSoft: "#F4E8DB",
    pageBg: "#FAF5EC",
    cardBg: "#FFFDF9",
  },
  "cafe-restaurant": {
    accent: "#C7623C",
    accentLight: "#EAB29A",
    accentDark: "#984628",
    accentSoft: "#F5E8E1",
    pageBg: "#FAF5EE",
    cardBg: "#FFFDF9",
  },
  flowers: {
    accent: "#D97192",
    accentLight: "#F3B7C9",
    accentDark: "#9C445F",
    accentSoft: "#F9E6EC",
    pageBg: "#FBF4F5",
    cardBg: "#FFFDFD",
  },
  vape: {
    accent: "#7B6BA6",
    accentLight: "#B9ADD6",
    accentDark: "#594B7E",
    accentSoft: "#EEEAF6",
    pageBg: "#F7F5FA",
    cardBg: "#FFFDFF",
  },
  standard: {
    accent: "#556B87",
    accentLight: "#9EB3CB",
    accentDark: "#3B4E65",
    accentSoft: "#E8EEF4",
    pageBg: "#F5F7FA",
    cardBg: "#FFFFFF",
  },
  premium: {
    accent: "#B8863F",
    accentLight: "#E3BE8A",
    accentDark: "#7F5A28",
    accentSoft: "#F4E9D9",
    pageBg: "#FAF6EE",
    cardBg: "#FFFDF9",
  },
  emerald: {
    accent: "#2F8F73",
    accentLight: "#8BD0BB",
    accentDark: "#1F6652",
    accentSoft: "#E3F2EC",
    pageBg: "#F4FAF7",
    cardBg: "#FFFFFF",
  },
  rose: {
    accent: "#C9788B",
    accentLight: "#F0B8C4",
    accentDark: "#8E4F5F",
    accentSoft: "#F8E7EB",
    pageBg: "#FBF5F6",
    cardBg: "#FFFDFD",
  },
  ocean: {
    accent: "#2F83A8",
    accentLight: "#8DCBE4",
    accentDark: "#1E5C78",
    accentSoft: "#E4F1F7",
    pageBg: "#F4F9FC",
    cardBg: "#FFFFFF",
  },
  royal: {
    accent: "#6B4EA8",
    accentLight: "#B6A1DE",
    accentDark: "#493275",
    accentSoft: "#EEE8F8",
    pageBg: "#F7F4FC",
    cardBg: "#FFFFFF",
  },
};

export function getConciergeLook(theme?: string | null): ConciergeLook {
  const key = (theme || "classic").trim().toLowerCase();
  if (key === "tree" || key === "botanical") {
    return BOTANICAL_LOOK;
  }
  const palette = CLASSIC_PALETTES[key] ?? CLASSIC_PALETTES.classic;
  return {
    style: "classic",
    ...palette,
  };
}

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((char) => char + char)
          .join("")
      : clean;
  const r = parseInt(normalized.slice(0, 2), 16) || 0;
  const g = parseInt(normalized.slice(2, 4), 16) || 0;
  const b = parseInt(normalized.slice(4, 6), 16) || 0;
  return `rgba(${r},${g},${b},${alpha})`;
}
