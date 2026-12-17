"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";

/**
 * Static fallback hero.
 *
 * Mirrors the HeroCarousel layout (full-bleed image on mobile, rounded card on
 * larger screens, with the copy block underneath) so the section keeps the
 * same balance when the slides collection is empty or still loading.
 */
export default function HeroMotion() {
  const t = useTranslations("hero");

  const scrollToProducts = () => {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden bg-white pt-16 lg:pt-20">
      <div className="mx-auto max-w-6xl sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-black sm:rounded-[28px] sm:shadow-[0_18px_50px_rgba(0,0,0,0.14)]">
          <div className="relative aspect-video w-full">
            <Image
              src="/nfc-cafe.webp"
              alt="GoTap NFC at a cafe table"
              fill
              priority
              sizes="(max-width: 1152px) 100vw, 1152px"
              className="object-contain"
            />
          </div>
        </div>

        <motion.div
          className="px-4 pb-10 pt-5 text-center sm:px-0 sm:pb-14 sm:pt-7 lg:pb-20"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="inline-flex items-center rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6E6E73] rtl:tracking-normal sm:text-[11px]">
            {t("eyebrow")}
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-balance font-brand text-[26px] font-semibold leading-[1.15] tracking-tight text-[#1D1D1F] sm:mt-4 sm:text-4xl lg:text-5xl">
            {t("headline")}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-balance text-sm leading-relaxed text-[#6E6E73] sm:mt-3.5 sm:text-base lg:text-lg">
            {t("subheadline")}
          </p>
          <button
            type="button"
            onClick={scrollToProducts}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black sm:mt-5 sm:px-6 sm:py-3"
          >
            {t("cta")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
