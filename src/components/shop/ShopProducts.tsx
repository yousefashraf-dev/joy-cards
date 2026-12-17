"use client";

import { useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Link } from "@/i18n/routing";
import SectionHeading from "@/components/ui/SectionHeading";
import { useCatalog } from "@/lib/use-catalog";
import { getShopProducts } from "@/lib/catalog-data";
import { useTilt } from "@/hooks/useTilt";

export default function ShopProducts() {
  const t = useTranslations("shop");
  const tc = useTranslations("currency");
  const locale = useLocale() as "ar" | "en";
  const { products, loading } = useCatalog();
  const tilt = useTilt(8);

  const featured = useMemo(
    () => getShopProducts(products).slice(0, 3),
    [products]
  );

  if (loading || featured.length === 0) return null;

  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("browseTitle")} subtitle={t("browseSub")} compact />

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-none lg:grid lg:grid-cols-3 lg:gap-6">
          {featured.map((product, i) => {
            return (
              <motion.div
                key={product.id}
                {...tilt.handlers}
                className="min-w-[250px] sm:min-w-[320px] lg:min-w-0 snap-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                style={{ transformStyle: "preserve-3d", willChange: "transform" }}
              >
                <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E5EA] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D2D2D7] hover:shadow-[0_18px_50px_rgba(0,0,0,0.08)]">
                <div className="relative flex h-36 items-center justify-center overflow-hidden bg-[#F5F5F7] p-4 sm:h-48">
                  <img
                    src={product.images?.[0]}
                    alt={product.name[locale]}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="mb-1 font-brand text-base font-semibold tracking-tight text-[#1D1D1F] sm:text-lg">{product.name[locale]}</h3>
                  <ul className="mb-2.5 space-y-1 sm:mb-3">
                    {product.features.slice(0, 2).map((f, fi) => (
                      <li key={fi} className="flex items-start gap-1.5 text-xs leading-relaxed text-[#6E6E73]">
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#1D1D1F]" />
                        <span className="min-w-0 break-words">{f[locale]}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <span className="shrink-0">
                      <span className="text-xs text-[#6E6E73]">{t("from")} </span>
                      <span className="text-lg font-bold text-[#1D1D1F] sm:text-xl">
                        <bdi>{product.base_price}</bdi> {tc("egp")}
                      </span>
                    </span>
                    <Link
                      href={`/order?product=${product.id}`}
                      className="shrink-0 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-bold text-white transition-all hover:bg-black active:scale-95"
                    >
                      {t("orderNow")}
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
            );
          })}
        </div>

        <motion.div
          className="text-center mt-5 sm:mt-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-6 py-2.5 text-sm font-semibold text-[#1D1D1F] transition-all duration-300 hover:bg-[#F5F5F7] sm:px-8 sm:py-3 sm:text-base"
          >
            {t("browseAll")}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </motion.div>
      </div>

    </section>
  );
}
