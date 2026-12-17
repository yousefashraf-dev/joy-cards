"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ui/SectionHeading";

const faqIndices = [1, 2, 3, 4, 5, 6];

export default function FaqAccordion() {
  const t = useTranslations("faq");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <SectionHeading title={t("title")} compact />
        <div className="space-y-2.5 sm:space-y-3">
          {faqIndices.map((idx, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white"
            >
              <button
                onClick={() => toggle(i)}
                className="flex w-full items-center justify-between gap-4 p-3.5 text-start text-[13px] font-semibold text-[#1D1D1F] sm:p-4 sm:text-sm md:text-base"
              >
                <span>{t(`q${idx}`)}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#6E6E73] transition-transform duration-300 ${
                    openIndex === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openIndex === i && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="px-3.5 pb-3.5 text-sm leading-relaxed text-[#6E6E73] sm:px-4 sm:pb-4">
                      {t(`a${idx}`)}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
