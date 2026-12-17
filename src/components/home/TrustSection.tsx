"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Star, Award } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { useTilt } from "@/hooks/useTilt";

export default function TrustSection() {
  const t = useTranslations("home");
  const tilt = useTilt(6);

  const stats = [
    { v: t("trustC1v"), l: t("trustC1l") },
    { v: t("trustC2v"), l: t("trustC2l") },
    { v: t("trustC3v"), l: t("trustC3l") },
    { v: t("trustC4v"), l: t("trustC4l") },
  ];

  return (
    <section id="trust" className="relative overflow-hidden bg-white py-10 sm:py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <SectionHeading title={t("trustTitle")} subtitle={t("trustSub")} compact />

        <div className="rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] px-4 py-6 sm:rounded-3xl sm:px-6 sm:py-10 lg:py-12">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-8 lg:grid-cols-4 lg:gap-6">
            {stats.map((s, i) => {
              return (
                <motion.div
                  key={i}
                  {...tilt.handlers}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex flex-col items-center text-center gap-1.5 sm:gap-2"
                  style={{ transformStyle: "preserve-3d", willChange: "transform" }}
                >
                  <div className="flex items-center gap-1.5">
                    {i === 2 && <Star className="h-3.5 w-3.5 fill-[#1D1D1F] text-[#1D1D1F] sm:h-4 sm:w-4" />}
                    {i === 0 && <Award className="h-3.5 w-3.5 text-[#1D1D1F] sm:h-4 sm:w-4" />}
                    <span className="font-brand text-2xl font-bold tracking-tight text-[#1D1D1F] sm:text-3xl lg:text-4xl" dir="ltr">
                      {s.v}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#6E6E73] sm:text-sm">{s.l}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
