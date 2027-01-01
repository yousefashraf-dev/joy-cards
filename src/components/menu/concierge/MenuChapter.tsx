"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil, Trash2, Plus, Check, X } from "lucide-react";
import type { MenuCategory } from "@/lib/cafe-schema";
import type { ConciergeGroup, Dish } from "@/lib/concierge-menu";
import { formatPrice, getCategoryIcon } from "@/lib/concierge-menu";
import { PALETTE, FONT_SERIF, FONT_AR, FONT_LATIN } from "./palette";
import type { ConciergeLabels } from "./labels";
import { FoodThumb, getDishVisual, getGroupVisual } from "./FoodIllustration";

function isArabicText(value: string | undefined): boolean {
  return /[\u0600-\u06FF]/.test(value || "");
}

function DishCard({
  dish,
  labels,
  isAdminMode,
  saving,
  highlighted,
  registerDishRef,
  onEdit,
  onDelete,
}: {
  dish: Dish;
  labels: ConciergeLabels;
  isAdminMode: boolean;
  saving: boolean;
  highlighted: boolean;
  registerDishRef: (key: string, el: HTMLDivElement | null) => void;
  onEdit: (dish: Dish) => void;
  onDelete: (dish: Dish) => void;
}) {
  const nameFont = isArabicText(dish.name) ? FONT_AR : FONT_LATIN;
  const descFont = isArabicText(dish.description) ? FONT_AR : FONT_LATIN;
  const singleVariant = dish.variants.length === 1 ? dish.variants[0] : null;
  const optionList = singleVariant
    ? singleVariant.item.sizes && singleVariant.item.sizes.length > 0
      ? singleVariant.item.sizes
      : singleVariant.item.prices && singleVariant.item.prices.length > 0
        ? singleVariant.item.prices
        : null
    : null;
  const visual = getDishVisual(dish);
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <div
      ref={(el) => registerDishRef(dish.key, el)}
      className="relative rounded-2xl border transition-all duration-500"
      style={{
        borderColor: highlighted ? "var(--c-accent)" : PALETTE.border,
        backgroundColor: highlighted ? "var(--c-accent-soft)" : "var(--c-card)",
        boxShadow: highlighted
          ? "0 8px 26px rgba(36,27,20,0.10)"
          : "0 2px 10px rgba(36,27,20,0.035)",
      }}
    >
      <div className="flex items-center gap-3 p-2.5 sm:p-3">
        <button
          type="button"
          onClick={() => dish.image && setZoomOpen(true)}
          className={dish.image ? "shrink-0 cursor-zoom-in" : "shrink-0 cursor-default"}
          aria-label={dish.image ? `تكبير صورة ${dish.name}` : undefined}
          tabIndex={dish.image ? 0 : -1}
        >
          <FoodThumb
            visual={visual}
            image={dish.image}
            className="h-[68px] w-[68px] sm:h-[78px] sm:w-[78px]"
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span
              dir="auto"
              className="break-words text-[14px] font-bold leading-snug sm:text-[15px]"
              style={{
                color: PALETTE.ink,
                fontFamily: nameFont,
              }}
            >
              {dish.name}
            </span>
            {dish.badge && (
              <span
                className="inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none"
                style={
                  dish.badge === "spicy"
                    ? { backgroundColor: "rgba(180,68,47,0.10)", color: PALETTE.danger }
                    : { backgroundColor: "var(--c-accent-soft)", color: "var(--c-accent-dark)" }
                }
              >
                {dish.badge === "spicy" ? labels.badgeSpicy : labels.badgeBestseller}
              </span>
            )}
            {singleVariant?.label && (
              <span
                dir="auto"
                className="inline-block shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase leading-none tracking-wide"
                style={{
                  borderColor: PALETTE.border,
                  color: PALETTE.muted,
                  fontFamily: FONT_LATIN,
                }}
              >
                {singleVariant.label}
              </span>
            )}
          </div>

          {dish.description && (
            <p
              dir="auto"
              className="mt-1 line-clamp-2 block max-w-[52ch] text-[11px] leading-relaxed sm:text-xs"
              style={{ color: PALETTE.muted, fontFamily: descFont }}
            >
              {dish.description}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {singleVariant && !optionList ? (
              <span
                className="text-[15px] font-bold tabular-nums sm:text-base"
                style={{ color: "var(--c-accent-dark)", fontFamily: FONT_LATIN, direction: "ltr" }}
              >
                {formatPrice(singleVariant.item.price)}
              </span>
            ) : (
              (optionList ?? dish.variants.map((variant) => ({
                label: variant.label || labels.variant,
                price: variant.item.price,
              }))).map((option, index) => (
                <span
                  key={`${index}-${option.label}`}
                  className="inline-flex items-baseline gap-1.5"
                >
                  <span
                    dir="auto"
                    className="text-[9px] font-semibold uppercase tracking-wide"
                    style={{
                      color: PALETTE.mutedSoft,
                      fontFamily: isArabicText(option.label) ? FONT_AR : FONT_LATIN,
                    }}
                  >
                    {option.label}
                  </span>
                  <span
                    className="text-[14px] font-bold tabular-nums sm:text-[15px]"
                    style={{
                      color: "var(--c-accent-dark)",
                      fontFamily: FONT_LATIN,
                      direction: "ltr",
                    }}
                  >
                    {formatPrice(option.price)}
                  </span>
                </span>
              ))
            )}
          </div>
        </div>

        {isAdminMode && (
          <div className="flex shrink-0 flex-col items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(dish)}
              disabled={saving}
              aria-label={labels.editDish}
              title={labels.editDish}
              className="grid h-8 w-8 place-items-center rounded-lg border transition-opacity hover:opacity-80 disabled:opacity-40"
              style={{
                borderColor: PALETTE.border,
                backgroundColor: "var(--c-card)",
                color: "var(--c-accent-dark)",
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(dish)}
              disabled={saving}
              aria-label={`${labels.delete} — ${dish.name}`}
              title={`${labels.delete} — ${dish.name}`}
              className="grid h-8 w-8 place-items-center rounded-lg border transition-opacity hover:opacity-80 disabled:opacity-40"
              style={{
                borderColor: "rgba(180,68,47,0.20)",
                backgroundColor: "rgba(180,68,47,0.06)",
                color: PALETTE.danger,
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {zoomOpen && dish.image && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={dish.name}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-square w-full bg-[#F7F1E7]">
              <Image
                src={dish.image}
                alt={dish.name}
                fill
                sizes="(max-width: 640px) 92vw, 420px"
                className="object-cover"
              />
            </div>
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p
                  dir="auto"
                  className="text-base font-bold"
                  style={{ color: PALETTE.ink, fontFamily: nameFont }}
                >
                  {dish.name}
                </p>
                {dish.description && (
                  <p
                    dir="auto"
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: PALETTE.muted, fontFamily: descFont }}
                  >
                    {dish.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="إغلاق"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border"
                style={{ borderColor: PALETTE.border, color: PALETTE.muted }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MenuChapter({
  group,
  index,
  dishesByCategory,
  categories,
  activeSub,
  isAr,
  labels,
  isAdminMode,
  saving,
  highlightedDishKey,
  registerDishRef,
  onAddDish,
  onEditDish,
  onDeleteDish,
  onRenameCategory,
  onDeleteCategory,
}: {
  group: ConciergeGroup;
  index: number;
  dishesByCategory: Record<string, Dish[]>;
  categories: MenuCategory[];
  activeSub: string;
  isAr: boolean;
  labels: ConciergeLabels;
  isAdminMode: boolean;
  saving: boolean;
  highlightedDishKey: string | null;
  registerDishRef: (key: string, el: HTMLDivElement | null) => void;
  onAddDish: (category: string) => void;
  onEditDish: (dish: Dish) => void;
  onDeleteDish: (dish: Dish) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
}) {
  const uiFont = isAr ? FONT_AR : FONT_LATIN;
  const allSubs = group.children.filter(
    (c) => (dishesByCategory[c]?.length || 0) > 0
  );
  const visibleSubs =
    activeSub !== "all" && allSubs.includes(activeSub) ? [activeSub] : allSubs;
  const visibleTotal = visibleSubs.reduce(
    (total, category) => total + (dishesByCategory[category]?.length || 0),
    0
  );
  const chapterNumber = String(index + 1).padStart(2, "0");

  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [categoryDraft, setCategoryDraft] = useState("");

  const submitRename = (oldName: string) => {
    const clean = categoryDraft.trim();
    setEditingCategory(null);
    if (!clean || clean === oldName) return;
    onRenameCategory(oldName, clean);
  };

  if (visibleSubs.length === 0) return null;

  return (
    <section className="mb-8">
      {/* Compact editorial chapter header */}
      <header
        className="mb-4 flex items-center justify-between gap-3 border-b pb-3 sm:mb-5 sm:pb-4"
        style={{ borderColor: PALETTE.border }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <FoodThumb
            visual={getGroupVisual(group.labelEn)}
            className="h-[52px] w-[52px] sm:h-[58px] sm:w-[58px]"
          />
          <div className="min-w-0">
            <p
              className="text-[9px] font-semibold uppercase tracking-[0.26em]"
              style={{ color: "var(--c-accent-dark)", fontFamily: FONT_LATIN }}
            >
              {labels.chapterLabel} {chapterNumber}
            </p>
            <h2
              className="truncate text-[23px] font-semibold uppercase leading-tight tracking-[0.03em] sm:text-[30px]"
              style={{
                color: PALETTE.ink,
                fontFamily: isArabicText(group.labelEn) ? FONT_AR : FONT_SERIF,
                fontWeight: isArabicText(group.labelEn) ? 700 : 500,
              }}
            >
              {group.labelEn}
            </h2>
            <p
              className="mt-0.5 truncate text-[11px] font-medium sm:text-xs"
              style={{ color: PALETTE.muted, fontFamily: uiFont }}
            >
              {group.label && group.label !== group.labelEn && (
                <span style={{ color: "var(--c-accent-dark)", fontFamily: FONT_AR }}>
                  {group.label} ·{" "}
                </span>
              )}
              {labels.itemsCount(visibleTotal)}
              {visibleSubs.length > 1
                ? ` · ${labels.sectionsCount(visibleSubs.length)}`
                : ""}
            </p>
          </div>
        </div>
        <span
          className="hidden select-none text-4xl italic leading-none sm:block"
          style={{ color: "var(--c-accent)", opacity: 0.24, fontFamily: FONT_SERIF }}
          aria-hidden="true"
        >
          {chapterNumber}
        </span>
      </header>

      {visibleSubs.map((category) => {
        const dishes = dishesByCategory[category] || [];
        if (dishes.length === 0) return null;

        const showSectionHeader =
          allSubs.length > 1 ||
          isAdminMode ||
          (category.toLowerCase() !== group.labelEn.toLowerCase() &&
            category !== group.label);
        const categoryIcon = getCategoryIcon(categories, category);
        const isRenaming = editingCategory === category;

        return (
          <div key={category} className="mb-6 last:mb-0">
            {showSectionHeader && (
              <div className="mb-2.5 flex items-center gap-2 px-1">
                {isRenaming ? (
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <input
                      value={categoryDraft}
                      onChange={(e) => setCategoryDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") submitRename(category);
                        if (e.key === "Escape") setEditingCategory(null);
                      }}
                      autoFocus
                      className="min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                      style={{
                        borderColor: "var(--c-accent)",
                        backgroundColor: "var(--c-card)",
                        color: PALETTE.ink,
                        fontFamily: uiFont,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => submitRename(category)}
                      aria-label={labels.save}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border"
                      style={{
                        borderColor: PALETTE.border,
                        backgroundColor: "var(--c-card)",
                        color: "var(--c-accent-dark)",
                      }}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      aria-label={labels.cancel}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border"
                      style={{
                        borderColor: PALETTE.border,
                        backgroundColor: "var(--c-card)",
                        color: PALETTE.muted,
                      }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    {categoryIcon && <span className="text-sm leading-none">{categoryIcon}</span>}
                    <h3
                      className="truncate text-[12px] font-bold uppercase tracking-[0.14em] sm:text-[13px]"
                      style={{ color: PALETTE.inkSoft, fontFamily: FONT_LATIN }}
                    >
                      {category}
                    </h3>
                    <span
                      className="shrink-0 text-[10px] font-medium"
                      style={{ color: PALETTE.mutedSoft, fontFamily: uiFont }}
                    >
                      ({dishes.length})
                    </span>
                    <span
                      className="h-px flex-1"
                      style={{ backgroundColor: PALETTE.border }}
                      aria-hidden="true"
                    />
                    {isAdminMode && (
                      <span className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryDraft(category);
                            setEditingCategory(category);
                          }}
                          disabled={saving}
                          title={labels.editCategory}
                          aria-label={labels.editCategory}
                          className="grid h-7 w-7 place-items-center rounded-lg border transition-opacity hover:opacity-80 disabled:opacity-40"
                          style={{
                            borderColor: PALETTE.border,
                            backgroundColor: "var(--c-card)",
                            color: "var(--c-accent-dark)",
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCategory(category)}
                          disabled={saving}
                          title={labels.deleteCategory}
                          aria-label={labels.deleteCategory}
                          className="grid h-7 w-7 place-items-center rounded-lg border transition-opacity hover:opacity-80 disabled:opacity-40"
                          style={{
                            borderColor: "rgba(180,68,47,0.20)",
                            backgroundColor: "rgba(180,68,47,0.06)",
                            color: PALETTE.danger,
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              {dishes.map((dish) => (
                <DishCard
                  key={dish.key}
                  dish={dish}
                  labels={labels}
                  isAdminMode={isAdminMode}
                  saving={saving}
                  highlighted={highlightedDishKey === dish.key}
                  registerDishRef={registerDishRef}
                  onEdit={onEditDish}
                  onDelete={onDeleteDish}
                />
              ))}
            </div>

            {isAdminMode && (
              <button
                type="button"
                onClick={() => onAddDish(category)}
                disabled={saving}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed py-2.5 text-xs font-semibold transition-colors hover:opacity-80 disabled:opacity-40"
                style={{
                  borderColor: "var(--c-accent)",
                  backgroundColor: "var(--c-accent-soft)",
                  color: "var(--c-accent-dark)",
                  fontFamily: uiFont,
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                {labels.addDishIn(category)}
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}
