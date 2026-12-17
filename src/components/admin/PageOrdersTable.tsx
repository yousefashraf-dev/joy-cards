"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  ChevronDown,
  MessageCircle,
  MapPin,
  StickyNote,
  Palette,
  Wifi,
  Utensils,
  Package,
} from "lucide-react";
import type { PageOrderDoc } from "@/lib/page-order";
import { CAFE_THEMES } from "@/lib/cafe-themes";
import ThemePreview, { type ThemePreviewData } from "@/components/order/ThemePreview";

function whatsappHref(phone: string): string {
  let digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) digits = `20${digits.slice(1)}`;
  else if (!digits.startsWith("20")) digits = `20${digits}`;
  return `https://wa.me/${digits}`;
}

export default function PageOrdersTable() {
  const t = useTranslations("admin");
  const tb = useTranslations("orderBuilder");
  const locale = useLocale() as "ar" | "en";
  const [orders, setOrders] = useState<PageOrderDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const doLoad = () => {
    setLoading(true);
    fetch("/api/page-orders")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    fetch("/api/page-orders")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const colorName = (c?: string | null) => {
    if (!c) return "—";
    const map: Record<string, { ar: string; en: string }> = {
      silver: { ar: "فضي", en: "Silver" },
      black: { ar: "أسود", en: "Black" },
      transparent: { ar: "شفاف", en: "Transparent" },
      white: { ar: "أبيض", en: "White" },
    };
    return map[c] ? map[c][locale] : c;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20 text-slate-muted">
        <RefreshCw className="w-5 h-5 text-gold animate-spin" />
        <span className="text-sm">{t("pageOrdersLoading")}</span>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20 glass-card rounded-2xl">
        <Package className="w-14 h-14 text-slate-muted/20 mx-auto mb-4" />
        <p className="text-slate-muted">{t("pageOrdersEmpty")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <button
          onClick={doLoad}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-slate-muted hover:text-gold hover:border-gold/30 transition-all text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          {t("pageOrdersRefresh")}
        </button>
      </div>

      {orders.map((o, i) => {
        const open = expanded === o.id;
        const isShipping = o.orderType === "shipping";
        const themeLabel = CAFE_THEMES[o.theme]?.label[locale] ?? o.theme;
        const linkItems = [
          { key: "instagram", label: "Instagram", value: o.instagram },
          { key: "tiktok", label: "TikTok", value: o.tiktok },
          { key: "facebook", label: "Facebook", value: o.facebook },
          { key: "snapchat", label: "Snapchat", value: o.snapchat },
          { key: "telegram", label: "Telegram", value: o.telegram },
          { key: "whatsapp", label: "WhatsApp", value: o.whatsapp },
          { key: "phone", label: tb("features.phone"), value: o.phone },
          { key: "email", label: tb("features.email"), value: o.email },
          { key: "website", label: tb("features.website"), value: o.website },
          { key: "googleMapsUrl", label: tb("features.googleMapsUrl"), value: o.googleMapsUrl },
          { key: "googleReviewsUrl", label: tb("features.googleReviewsUrl"), value: o.googleReviewsUrl },
        ].filter((item) => item.value);
        const productName =
          typeof o.productName === "object" && o.productName
            ? o.productName[locale] || o.productName.ar
            : String(o.productName ?? o.productId);

        return (
          <motion.div
            key={o.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(i * 0.05, 0.4) }}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => setExpanded(open ? null : o.id)}
              className="w-full flex items-center gap-4 p-4 text-start hover:bg-white/[0.02] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold text-sm font-bold shrink-0">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-light truncate">
                    {o.placeName}
                  </span>
                  <span className="text-[11px] text-gold/80">{themeLabel}</span>
                  {o.variantLabel && (
                    <span className="text-[11px] text-slate-muted">{o.variantLabel[locale]}</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-muted mt-0.5">
                  <span>{o.customerName}</span>
                  <span dir="ltr" className="text-gold/80">+20{o.customerPhone.replace(/^0/, "")}</span>
                  <span>{o.qty} × {o.unitPrice}</span>
                  <span className="text-slate-light font-bold" dir="ltr">{o.totalPrice} EGP</span>
                  <span>{isShipping ? t("orderShipping") : t("orderPickup")}</span>
                  <span className="text-slate-muted/70">{productName}</span>
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1 shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-gold/15 border border-gold/30 text-gold text-[10px] font-bold">
                  {o.status === "pending" ? t("statusPending") : o.status}
                </span>
                <span className="text-[10px] text-slate-muted/60" dir="ltr">
                  {o.createdAt
                    ? new Date(o.createdAt).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </span>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-muted shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
            </button>

            <div className="px-4 pb-3 flex flex-wrap items-center gap-2 border-t border-white/5 pt-3">
              <a
                href={whatsappHref(o.customerPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366]/10 border border-[#25D366]/30 px-3 py-1.5 text-[11px] font-semibold text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {t("pageOrdersWhatsapp")}
              </a>
              <span className="text-[10px] text-slate-muted/60">
                {t("pageOrdersTheme")}: {themeLabel}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="details"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-2 border-t border-white/5 space-y-3 text-xs">
                    <div className="grid sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <p className="text-slate-muted/60">{t("orderProduct")}</p>
                        <p className="text-slate-light font-semibold">
                          {productName}
                          {o.variantLabel ? ` · ${o.variantLabel[locale]}` : ""}
                          {o.color ? ` · ${colorName(o.color)}` : ""}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-muted/60">{t("pageOrdersTheme")}</p>
                        <p className="text-slate-light font-semibold flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-gold/70" />
                          {themeLabel}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-muted/60">{t("orderQty")}</p>
                        <p className="text-slate-light font-semibold">{o.qty} × {o.unitPrice} → {o.totalPrice} EGP</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-muted/60">{t("orderPhone")}</p>
                        <a
                          href={whatsappHref(o.customerPhone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gold font-semibold inline-flex items-center gap-1.5 hover:underline"
                          dir="ltr"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {o.customerPhone}
                        </a>
                      </div>
                      {o.customerEmail && (
                        <div className="space-y-1">
                          <p className="text-slate-muted/60">{tb("features.email")}</p>
                          <p className="text-slate-light font-semibold" dir="ltr">{o.customerEmail}</p>
                        </div>
                      )}
                      <div className="space-y-1">
                        <p className="text-slate-muted/60">{t("pageOrdersPage")}</p>
                        <div className="flex items-start gap-2">
                          {o.logo && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={o.logo} alt={o.placeName} className="h-8 w-8 rounded-full object-cover ring-1 ring-white/10 shrink-0" />
                          )}
                          <div>
                            <p className="text-slate-light font-semibold">{o.placeName}</p>
                            {o.bio && <p className="text-slate-muted leading-relaxed">{o.bio}</p>}
                          </div>
                        </div>
                      </div>
                    </div>

                    {linkItems.length > 0 && (
                      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 space-y-1.5">
                        <p className="text-slate-muted/60">{t("pageOrdersLinks")}</p>
                        <div className="grid sm:grid-cols-2 gap-1.5">
                          {linkItems.map((item) => (
                            <a
                              key={item.key}
                              href={String(item.value)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 text-slate-muted hover:text-gold transition-colors min-w-0"
                            >
                              <span className="text-slate-light/80 shrink-0">{item.label}</span>
                              <span dir="ltr" className="truncate text-[11px]">{String(item.value)}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {o.menuType && o.menuType !== "none" && (
                      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 space-y-2">
                        <p className="text-slate-muted/60 flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-gold/70" />
                          {t("pageOrdersMenu")}
                        </p>
                        {o.menuType === "digital" && (
                          <p className="text-slate-muted">{tb("menuDigitalNote")}</p>
                        )}
                        {o.menuType === "link" && o.menuUrl && (
                          <a href={o.menuUrl} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline block truncate" dir="ltr">
                            {o.menuUrl}
                          </a>
                        )}
                        {o.menuType === "images" && o.menuImages.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {o.menuImages.map((src) => (
                              <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={src} alt={t("pageOrdersMenuImages")} className="h-16 w-16 rounded-lg object-cover border border-white/10" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {(o.wifiName || o.wifiPassword) && (
                      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 space-y-1">
                        <p className="text-slate-muted/60 flex items-center gap-1.5">
                          <Wifi className="w-3.5 h-3.5 text-gold/70" />
                          {t("pageOrdersWifi")}
                        </p>
                        <p className="text-slate-light font-semibold" dir="ltr">
                          {o.wifiName || "—"}
                          {o.wifiPassword ? ` · ${o.wifiPassword}` : ""}
                        </p>
                      </div>
                    )}

                    {o.features && o.features.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {o.features.map((id) => (
                          <span key={id} className="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] text-slate-muted">
                            {tb(`features.${id}`)}
                          </span>
                        ))}
                      </div>
                    )}

                    {isShipping && (o.shippingGovernorate || o.shippingCity || o.shippingAddress) && (
                      <div className="flex items-start gap-2 text-slate-muted">
                        <MapPin className="w-4 h-4 text-gold/70 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          {[o.shippingGovernorate, o.shippingCity, o.shippingAddress].filter(Boolean).join(" · ")}
                        </span>
                      </div>
                    )}

                    {o.notes && (
                      <div className="flex items-start gap-2 text-slate-muted">
                        <StickyNote className="w-4 h-4 text-gold/70 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{t("orderNotes")}: {o.notes}</span>
                      </div>
                    )}

                    {(() => {
                      const previewData: ThemePreviewData = {
                        theme: o.theme,
                        placeName: o.placeName,
                        bio: o.bio,
                        logo: o.logo,
                        instagram: o.instagram,
                        tiktok: o.tiktok,
                        facebook: o.facebook,
                        snapchat: o.snapchat,
                        telegram: o.telegram,
                        whatsapp: o.whatsapp,
                        phone: o.phone,
                        email: o.email,
                        website: o.website,
                        googleMapsUrl: o.googleMapsUrl,
                        googleReviewsUrl: o.googleReviewsUrl,
                        wifiName: o.wifiName,
                        wifiPassword: o.wifiPassword,
                        menuType: o.menuType,
                        menuUrl: o.menuUrl,
                        menuImages: o.menuImages,
                      };
                      return (
                        <div className="pt-2">
                          <p className="mb-2 text-slate-muted/60">{t("pageOrdersOpenPreview")}</p>
                          <div className="mx-auto max-w-sm">
                            <ThemePreview data={previewData} mode="preview" />
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
