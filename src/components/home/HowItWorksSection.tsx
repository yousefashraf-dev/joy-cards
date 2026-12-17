"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Fingerprint, Share2, Link } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { useTilt } from "@/hooks/useTilt";

const steps = [
  { icon: Fingerprint, key: "step1" },
  { icon: Share2, key: "step2" },
  { icon: Link, key: "step3" },
];

export default function HowItWorksSection() {
  const t = useTranslations("howItWorks");
  const tilt = useTilt(7);

  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} compact />

        <div className="grid grid-cols-3 gap-3 sm:gap-6 md:gap-10">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.key}
                {...tilt.handlers}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                style={{ transformStyle: "preserve-3d", willChange: "transform" }}
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] sm:mb-5 sm:h-16 sm:w-16 md:h-20 md:w-20 md:rounded-3xl">
                  <Icon className="h-5 w-5 text-[#1D1D1F] sm:h-7 sm:w-7 md:h-9 md:w-9" />
                </div>
                <h3 className="mb-1.5 font-brand text-sm font-semibold tracking-tight text-[#1D1D1F] sm:mb-2.5 sm:text-lg md:text-xl">
                  {t(`${step.key}`)}
                </h3>
                <p className="mx-auto max-w-xs break-words text-xs leading-relaxed text-[#6E6E73] sm:text-sm">
                  {t(`${step.key}Desc`)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
