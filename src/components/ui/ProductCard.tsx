"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ProductCardProps {
  title: string;
  description: string;
  cta: string;
  href: string;
  gradient: string;
  icon: React.ReactNode;
  index: number;
}

export default function ProductCard({
  title,
  description,
  cta,
  href,
  gradient,
  icon,
  index,
}: ProductCardProps) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
    >
      <Link href={href} className="block h-full">
        <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E5EA] bg-white p-5 transition-all duration-500 hover:-translate-y-0.5 hover:border-[#D2D2D7] hover:shadow-[0_18px_50px_rgba(0,0,0,0.08)] sm:p-7 lg:p-8">
          <div className={`absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${gradient}`} />
          <div className="relative z-10 flex h-full flex-col">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] text-[#1D1D1F] transition-colors duration-300 group-hover:border-[#D2D2D7] sm:mb-6 sm:h-14 sm:w-14">
              {icon}
            </div>
            <h3 className="font-brand text-lg font-semibold tracking-tight text-[#1D1D1F] sm:text-xl">
              {title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6E6E73] sm:mt-3">
              {description}
            </p>
            <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#1D1D1F] px-4 py-2 text-sm font-semibold text-white transition-colors duration-300 group-hover:bg-black sm:mt-7 sm:px-5 sm:py-2.5">
              <span>{cta}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
