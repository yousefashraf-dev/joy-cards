"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  UtensilsCrossed,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { TREE_MENU_PATH } from "@/lib/constants";
import {
  MENU_SHOWCASE_INTERVAL_MS,
  MENU_SHOWCASE_SLIDES,
} from "@/lib/menu-showcase";

export default function DigitalMenuShowcase() {
  const t = useTranslations("digitalMenuShowcase");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const slides = MENU_SHOWCASE_SLIDES;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (slides.length < 2 || isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % slides.length);
    }, MENU_SHOWCASE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  const goPrev = () =>
    setCurrentIndex((index) => (index - 1 + slides.length) % slides.length);
  const goNext = () =>
    setCurrentIndex((index) => (index + 1) % slides.length);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (isRtl) goNext();
      else goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (isRtl) goPrev();
      else goNext();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(true);
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current !== null) {
      const diff =
        (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
      if (Math.abs(diff) >= 45) {
        if (diff > 0) {
          if (isRtl) goNext();
          else goPrev();
        } else {
          if (isRtl) goPrev();
          else goNext();
        }
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const currentSlide = slides[currentIndex] ?? slides[0];

  return (
    <section className="bg-[#F5F5F7] py-10 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[32px] border border-[#E5E5EA] bg-white shadow-[0_24px_70px_rgba(0,0,0,0.07)]">
          <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
            <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
              <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#1D1D1F]" />
                {t("eyebrow")}
              </span>

              <h2 className="font-brand text-3xl font-semibold leading-[1.05] tracking-tight text-[#1D1D1F] sm:text-4xl lg:text-[44px]">
                {t("title")}
              </h2>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6E6E73] sm:text-base">
                {t("desc")}
              </p>


              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/digital-menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-black active:scale-95"
                >
                  {t("cta")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link
                  href={TREE_MENU_PATH}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-6 py-3 text-sm font-semibold text-[#1D1D1F] transition-all hover:bg-[#F5F5F7] active:scale-95"
                >
                  {t("liveMenuCta")}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-center bg-[#F5F5F7] p-4 sm:p-7 lg:p-9">
              <div
                className="relative mx-auto w-full max-w-[430px] overflow-hidden rounded-[26px] border border-[#E5E5EA] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.09)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1F]"
                role="region"
                aria-roledescription="carousel"
                aria-label={t("carouselLabel")}
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onFocusCapture={() => setIsPaused(true)}
                onBlurCapture={() => setIsPaused(false)}
              >
                <div
                  className="relative aspect-[4/5] w-full"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  {slides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                        index === currentIndex
                          ? "opacity-100"
                          : "pointer-events-none opacity-0"
                      }`}
                      aria-hidden={index !== currentIndex}
                    >
                      <Image
                        src={slide.image}
                        alt={t(`slides.${slide.id}.alt`)}
                        fill
                        sizes="(max-width: 1023px) 92vw, 430px"
                        className="object-cover"
                        priority={index === 0}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mx-auto mt-4 flex w-full max-w-[430px] items-center justify-between gap-3">
                <div className="min-w-0 truncate text-xs font-medium text-[#6E6E73]">
                  {t("sampleLabel")} ·{" "}
                  <span className="font-semibold text-[#1D1D1F]">
                    {currentSlide.name}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setCurrentIndex(index)}
                      aria-label={t("goToSlide", { number: index + 1 })}
                      aria-current={index === currentIndex ? "true" : undefined}
                      className={`h-1.5 rounded-full transition-all ${
                        index === currentIndex
                          ? "w-5 bg-[#1D1D1F]"
                          : "w-1.5 bg-[#C7C7CC] hover:bg-[#8E8E93]"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isRtl) goNext();
                      else goPrev();
                    }}
                    aria-label={t("prev")}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#D2D2D7] bg-white text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isRtl) goPrev();
                      else goNext();
                    }}
                    aria-label={t("next")}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#D2D2D7] bg-white text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
