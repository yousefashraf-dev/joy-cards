"use client";

import { useTranslations } from "next-intl";
import { CreditCard, Car, Store } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";

export default function ProductsGrid() {
  const t = useTranslations("products");

  const products = [
    {
      key: "digitalCards",
      href: "/digital-cards",
      gradient: "bg-gradient-to-br from-black/[0.04] via-black/[0.01] to-transparent",
      icon: <CreditCard className="h-6 w-6 text-[#1D1D1F] sm:h-7 sm:w-7" />,
    },
    {
      key: "autoTap",
      href: "/auto-tap",
      gradient: "bg-gradient-to-br from-black/[0.04] via-black/[0.01] to-transparent",
      icon: <Car className="h-6 w-6 text-[#1D1D1F] sm:h-7 sm:w-7" />,
    },
    {
      key: "businessTap",
      href: "/business-tap",
      gradient: "bg-gradient-to-br from-black/[0.04] via-black/[0.01] to-transparent",
      icon: <Store className="h-6 w-6 text-[#1D1D1F] sm:h-7 sm:w-7" />,
    },
  ];

  return (
    <section id="products" className="bg-[#F5F5F7] py-10 sm:py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} compact />

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scrollbar-none md:grid md:grid-cols-3 md:gap-6 md:overflow-visible lg:gap-8">
          {products.map((product, i) => (
            <div key={product.key} className="min-w-[260px] snap-center sm:min-w-[300px] md:min-w-0">
              <ProductCard
                title={t(`${product.key}.title`)}
                description={t(`${product.key}.desc`)}
                cta={t(`${product.key}.cta`) || "Order Now"}
                href={product.href}
                gradient={product.gradient}
                icon={product.icon}
                index={i}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
