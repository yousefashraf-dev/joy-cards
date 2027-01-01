"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import type { ConciergeGroup, DishEntry } from "@/lib/concierge-menu";
import { formatPrice, searchDishEntries } from "@/lib/concierge-menu";
import { PALETTE, FONT_SERIF, FONT_AR, FONT_LATIN } from "./palette";
import type { ConciergeLabels } from "./labels";
import { useBodyScrollLock, useEscapeKey } from "./hooks";
import { FoodThumb, getDishVisual, getGroupVisual } from "./FoodIllustration";

function isArabicText(value: string | undefined): boolean {
  return /[\u0600-\u06FF]/.test(value || "");
}

const MAX_RESULTS = 80;

export default function MenuSearchOverlay({
  entries,
  groups,
  isAr,
  labels,
  onClose,
  onSelectDish,
  onSelectGroup,
}: {
  entries: DishEntry[];
  groups: ConciergeGroup[];
  isAr: boolean;
  labels: ConciergeLabels;
  onClose: () => void;
  onSelectDish: (entry: DishEntry) => void;
  onSelectGroup: (groupEn: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const uiFont = isAr ? FONT_AR : FONT_LATIN;

  useBodyScrollLock();
  useEscapeKey(onClose);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, []);

  const trimmed = query.trim();
  const results = useMemo(
    () => (trimmed ? searchDishEntries(entries, trimmed) : []),
    [entries, trimmed]
  );
  const shown = results.slice(0, MAX_RESULTS);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[70] flex flex-col backdrop-blur-xl"
      style={{ backgroundColor: "var(--c-page)" }}
      role="dialog"
      aria-modal="true"
      aria-label={labels.search}
    >
      <div
        className="shrink-0 border-b"
        style={{ borderColor: PALETTE.border, backgroundColor: "var(--c-page)" }}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors hover:opacity-80"
            style={{
              borderColor: PALETTE.border,
              backgroundColor: "var(--c-card)",
              color: PALETTE.ink,
            }}
          >
            <X className="h-4 w-4" />
          </button>

          <div
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full border px-4 py-2.5 shadow-sm"
            style={{ borderColor: PALETTE.border, backgroundColor: "var(--c-card)" }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: "var(--c-accent-dark)" }} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              style={{ color: PALETTE.ink, fontFamily: uiFont }}
              dir="auto"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label={labels.close}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full"
                style={{ backgroundColor: "var(--c-page)", color: PALETTE.muted }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          {!trimmed ? (
            <div>
              <p
                className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: PALETTE.muted, fontFamily: uiFont }}
              >
                {labels.searchQuickSections}
              </p>
              <div className="flex flex-wrap gap-2">
                {groups.map((group) => (
                  <button
                    key={group.labelEn}
                    type="button"
                    onClick={() => onSelectGroup(group.labelEn)}
                    className="inline-flex items-center gap-2 rounded-full border py-1.5 pe-3.5 ps-1.5 text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-sm"
                    style={{
                      borderColor: PALETTE.border,
                      backgroundColor: "var(--c-card)",
                      color: PALETTE.inkSoft,
                      fontFamily: uiFont,
                    }}
                  >
                    <FoodThumb
                      visual={getGroupVisual(group.labelEn)}
                      className="h-8 w-8"
                      size="sm"
                    />
                    <span style={{ fontFamily: FONT_LATIN }} className="font-semibold tracking-wide">
                      {group.labelEn}
                    </span>
                    {group.label && group.label !== group.labelEn && (
                      <span style={{ color: PALETTE.muted }}>{group.label}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span
                className="grid h-16 w-16 place-items-center rounded-full border"
                style={{
                  borderColor: PALETTE.border,
                  backgroundColor: "var(--c-card)",
                  color: "var(--c-accent-dark)",
                }}
              >
                <Search className="h-6 w-6" />
              </span>
              <h3
                className="mt-4 text-lg font-semibold"
                style={{ color: PALETTE.ink, fontFamily: isAr ? FONT_AR : FONT_SERIF }}
              >
                {labels.noResultsTitle}
              </h3>
              <p className="mt-1 text-xs" style={{ color: PALETTE.muted, fontFamily: uiFont }}>
                {labels.noResultsHint}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                <p
                  className="text-[11px] font-medium"
                  style={{ color: PALETTE.muted, fontFamily: uiFont }}
                >
                  {results.length > MAX_RESULTS
                    ? labels.resultsLimited(MAX_RESULTS, results.length)
                    : labels.resultsCount(results.length)}
                </p>
              </div>

              <div
                className="overflow-hidden rounded-2xl border"
                style={{
                  borderColor: PALETTE.border,
                  backgroundColor: "var(--c-card)",
                  boxShadow: "0 6px 24px rgba(36,27,20,0.05)",
                }}
              >
                {shown.map((entry) => {
                  const { dish, group } = entry;
                  const nameFont = isArabicText(dish.name) ? FONT_AR : FONT_SERIF;
                  const single = dish.variants.length === 1 ? dish.variants[0] : null;
                  return (
                    <button
                      key={dish.key}
                      type="button"
                      onClick={() => onSelectDish(entry)}
                      className="flex w-full items-center gap-3 border-b px-3 py-3 text-start transition-colors last:border-b-0 hover:bg-[#FAF6EE] sm:px-4"
                      style={{ borderColor: PALETTE.borderSoft }}
                    >
                      <FoodThumb
                        visual={getDishVisual(dish)}
                        image={dish.image}
                        className="h-12 w-12 sm:h-14 sm:w-14"
                        size="sm"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-[10px] font-semibold uppercase tracking-[0.12em]"
                          style={{ color: "var(--c-accent-dark)", fontFamily: FONT_LATIN }}
                        >
                          {group.labelEn} · {dish.category}
                        </span>
                        <span
                          dir="auto"
                          className="mt-0.5 block truncate text-[14px] sm:text-[15px]"
                          style={{
                            color: PALETTE.ink,
                            fontFamily: nameFont,
                            fontWeight: isArabicText(dish.name) ? 700 : 600,
                          }}
                        >
                          {dish.name}
                        </span>
                        {dish.description && (
                          <span
                            dir="auto"
                            className="mt-0.5 block truncate text-[11px]"
                            style={{
                              color: PALETTE.muted,
                              fontFamily: isArabicText(dish.description) ? FONT_AR : FONT_LATIN,
                            }}
                          >
                            {dish.description}
                          </span>
                        )}
                      </span>

                      {single ? (
                        <span
                          className="shrink-0 text-sm font-bold tabular-nums"
                          style={{ color: "var(--c-accent-dark)", fontFamily: FONT_LATIN, direction: "ltr" }}
                        >
                          {formatPrice(single.item.price)}
                        </span>
                      ) : (
                        <span className="flex shrink-0 items-center gap-2.5">
                          {dish.variants.map((variant, index) => (
                            <span key={`${variant.index}-${index}`} className="text-center">
                              <span
                                dir="auto"
                                className="block text-[8px] font-semibold uppercase leading-tight"
                                style={{ color: PALETTE.mutedSoft, fontFamily: FONT_LATIN }}
                              >
                                {variant.label || labels.variant}
                              </span>
                              <span
                                className="block text-[12px] font-bold tabular-nums leading-tight"
                                style={{
                                  color: "var(--c-accent-dark)",
                                  fontFamily: FONT_LATIN,
                                  direction: "ltr",
                                }}
                              >
                                {formatPrice(variant.item.price)}
                              </span>
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
