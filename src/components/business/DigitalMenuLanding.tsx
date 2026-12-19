"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Link2,
  MessageCircle,
  Monitor,
  Nfc,
  Printer,
  QrCode,
  Sparkles,
  Tablet,
  Wallet,
  Zap,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { WHATSAPP_ORDERS_NUMBER } from "@/lib/constants";
import DemoMenuInteractive from "@/components/business/DemoMenuInteractive";

function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_ORDERS_NUMBER}?text=${encodeURIComponent(message)}`;
}

const ORDER_MENU_MESSAGE =
  "Hello GoTap 👋 I'd like to order a digital menu for my restaurant/cafe. Please share the details.";
const CUSTOM_SYSTEM_MESSAGE =
  "Hello GoTap 👋 I'm interested in a custom ordering system (Cashier screen + Waiter tablet + ready-to-print invoices). Please share the details.";

const WAYS = [
  { key: "qr", icon: QrCode },
  { key: "nfc", icon: Nfc },
  { key: "link", icon: Link2 },
] as const;

const BENEFITS = [
  { key: "benefit1", icon: Wallet },
  { key: "benefit2", icon: Zap },
  { key: "benefit3", icon: Sparkles },
] as const;

function SectionIntro({
  title,
  desc,
}: {
  title: string;
  desc?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="mx-auto mb-8 max-w-2xl text-center sm:mb-10 lg:mb-12"
    >
      <h2 className="font-brand text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl md:text-4xl">
        {title}
      </h2>
      {desc ? (
        <p className="mt-3 text-sm leading-relaxed text-[#6E6E73] sm:text-base">
          {desc}
        </p>
      ) : null}
    </motion.div>
  );
}

export default function DigitalMenuLanding() {
  const t = useTranslations("digitalMenuPage");
  const orderMenuUrl = whatsappUrl(ORDER_MENU_MESSAGE);
  const customSystemUrl = whatsappUrl(CUSTOM_SYSTEM_MESSAGE);

  return (
    <div className="min-h-screen bg-white text-[#1D1D1F]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-white pb-12 pt-24 sm:pb-14 sm:pt-28 lg:pb-16 lg:pt-32">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 82% 12%, rgba(217,83,58,0.08), transparent 65%), radial-gradient(ellipse 50% 45% at 12% 88%, rgba(61,92,201,0.08), transparent 68%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("backHome")}
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
              <Sparkles className="h-3.5 w-3.5 text-[#1D1D1F]" />
              {t("heroBadge")}
            </span>
            <h1 className="mt-4 font-brand text-4xl font-semibold leading-[1.05] tracking-tight text-[#1D1D1F] sm:text-5xl lg:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6E6E73] sm:text-base md:text-lg">
              {t("heroDesc")}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={orderMenuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-black active:scale-95 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                {t("heroPrimary")}
              </a>
              <a
                href="#demo"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-6 py-3.5 text-sm font-semibold text-[#1D1D1F] transition-all hover:bg-[#F5F5F7] active:scale-95 sm:w-auto"
              >
                {t("heroSecondary")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive demo */}
      <section id="demo" className="scroll-mt-24 bg-white py-12 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionIntro title={t("demoTitle")} desc={t("demoDesc")} />
          <DemoMenuInteractive />
        </div>
      </section>

      {/* Ways to open */}
      <section className="bg-[#F5F5F7] py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionIntro title={t("waysTitle")} desc={t("waysDesc")} />

          <div className="grid gap-4 sm:grid-cols-3 lg:gap-5">
            {WAYS.map(({ key, icon: Icon }, index) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.07, ease: "easeOut" }}
                className="rounded-3xl border border-[#E5E5EA] bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(0,0,0,0.06)] sm:p-6"
              >
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]">
                  <Icon className="h-5 w-5 text-[#1D1D1F]" />
                </div>
                <h3 className="font-brand text-lg font-semibold tracking-tight text-[#1D1D1F]">
                  {t(`ways.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
                  {t(`ways.${key}.desc`)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why GoTap */}
      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionIntro title={t("whyTitle")} />

          <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {BENEFITS.map(({ key, icon: Icon }, index) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
                className="rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-5 sm:p-6"
              >
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl border border-[#E5E5EA] bg-white">
                  <Icon className="h-5 w-5 text-[#1D1D1F]" />
                </div>
                <h3 className="font-brand text-lg font-semibold tracking-tight text-[#1D1D1F]">
                  {t(`${key}Title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
                  {t(`${key}Desc`)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom ordering system */}
      <section id="custom-system" className="scroll-mt-24 bg-white pb-10 pt-2 sm:pb-14 lg:pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative overflow-hidden rounded-[36px] bg-[#1D1D1F] px-6 py-10 text-white shadow-[0_28px_70px_rgba(0,0,0,0.16)] sm:px-10 sm:py-12 lg:px-14 lg:py-14"
          >
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(circle at 90% 10%, rgba(255,255,255,0.09), transparent 38%), radial-gradient(circle at 8% 92%, rgba(255,255,255,0.06), transparent 42%)",
              }}
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                  {t("systemBadge")}
                </span>
                <h2 className="mt-4 font-brand text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-[40px]">
                  {t("systemTitle")}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
                  {t("systemDesc")}
                </p>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((n) => (
                    <li key={n} className="flex items-start gap-2.5 text-sm text-white/85">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/10">
                        <Check className="h-3 w-3 text-white" />
                      </span>
                      {t(`systemFeature${n}`)}
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <a
                    href={customSystemUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#1D1D1F] transition-all hover:bg-[#F5F5F7] active:scale-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t("systemCta")}
                  </a>
                </div>
              </div>

              <div className="relative hidden lg:block" dir="ltr" aria-hidden="true">
                <div className="mx-auto w-full max-w-[350px] space-y-4">
                  <div className="rotate-[-2deg] rounded-[26px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                      <Tablet className="h-4 w-4" />
                      Waiter Tablet
                    </div>
                    <div className="mt-4 space-y-2.5">
                      {[
                        "Table 04 · 2× Truffle Risotto",
                        "Table 07 · 1× Dragon Roll",
                        "Table 09 · 3× Flat White",
                      ].map((line) => (
                        <div
                          key={line}
                          className="rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs text-white/80"
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 rounded-full bg-white px-4 py-2.5 text-center text-xs font-semibold text-[#1D1D1F]">
                      Send to cashier
                    </div>
                  </div>

                  <div className="translate-x-7 rotate-[2deg] rounded-[26px] border border-white/15 bg-[#2C2C2E] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
                        <Monitor className="h-4 w-4" />
                        Cashier
                      </span>
                      <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                        New order
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 text-xs text-white/75">
                      <div className="flex justify-between gap-4">
                        <span>2× Truffle Mushroom Risotto</span>
                        <span>EGP 360</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span>1× Charred Lemon Chicken</span>
                        <span>EGP 220</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span>3× Honeycomb Flat White</span>
                        <span>EGP 165</span>
                      </div>
                      <div className="my-2 h-px bg-white/10" />
                      <div className="flex justify-between text-sm font-semibold text-white">
                        <span>Total</span>
                        <span>EGP 745</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white">
                      <Printer className="h-4 w-4" />
                      Print invoice
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white pb-20 pt-4 sm:pb-24 lg:pb-28">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="rounded-[32px] border border-[#E5E5EA] bg-[#F5F5F7] px-6 py-9 sm:px-10 sm:py-10"
          >
            <h2 className="font-brand text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
              {t("finalTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6E6E73] sm:text-base">
              {t("finalDesc")}
            </p>
            <a
              href={orderMenuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-black active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              {t("finalCta")}
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
