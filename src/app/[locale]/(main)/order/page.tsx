import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import OrderBuilder from "@/components/order/OrderBuilder";

interface OrderPageProps {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ product?: string }>;
}

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "orderBuilder" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
  };
}

export default async function OrderPage({ searchParams }: Pick<OrderPageProps, "searchParams">) {
  const sp = await searchParams;
  return <OrderBuilder initialProductId={sp.product ?? null} />;
}
