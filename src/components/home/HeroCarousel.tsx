"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import {
  DEFAULT_HERO_INTERVAL_SECONDS,
  clampHeroInterval,
  getHeroSlideTitle,
  sortHeroSlides,
  type HeroSlide,
} from "@/lib/hero";
import HeroSection from "@/components/home/HeroSection";

interface HeroCarouselProps {
  /** Fallback interval in milliseconds. The dashboard config wins when available. */
  interval?: number;
}

function isExternalHref(href: string): boolean {
  return (
    /^(https?:)?\/\//i.test(href) ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#")
  );
}

export default function HeroCarousel({ interval = DEFAULT_HERO_INTERVAL_SECONDS * 1000 }: HeroCarouselProps) {
  const t = useTranslations("hero");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [intervalMs, setIntervalMs] = useState(interval);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHero() {
      const [slidesResult, configResult] = await Promise.allSettled([
        fetch("/api/hero-slides", { cache: "no-store" }),
        fetch("/api/hero-config", { cache: "no-store" }),
      ]);

      if (cancelled) return;

      if (slidesResult.status === "fulfilled" && slidesResult.value.ok) {
        try {
          const data = (await slidesResult.value.json()) as { slides?: HeroSlide[] };
          const activeSlides = sortHeroSlides(
            (data.slides ?? []).filter((slide) => slide.active && (slide.imageUrl || getHeroSlideTitle(slide)))
          );
          setSlides(activeSlides);
          setCurrentIndex(0);
        } catch (error) {
          console.error("Failed to parse hero slides:", error);
          setSlides([]);
        }
      }

      if (configResult.status === "fulfilled" && configResult.value.ok) {
        try {
          const config = (await configResult.value.json()) as { intervalSeconds?: number };
          setIntervalMs(clampHeroInterval(config.intervalSeconds) * 1000);
        } catch (error) {
          console.error("Failed to parse hero config:", error);
        }
      }

      setLoaded(true);
    }

    loadHero();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2 || isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs, isPaused]);

  const activeSlide = slides[currentIndex] ?? slides[0];
  const title = activeSlide ? getHeroSlideTitle(activeSlide) : "";
  // Slides can omit text; fall back to the storefront copy so the hero never looks empty.
  const slideTitle = title || t("headline");
  const slideEyebrow = activeSlide?.eyebrow?.trim() || t("eyebrow");
  const slideSubtitle = activeSlide?.subtitle?.trim() || t("subheadline");
  const ctaLabel = activeSlide?.ctaLabel?.trim() || t("cta");
  const ctaHref = activeSlide?.link?.trim() || "/shop";

  const goPrev = () =>
    setCurrentIndex((index) => (index - 1 + slides.length) % slides.length);
  const goNext = () =>
    setCurrentIndex((index) => (index + 1) % slides.length);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (slides.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      isRtl ? goNext() : goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      isRtl ? goPrev() : goNext();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || slides.length < 2) return;
    const diff = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 45) return;
    if (diff > 0) {
      isRtl ? goNext() : goPrev();
    } else {
      isRtl ? goPrev() : goNext();
    }
  };

  if (!loaded || slides.length === 0 || !activeSlide) {
    return <HeroSection />;
  }

  return (
    <section
      className="relative overflow-hidden bg-white pt-16 focus:outline-none lg:pt-20"
      aria-roledescription="carousel"
      aria-label={t("carouselLabel")}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-6xl sm:px-6 lg:px-8">
        {/* Full-bleed image on mobile, rounded card on larger screens. object-contain keeps the entire slide visible. */}
        <div className="relative overflow-hidden bg-black sm:rounded-[28px] sm:shadow-[0_18px_50px_rgba(0,0,0,0.14)]">
          <div
            className="relative aspect-video w-full"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  index === currentIndex ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                aria-hidden={index !== currentIndex}
              >
                {slide.imageUrl ? (
                  <img
                    src={slide.imageUrl}
                    alt={getHeroSlideTitle(slide) || t("slide", { number: index + 1 })}
                    className="h-full w-full object-contain"
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-[#1D1D1F] px-6 text-center">
                    <span className="font-brand text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                      {getHeroSlideTitle(slide) || t("headline")}
                    </span>
                  </div>
                )}
              </div>
            ))}

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={t("previousSlide")}
                  className="absolute start-2 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-[#1D1D1F] shadow-[0_4px_18px_rgba(0,0,0,0.18)] backdrop-blur transition-colors hover:bg-white sm:start-4 sm:h-10 sm:w-10"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180 sm:h-5 sm:w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={t("nextSlide")}
                  className="absolute end-2 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-[#1D1D1F] shadow-[0_4px_18px_rgba(0,0,0,0.18)] backdrop-blur transition-colors hover:bg-white sm:end-4 sm:h-10 sm:w-10"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180 sm:h-5 sm:w-5" />
                </button>
              </>
            )}
          </div>
        </div>

        {slides.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5 sm:mt-4 sm:gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={t("goToSlide", { number: index + 1 })}
                aria-current={index === currentIndex}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentIndex
                    ? "w-6 bg-[#1D1D1F] sm:w-7"
                    : "w-1.5 bg-[#D2D2D7] hover:bg-[#6E6E73]"
                }`}
              />
            ))}
          </div>
        )}

        {/* Copy sits below the image so it never collides with slide artwork. */}
        <div className="px-4 pb-10 pt-5 text-center sm:px-0 sm:pb-14 sm:pt-7 lg:pb-20">
          <p className="inline-flex items-center rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6E6E73] rtl:tracking-normal sm:text-[11px]">
            {slideEyebrow}
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-balance font-brand text-[26px] font-semibold leading-[1.15] tracking-tight text-[#1D1D1F] sm:mt-4 sm:text-4xl lg:text-5xl">
            {slideTitle}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-balance text-sm leading-relaxed text-[#6E6E73] sm:mt-3.5 sm:text-base lg:text-lg">
            {slideSubtitle}
          </p>
          <HeroCta href={ctaHref} label={ctaLabel} />
        </div>
      </div>
    </section>
  );
}

function HeroCta({ href, label }: { href: string; label: string }) {
  const className =
    "mt-4 inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black sm:mt-5 sm:px-6 sm:py-3";

  if (isExternalHref(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {label}
      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
    </Link>
  );
}
