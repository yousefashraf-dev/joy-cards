"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Trash2, Check } from "lucide-react";
import type { MenuCategory } from "@/lib/cafe-schema";
import type { Dish } from "@/lib/concierge-menu";
import { PALETTE, FONT_SERIF, FONT_AR, FONT_LATIN } from "./palette";
import type { ConciergeLabels } from "./labels";
import { useBodyScrollLock, useEscapeKey } from "./hooks";

export interface DishEditPayload {
  name: string;
  category: string;
  description: string;
  variants: { label: string; price: string }[];
}

interface VariantDraft {
  key: number;
  label: string;
  price: string;
}

export default function EditDishSheet({
  mode,
  dish,
  defaultCategory,
  categories,
  isAr,
  labels,
  onSave,
  onClose,
}: {
  mode: "create" | "edit";
  dish?: Dish;
  defaultCategory?: string;
  categories: MenuCategory[];
  isAr: boolean;
  labels: ConciergeLabels;
  onSave: (payload: DishEditPayload) => Promise<boolean>;
  onClose: () => void;
}) {
  const uiFont = isAr ? FONT_AR : FONT_LATIN;
  const [name, setName] = useState(dish?.name || "");
  const [category, setCategory] = useState(
    dish?.category || defaultCategory || categories[0]?.name || ""
  );
  const [description, setDescription] = useState(dish?.description || "");
  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (!dish) return [{ key: 0, label: "", price: "" }];
    const singleItem = dish.variants.length === 1 ? dish.variants[0].item : null;
    const options =
      singleItem && singleItem.sizes && singleItem.sizes.length > 0
        ? singleItem.sizes
        : singleItem && singleItem.prices && singleItem.prices.length > 0
          ? singleItem.prices
          : null;
    if (options) {
      return options.map((option, index) => ({
        key: index,
        label: option.label || "",
        price: option.price || "",
      }));
    }
    return dish.variants.map((variant, index) => ({
      key: index,
      label: variant.label,
      price: variant.item.price,
    }));
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useBodyScrollLock();
  useEscapeKey(() => {
    if (!submitting) onClose();
  }, !submitting);

  const updateVariant = (key: number, field: "label" | "price", value: string) => {
    setVariants((prev) =>
      prev.map((variant) => (variant.key === key ? { ...variant, [field]: value } : variant))
    );
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      { key: Math.max(0, ...prev.map((v) => v.key)) + 1, label: "", price: "" },
    ]);
  };

  const removeVariant = (key: number) => {
    setVariants((prev) => (prev.length > 1 ? prev.filter((v) => v.key !== key) : prev));
  };

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (submitting) return;
    const cleanName = name.trim();
    if (!cleanName) {
      setError(labels.requiredName);
      return;
    }
    const cleanVariants = variants.map((variant) => ({
      label: variant.label.trim(),
      price: variant.price.trim(),
    }));
    if (cleanVariants.some((variant) => !variant.price)) {
      setError(labels.requiredPrice);
      return;
    }
    setError("");
    setSubmitting(true);
    const ok = await onSave({
      name: cleanName,
      category,
      description: description.trim(),
      variants: cleanVariants,
    });
    if (!ok) {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[#B58B3A]";
  const inputStyle: React.CSSProperties = {
    borderColor: PALETTE.border,
    backgroundColor: PALETTE.ivory,
    color: PALETTE.ink,
    fontFamily: uiFont,
  };
  const labelClass =
    "mb-1.5 block text-[11px] font-semibold uppercase tracking-wide";
  const labelStyle: React.CSSProperties = {
    color: PALETTE.muted,
    fontFamily: uiFont,
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-4"
    >
      <button
        type="button"
        aria-label={labels.close}
        onClick={() => {
          if (!submitting) onClose();
        }}
        className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: 0.98 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] border p-6 pb-8 shadow-2xl sm:max-w-lg sm:rounded-[28px]"
        style={{
          borderColor: PALETTE.border,
          backgroundColor: PALETTE.card,
          color: PALETTE.ink,
        }}
        role="dialog"
        aria-modal="true"
        aria-label={mode === "create" ? labels.newDish : labels.editDish}
      >
        <div
          className="mx-auto mb-5 h-1 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: PALETTE.border }}
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: PALETTE.goldDark, fontFamily: FONT_LATIN }}
            >
              {labels.editMode}
            </p>
            <h2
              className="mt-1 text-xl sm:text-2xl"
              style={{
                color: PALETTE.ink,
                fontFamily: isAr ? FONT_AR : FONT_SERIF,
                fontWeight: isAr ? 700 : 600,
              }}
            >
              {mode === "create" ? labels.newDish : labels.editDish}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!submitting) onClose();
            }}
            aria-label={labels.close}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors hover:opacity-80"
            style={{
              borderColor: PALETTE.border,
              backgroundColor: PALETTE.ivory,
              color: PALETTE.inkSoft,
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="edit-dish-name" className={labelClass} style={labelStyle}>
              {labels.name}
            </label>
            <input
              id="edit-dish-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder={labels.namePlaceholder}
              autoFocus
              dir="auto"
              className={inputClass}
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="edit-dish-category" className={labelClass} style={labelStyle}>
              {labels.category}
            </label>
            <select
              id="edit-dish-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
              style={inputStyle}
            >
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
              {category && !categories.some((cat) => cat.name === category) && (
                <option value={category}>{category}</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="edit-dish-description" className={labelClass} style={labelStyle}>
              {labels.description}
            </label>
            <textarea
              id="edit-dish-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={labels.descriptionPlaceholder}
              rows={3}
              dir="auto"
              className={`${inputClass} resize-none`}
              style={inputStyle}
            />
          </div>

          <div
            className="rounded-2xl border p-3.5 sm:p-4"
            style={{ borderColor: PALETTE.border, backgroundColor: PALETTE.ivory }}
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className={labelClass} style={{ ...labelStyle, marginBottom: 0 }}>
                {labels.variant}
              </span>
              <button
                type="button"
                onClick={addVariant}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors hover:opacity-80"
                style={{
                  borderColor: PALETTE.border,
                  backgroundColor: PALETTE.card,
                  color: PALETTE.goldDark,
                  fontFamily: uiFont,
                }}
              >
                <Plus className="h-3 w-3" />
                {labels.addVariant}
              </button>
            </div>

            <div className="space-y-2">
              {variants.map((variant, index) => (
                <div
                  key={variant.key}
                  className="grid grid-cols-[minmax(0,1fr)_88px_34px] items-center gap-2"
                >
                  <input
                    value={variant.label}
                    onChange={(e) => updateVariant(variant.key, "label", e.target.value)}
                    placeholder={labels.sizePlaceholder}
                    aria-label={`${labels.variant} ${index + 1}`}
                    dir="auto"
                    className="min-w-0 rounded-lg border px-3 py-2 text-xs outline-none focus:border-[#B58B3A]"
                    style={{
                      borderColor: PALETTE.border,
                      backgroundColor: PALETTE.card,
                      color: PALETTE.ink,
                      fontFamily: uiFont,
                    }}
                  />
                  <input
                    value={variant.price}
                    onChange={(e) => updateVariant(variant.key, "price", e.target.value)}
                    placeholder={labels.pricePlaceholder}
                    aria-label={labels.price}
                    inputMode="decimal"
                    dir="ltr"
                    className="w-full rounded-lg border px-2 py-2 text-center text-xs tabular-nums outline-none focus:border-[#B58B3A]"
                    style={{
                      borderColor: PALETTE.border,
                      backgroundColor: PALETTE.card,
                      color: PALETTE.ink,
                      fontFamily: FONT_LATIN,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(variant.key)}
                    disabled={variants.length === 1}
                    aria-label={labels.delete}
                    className="grid h-8 w-8 place-items-center rounded-lg border transition-opacity hover:opacity-80 disabled:opacity-30"
                    style={{
                      borderColor: "rgba(180,68,47,0.20)",
                      backgroundColor: "rgba(180,68,47,0.06)",
                      color: PALETTE.danger,
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: "rgba(180,68,47,0.08)",
                color: PALETTE.danger,
                fontFamily: uiFont,
              }}
            >
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: PALETTE.espresso,
                color: PALETTE.ivory,
                fontFamily: uiFont,
              }}
            >
              {submitting ? (
                labels.saving
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  {labels.save}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:opacity-80 disabled:opacity-50"
              style={{
                borderColor: PALETTE.border,
                backgroundColor: PALETTE.ivory,
                color: PALETTE.inkSoft,
                fontFamily: uiFont,
              }}
            >
              {labels.cancel}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
