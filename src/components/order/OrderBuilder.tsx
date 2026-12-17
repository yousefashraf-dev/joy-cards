"use client";

import { useMemo, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Check,
  Loader2,
  Upload,
  X,
  MessageCircle,
  Plus,
  Minus,
  Truck,
  Store,
  Camera,
  Music2,
  ThumbsUp,
  Ghost,
  Send,
  Phone,
  Mail,
  Globe,
  MapPin,
  Star,
  Wifi,
  Utensils,
} from "lucide-react";
import { useCatalog } from "@/lib/use-catalog";
import { categoryHasColors, type ProductColor } from "@/lib/catalog-schema";
import { getColorName } from "@/lib/catalog-data";
import { calculatePrice, GOVERNORATES } from "@/lib/pricing";
import { CAFE_THEMES, type CafeTheme } from "@/lib/cafe-themes";
import { formatSocialLink, type Platform } from "@/lib/formatSocialLink";
import { compressImage } from "@/lib/compressImage";
import { WHATSAPP_ORDERS_LINK } from "@/lib/constants";
import {
  PAGE_FEATURE_IDS,
  submitPageOrder,
  whatsappPageOrderUrl,
  type PageFeatureId,
  type PageMenuType,
  type PageOrderData,
} from "@/lib/page-order";
import ThemePreview, { type ThemePreviewData } from "./ThemePreview";

type SimpleFeatureId = Exclude<PageFeatureId, "wifi" | "menu">;

const SIMPLE_FEATURES: {
  id: SimpleFeatureId;
  icon: React.ElementType;
  platform?: Platform;
  inputType?: string;
}[] = [
  { id: "instagram", icon: Camera, platform: "instagram" },
  { id: "tiktok", icon: Music2, platform: "tiktok" },
  { id: "facebook", icon: ThumbsUp, platform: "facebook" },
  { id: "snapchat", icon: Ghost, platform: "snapchat" },
  { id: "telegram", icon: Send, platform: "telegram" },
  { id: "whatsapp", icon: MessageCircle, platform: "whatsapp", inputType: "tel" },
  { id: "phone", icon: Phone, inputType: "tel" },
  { id: "email", icon: Mail, inputType: "email" },
  { id: "website", icon: Globe, platform: "website" },
  { id: "googleMapsUrl", icon: MapPin },
  { id: "googleReviewsUrl", icon: Star },
];

const FEATURE_ICONS: Record<PageFeatureId, React.ElementType> = {
  instagram: Camera,
  tiktok: Music2,
  facebook: ThumbsUp,
  snapchat: Ghost,
  telegram: Send,
  whatsapp: MessageCircle,
  phone: Phone,
  email: Mail,
  website: Globe,
  googleMapsUrl: MapPin,
  googleReviewsUrl: Star,
  wifi: Wifi,
  menu: Utensils,
};

const BUSINESS_TYPES = ["restaurant", "cafe", "shop", "personal", "other"] as const;
type BusinessType = (typeof BUSINESS_TYPES)[number];
const SUGGESTED_THEME: Record<BusinessType, CafeTheme> = {
  restaurant: "restaurant",
  cafe: "cafe",
  shop: "standard",
  personal: "royal",
  other: "premium",
};

function ensureHttp(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function normalizePhoneDisplay(value: string): string {
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("20")) return `+${digits}`;
  if (digits.startsWith("0")) return `+20${digits.slice(1)}`;
  return `+20${digits}`;
}

function phoneTelHref(value: string): string {
  const display = normalizePhoneDisplay(value);
  return display ? `tel:${display}` : "";
}

function formatFeatureValue(id: SimpleFeatureId, rawValue: string): string {
  const value = rawValue.trim();
  if (!value) return "";
  if (id === "googleMapsUrl" || id === "googleReviewsUrl") return ensureHttp(value);
  if (id === "phone") return phoneTelHref(value);
  if (id === "email") {
    if (value.startsWith("mailto:")) return value;
    return value.includes("@") ? `mailto:${value}` : value;
  }
  const config = SIMPLE_FEATURES.find((f) => f.id === id);
  if (id === "website") return ensureHttp(value);
  return config?.platform ? formatSocialLink(value, config.platform) : value;
}

interface OrderBuilderProps {
  initialProductId?: string | null;
}

