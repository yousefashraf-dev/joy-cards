"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Gem, Headphones, Zap, ShieldCheck } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { useTilt } from "@/hooks/useTilt";

const items = [
  { key: "Quality", icon: Gem },
  { key: "Support", icon: Headphones },
  { key: "Speed", icon: Zap },
  { key: "Warranty", icon: ShieldCheck },
];

export default function WhyGoTapSection() {
  const t = useTranslations("home");
  const tilt = useTilt(8);

  return (
    <section id="why-gotap" className="bg-[#F5F5F7] py-10 sm:py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("whyTitle")} subtitle={t("whySub")} compact />

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.key}
                {...tilt.handlers}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group rounded-2xl border border-[#E5E5EA] bg-white p-4 transition-all duration-500 hover:-translate-y-0.5 hover:border-[#D2D2D7] hover:shadow-[0_16px_44px_rgba(0,0,0,0.06)] sm:rounded-3xl sm:p-6"
                style={{ transformStyle: "preserve-3d", willChange: "transform" }}
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] transition-all duration-300 group-hover:scale-105 sm:mb-4 sm:h-12 sm:w-12 sm:rounded-2xl">
                  <Icon className="h-5 w-5 text-[#1D1D1F] sm:h-6 sm:w-6" />
                </div>
                <h3 className="mb-1.5 font-brand text-sm font-semibold tracking-tight text-[#1D1D1F] sm:mb-2 sm:text-lg">
                  {t(`why${item.key}Title`)}
                </h3>
                <p className="text-xs leading-relaxed text-[#6E6E73] sm:text-sm">
                  {t(`why${item.key}Desc`)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
