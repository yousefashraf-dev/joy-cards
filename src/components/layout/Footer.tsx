"use client";

import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Music2 } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  const t = useTranslations("products.footer");
  const locale = useLocale();
  const router = useRouter();

  return (
    <footer className="border-t border-[#D2D2D7] bg-[#F5F5F7] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-5">
          <Link href="/" className="font-brand text-sm font-bold tracking-[0.2em] text-[#1D1D1F]">
            GO TAP
          </Link>

          <div className="flex items-center gap-5">
            <a
              href="https://www.instagram.com/gotap_eg?igsh=bW1pdGN4ZGZ0N2E5&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F]"
              aria-label={t("instagram")}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href="https://www.tiktok.com/@go.tap.eg?_r=1&_t=ZS-97QgVchctJU"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F]"
              aria-label={t("tiktok")}
            >
              <Music2 className="h-5 w-5" />
            </a>
          </div>

          <p className="text-center text-sm text-[#6E6E73]">{t("tagline")}</p>
          <p className="text-xs text-[#86868B]">
            &copy; {new Date().getFullYear()}{" "}
            <span
              onClick={() => router.push(`/${locale}/admin/dashboard`)}
              aria-hidden="true"
            >
              G
            </span>
            otap. {t("rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
