"use client";

import { useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ShoppingBag, Check, Crown } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog-schema";
import { categoryHasColors } from "@/lib/catalog-schema";
import { useCatalog } from "@/lib/use-catalog";
import { getShopProducts } from "@/lib/catalog-data";
import { Link } from "@/i18n/routing";

export default function ShopCatalog() {
  const t = useTranslations("shop");
  const tc = useTranslations("currency");
  const { products, loading } = useCatalog();
  const locale = useLocale() as "ar" | "en";

  const sorted = useMemo(() => getShopProducts(products), [products]);

  const maxDiscount = (p: CatalogProduct) =>
    Math.max(...p.discount_tiers.map((tier) => tier.discountPercent));

  const isFirst = (p: CatalogProduct) => p.id === sorted[0]?.id;

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card-solid rounded-2xl overflow-hidden animate-pulse">
            <div className="h-52 bg-white/5" />
            <div className="p-5 space-y-3">
              <div className="h-4 w-2/3 bg-white/10 rounded-full" />
              <div className="h-3 w-full bg-white/5 rounded-full" />
              <div className="h-3 w-3/4 bg-white/5 rounded-full" />
              <div className="h-8 w-full bg-gold/10 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingBag className="w-16 h-16 text-slate-muted/20 mx-auto mb-4" />
        <p className="text-slate-muted">{t("empty")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {sorted.map((product, i) => {
          const hasColors = categoryHasColors(product.category) && !!product.available_colors?.length;
          const discount = maxDiscount(product);
          return (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E5EA] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D2D2D7] hover:shadow-[0_18px_50px_rgba(0,0,0,0.08)]"
            >
              <div className="relative flex h-56 items-center justify-center overflow-hidden bg-[#F5F5F7] p-4">
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name[locale]}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex items-center justify-center">
                    <ShoppingBag className="w-12 h-12 text-slate-muted/20" />
                  </div>
                )}
                {isFirst(product) && (
                  <span className="absolute start-3 top-3 flex items-center gap-1 rounded-full border border-black/10 bg-white/95 px-2.5 py-1 backdrop-blur">
                    <Crown className="h-3 w-3 text-[#1D1D1F]" />
                    <span className="text-[10px] font-bold text-[#1D1D1F]">{t("bestseller")}</span>
                  </span>
                )}
                {discount > 0 && (
                  <span className="badge-discount absolute top-3 end-3">{t("discountBadge", { p: discount })}</span>
                )}
                {hasColors && product.available_colors && (
                  <div className="absolute bottom-2.5 end-2.5 flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-2 py-1 backdrop-blur">
                    {product.available_colors.slice(0, 4).map((c) => (
                      <span key={c} className={`w-2.5 h-2.5 rounded-full border border-black/15 ${c === "transparent" ? "swatch-transparent" : c === "silver" ? "swatch-silver" : c === "black" ? "swatch-black" : "swatch-white"}`} />
                    ))}
                    <span className="text-[9px] font-semibold text-[#6E6E73]">{t("colorHint")}</span>
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h3 className="mb-1 font-brand text-lg font-semibold tracking-tight text-[#1D1D1F]">{product.name[locale]}</h3>
                <p className="mb-2 text-xs font-semibold text-[#6E6E73]">{product.tagline[locale]}</p>
                <ul className="space-y-1.5 mb-4 flex-1">
                  {product.features.slice(0, 3).map((f, fi) => (
                    <li key={fi} className="flex items-start gap-1.5 text-xs leading-relaxed text-[#6E6E73]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D1D1F]" />
                      <span className="min-w-0 break-words">{f[locale]}</span>
                    </li>
                  ))}
                </ul>

                <div className="mb-4 space-y-2 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#6E6E73]">{t("pricingTitle")}</p>
                  {product.discount_tiers.map((tier) => {
                    const unit = Math.round(product.base_price * (1 - tier.discountPercent / 100));
                    return (
                      <div key={tier.minQty} className="flex items-center justify-between text-sm">
                        <span className="text-[#6E6E73]">
                          {tier.minQty === 1 ? t("tierSingular") : t("tierCount", { min: tier.minQty })}
                        </span>
                        <span className="flex items-center gap-2">
                          {tier.discountPercent > 0 ? (
                            <span className="text-[10px] font-bold text-success">{t("discountBadge", { p: tier.discountPercent })}</span>
                          ) : (
                            <span className="text-[10px] text-[#86868B]">{t("noDiscount")}</span>
                          )}
                          <span className="font-bold text-[#1D1D1F]">
                            <bdi>{unit}</bdi> {tc("egp")}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>

                <Link
                  href={`/order?product=${product.id}`}
                  className="block w-full rounded-full bg-[#1D1D1F] py-3 text-center text-sm font-bold text-white transition-all hover:bg-black active:scale-[0.98]"
                >
                  {t("orderNow")}
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs text-[#86868B]">
        {t("contactForShipping")}
      </p>

    </>
  );
}