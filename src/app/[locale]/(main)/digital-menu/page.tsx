import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import DigitalMenuLanding from "@/components/business/DigitalMenuLanding";

interface DigitalMenuPageProps {
  params: Promise<{ locale: Locale }>;
}

export async function generateMetadata({ params }: DigitalMenuPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "digitalMenuPage" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDesc"),
      type: "website",
      locale,
      siteName: "GoTap",
    },
  };
}

export default function DigitalMenuPage() {
  return <DigitalMenuLanding />;
}
