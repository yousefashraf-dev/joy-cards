export type CafeTheme =
  | "botanical"
  | "classic"
  | "sage"
  | "indigo"
  | "cafe"
  | "restaurant"
  | "cafe-restaurant"
  | "flowers"
  | "vape"
  | "standard"
  | "premium"
  | "tree"
  | "emerald"
  | "rose"
  | "ocean"
  | "royal";

export interface CafeThemeConfig {
  label: { ar: string; en: string };
  icon: string;
  bg: string;
  bgLoading: string;
  accent: string;
  ringOffset: string;
  decorationColor?: string;
  priceAccent?: string;
  cardBg?: string;
}

export const CAFE_THEMES: Record<CafeTheme, CafeThemeConfig> = {
  botanical: {
    label: { ar: "Botanical", en: "Botanical" },
    icon: "🌿",
    bg: "linear-gradient(to bottom, #1B130D, #101511, #090705)",
    bgLoading: "#15130F",
    accent: "#D9B45B",
    ringOffset: "#15130F",
    decorationColor: "#D9B45B",
    priceAccent: "#4CAF50",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  classic: {
    label: { ar: "Classic", en: "Classic" },
    icon: "✨",
    bg: "linear-gradient(to bottom, #17120E, #110E0C, #090807)",
    bgLoading: "#17120E",
    accent: "#D9533A",
    ringOffset: "#17120E",
    decorationColor: "#D9533A",
    priceAccent: "#D9533A",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  sage: {
    label: { ar: "Sage", en: "Sage" },
    icon: "🍃",
    bg: "linear-gradient(to bottom, #1B2A21, #142019, #0C1410)",
    bgLoading: "#1B2A21",
    accent: "#3E8E66",
    ringOffset: "#1B2A21",
    decorationColor: "#9DCFB1",
    priceAccent: "#3E8E66",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  indigo: {
    label: { ar: "Indigo", en: "Indigo" },
    icon: "🔷",
    bg: "linear-gradient(to bottom, #171C2F, #121628, #0A0D1A)",
    bgLoading: "#171C2F",
    accent: "#3D5CC9",
    ringOffset: "#171C2F",
    decorationColor: "#9FB2EE",
    priceAccent: "#3D5CC9",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  cafe: {
    label: { ar: "Cafe", en: "Cafe" },
    icon: "☕",
    bg: "linear-gradient(to bottom, #1A1A1A, #1A1A1A, #0D0D0D)",
    bgLoading: "#1A1A1A",
    accent: "#C6A568",
    ringOffset: "#1A1A1A",
    priceAccent: "#4CAF50",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  restaurant: {
    label: { ar: "Restaurant", en: "Restaurant" },
    icon: "🍽️",
    bg: "linear-gradient(to bottom, #1C1510, #15100D, #0D0A08)",
    bgLoading: "#1C1510",
    accent: "#C6A568",
    ringOffset: "#1C1510",
    priceAccent: "#4CAF50",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  "cafe-restaurant": {
    label: { ar: "Cafe & Restaurant", en: "Cafe & Restaurant" },
    icon: "☕🍽️",
    bg: "linear-gradient(to bottom, #0A0A0C, #08080A, #040406)",
    bgLoading: "#0A0A0C",
    accent: "#C4956A",
    ringOffset: "#0A0A0C",
    decorationColor: "#FFFFFF",
    priceAccent: "#4CAF50",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
  },
  flowers: {
    label: { ar: "Flowers", en: "Flowers" },
    icon: "🌹",
    bg: "linear-gradient(to bottom, #0D0A0A, #140A0A, #0D0505)",
    bgLoading: "#0D0A0A",
    accent: "#C6A568",
    ringOffset: "#0D0A0A",
    priceAccent: "#E58FB0",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
  },
  vape: {
    label: { ar: "Vape", en: "Vape" },
    icon: "💨",
    bg: "linear-gradient(to bottom, #0A0A0A, #0D0D0D, #050505)",
    bgLoading: "#0A0A0A",
    accent: "#FFFFFF",
    ringOffset: "#0A0A0A",
    priceAccent: "#B3E5FC",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
  },
  standard: {
    label: { ar: "Standard", en: "Standard" },
    icon: "💼",
    bg: "linear-gradient(to bottom, #111827, #0f172a, #030712)",
    bgLoading: "#0f172a",
    accent: "#cbd5e1",
    ringOffset: "#0f172a",
    priceAccent: "#93C5FD",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
  },
  premium: {
    label: { ar: "Premium", en: "Premium" },
    icon: "💎",
    bg: "linear-gradient(to bottom, #0F0D0A, #0C0A08, #060504)",
    bgLoading: "#0F0D0A",
    accent: "#D4985C",
    ringOffset: "#0F0D0A",
    decorationColor: "#D4985C",
    priceAccent: "#4CAF50",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
  },
  tree: {
    label: { ar: "Tree", en: "Tree" },
    icon: "🌳",
    bg: "linear-gradient(to bottom, #1A0F0A, #1E110B, #140B07)",
    bgLoading: "#1A0F0A",
    accent: "#E5C158",
    ringOffset: "#1A0F0A",
    decorationColor: "#E5C158",
    priceAccent: "#4CAF50",
    cardBg: "linear-gradient(145deg, rgba(42,24,18,0.92), rgba(30,17,11,0.95))",
  },
  emerald: {
    label: { ar: "Emerald", en: "Emerald" },
    icon: "🌿",
    bg: "linear-gradient(to bottom, #062A22, #041D18, #02110E)",
    bgLoading: "#062A22",
    accent: "#7BE0BE",
    ringOffset: "#062A22",
    priceAccent: "#7BE0BE",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))",
  },
  rose: {
    label: { ar: "Rose Gold", en: "Rose Gold" },
    icon: "🌸",
    bg: "linear-gradient(to bottom, #241219, #190C12, #0D0609)",
    bgLoading: "#241219",
    accent: "#F2B8C6",
    ringOffset: "#241219",
    priceAccent: "#F2B8C6",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))",
  },
  ocean: {
    label: { ar: "Ocean", en: "Ocean" },
    icon: "🌊",
    bg: "linear-gradient(to bottom, #071C2C, #05131F, #020A12)",
    bgLoading: "#071C2C",
    accent: "#8AD4F0",
    ringOffset: "#071C2C",
    priceAccent: "#8AD4F0",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))",
  },
  royal: {
    label: { ar: "Royal", en: "Royal" },
    icon: "👑",
    bg: "linear-gradient(to bottom, #161029, #0F0B1E, #070512)",
    bgLoading: "#161029",
    accent: "#E7C873",
    ringOffset: "#161029",
    priceAccent: "#E7C873",
    cardBg: "linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))",
  },
};
