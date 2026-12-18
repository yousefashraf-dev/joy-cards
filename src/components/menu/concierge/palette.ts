export const PALETTE = {
  // Dark cover
  espresso: "#17110D",
  espressoDeep: "#0D0906",
  espressoSoft: "#251A12",
  gold: "#D9B45B",
  goldLight: "#EAD196",
  // Light reading surface
  ivory: "#F8F4EC",
  ivoryDeep: "#F1EADF",
  card: "#FFFDF8",
  ink: "#241B14",
  inkSoft: "#3D3025",
  muted: "#7A6A58",
  mutedSoft: "#9C8C78",
  border: "#E8DFCE",
  borderSoft: "#F0E8DA",
  goldMid: "#B58B3A",
  goldDark: "#8A6420",
  danger: "#B4442F",
} as const;

export const FONT_SERIF =
  'var(--font-heading), "Playfair Display", Georgia, "Times New Roman", serif';
export const FONT_AR =
  'var(--font-cairo), "Cairo", var(--font-noto-kufi), sans-serif';
export const FONT_LATIN =
  'var(--font-outfit), "Outfit", var(--font-inter), sans-serif';

export const NOISE_BG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";
