"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useCatalog } from "@/lib/use-catalog";
import { getShopProducts } from "@/lib/catalog-data";

export default function StickyCta() {
  const t = useTranslations("stickyCta");
  const tc = useTranslations("currency");
  const locale = useLocale() as "ar" | "en";
  const { products } = useCatalog();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const featured = getShopProducts(products)[0] ?? null;

  if (!featured) return null;

  const basePrice = featured.base_price;

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { delay: 0.6, duration: 0.4, ease: "easeOut" } }}
            exit={{ y: 100, opacity: 0, transition: { duration: 0.3, ease: "easeIn" } }}
            className="fixed bottom-0 inset-x-0 z-40 px-3 pb-3 sm:px-4 pointer-events-none"
          >
            <div className="pointer-events-auto mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-[#D2D2D7] bg-white/95 px-3.5 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5EA] bg-[#F5F5F7]">
                {featured.images?.[0] ? (
                  <img src={featured.images[0]} alt={featured.name[locale]} className="h-full w-full object-contain p-0.5" />
                ) : (
                  <ShoppingBag className="h-5 w-5 text-[#6E6E73]" />
                )}
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-sm font-bold text-[#1D1D1F]">{featured.name[locale]}</p>
                <p className="text-[11px] text-[#6E6E73]">
                  {t("from")} <span className="font-bold text-[#1D1D1F]"><bdi>{basePrice}</bdi> {tc("egp")}</span> · {t("tagline")}
                </p>
              </div>
              <Link
                href={`/order?product=${featured.id}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-black active:scale-95"
              >
                <MessageCircle className="w-4 h-4" />
                {t("orderNow")}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}
