"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";

export default function CafeShowcaseSection() {
  const t = useTranslations("cafeShowcase");

  const benefits = [
    {
      icon: "💰",
      title: t("benefit1Title"),
      desc: t("benefit1Desc"),
    },
    {
      icon: "⚡️",
      title: t("benefit2Title"),
      desc: t("benefit2Desc"),
    },
    {
      icon: "🌟",
      title: t("benefit3Title"),
      desc: t("benefit3Desc"),
    },
  ];

  return (
    <section className="bg-[#F5F5F7] py-10 sm:py-16 lg:py-24">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 lg:gap-12 md:items-center max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="group relative rounded-2xl overflow-hidden float-card"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
        >
          <Image
            src="/nfc-cafe.webp"
            alt="GoTap NFC sticker on a marble table next to a smartphone displaying a digital menu"
            width={600}
            height={500}
            loading="lazy"
            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </motion.div>

        <motion.div
          className="space-y-4 sm:space-y-6"
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h3 className="font-brand text-2xl font-semibold leading-tight tracking-tight text-[#1D1D1F] sm:text-3xl md:text-4xl">
            {t("title")}
          </h3>

          <p className="text-sm leading-relaxed text-[#6E6E73] sm:text-base md:text-lg">
            {t("desc")}
          </p>

          <ul className="space-y-3 pt-1 sm:space-y-4 sm:pt-2">
            {benefits.map((item, i) => (
              <motion.li
                key={item.title}
                className="flex items-start gap-3 text-sm sm:text-base"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.15 }}
              >
                <span className="text-lg flex-shrink-0 mt-0.5 sm:text-xl">{item.icon}</span>
                <div>
                  <strong className="font-semibold text-[#1D1D1F]">
                    {item.title}
                  </strong>
                  {" "}
                  <span className="text-[#6E6E73]">{item.desc}</span>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
