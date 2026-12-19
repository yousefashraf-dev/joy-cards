"use client";

import { useState } from "react";
import { usePathname, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, Globe } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/", label: t("home") },
    { href: "/digital-cards", label: t("digitalCards") },
    { href: "/auto-tap", label: t("autoTap") },
    { href: "/digital-menu", label: t("businessTap") },
    { href: "/shop", label: t("shop") },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const toggleLocale = () => {
    const newLocale = locale === "en" ? "ar" : "en";
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-[#D2D2D7]/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 lg:h-20">
          <Link
            href="/"
            className="flex shrink-0 items-center"
            aria-label="GoTap home"
            title="GoTap"
          >
            <span className="relative block h-9 w-24 overflow-hidden rounded-[10px] shadow-[0_1px_3px_rgba(0,0,0,0.18)]">
              <Image
                src="/GoTap.jpeg"
                alt="GoTap"
                fill
                sizes="96px"
                className="scale-[1.25] object-cover"
                priority
              />
            </span>
          </Link>

          <div className="hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive(link.href)
                    ? "text-[#1D1D1F]"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <button
              onClick={toggleLocale}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] bg-[#F5F5F7] px-3 text-xs font-semibold text-[#1D1D1F] transition-colors hover:border-[#A1A1A6] hover:bg-white"
              aria-label={t("toggleLanguage")}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{locale === "en" ? "AR" : "EN"}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              onClick={toggleLocale}
              className="inline-flex h-9 items-center justify-center gap-1 rounded-full border border-[#D2D2D7] bg-[#F5F5F7] px-2.5 text-[11px] font-semibold text-[#1D1D1F] transition-colors hover:bg-white"
              aria-label={t("toggleLanguage")}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{locale === "en" ? "AR" : "EN"}</span>
            </button>
            <button
              onClick={() => setIsOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
              aria-label={t("toggleMenu")}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-16 z-[60] border-b border-[#D2D2D7] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.08)] lg:hidden"
        >
          <div className="flex max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto px-4 py-5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-[#F5F5F7] text-[#1D1D1F]"
                    : "text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setIsOpen(false);
                toggleLocale();
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-medium text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
            >
              <Globe className="h-5 w-5" />
              <span>{locale === "en" ? "العربية" : "English"}</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
