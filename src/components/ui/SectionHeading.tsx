"use client";

import { motion } from "framer-motion";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  className?: string;
  compact?: boolean;
}

export default function SectionHeading({ title, subtitle, className = "", compact = false }: SectionHeadingProps) {
  return (
    <motion.div
      className={`text-center ${compact ? "mb-8 sm:mb-10 lg:mb-14" : "mb-12 lg:mb-16"} ${className}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      <h2
        className={`font-brand font-semibold tracking-tight text-[#1D1D1F] ${
          compact ? "text-2xl sm:text-3xl md:text-4xl lg:text-5xl" : "text-3xl md:text-4xl lg:text-5xl"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mx-auto max-w-2xl leading-relaxed text-[#6E6E73] ${
            compact ? "mt-2.5 text-sm sm:mt-3 sm:text-base md:text-lg" : "mt-4 text-base md:text-lg"
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
