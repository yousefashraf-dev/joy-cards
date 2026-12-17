export interface HeroSlide {
  id: string;
  imageUrl: string;
  eyebrow?: string;
  /** Legacy title field kept for backwards compatibility. */
  text?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  link?: string;
  order: number;
  active: boolean;
}

export const DEFAULT_HERO_INTERVAL_SECONDS = 15;
export const MIN_HERO_INTERVAL_SECONDS = 3;
export const MAX_HERO_INTERVAL_SECONDS = 120;

export function clampHeroInterval(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_HERO_INTERVAL_SECONDS;
  return Math.min(
    MAX_HERO_INTERVAL_SECONDS,
    Math.max(MIN_HERO_INTERVAL_SECONDS, Math.round(parsed))
  );
}

export function getHeroSlideTitle(slide: Pick<HeroSlide, "title" | "text">): string {
  return (slide.title || slide.text || "").trim();
}

export function sortHeroSlides(slides: HeroSlide[]): HeroSlide[] {
  return [...slides].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.id.localeCompare(b.id);
  });
}
