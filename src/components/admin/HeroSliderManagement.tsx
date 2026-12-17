"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ADMIN_PASSWORD } from "@/lib/admin-auth";
import {
  DEFAULT_HERO_INTERVAL_SECONDS,
  MAX_HERO_INTERVAL_SECONDS,
  MIN_HERO_INTERVAL_SECONDS,
  clampHeroInterval,
  sortHeroSlides,
  type HeroSlide,
} from "@/lib/hero";

interface SlideForm {
  imageUrl: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  link: string;
  order: string;
  active: boolean;
}

const EMPTY_FORM: SlideForm = {
  imageUrl: "",
  eyebrow: "",
  title: "",
  subtitle: "",
  ctaLabel: "",
  link: "",
  order: "0",
  active: true,
};

function toForm(slide: HeroSlide): SlideForm {
  return {
    imageUrl: slide.imageUrl || "",
    eyebrow: slide.eyebrow || "",
    title: slide.title || slide.text || "",
    subtitle: slide.subtitle || "",
    ctaLabel: slide.ctaLabel || "",
    link: slide.link || "",
    order: String(slide.order ?? 0),
    active: slide.active,
  };
}

function adminHeaders(extra?: HeadersInit): HeadersInit {
  return { ...(extra || {}), "x-admin-password": ADMIN_PASSWORD };
}