export default function OrderBuilder({ initialProductId }: OrderBuilderProps) {
  const t = useTranslations("orderBuilder");
  const locale = useLocale() as "ar" | "en";
  const { products } = useCatalog();

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const product = useMemo(() => {
    const wanted = selectedProductId ?? initialProductId;
    return products.find((p) => p.id === wanted) ?? products[0] ?? null;
  }, [products, selectedProductId, initialProductId]);

  const [variantId, setVariantId] = useState<string | null>(null);
  const [color, setColor] = useState<ProductColor>("transparent");
  const [qty, setQty] = useState(1);

  const [businessType, setBusinessType] = useState<BusinessType | null>(null);
  const [placeName, setPlaceName] = useState("");
  const [bio, setBio] = useState("");
  const [logo, setLogo] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const [theme, setTheme] = useState<CafeTheme>("restaurant");

  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [wifiName, setWifiName] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");

  const [menuType, setMenuType] = useState<PageMenuType>("link");
  const [menuUrl, setMenuUrl] = useState("");
  const [menuImages, setMenuImages] = useState<string[]>([]);
  const [menuUploading, setMenuUploading] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [orderType, setOrderType] = useState<"shipping" | "pickup">("shipping");
  const [gov, setGov] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ waUrl: string } | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const menuInputRef = useRef<HTMLInputElement>(null);

  const variants = product?.variants ?? [];
  const selectedVariant = variants.find((v) => v.id === variantId) ?? variants[0] ?? null;

  const hasColors = !!product && categoryHasColors(product.category) && !!product.available_colors?.length;
  const effectiveColor: ProductColor =
    hasColors && product?.available_colors?.includes(color)
      ? color
      : (product?.available_colors?.[0] ?? "transparent");

  const pricing = product ? calculatePrice(product.base_price, qty, product.discount_tiers) : null;

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const selectProduct = (id: string) => {
    setSelectedProductId(id);
    setVariantId(null);
    setQty(1);
    setColor("transparent");
  };

  const toggleFeature = (id: PageFeatureId) => {
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));
    clearError(`f_${id}`);
    if (id === "menu") clearError("menu");
  };

  const updateValue = (id: SimpleFeatureId, value: string) => {
    setValues((prev) => ({ ...prev, [id]: value }));
    clearError(`f_${id}`);
  };

  const uploadFile = async (file: File): Promise<string> => {
    const compressed = await compressImage(file);
    const fd = new FormData();
    fd.append("file", compressed);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
    return data.url;
  };

  const handleLogoChange = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    clearError("_upload");
    try {
      const url = await uploadFile(file);
      setLogo(url);
    } catch (error) {
      console.error(error);
      setErrors((prev) => ({ ...prev, _upload: t("uploadError") }));
    } finally {
      setLogoUploading(false);
      ev.target.value = "";
    }
  };

  const handleMenuImagesChange = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(ev.target.files ?? []);
    if (files.length === 0) return;
    setMenuUploading(true);
    clearError("menu");
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        try {
          uploaded.push(await uploadFile(file));
        } catch (error) {
          console.error(error);
          setErrors((prev) => ({ ...prev, _upload: t("uploadError") }));
        }
      }
      if (uploaded.length > 0) setMenuImages((prev) => [...prev, ...uploaded]);
    } finally {
      setMenuUploading(false);
      ev.target.value = "";
    }
  };

  const previewData: ThemePreviewData = useMemo(() => {
    const data: ThemePreviewData = {
      theme,
      placeName,
      bio,
      logo: logo || null,
      wifiName: enabled.wifi ? wifiName : null,
      wifiPassword: enabled.wifi ? wifiPassword : null,
      menuType: "none",
      menuUrl: null,
      menuImages: [],
    };

    for (const feature of SIMPLE_FEATURES) {
      if (!enabled[feature.id]) continue;
      const formatted = formatFeatureValue(feature.id, values[feature.id] || "") || null;
      switch (feature.id) {
        case "instagram": data.instagram = formatted; break;
        case "tiktok": data.tiktok = formatted; break;
        case "facebook": data.facebook = formatted; break;
        case "snapchat": data.snapchat = formatted; break;
        case "telegram": data.telegram = formatted; break;
        case "whatsapp": data.whatsapp = formatted; break;
        case "phone": data.phone = formatted; break;
        case "email": data.email = formatted; break;
        case "website": data.website = formatted; break;
        case "googleMapsUrl": data.googleMapsUrl = formatted; break;
        case "googleReviewsUrl": data.googleReviewsUrl = formatted; break;
      }
    }

    if (enabled.menu) {
      if (menuType === "link" && menuUrl.trim()) {
        data.menuType = "link";
        data.menuUrl = ensureHttp(menuUrl);
      } else if (menuType === "images" && menuImages.length > 0) {
        data.menuType = "images";
        data.menuImages = menuImages;
      } else if (menuType === "digital") {
        data.menuType = "digital";
      }
    }

    return data;
  }, [theme, placeName, bio, logo, enabled, values, wifiName, wifiPassword, menuType, menuUrl, menuImages]);

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!placeName.trim()) errs.placeName = t("required");
    if (!customerName.trim()) errs.customerName = t("required");

    const phoneClean = phone.replace(/[\s-]/g, "");
    if (!phoneClean) errs.phone = t("required");
    else if (!/^(\+20|0)?1[0-9]{9}$/.test(phoneClean)) errs.phone = t("invalidPhone");

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = t("invalidEmail");
    }

    if (orderType === "shipping") {
      if (!gov.trim()) errs.gov = t("required");
      if (!city.trim()) errs.city = t("required");
      if (!address.trim()) errs.address = t("required");
    }

    for (const feature of SIMPLE_FEATURES) {
      if (enabled[feature.id] && !(values[feature.id] || "").trim()) {
        errs[`f_${feature.id}`] = t("required");
      }
    }

    if (enabled.wifi && !wifiName.trim()) errs.wifiName = t("required");

    if (enabled.menu) {
      if (menuType === "link" && !menuUrl.trim()) errs.menu = t("menuRequired");
      if (menuType === "images" && menuImages.length === 0) errs.menu = t("menuImagesRequired");
    }

    return errs;
  };

  const buildWhatsAppMessage = (payload: PageOrderData): string => {
    const lines: string[] = [t("waGreeting"), t("waIntro"), ""];
    lines.push(`${t("waProduct")}: ${payload.productName[locale]}`);
    if (payload.variantLabel) lines.push(`${t("waVariant")}: ${payload.variantLabel[locale]}`);
    if (payload.color) lines.push(`${t("waColor")}: ${getColorName(payload.color, locale)}`);
    lines.push(`${t("waQty")}: ${payload.qty}`);
    lines.push(`${t("waTotal")}: ${payload.totalPrice} ${t("egp")}`);
    lines.push(`${t("waTheme")}: ${CAFE_THEMES[payload.theme]?.label[locale] ?? payload.theme}`);
    lines.push(`${t("waPlace")}: ${payload.placeName}`);
    lines.push("");
    lines.push(`${t("waCustomer")}: ${payload.customerName}`);
    lines.push(`${t("waPhone")}: ${normalizePhoneDisplay(payload.customerPhone)}`);
    if (payload.customerEmail) lines.push(`${t("email")}: ${payload.customerEmail}`);
    if (payload.orderType === "shipping") {
      lines.push(`${t("waShipping")}: ${[payload.shippingGovernorate, payload.shippingCity, payload.shippingAddress].filter(Boolean).join("، ")}`);
    } else {
      lines.push(t("waPickup"));
    }
    if (payload.notes) lines.push(`${t("waNotes")}: ${payload.notes}`);
    lines.push("");
    lines.push(t("waClosing"));
    return lines.join("\n");
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const first = document.querySelector("[data-invalid='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!product || !pricing) return;

    setSubmitting(true);
    setErrors({});

    const featuresOn = PAGE_FEATURE_IDS.filter((id) => enabled[id]);
    const payload: PageOrderData = {
      orderType,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: selectedVariant?.id ?? null,
      variantLabel: selectedVariant?.label ?? null,
      color: hasColors ? effectiveColor : null,
      qty,
      unitPrice: pricing.unitPrice,
      discountPercent: pricing.discountPercent,
      totalPrice: pricing.total,
      customerName: customerName.trim(),
      customerPhone: phone.replace(/[\s-]/g, ""),
      customerEmail: email.trim() || null,
      notes: notes.trim() || null,
      shippingGovernorate: orderType === "shipping" ? gov.trim() || null : null,
      shippingCity: orderType === "shipping" ? city.trim() || null : null,
      shippingAddress: orderType === "shipping" ? address.trim() || null : null,
      businessType,
      theme,
      placeName: placeName.trim(),
      bio: bio.trim() || null,
      logo: logo || null,
      instagram: enabled.instagram ? formatFeatureValue("instagram", values.instagram || "") || null : null,
      tiktok: enabled.tiktok ? formatFeatureValue("tiktok", values.tiktok || "") || null : null,
      facebook: enabled.facebook ? formatFeatureValue("facebook", values.facebook || "") || null : null,
      snapchat: enabled.snapchat ? formatFeatureValue("snapchat", values.snapchat || "") || null : null,
      telegram: enabled.telegram ? formatFeatureValue("telegram", values.telegram || "") || null : null,
      whatsapp: enabled.whatsapp ? formatFeatureValue("whatsapp", values.whatsapp || "") || null : null,
      phone: enabled.phone ? formatFeatureValue("phone", values.phone || "") || null : null,
      email: enabled.email ? formatFeatureValue("email", values.email || "") || null : null,
      website: enabled.website ? formatFeatureValue("website", values.website || "") || null : null,
      googleMapsUrl: enabled.googleMapsUrl ? formatFeatureValue("googleMapsUrl", values.googleMapsUrl || "") || null : null,
      googleReviewsUrl: enabled.googleReviewsUrl ? formatFeatureValue("googleReviewsUrl", values.googleReviewsUrl || "") || null : null,
      wifiName: enabled.wifi ? wifiName.trim() || null : null,
      wifiPassword: enabled.wifi ? wifiPassword.trim() || null : null,
      menuType: enabled.menu ? menuType : "none",
      menuUrl: enabled.menu && menuType === "link" ? ensureHttp(menuUrl) : null,
      menuImages: enabled.menu && menuType === "images" ? menuImages : [],
      features: featuresOn,
    };

    try {
      await submitPageOrder(payload);
      const waUrl = whatsappPageOrderUrl(buildWhatsAppMessage(payload));
      setSubmitted({ waUrl });
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error(error);
      setErrors({ _form: t("sendFailed") });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (invalid?: boolean) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] outline-none transition focus:border-[#1D1D1F] focus:ring-2 focus:ring-[#1D1D1F]/10 ${
      invalid ? "border-red-400" : "border-[#D2D2D7]"
    }`;

  const labelClass = "mb-1.5 block text-sm font-medium text-[#1D1D1F]";

  if (submitted) {
    return (
      <main className="min-h-screen bg-white pt-16 text-[#1D1D1F] lg:pt-20">
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-6 text-center sm:p-8">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-[#1D1D1F] text-white">
              <Check className="h-7 w-7" />
            </div>
            <h1 className="font-brand text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("successTitle")}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6E6E73]">
              {t("successDesc")}
            </p>

            <a
              href={submitted.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              <MessageCircle className="h-4 w-4" />
              {t("openWhatsapp")}
            </a>

            <button
              type="button"
              onClick={() => {
                window.location.href = `/${locale}/order`;
              }}
              className="mt-4 text-xs font-semibold text-[#6E6E73] underline-offset-2 hover:text-[#1D1D1F] hover:underline"
            >
              {t("newOrder")}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const sectionClass = "rounded-3xl border border-[#E5E5EA] bg-white p-5 sm:p-6";
  const stepTitleClass = "mb-4 font-brand text-lg font-semibold tracking-tight text-[#1D1D1F] sm:text-xl";

  return (
    <main className="min-h-screen bg-white pt-16 text-[#1D1D1F] lg:pt-20">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <header className="mb-7 max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6E73] rtl:tracking-normal sm:text-[11px]">
            {t("badge")}
          </span>
          <h1 className="mt-3 text-balance font-brand text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6E6E73] sm:text-base">
            {t("subtitle")}
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 1. Product & style */}
            <section className={sectionClass}>
              <h2 className={stepTitleClass}>{t("stepProduct")}</h2>

              <div className="grid gap-2.5 sm:grid-cols-3">
                {products.map((p) => {
                  const selected = p.id === product?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectProduct(p.id)}
                      className={`flex items-center gap-3 rounded-2xl border p-3 text-start transition-all ${
                        selected
                          ? "border-[#1D1D1F] bg-[#F5F5F7] shadow-[0_6px_20px_rgba(0,0,0,0.06)]"
                          : "border-[#E5E5EA] bg-white hover:border-[#D2D2D7]"
                      }`}
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F5F5F7] p-1">
                        {p.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.images[0]} alt={p.name[locale]} className="h-full w-full object-contain" />
                        ) : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold sm:text-sm">{p.shortName[locale]}</span>
                        <span className="block text-[11px] text-[#6E6E73]">
                          {p.base_price} {t("egp")}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {variants.length > 0 && (
                <div className="mt-5">
                  <p className={labelClass}>{t("variantLabel")}</p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {variants.map((v) => {
                      const selected = selectedVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setVariantId(v.id)}
                          className={`rounded-2xl border p-3.5 text-start transition-all ${
                            selected
                              ? "border-[#1D1D1F] bg-[#F5F5F7]"
                              : "border-[#E5E5EA] bg-white hover:border-[#D2D2D7]"
                          }`}
                        >
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            <span
                              className={`grid h-4 w-4 place-items-center rounded-full border ${
                                selected ? "border-[#1D1D1F] bg-[#1D1D1F] text-white" : "border-[#D2D2D7]"
                              }`}
                            >
                              {selected && <Check className="h-2.5 w-2.5" />}
                            </span>
                            {v.label[locale]}
                          </span>
                          {v.hint && (
                            <span className="mt-1 block ps-6 text-xs text-[#6E6E73]">{v.hint[locale]}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-end gap-5">
                {hasColors && product?.available_colors && (
                  <div>
                    <p className={labelClass}>{t("colorLabel")}</p>
                    <div className="flex items-center gap-2.5">
                      {product.available_colors.map((c) => {
                        const selected = effectiveColor === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            title={getColorName(c, locale)}
                            aria-pressed={selected}
                            className={`grid h-8 w-8 place-items-center rounded-full border-2 transition-transform hover:scale-105 ${
                              selected ? "border-[#1D1D1F]" : "border-[#D2D2D7]"
                            }`}
                          >
                            <span
                              className={`h-5 w-5 rounded-full border border-black/10 ${
                                c === "transparent"
                                  ? "swatch-transparent"
                                  : c === "silver"
                                    ? "bg-[#C0C0C0]"
                                    : c === "black"
                                      ? "bg-[#1A1A1A]"
                                      : "bg-white"
                              }`}
                            />
                          </button>
                        );
                      })}
                      <span className="text-xs font-semibold text-[#424245]">
                        {getColorName(effectiveColor, locale)}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <p className={labelClass}>{t("qtyLabel")}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="decrease"
                      className="grid h-10 w-10 place-items-center rounded-xl border border-[#D2D2D7] bg-white text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(ev) => setQty(Math.max(1, parseInt(ev.target.value || "1", 10) || 1))}
                      className="w-16 rounded-xl border border-[#D2D2D7] bg-white px-2 py-2 text-center text-base font-bold outline-none focus:border-[#1D1D1F]"
                      inputMode="numeric"
                    />
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      aria-label="increase"
                      className="grid h-10 w-10 place-items-center rounded-xl border border-[#D2D2D7] bg-white text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {pricing && (
                <div className="mt-5 space-y-2 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6E6E73]">{t("unitPrice")}</span>
                    <span className="font-semibold">
                      {pricing.unitPrice} {t("egp")}
                      {pricing.discountPercent > 0 && (
                        <span className="ms-2 rounded-full bg-[#1D1D1F] px-2 py-0.5 text-[10px] text-white">
                          {t("discount", { p: pricing.discountPercent })}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-px bg-[#E5E5EA]" />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{t("total")}</span>
                    <span className="font-brand text-xl font-bold">
                      {pricing.total} {t("egp")}
                    </span>
                  </div>
                  {pricing.nextTier && (
                    <p className="text-xs font-semibold text-[#1D1D1F]">
                      {t("nextTier", { n: pricing.nextTier.minQty - qty, p: pricing.nextTier.discountPercent })}
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* 2. Identity */}
            <section className={sectionClass}>
              <h2 className={stepTitleClass}>{t("stepIdentity")}</h2>

              <p className={labelClass}>{t("businessType")}</p>
              <div className="mb-5 flex flex-wrap gap-2">
                {BUSINESS_TYPES.map((type) => {
                  const selected = businessType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setBusinessType(type);
                        setTheme(SUGGESTED_THEME[type]);
                      }}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        selected
                          ? "border-[#1D1D1F] bg-[#1D1D1F] text-white"
                          : "border-[#D2D2D7] bg-white text-[#424245] hover:border-[#1D1D1F]"
                      }`}
                    >
                      {t(`types.${type}`)}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div data-invalid={!!errors.placeName}>
                  <label className={labelClass} htmlFor="placeName">{t("placeName")}</label>
                  <input
                    id="placeName"
                    type="text"
                    value={placeName}
                    onChange={(ev) => {
                      setPlaceName(ev.target.value);
                      clearError("placeName");
                    }}
                    placeholder={t("placeNamePh")}
                    className={inputClass(!!errors.placeName)}
                  />
                  {errors.placeName && <p className="mt-1 text-xs text-red-500">{errors.placeName}</p>}
                </div>

                <div>
                  <label className={labelClass} htmlFor="bio">{t("bio")}</label>
                  <input
                    id="bio"
                    type="text"
                    value={bio}
                    onChange={(ev) => setBio(ev.target.value)}
                    placeholder={t("bioPh")}
                    className={inputClass(false)}
                  />
                </div>
              </div>

              <div className="mt-4">
                <p className={labelClass}>{t("logo")}</p>
                <div className="flex items-center gap-4">
                  {logo ? (
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logo} alt="logo" className="h-16 w-16 rounded-2xl border border-[#E5E5EA] object-cover" />
                      <button
                        type="button"
                        onClick={() => setLogo("")}
                        className="absolute -end-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-[#1D1D1F] text-white"
                        aria-label={t("logoRemove")}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={logoUploading}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] disabled:opacity-60"
                    >
                      {logoUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {logoUploading ? t("logoUploading") : t("logoUpload")}
                    </button>
                  )}
                  <span className="text-xs text-[#6E6E73]">{t("logoHint")}</span>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoChange}
                  />
                </div>
                {errors._upload && <p className="mt-1.5 text-xs text-red-500">{errors._upload}</p>}
              </div>
            </section>

            {/* 3. Theme */}
            <section className={sectionClass}>
              <h2 className={stepTitleClass}>{t("stepTheme")}</h2>
              <p className="-mt-2 mb-4 text-xs text-[#6E6E73]">{t("themeHint")}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(Object.entries(CAFE_THEMES) as [CafeTheme, typeof CAFE_THEMES[CafeTheme]][]).map(
                  ([key, cfg]) => {
                    const selected = theme === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setTheme(key)}
                        aria-pressed={selected}
                        className={`rounded-2xl border p-2 text-center transition-all ${
                          selected
                            ? "border-[#1D1D1F] shadow-[0_6px_20px_rgba(0,0,0,0.08)]"
                            : "border-[#E5E5EA] hover:border-[#D2D2D7]"
                        }`}
                      >
                        <div
                          className="relative mb-2 flex h-20 items-center justify-center overflow-hidden rounded-xl"
                          style={{ background: cfg.bg }}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -start-4 top-3 h-20 w-20 rounded-full blur-xl"
                            style={{ backgroundColor: cfg.accent, opacity: 0.28 }}
                          />
                          <div className="relative flex flex-col items-center gap-1.5">
                            <span
                              className="grid h-8 w-8 place-items-center rounded-full border text-sm"
                              style={{ borderColor: cfg.accent, color: cfg.accent }}
                            >
                              {cfg.icon}
                            </span>
                            <span
                              className="h-1.5 w-10 rounded-full"
                              style={{ backgroundColor: cfg.accent, opacity: 0.8 }}
                            />
                            <span className="h-1 w-7 rounded-full bg-white/30" />
                          </div>
                          {selected && (
                            <span className="absolute end-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-white text-[#1D1D1F] shadow">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        <span className={`block text-xs font-semibold ${selected ? "text-[#1D1D1F]" : "text-[#6E6E73]"}`}>
                          {cfg.label[locale]}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </section>

            {/* 4. Features */}
            <section className={sectionClass}>
              <h2 className={stepTitleClass}>{t("stepFeatures")}</h2>
              <p className="-mt-2 mb-4 text-xs text-[#6E6E73]">{t("featuresHint")}</p>

              <div className="flex flex-wrap gap-2">
                {PAGE_FEATURE_IDS.map((id) => {
                  const Icon = FEATURE_ICONS[id];
                  const on = !!enabled[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleFeature(id)}
                      aria-pressed={on}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        on
                          ? "border-[#1D1D1F] bg-[#1D1D1F] text-white"
                          : "border-[#D2D2D7] bg-white text-[#424245] hover:border-[#1D1D1F]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {t(`features.${id}`)}
                      {on ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0 opacity-60" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-4">
                {SIMPLE_FEATURES.filter((f) => enabled[f.id]).map((f) => {
                  const key = `f_${f.id}`;
                  return (
                    <div key={f.id} data-invalid={!!errors[key]}>
                      <label className={labelClass} htmlFor={`feature-${f.id}`}>
                        {t(`features.${f.id}`)}
                      </label>
                      <input
                        id={`feature-${f.id}`}
                        type={f.inputType || "text"}
                        value={values[f.id] || ""}
                        onChange={(ev) => updateValue(f.id, ev.target.value)}
                        placeholder={t(`placeholders.${f.id}`)}
                        className={inputClass(!!errors[key])}
                        dir={f.id === "phone" || f.id === "whatsapp" ? "ltr" : undefined}
                      />
                      {errors[key] && <p className="mt-1 text-xs text-red-500">{errors[key]}</p>}
                    </div>
                  );
                })}

                {enabled.wifi && (
                  <div data-invalid={!!errors.wifiName}>
                    <p className={labelClass}>{t("features.wifi")}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <input
                          type="text"
                          value={wifiName}
                          onChange={(ev) => {
                            setWifiName(ev.target.value);
                            clearError("wifiName");
                          }}
                          placeholder={t("wifiNamePh")}
                          aria-label={t("wifiName")}
                          className={inputClass(!!errors.wifiName)}
                        />
                        {errors.wifiName && <p className="mt-1 text-xs text-red-500">{errors.wifiName}</p>}
                      </div>
                      <input
                        type="text"
                        value={wifiPassword}
                        onChange={(ev) => setWifiPassword(ev.target.value)}
                        placeholder={t("wifiPasswordPh")}
                        aria-label={t("wifiPassword")}
                        className={inputClass(false)}
                      />
                    </div>
                  </div>
                )}

                {enabled.menu && (
                  <div data-invalid={!!errors.menu}>
                    <p className={labelClass}>{t("menuTypeLabel")}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(["link", "images", "digital"] as const).map((type) => {
                        const selected = menuType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => {
                              setMenuType(type);
                              clearError("menu");
                            }}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                              selected
                                ? "border-[#1D1D1F] bg-[#F5F5F7] text-[#1D1D1F]"
                                : "border-[#D2D2D7] bg-white text-[#424245] hover:border-[#1D1D1F]"
                            }`}
                          >
                            {t(`menu${type.charAt(0).toUpperCase() + type.slice(1)}`)}
                          </button>
                        );
                      })}
                    </div>

                    {menuType === "link" && (
                      <input
                        type="url"
                        value={menuUrl}
                        onChange={(ev) => {
                          setMenuUrl(ev.target.value);
                          clearError("menu");
                        }}
                        placeholder={t("menuLinkPh")}
                        className={`mt-3 ${inputClass(!!errors.menu)}`}
                      />
                    )}

                    {menuType === "images" && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => menuInputRef.current?.click()}
                          disabled={menuUploading}
                          className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] disabled:opacity-60"
                        >
                          {menuUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                          {menuUploading ? t("menuImagesUploading") : t("menuImagesUpload")}
                        </button>
                        <span className="ms-2 text-xs text-[#6E6E73]">{t("menuImagesHint")}</span>
                        <input
                          ref={menuInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleMenuImagesChange}
                        />
                        {menuImages.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {menuImages.map((src) => (
                              <div key={src} className="relative">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={src} alt="" className="h-16 w-16 rounded-xl border border-[#E5E5EA] object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setMenuImages((prev) => prev.filter((item) => item !== src))}
                                  className="absolute -end-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#1D1D1F] text-white"
                                  aria-label="remove"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {menuType === "digital" && (
                      <div className="mt-3 space-y-3 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] p-4 text-sm text-[#424245]">
                        <p className="leading-relaxed">{t("menuDigitalNote")}</p>
                        <a
                          href={WHATSAPP_ORDERS_LINK}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-black"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {t("menuDigitalCta")}
                        </a>
                      </div>
                    )}

                    {errors.menu && <p className="mt-1.5 text-xs text-red-500">{errors.menu}</p>}
                  </div>
                )}
              </div>
            </section>

            {/* 5. Customer & shipping */}
            <section className={sectionClass}>
              <h2 className={stepTitleClass}>{t("stepCustomer")}</h2>

              <div className="mb-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOrderType("shipping")}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition-all ${
                    orderType === "shipping"
                      ? "border-[#1D1D1F] bg-[#F5F5F7] text-[#1D1D1F]"
                      : "border-[#E5E5EA] bg-white text-[#6E6E73] hover:border-[#D2D2D7]"
                  }`}
                >
                  <Truck className="h-4 w-4 shrink-0" />
                  <span className="text-start leading-tight">{t("orderTypeShipping")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("pickup")}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition-all ${
                    orderType === "pickup"
                      ? "border-[#1D1D1F] bg-[#F5F5F7] text-[#1D1D1F]"
                      : "border-[#E5E5EA] bg-white text-[#6E6E73] hover:border-[#D2D2D7]"
                  }`}
                >
                  <Store className="h-4 w-4 shrink-0" />
                  <span className="text-start leading-tight">{t("orderTypePickup")}</span>
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div data-invalid={!!errors.customerName}>
                  <label className={labelClass} htmlFor="customerName">{t("customerName")}</label>
                  <input
                    id="customerName"
                    type="text"
                    value={customerName}
                    onChange={(ev) => {
                      setCustomerName(ev.target.value);
                      clearError("customerName");
                    }}
                    placeholder={t("customerNamePh")}
                    className={inputClass(!!errors.customerName)}
                  />
                  {errors.customerName && <p className="mt-1 text-xs text-red-500">{errors.customerName}</p>}
                </div>

                <div data-invalid={!!errors.phone}>
                  <label className={labelClass} htmlFor="phone">{t("phone")}</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-sm font-semibold text-[#6E6E73]" dir="ltr">
                      +20
                    </span>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      dir="ltr"
                      value={phone}
                      onChange={(ev) => {
                        setPhone(ev.target.value);
                        clearError("phone");
                      }}
                      placeholder={t("phonePh")}
                      className={`${inputClass(!!errors.phone)} ps-11 text-end`}
                    />
                  </div>
                  {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                </div>

                <div>
                  <label className={labelClass} htmlFor="customerEmail">
                    {t("email")} <span className="text-xs font-normal text-[#86868B]">({t("optional")})</span>
                  </label>
                  <input
                    id="customerEmail"
                    type="email"
                    value={email}
                    onChange={(ev) => {
                      setEmail(ev.target.value);
                      clearError("email");
                    }}
                    placeholder={t("emailPh")}
                    className={inputClass(!!errors.email)}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                </div>
              </div>

              {orderType === "shipping" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div data-invalid={!!errors.gov}>
                    <label className={labelClass} htmlFor="gov">{t("governorate")}</label>
                    <select
                      id="gov"
                      value={gov}
                      onChange={(ev) => {
                        setGov(ev.target.value);
                        clearError("gov");
                      }}
                      className={inputClass(!!errors.gov)}
                    >
                      <option value="">{t("governorate")}…</option>
                      {GOVERNORATES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                    {errors.gov && <p className="mt-1 text-xs text-red-500">{errors.gov}</p>}
                  </div>
                  <div data-invalid={!!errors.city}>
                    <label className={labelClass} htmlFor="city">{t("city")}</label>
                    <input
                      id="city"
                      type="text"
                      value={city}
                      onChange={(ev) => {
                        setCity(ev.target.value);
                        clearError("city");
                      }}
                      className={inputClass(!!errors.city)}
                    />
                    {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city}</p>}
                  </div>
                  <div className="sm:col-span-2" data-invalid={!!errors.address}>
                    <label className={labelClass} htmlFor="address">{t("address")}</label>
                    <textarea
                      id="address"
                      rows={2}
                      value={address}
                      onChange={(ev) => {
                        setAddress(ev.target.value);
                        clearError("address");
                      }}
                      placeholder={t("addressPh")}
                      className={`${inputClass(!!errors.address)} resize-none`}
                    />
                    {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address}</p>}
                  </div>
                </div>
              )}

              <div className="mt-4">
                <label className={labelClass} htmlFor="notes">
                  {t("notes")} <span className="text-xs font-normal text-[#86868B]">({t("optional")})</span>
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(ev) => setNotes(ev.target.value)}
                  placeholder={t("notesPh")}
                  className={`${inputClass(false)} resize-none`}
                />
              </div>
            </section>

            {errors._form && <p className="text-center text-sm text-red-500">{errors._form}</p>}

            <button
              type="submit"
              disabled={submitting || !product || !pricing}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <MessageCircle className="h-5 w-5" />}
              {submitting ? t("submitting") : t("submit")}
            </button>
          </form>

          <aside id="live-preview" className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-[#E5E5EA] bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-brand text-base font-semibold tracking-tight text-[#1D1D1F]">
                  {t("stepPreview")}
                </h2>
                <span className="rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-2.5 py-1 text-[10px] font-semibold text-[#6E6E73]">
                  {CAFE_THEMES[theme]?.label[locale]}
                </span>
              </div>
              <ThemePreview data={previewData} mode="preview" />
              <p className="mt-3 text-center text-xs leading-relaxed text-[#6E6E73]">
                {t("previewHint")}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
