"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ArrowUp, Lock, LogOut, Search, UtensilsCrossed } from "lucide-react";
import type { MenuCategory, MenuItem } from "@/lib/cafe-schema";
import type { MenuDocument } from "@/lib/menu-schema";
import type { ConciergeGroup, Dish, DishEntry } from "@/lib/concierge-menu";
import {
  buildConciergeGroups,
  buildDishesByCategory,
  buildSearchEntries,
  countGroupDishes,
  getCategoryIcon,
} from "@/lib/concierge-menu";
import { PALETTE, FONT_SERIF, FONT_AR, FONT_LATIN, NOISE_BG } from "./palette";
import { getConciergeLabels } from "./labels";
import MenuHero from "./MenuHero";
import MenuChapter from "./MenuChapter";
import { FoodThumb, getGroupVisual } from "./FoodIllustration";
import { getConciergeLook } from "./concierge-theme";
import MenuSearchOverlay from "./MenuSearchOverlay";
import EditDishSheet, { type DishEditPayload } from "./EditDishSheet";
import { PinModal, ConciergeToast } from "./ConciergeOverlays";
import { FooterBar, MenuLogo } from "./ConciergeParts";

type EditTarget =
  | { mode: "create"; category: string }
  | { mode: "edit"; dish: Dish };

type Notice = { type: "success" | "error"; message: string };

const EMPTY_CATEGORIES: MenuCategory[] = [];
const EMPTY_ITEMS: MenuItem[] = [];