export default function HeroSliderManagement() {
  const t = useTranslations("admin");

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [intervalSeconds, setIntervalSeconds] = useState(DEFAULT_HERO_INTERVAL_SECONDS);
  const [intervalSaved, setIntervalSaved] = useState(false);

  const [form, setForm] = useState<SlideForm>(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [fileKey, setFileKey] = useState(0);

  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [editForm, setEditForm] = useState<SlideForm>(EMPTY_FORM);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState("");
  const [editFileKey, setEditFileKey] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const [slidesRes, configRes] = await Promise.all([
        fetch("/api/hero-slides?all=1", {
          cache: "no-store",
          headers: adminHeaders(),
        }),
        fetch("/api/hero-config", { cache: "no-store" }),
      ]);

      if (slidesRes.ok) {
        const data = (await slidesRes.json()) as { slides?: HeroSlide[] };
        setSlides(sortHeroSlides(data.slides ?? []));
      } else {
        setSlides([]);
      }

      if (configRes.ok) {
        const data = (await configRes.json()) as { intervalSeconds?: number };
        setIntervalSeconds(clampHeroInterval(data.intervalSeconds));
      }
    } catch (err) {
      console.error("Failed to load hero slider data:", err);
      setError(t("heroError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial dashboard fetch. State updates happen after the async request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
    load();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      if (editPreview) URL.revokeObjectURL(editPreview);
    };
  }, [preview, editPreview]);

  const uploadFile = async (selected: File): Promise<string> => {
    const body = new FormData();
    body.append("file", selected);
    const response = await fetch("/api/upload", { method: "POST", body });
    if (!response.ok) throw new Error("Upload failed");
    const data = (await response.json()) as { url?: string };
    if (!data.url) throw new Error("Upload failed");
    return data.url;
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
    setFileKey((key) => key + 1);
  };

  const handleAdd = async () => {
    setError("");
    if (!file && !form.imageUrl.trim()) {
      setError(t("heroRequired"));
      return;
    }

    setBusy(true);
    try {
      const imageUrl = file ? await uploadFile(file) : form.imageUrl.trim();
      const response = await fetch("/api/hero-slides", {
        method: "POST",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          imageUrl,
          eyebrow: form.eyebrow,
          title: form.title,
          subtitle: form.subtitle,
          ctaLabel: form.ctaLabel,
          link: form.link,
          order: Number(form.order) || 0,
          active: form.active,
        }),
      });
      if (!response.ok) throw new Error("Create failed");
      resetForm();
      await load();
    } catch (err) {
      console.error("Failed to add hero slide:", err);
      setError(t("heroError"));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setError("");
    setBusy(true);
    try {
      const imageUrl = editFile ? await uploadFile(editFile) : editForm.imageUrl.trim();
      const response = await fetch(`/api/hero-slides/${editing.id}`, {
        method: "PATCH",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          imageUrl,
          eyebrow: editForm.eyebrow,
          title: editForm.title,
          subtitle: editForm.subtitle,
          ctaLabel: editForm.ctaLabel,
          link: editForm.link,
          order: Number(editForm.order) || 0,
          active: editForm.active,
        }),
      });
      if (!response.ok) throw new Error("Update failed");
      closeEditor();
      await load();
    } catch (err) {
      console.error("Failed to update hero slide:", err);
      setError(t("heroError"));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    setError("");
    try {
      const response = await fetch(`/api/hero-slides/${slide.id}`, {
        method: "PATCH",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ active: !slide.active }),
      });
      if (!response.ok) throw new Error("Toggle failed");
      setSlides((current) =>
        current.map((item) =>
          item.id === slide.id ? { ...item, active: !item.active } : item
        )
      );
    } catch (err) {
      console.error("Failed to toggle hero slide:", err);
      setError(t("heroError"));
    }
  };

  const handleDelete = async (slide: HeroSlide) => {
    if (!window.confirm(t("heroDeleteConfirm"))) return;
    setError("");
    try {
      const response = await fetch(`/api/hero-slides/${slide.id}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
      if (!response.ok) throw new Error("Delete failed");
      await load();
    } catch (err) {
      console.error("Failed to delete hero slide:", err);
      setError(t("heroError"));
    }
  };

  const handleMove = async (slide: HeroSlide, direction: -1 | 1) => {
    const ordered = sortHeroSlides(slides);
    const index = ordered.findIndex((item) => item.id === slide.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ordered.length) return;

    const reordered = [...ordered];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setError("");
    try {
      await Promise.all(
        reordered.map((item, order) =>
          fetch(`/api/hero-slides/${item.id}`, {
            method: "PATCH",
            headers: adminHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ order }),
          })
        )
      );
      await load();
    } catch (err) {
      console.error("Failed to reorder hero slides:", err);
      setError(t("heroError"));
    }
  };

  const handleSaveInterval = async () => {
    setError("");
    setIntervalSaved(false);
    const value = clampHeroInterval(intervalSeconds);
    setIntervalSeconds(value);
    try {
      const response = await fetch("/api/hero-config", {
        method: "POST",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ intervalSeconds: value }),
      });
      if (!response.ok) throw new Error("Save failed");
      setIntervalSaved(true);
      window.setTimeout(() => setIntervalSaved(false), 2500);
    } catch (err) {
      console.error("Failed to save hero interval:", err);
      setError(t("heroError"));
    }
  };

  const openEditor = (slide: HeroSlide) => {
    setEditing(slide);
    setEditForm(toForm(slide));
    setEditFile(null);
    if (editPreview) URL.revokeObjectURL(editPreview);
    setEditPreview("");
    setEditFileKey((key) => key + 1);
  };

  const closeEditor = () => {
    setEditing(null);
    setEditForm(EMPTY_FORM);
    setEditFile(null);
    if (editPreview) URL.revokeObjectURL(editPreview);
    setEditPreview("");
  };

  const pickFile = (
    event: React.ChangeEvent<HTMLInputElement>,
    target: "new" | "edit"
  ) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const url = URL.createObjectURL(selected);
    if (target === "new") {
      if (preview) URL.revokeObjectURL(preview);
      setFile(selected);
      setPreview(url);
    } else {
      if (editPreview) URL.revokeObjectURL(editPreview);
      setEditFile(selected);
      setEditPreview(url);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] outline-none transition focus:border-[#1D1D1F] focus:bg-white focus:ring-4 focus:ring-black/5";

  const labelClass = "mb-1.5 block text-xs font-semibold text-[#424245]";

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-[#E5E5EA] bg-white p-5 text-[#1D1D1F] shadow-[0_18px_60px_rgba(0,0,0,0.16)] sm:p-6">
        <div className="flex flex-col gap-1 border-b border-[#E5E5EA] pb-5">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            <h2 className="font-brand text-xl font-semibold tracking-tight">
              {t("heroTitle")}
            </h2>
          </div>
          <p className="text-sm text-[#6E6E73]">{t("heroSubtitle")}</p>
        </div>

        <div className="mt-5 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className={labelClass} htmlFor="hero-interval">
                {t("heroInterval")}
              </label>
              <input
                id="hero-interval"
                type="number"
                min={MIN_HERO_INTERVAL_SECONDS}
                max={MAX_HERO_INTERVAL_SECONDS}
                value={intervalSeconds}
                onChange={(event) => setIntervalSeconds(Number(event.target.value))}
                className={inputClass}
              />
              <p className="mt-1.5 text-[11px] text-[#6E6E73]">
                {t("heroIntervalHint", {
                  min: MIN_HERO_INTERVAL_SECONDS,
                  max: MAX_HERO_INTERVAL_SECONDS,
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveInterval}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              {intervalSaved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {intervalSaved ? t("heroSaved") : t("heroSaveInterval")}
            </button>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="font-brand text-lg font-semibold tracking-tight">
            {t("heroAddSlide")}
          </h3>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div>
                <label className={labelClass}>{t("heroImage")}</label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D2D2D7] bg-[#F5F5F7] px-4 py-6 text-sm font-medium text-[#424245] transition hover:border-[#A1A1A6] hover:bg-white">
                  <Upload className="h-4 w-4" />
                  {t("heroUploadImage")}
                  <input
                    key={fileKey}
                    type="file"
                    accept="image/*"
                    onChange={(event) => pickFile(event, "new")}
                    className="sr-only"
                  />
                </label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, imageUrl: event.target.value }))
                  }
                  placeholder={t("heroImageUrl")}
                  className={`${inputClass} mt-2`}
                />
                {preview && (
                  <img
                    src={preview}
                    alt={t("heroPreview")}
                    className="mt-3 h-36 w-full rounded-xl object-cover"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>{t("heroOrder")}</label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, order: event.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <label className="flex items-end gap-2 pb-2.5 text-sm font-medium text-[#424245]">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, active: event.target.checked }))
                    }
                    className="h-4 w-4 rounded border-[#D2D2D7] accent-[#1D1D1F]"
                  />
                  {t("heroActive")}
                </label>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className={labelClass}>{t("heroEyebrow")}</label>
                <input
                  type="text"
                  value={form.eyebrow}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, eyebrow: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("heroTitleField")}</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, title: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("heroSubtitleField")}</label>
                <textarea
                  value={form.subtitle}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, subtitle: event.target.value }))
                  }
                  rows={2}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>{t("heroCtaLabel")}</label>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, ctaLabel: event.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t("heroLink")}</label>
                  <input
                    type="text"
                    value={form.link}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, link: event.target.value }))
                    }
                    placeholder="/shop"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handleAdd}
            disabled={busy}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {busy ? t("heroSaving") : t("heroAdd")}
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-[#E5E5EA] bg-white p-5 text-[#1D1D1F] shadow-[0_18px_60px_rgba(0,0,0,0.16)] sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E5EA] pb-4">
          <h3 className="font-brand text-lg font-semibold tracking-tight">
            {t("heroSlides")}
          </h3>
          <span className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-semibold text-[#6E6E73]">
            {slides.length}
          </span>
        </div>

        {loading ? (
          <div className="grid gap-4 py-6 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-56 animate-pulse rounded-2xl bg-[#F5F5F7]" />
            ))}
          </div>
        ) : slides.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#6E6E73]">{t("heroEmpty")}</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {slides.map((slide, index) => (
              <article
                key={slide.id}
                className="overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white"
              >
                <div className="relative h-40 bg-[#F5F5F7]">
                  {slide.imageUrl ? (
                    <img
                      src={slide.imageUrl}
                      alt={slide.title || slide.text || t("heroImage")}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#86868B]">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                  <span
                    className={`absolute start-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      slide.active
                        ? "bg-white text-[#1D1D1F]"
                        : "bg-black/60 text-white"
                    }`}
                  >
                    {slide.active ? t("heroYes") : t("heroNo")}
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  <p className="line-clamp-1 font-semibold text-[#1D1D1F]">
                    {slide.title || slide.text || t("heroImage")}
                  </p>
                  <p className="line-clamp-1 text-xs text-[#6E6E73]">
                    {slide.subtitle || slide.link || "—"}
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">
                    {t("heroOrder")}: {slide.order}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleMove(slide, -1)}
                      disabled={index === 0}
                      className="grid h-8 w-8 place-items-center rounded-full border border-[#D2D2D7] text-[#424245] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={t("heroMoveUp")}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(slide, 1)}
                      disabled={index === slides.length - 1}
                      className="grid h-8 w-8 place-items-center rounded-full border border-[#D2D2D7] text-[#424245] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={t("heroMoveDown")}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(slide)}
                      className="rounded-full border border-[#D2D2D7] px-3 py-1.5 text-xs font-semibold text-[#424245] transition hover:bg-[#F5F5F7]"
                    >
                      {slide.active ? t("heroDeactivate") : t("heroActivate")}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditor(slide)}
                      className="rounded-full bg-[#1D1D1F] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-black"
                    >
                      {t("heroEdit")}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(slide)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-red-200 text-red-600 transition hover:bg-red-50"
                      aria-label={t("heroDelete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {editing && (
        <div className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-2xl rounded-3xl border border-[#E5E5EA] bg-white p-5 text-[#1D1D1F] shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E5EA] pb-4">
              <div>
                <h3 className="font-brand text-xl font-semibold tracking-tight">
                  {t("heroEditSlide")}
                </h3>
                <p className="text-sm text-[#6E6E73]">{t("heroEditSubtitle")}</p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                className="grid h-9 w-9 place-items-center rounded-full text-[#6E6E73] transition hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                aria-label={t("heroCancel")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>{t("heroImage")}</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="h-28 w-full overflow-hidden rounded-xl bg-[#F5F5F7] sm:w-44">
                    {editPreview || editForm.imageUrl ? (
                      <img
                        src={editPreview || editForm.imageUrl}
                        alt={t("heroPreview")}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#86868B]">
                        <ImageIcon className="h-7 w-7" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#D2D2D7] bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#424245] transition hover:border-[#A1A1A6] hover:bg-white">
                      <Upload className="h-4 w-4" />
                      {t("heroUploadImage")}
                      <input
                        key={editFileKey}
                        type="file"
                        accept="image/*"
                        onChange={(event) => pickFile(event, "edit")}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={editForm.imageUrl}
                      onChange={(event) =>
                        setEditForm((current) => ({ ...current, imageUrl: event.target.value }))
                      }
                      placeholder={t("heroImageUrl")}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={labelClass}>{t("heroEyebrow")}</label>
                <input
                  type="text"
                  value={editForm.eyebrow}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, eyebrow: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("heroOrder")}</label>
                <input
                  type="number"
                  value={editForm.order}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, order: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t("heroTitleField")}</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, title: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t("heroSubtitleField")}</label>
                <textarea
                  value={editForm.subtitle}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, subtitle: event.target.value }))
                  }
                  rows={2}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("heroCtaLabel")}</label>
                <input
                  type="text"
                  value={editForm.ctaLabel}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, ctaLabel: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("heroLink")}</label>
                <input
                  type="text"
                  value={editForm.link}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, link: event.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#424245] sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editForm.active}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, active: event.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#D2D2D7] accent-[#1D1D1F]"
                />
                {t("heroActive")}
              </label>
            </div>

            {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeEditor}
                className="rounded-full border border-[#D2D2D7] px-5 py-2.5 text-sm font-semibold text-[#424245] transition hover:bg-[#F5F5F7]"
              >
                {t("heroCancel")}
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {busy ? t("heroSaving") : t("heroSave")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