export default function ConciergeMenu({ slug }: { slug: string }) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const labels = useMemo(() => getConciergeLabels(isAr), [isAr]);
  const uiFont = isAr ? FONT_AR : FONT_LATIN;

  const [menu, setMenu] = useState<MenuDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [entered, setEntered] = useState(false);

  const [activeGroupEn, setActiveGroupEn] = useState<string | null>(null);
  const [activeSub, setActiveSub] = useState("all");
  const [highlightedDishKey, setHighlightedDishKey] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);

  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinLoading, setPinLoading] = useState(false);

  const [notice, setNotice] = useState<Notice | null>(null);
  const [saving, setSaving] = useState(false);

  const categories = menu?.categories ?? EMPTY_CATEGORIES;
  const items = menu?.items ?? EMPTY_ITEMS;
  const menuId = menu?.id;
  const menuHasAdminPin = menu?.hasAdminPin;
  const look = useMemo(() => getConciergeLook(menu?.theme), [menu?.theme]);

  const groups = useMemo(
    () => buildConciergeGroups(categories, items),
    [categories, items]
  );
  const dishesByCategory = useMemo(() => buildDishesByCategory(items), [items]);
  const searchEntries = useMemo(
    () => buildSearchEntries(groups, dishesByCategory),
    [groups, dishesByCategory]
  );
  const groupsByEn = useMemo(
    () => new Map(groups.map((group) => [group.labelEn, group])),
    [groups]
  );

  const activeGroup =
    (activeGroupEn ? groupsByEn.get(activeGroupEn) : undefined) ??
    groups[0] ??
    null;
  const activeGroupLabelEn = activeGroup?.labelEn ?? null;
  const activeGroupIndex = activeGroup
    ? groups.findIndex((group) => group.labelEn === activeGroup.labelEn)
    : -1;
  const activeSubs = useMemo(
    () =>
      activeGroup
        ? activeGroup.children.filter(
            (category) => (dishesByCategory[category]?.length || 0) > 0
          )
        : [],
    [activeGroup, dishesByCategory]
  );
  const currentSub =
    activeSub !== "all" && activeSubs.includes(activeSub) ? activeSub : "all";

  const headerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dishRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const chipsRef = useRef<HTMLDivElement>(null);
  const groupsRef = useRef<ConciergeGroup[]>(groups);
  const highlightTimerRef = useRef<number | null>(null);
  const scrollAnimRef = useRef<number | null>(null);

  const flashNotice = useCallback((type: Notice["type"], message: string) => {
    setNotice({ type, message });
  }, []);

  /* ---------- Load menu ---------- */
  useEffect(() => {
    let active = true;
    fetch(`/api/menus?slug=${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          const params = new URLSearchParams(window.location.search);
          const groupParam = params.get("group");
          if (groupParam) {
            const parsedGroups = buildConciergeGroups(
              data.categories || [],
              data.items || []
            );
            const group = parsedGroups.find(
              (g) => g.labelEn === groupParam || g.label === groupParam
            );
            if (group) {
              setEntered(true);
              setActiveGroupEn(group.labelEn);
              const subParam = params.get("sub");
              setActiveSub(
                subParam && group.children.includes(subParam) ? subParam : "all"
              );
            }
          }
        }
        setMenu(data);
      })
      .catch(() => {
        if (active) setMenu(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  /* ---------- Toast auto dismiss ---------- */
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  /* ---------- Keep refs in sync ---------- */
  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (scrollAnimRef.current) {
        window.cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, []);

  /* ---------- Back-to-top visibility ---------- */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setShowBackToTop(window.scrollY > 700);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  /* ---------- Auto-scroll active mobile category into view (horizontal only) ---------- */
  useEffect(() => {
    if (!activeGroupLabelEn) return;
    const chip = chipRefs.current[activeGroupLabelEn];
    const container = chipsRef.current;
    if (!chip || !container) return;
    const chipRect = chip.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    if (chipRect.width === 0 || containerRect.width === 0) return;
    const delta =
      chipRect.left - containerRect.left - (containerRect.width - chipRect.width) / 2;
    container.scrollTo({ left: container.scrollLeft + delta, behavior: "smooth" });
  }, [activeGroupLabelEn]);

  /* ---------- Navigation helpers ---------- */
  const updateUrl = useCallback((groupEn: string | null, sub?: string | null) => {
    const url = new URL(window.location.href);
    if (groupEn) {
      url.searchParams.set("group", groupEn);
      if (sub && sub !== "all") url.searchParams.set("sub", sub);
      else url.searchParams.delete("sub");
    } else {
      url.searchParams.delete("group");
      url.searchParams.delete("sub");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const smoothScrollToY = useCallback((targetY: number) => {
    if (scrollAnimRef.current) {
      window.cancelAnimationFrame(scrollAnimRef.current);
      scrollAnimRef.current = null;
    }
    const maxY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const clamped = Math.max(0, Math.min(targetY, maxY));
    const startY = window.scrollY;
    const diff = clamped - startY;
    if (Math.abs(diff) < 2) {
      window.scrollTo({ top: clamped, behavior: "auto" });
      return;
    }
    const duration = Math.min(650, Math.max(300, Math.abs(diff) * 0.045));
    const startTime = performance.now();
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      window.scrollTo({ top: startY + diff * ease(t), behavior: "auto" });
      if (t < 1) {
        scrollAnimRef.current = window.requestAnimationFrame(step);
      } else {
        scrollAnimRef.current = null;
      }
    };
    scrollAnimRef.current = window.requestAnimationFrame(step);
  }, []);

  const jumpToMenuTop = useCallback(() => {
    const top = menuRef.current
      ? menuRef.current.getBoundingClientRect().top + window.scrollY
      : 0;
    window.scrollTo({ top, behavior: "auto" });
  }, []);

  const scrollToTop = useCallback(() => {
    updateUrl(null, null);
    smoothScrollToY(0);
  }, [updateUrl, smoothScrollToY]);

  const handleEnterMenu = useCallback(() => {
    setEntered(true);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const handleShowHero = useCallback(() => {
    setEntered(false);
    setSearchOpen(false);
    setHighlightedDishKey(null);
    updateUrl(null, null);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [updateUrl]);

  const selectGroup = useCallback(
    (groupEn: string) => {
      const group = groupsRef.current.find(
        (g) => g.labelEn === groupEn || g.label === groupEn
      );
      if (!group) return;
      setActiveGroupEn(group.labelEn);
      setActiveSub("all");
      setHighlightedDishKey(null);
      updateUrl(group.labelEn, "all");
      jumpToMenuTop();
    },
    [updateUrl, jumpToMenuTop]
  );

  const selectSub = useCallback(
    (sub: string) => {
      if (!activeGroupLabelEn) return;
      const group = groupsRef.current.find(
        (g) => g.labelEn === activeGroupLabelEn
      );
      const nextSub =
        sub === "all" || (group && group.children.includes(sub)) ? sub : "all";
      setActiveSub(nextSub);
      setHighlightedDishKey(null);
      updateUrl(activeGroupLabelEn, nextSub);
      jumpToMenuTop();
    },
    [activeGroupLabelEn, updateUrl, jumpToMenuTop]
  );

  const registerDishRef = useCallback(
    (key: string, el: HTMLDivElement | null) => {
      if (el) dishRefs.current[key] = el;
      else delete dishRefs.current[key];
    },
    []
  );

  const handleSearchSelectDish = useCallback(
    (entry: DishEntry) => {
      setSearchOpen(false);
      setEntered(true);
      setActiveGroupEn(entry.group.labelEn);
      setActiveSub(entry.dish.category);
      updateUrl(entry.group.labelEn, entry.dish.category);
      setHighlightedDishKey(entry.dish.key);
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(
        () => setHighlightedDishKey(null),
        3400
      );
      window.setTimeout(() => {
        const el = dishRefs.current[entry.dish.key];
        if (!el) return;
        const headerHeight = headerRef.current?.offsetHeight ?? 120;
        const rect = el.getBoundingClientRect();
        const viewportCenter = (window.innerHeight + headerHeight) / 2;
        const targetY =
          window.scrollY + rect.top + rect.height / 2 - viewportCenter;
        smoothScrollToY(targetY);
      }, 160);
    },
    [updateUrl, smoothScrollToY]
  );

  const handleSearchSelectGroup = useCallback(
    (groupEn: string) => {
      setSearchOpen(false);
      setEntered(true);
      const group = groupsRef.current.find(
        (g) => g.labelEn === groupEn || g.label === groupEn
      );
      if (!group) return;
      setActiveGroupEn(group.labelEn);
      setActiveSub("all");
      setHighlightedDishKey(null);
      updateUrl(group.labelEn, "all");
      window.setTimeout(() => jumpToMenuTop(), 100);
    },
    [updateUrl, jumpToMenuTop]
  );

  /* ---------- Admin / PIN ---------- */
  const adminAuthKey = menuId ? `menu_admin_auth_${menuId}` : null;

  useEffect(() => {
    if (!adminAuthKey) return;
    if (sessionStorage.getItem(adminAuthKey) === "true") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAdminMode(true);
    }
  }, [adminAuthKey]);

  const handleLockClick = useCallback(() => {
    if (!menuHasAdminPin) {
      flashNotice("error", labels.pinNotSet);
      return;
    }
    if (isAdminMode) {
      setIsAdminMode(false);
      setEditTarget(null);
      if (adminAuthKey) sessionStorage.removeItem(adminAuthKey);
      flashNotice("success", labels.editModeOff);
      return;
    }
    setPin("");
    setPinError("");
    setShowPinModal(true);
  }, [
    menuHasAdminPin,
    isAdminMode,
    adminAuthKey,
    flashNotice,
    labels.pinNotSet,
    labels.editModeOff,
  ]);

  const handlePinSubmit = useCallback(async () => {
    if (!menuId || pinLoading || !pin.trim()) return;
    setPinLoading(true);
    setPinError("");
    try {
      const res = await fetch(`/api/menus/${menuId}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        setIsAdminMode(true);
        if (adminAuthKey) sessionStorage.setItem(adminAuthKey, "true");
        setShowPinModal(false);
        setPin("");
        flashNotice("success", labels.editModeOn);
      } else if (res.status === 429) {
        setPinError(labels.pinRateLimited);
      } else if (res.status === 400) {
        setPinError(labels.pinNotSet);
      } else {
        setPinError(labels.pinWrong);
      }
    } catch {
      setPinError(labels.pinError);
    } finally {
      setPinLoading(false);
    }
  }, [
    menuId,
    pinLoading,
    pin,
    adminAuthKey,
    flashNotice,
    labels.pinRateLimited,
    labels.pinNotSet,
    labels.pinWrong,
    labels.pinError,
    labels.editModeOn,
  ]);

  /* ---------- Save / edit ---------- */
  const syncMenu = useCallback(
    async (newItems: MenuItem[], newCategories: MenuCategory[]): Promise<boolean> => {
      if (!menuId) return false;
      setSaving(true);
      try {
        const res = await fetch(`/api/menus/${menuId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: newItems, categories: newCategories }),
        });
        if (!res.ok) throw new Error("save failed");
        setMenu((prev) =>
          prev ? { ...prev, items: newItems, categories: newCategories } : prev
        );
        flashNotice("success", labels.saved);
        return true;
      } catch {
        flashNotice("error", labels.saveError);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [menuId, flashNotice, labels.saved, labels.saveError]
  );

  const handleEditSave = useCallback(
    async (payload: DishEditPayload): Promise<boolean> => {
      if (!menu || saving) return false;

      const buildItems = (): MenuItem[] =>
        payload.variants.map((variant) => ({
          name: payload.name,
          price: variant.price,
          category: payload.category,
          size: variant.label,
          description: payload.description,
          prices: [],
          sizes: [],
        }));

      let newItems: MenuItem[];

      if (editTarget?.mode === "edit") {
        const targetDish = editTarget.dish;
        const singleOriginal =
          targetDish.variants.length === 1 ? targetDish.variants[0].item : null;
        const hasOptionArray =
          !!singleOriginal &&
          ((singleOriginal.sizes && singleOriginal.sizes.length > 0) ||
            (singleOriginal.prices && singleOriginal.prices.length > 0));

        if (
          singleOriginal &&
          hasOptionArray &&
          targetDish.variants.length === 1
        ) {
          const usesSizes =
            !!singleOriginal.sizes && singleOriginal.sizes.length > 0;
          const options = payload.variants.map((variant) => ({
            label: variant.label,
            price: variant.price,
          }));
          const updatedSingle: MenuItem = {
            ...singleOriginal,
            name: payload.name,
            category: payload.category,
            description: payload.description,
            size: payload.variants[0]?.label || "",
            price: payload.variants[0]?.price || singleOriginal.price,
            sizes: usesSizes ? options : singleOriginal.sizes || [],
            prices: usesSizes ? singleOriginal.prices || [] : options,
          };
          newItems = menu.items.map((item, index) =>
            index === targetDish.variants[0].index ? updatedSingle : item
          );
          const ok = await syncMenu(newItems, menu.categories);
          if (ok) setEditTarget(null);
          return ok;
        }

        const indices = new Set(targetDish.variants.map((variant) => variant.index));
        const insertAt = Math.min(...targetDish.variants.map((variant) => variant.index));
        const created = buildItems().map((item, index) => {
          const original = targetDish.variants[index]?.item;
          return {
            ...item,
            prices: original?.prices || [],
            sizes: original?.sizes || [],
          };
        });

        const result: MenuItem[] = [];
        menu.items.forEach((item, index) => {
          if (index === insertAt) result.push(...created);
          if (!indices.has(index)) result.push(item);
        });
        newItems = result;
      } else {
        newItems = [...menu.items, ...buildItems()];
      }

      const ok = await syncMenu(newItems, menu.categories);
      if (ok) setEditTarget(null);
      return ok;
    },
    [menu, saving, editTarget, syncMenu]
  );

  const handleAddDish = useCallback((category: string) => {
    setEditTarget({ mode: "create", category });
  }, []);

  const handleEditDish = useCallback((dish: Dish) => {
    setEditTarget({ mode: "edit", dish });
  }, []);

  const handleDeleteDish = useCallback(
    async (dish: Dish) => {
      if (!menu || saving) return;
      if (!window.confirm(labels.deleteDishConfirm(dish.name))) return;
      const indices = new Set(dish.variants.map((variant) => variant.index));
      const newItems = menu.items.filter((_, index) => !indices.has(index));
      await syncMenu(newItems, menu.categories);
    },
    [menu, saving, labels, syncMenu]
  );

  const handleRenameCategory = useCallback(
    async (oldName: string, newName: string) => {
      if (!menu || saving) return;
      const clean = newName.trim();
      if (!clean || clean === oldName) return;
      const newCategories = menu.categories.map((cat) =>
        cat.name === oldName ? { ...cat, name: clean } : cat
      );
      const newItems = menu.items.map((item) =>
        item.category === oldName ? { ...item, category: clean } : item
      );
      await syncMenu(newItems, newCategories);
    },
    [menu, saving, syncMenu]
  );

  const handleDeleteCategory = useCallback(
    async (name: string) => {
      if (!menu || saving) return;
      if (!window.confirm(labels.deleteCategoryConfirm(name))) return;
      const newCategories = menu.categories.filter((cat) => cat.name !== name);
      const newItems = menu.items.filter((item) => item.category !== name);
      await syncMenu(newItems, newCategories);
    },
    [menu, saving, labels, syncMenu]
  );

  /* ---------- Render ---------- */
  if (loading) {
    return (
      <div
        className="flex min-h-[100dvh] flex-col items-center justify-center"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% 35%, rgba(217,180,91,0.16), transparent 62%), linear-gradient(165deg, #231810 0%, #17110D 46%, #0C0805 100%)",
        }}
      >
        <div
          className="h-14 w-14 animate-spin rounded-full border-2"
          style={{
            borderColor: "rgba(217,180,91,0.18)",
            borderTopColor: PALETTE.gold,
          }}
        />
      </div>
    );
  }

  if (!menu) {
    const homeHref = isAr ? "/ar" : "/";
    return (
      <div
        className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: PALETTE.ivory, color: PALETTE.ink }}
      >
        <span
          className="grid h-16 w-16 place-items-center rounded-full border"
          style={{
            borderColor: PALETTE.border,
            backgroundColor: PALETTE.card,
            color: PALETTE.goldDark,
          }}
        >
          <UtensilsCrossed className="h-6 w-6" />
        </span>
        <h1
          className="mt-4 text-2xl"
          style={{ fontFamily: isAr ? FONT_AR : FONT_SERIF, fontWeight: isAr ? 700 : 600 }}
        >
          {labels.notFoundTitle}
        </h1>
        <p
          className="mt-2 max-w-xs text-sm"
          style={{ color: PALETTE.muted, fontFamily: uiFont }}
        >
          {labels.notFoundDescription}
        </p>
        <a
          href={homeHref}
          className="mt-6 rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors hover:opacity-80"
          style={{
            borderColor: PALETTE.border,
            backgroundColor: PALETTE.card,
            color: PALETTE.goldDark,
            fontFamily: uiFont,
          }}
        >
          {labels.backToSite}
        </a>
      </div>
    );
  }

  const desktopStickyTop =
    (isAdminMode ? 28 : 0) + 56 + (activeSubs.length > 1 ? 44 : 0) + 16;

  const themeVars = {
    backgroundColor: look.pageBg,
    color: PALETTE.ink,
    "--c-accent": look.accent,
    "--c-accent-light": look.accentLight,
    "--c-accent-dark": look.accentDark,
    "--c-accent-soft": look.accentSoft,
    "--c-page": look.pageBg,
    "--c-card": look.cardBg,
    "--c-active": look.style === "botanical" ? "#17110D" : look.accentDark,
  } as CSSProperties;

  return (
    <div className="relative min-h-[100dvh]" style={themeVars}>
      {/* subtle paper grain */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.035]"
        style={{ backgroundImage: NOISE_BG, backgroundSize: "180px 180px" }}
        aria-hidden="true"
      />

      {entered ? (
      <div ref={menuRef} className="relative z-[2]">
        {/* Sticky navigation */}
        <div
          ref={headerRef}
          className="sticky top-0 z-40 border-b backdrop-blur-xl"
          style={{
            borderColor: PALETTE.border,
            backgroundColor: "var(--c-page)",
          }}
        >
          {isAdminMode && (
            <div
              className="flex items-center justify-center gap-3 px-4 py-1.5 text-[11px] font-semibold tracking-wide"
              style={{
                backgroundColor: PALETTE.espresso,
                color: PALETTE.goldLight,
                fontFamily: uiFont,
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full"
                  style={{ backgroundColor: PALETTE.gold }}
                />
                {labels.editActive}
              </span>
              <button
                type="button"
                onClick={handleLockClick}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors"
                style={{
                  backgroundColor: "rgba(217,180,91,0.16)",
                  color: PALETTE.goldLight,
                }}
              >
                <LogOut className="h-3 w-3" />
                {labels.exitEdit}
              </button>
            </div>
          )}

          <div className="mx-auto flex h-12 max-w-7xl items-center gap-3 px-4 sm:h-14 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={handleShowHero}
              title={labels.backToCover}
              aria-label={labels.backToCover}
              className="flex min-w-0 shrink-0 items-center gap-2.5 text-start"
            >
              <MenuLogo src={menu.logo} name={menu.name} size={30} />
              <span className="hidden min-w-0 flex-col leading-tight sm:flex">
                <span
                  className="truncate text-sm"
                  style={{ color: PALETTE.ink, fontFamily: FONT_SERIF }}
                >
                  {menu.name}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="mx-auto flex min-w-0 flex-1 items-center gap-2 rounded-full border px-3.5 py-2 text-start text-xs transition-colors hover:border-[#B58B3A] sm:max-w-md"
              style={{
                borderColor: PALETTE.border,
                backgroundColor: "var(--c-card)",
                color: PALETTE.mutedSoft,
                fontFamily: uiFont,
              }}
            >
              <Search className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--c-accent-dark)" }} />
              <span className="min-w-0 flex-1 truncate">{labels.searchPlaceholder}</span>
              <span
                className="hidden shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold sm:inline-block"
                style={{
                  borderColor: PALETTE.border,
                  color: "var(--c-accent-dark)",
                  fontFamily: uiFont,
                }}
              >
                {labels.search}
              </span>
            </button>

            <div className="hidden shrink-0 items-center gap-1.5 text-[10px] lg:flex">
              <span style={{ color: PALETTE.mutedSoft, fontFamily: uiFont }}>
                {labels.currentSection}
              </span>
              <span
                className="font-bold uppercase tracking-wider"
                style={{ color: "var(--c-accent-dark)", fontFamily: FONT_LATIN }}
              >
                {activeGroup?.labelEn}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLockClick}
              aria-label={isAdminMode ? labels.editActive : labels.edit}
              title={isAdminMode ? labels.editActive : labels.edit}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors hover:opacity-80"
              style={{
                borderColor: isAdminMode ? "var(--c-accent)" : PALETTE.border,
                backgroundColor: isAdminMode ? "rgba(181,139,58,0.12)" : "var(--c-card)",
                color: isAdminMode ? "var(--c-accent-dark)" : PALETTE.muted,
              }}
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile / tablet category thumbnail cards */}
          <div
            className="border-t lg:hidden"
            style={{ borderColor: PALETTE.borderSoft }}
          >
            <div
              ref={chipsRef}
              className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-1.5 sm:px-6"
              style={{ scrollbarWidth: "none" }}
            >
              {groups.map((group) => {
                const active = activeGroup?.labelEn === group.labelEn;
                return (
                  <button
                    key={group.labelEn}
                    ref={(el) => {
                      chipRefs.current[group.labelEn] = el;
                    }}
                    type="button"
                    onClick={() => selectGroup(group.labelEn)}
                    className="flex w-[76px] shrink-0 flex-col items-center gap-0.5 rounded-2xl border px-1 pb-1 pt-1 transition-all duration-200 sm:w-[88px]"
                    style={
                      active
                        ? {
                            borderColor: "var(--c-active)",
                            backgroundColor: "var(--c-card)",
                            color: PALETTE.ink,
                            boxShadow: "0 4px 14px rgba(36,27,20,0.10)",
                          }
                        : {
                            borderColor: PALETTE.border,
                            backgroundColor: "rgba(255,253,248,0.65)",
                            color: PALETTE.muted,
                          }
                    }
                  >
                    <FoodThumb
                      visual={getGroupVisual(group.labelEn)}
                      className="h-8 w-8 sm:h-9 sm:w-9"
                      size="sm"
                    />
                    <span
                      dir="ltr"
                      className="line-clamp-2 flex min-h-[18px] w-full items-center justify-center px-0.5 text-center text-[8px] font-bold uppercase leading-[1.1] tracking-wide sm:text-[9px]"
                      style={{ fontFamily: FONT_LATIN }}
                    >
                      {group.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky subcategory tabs for the active section */}
          {activeGroup && activeSubs.length > 1 && (
            <div
              className="border-t"
              style={{
                borderColor: PALETTE.borderSoft,
                backgroundColor: "var(--c-page)",
              }}
            >
              <div
                className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8"
                style={{ scrollbarWidth: "none" }}
              >
                <button
                  type="button"
                  onClick={() => selectSub("all")}
                  className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide transition-all"
                  style={
                    currentSub === "all"
                      ? {
                          borderColor: "var(--c-active)",
                          backgroundColor: "var(--c-active)",
                          color: PALETTE.ivory,
                          fontFamily: uiFont,
                        }
                      : {
                          borderColor: PALETTE.border,
                          backgroundColor: "var(--c-card)",
                          color: PALETTE.muted,
                          fontFamily: uiFont,
                        }
                  }
                >
                  {labels.all}
                </button>
                {activeSubs.map((sub) => {
                  const active = currentSub === sub;
                  const icon = getCategoryIcon(categories, sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => selectSub(sub)}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide transition-all"
                      style={
                        active
                          ? {
                              borderColor: "var(--c-active)",
                              backgroundColor: "var(--c-active)",
                              color: PALETTE.ivory,
                              fontFamily: FONT_LATIN,
                            }
                          : {
                              borderColor: PALETTE.border,
                              backgroundColor: "var(--c-card)",
                              color: PALETTE.muted,
                              fontFamily: FONT_LATIN,
                            }
                      }
                    >
                      {icon && <span className="text-[11px] leading-none">{icon}</span>}
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar + active section only */}
        <div className="relative z-[2] mx-auto flex w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <aside className="hidden w-60 shrink-0 lg:block">
            <div
              className="sticky overflow-y-auto pb-6 pt-6"
              style={{
                top: desktopStickyTop,
                maxHeight: `calc(100dvh - ${desktopStickyTop + 16}px)`,
                scrollbarWidth: "none",
              }}
            >
              <p
                className="px-3 text-[10px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: PALETTE.muted, fontFamily: uiFont }}
              >
                {labels.sections}
              </p>
              <nav className="mt-3 space-y-1">
                {groups.map((group, index) => {
                  const active = activeGroup?.labelEn === group.labelEn;
                  const count = countGroupDishes(group, dishesByCategory);
                  return (
                    <button
                      key={group.labelEn}
                      type="button"
                      onClick={() => selectGroup(group.labelEn)}
                      className="relative flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-start transition-all hover:shadow-sm"
                      style={
                        active
                          ? {
                              borderColor: "var(--c-active)",
                              backgroundColor: "var(--c-card)",
                              boxShadow: "0 4px 16px rgba(36,27,20,0.08)",
                            }
                          : {
                              borderColor: "transparent",
                              backgroundColor: "transparent",
                            }
                      }
                    >
                      {active && (
                        <span
                          className="absolute inset-y-2 start-0 w-[3px] rounded-full"
                          style={{ backgroundColor: "var(--c-active)" }}
                          aria-hidden="true"
                        />
                      )}
                      <FoodThumb
                        visual={getGroupVisual(group.labelEn)}
                        className="h-9 w-9"
                        size="sm"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className="flex items-center gap-1.5 truncate text-[11px] font-bold uppercase tracking-[0.1em]"
                          style={{
                            color: active ? PALETTE.ink : PALETTE.inkSoft,
                            fontFamily: FONT_LATIN,
                          }}
                        >
                          <span
                            className="text-[9px] italic"
                            style={{
                              color: PALETTE.mutedSoft,
                              fontFamily: FONT_SERIF,
                            }}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {group.labelEn}
                        </span>
                        {group.label && group.label !== group.labelEn && (
                          <span
                            className="block truncate text-[10px]"
                            style={{
                              color: active ? "var(--c-accent-dark)" : PALETTE.muted,
                              fontFamily: FONT_AR,
                            }}
                          >
                            {group.label}
                          </span>
                        )}
                      </span>
                      <span
                        className="shrink-0 text-[10px] font-semibold tabular-nums"
                        style={{
                          color: active ? "var(--c-accent-dark)" : PALETTE.mutedSoft,
                          fontFamily: FONT_LATIN,
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <main className="relative z-[2] min-w-0 flex-1 pb-12 pt-6 sm:pt-8">
            <div className="mx-auto max-w-3xl lg:mx-0 xl:max-w-4xl">
              {activeGroup ? (
                <MenuChapter
                  key={`${activeGroup.labelEn}-${currentSub}`}
                  group={activeGroup}
                  index={Math.max(0, activeGroupIndex)}
                  dishesByCategory={dishesByCategory}
                  categories={categories}
                  activeSub={currentSub}
                  isAr={isAr}
                  labels={labels}
                  isAdminMode={isAdminMode}
                  saving={saving}
                  highlightedDishKey={highlightedDishKey}
                  registerDishRef={registerDishRef}
                  onAddDish={handleAddDish}
                  onEditDish={handleEditDish}
                  onDeleteDish={handleDeleteDish}
                  onRenameCategory={handleRenameCategory}
                  onDeleteCategory={handleDeleteCategory}
                />
              ) : (
                <div
                  className="rounded-2xl border px-6 py-16 text-center"
                  style={{
                    borderColor: PALETTE.border,
                    backgroundColor: "var(--c-card)",
                  }}
                >
                  <p className="text-sm" style={{ color: PALETTE.muted, fontFamily: uiFont }}>
                    {labels.noItems}
                  </p>
                </div>
              )}

              <p
                className="mt-8 text-center text-[11px]"
                style={{ color: PALETTE.mutedSoft, fontFamily: uiFont }}
              >
                {labels.pricesNote}
              </p>
            </div>
          </main>
        </div>

        <FooterBar
          isAr={isAr}
          labels={labels}
          onEditClick={handleLockClick}
          isAdminMode={isAdminMode}
        />
      </div>
      ) : (
        <MenuHero
          menuName={menu.name}
          logo={menu.logo}
          isAr={isAr}
          labels={labels}
          look={look}
          isAdminMode={isAdminMode}
          onExplore={handleEnterMenu}
          onSearch={() => setSearchOpen(true)}
          onEditClick={handleLockClick}
        />
      )}

      {showBackToTop && entered && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={scrollToTop}
          aria-label={labels.backToTop}
          title={labels.backToTop}
          className="fixed bottom-5 end-4 z-40 grid h-10 w-10 place-items-center rounded-full border shadow-lg transition-transform hover:-translate-y-0.5"
          style={{
            borderColor: PALETTE.border,
            backgroundColor: "var(--c-card)",
            color: "var(--c-accent-dark)",
          }}
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}

      {/* Overlays */}
      {searchOpen && (
        <MenuSearchOverlay
          entries={searchEntries}
          groups={groups}
          isAr={isAr}
          labels={labels}
          onClose={() => setSearchOpen(false)}
          onSelectDish={handleSearchSelectDish}
          onSelectGroup={handleSearchSelectGroup}
        />
      )}

      {editTarget && (
        <EditDishSheet
          key={
            editTarget.mode === "edit"
              ? `edit-${editTarget.dish.key}`
              : `create-${editTarget.category}`
          }
          mode={editTarget.mode}
          dish={editTarget.mode === "edit" ? editTarget.dish : undefined}
          defaultCategory={
            editTarget.mode === "create" ? editTarget.category : undefined
          }
          categories={categories}
          isAr={isAr}
          labels={labels}
          onSave={handleEditSave}
          onClose={() => setEditTarget(null)}
        />
      )}

      {showPinModal && (
        <PinModal
          isAr={isAr}
          labels={labels}
          pin={pin}
          onPinChange={(value) => {
            setPin(value);
            setPinError("");
          }}
          error={pinError}
          loading={pinLoading}
          onSubmit={handlePinSubmit}
          onClose={() => {
            if (!pinLoading) {
              setShowPinModal(false);
              setPin("");
              setPinError("");
            }
          }}
        />
      )}

      <ConciergeToast notice={notice} />
    </div>
  );
}
