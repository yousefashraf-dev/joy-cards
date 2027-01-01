import type { MenuCategory, MenuItem } from "@/lib/cafe-schema";
import { MENU_GROUPS } from "@/lib/menu-groups";

export interface ConciergeGroup {
  label: string;
  labelEn: string;
  emoji: string;
  children: string[];
}

export interface DishVariant {
  item: MenuItem;
  index: number;
  label: string;
}

export interface Dish {
  key: string;
  name: string;
  category: string;
  description: string;
  variants: DishVariant[];
  badge: "spicy" | "bestseller" | null;
  image?: string;
}

export interface DishEntry {
  dish: Dish;
  group: ConciergeGroup;
  haystack: string;
}

const CATEGORY_EN: Record<string, string> = {
  "كريبات فراخ": "Chicken Crepes",
  "كريبات خفيفة": "Light Crepes",
  "كريبات ميكسات": "Mix Crepes",
  "كريبات لحوم": "Meat Crepes",
  "الساندوتشات": "Sandwiches",
  "سوري": "Syrian Rolls",
  "الإضافات": "Add-ons",
  "الحلويات": "Desserts",
  "البيتزا": "Pizza",
  "New Mix": "New Mix",
};

function normalizeName(value: string): string {
  return (value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function normalizeSearch(value: string): string {
  return (value || "")
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

const SEARCH_SYNONYMS: Array<{ ar: string; en: string[] }> = [
  { ar: "مانجو", en: ["mango"] },
  { ar: "فراولة", en: ["strawberry"] },
  { ar: "جوافة", en: ["guava"] },
  { ar: "ليمون", en: ["lemon"] },
  { ar: "بطيخ", en: ["watermelon"] },
  { ar: "موز", en: ["banana"] },
  { ar: "تمر", en: ["dates"] },
  { ar: "بلح", en: ["dates"] },
  { ar: "قهوة", en: ["coffee", "latte", "espresso", "esspresso", "cappuccino", "cappuecino", "mocha", "macchiato", "macchito", "cortado", "americano", "nescafe", "turkish coffee", "frappe", "frappuccino"] },
  { ar: "كوفي", en: ["coffee", "latte", "espresso", "mocha", "frappe"] },
  { ar: "شاي", en: ["tea", "herbs"] },
  { ar: "شوكولاتة", en: ["chocolate", "nutella", "mocha", "brownie", "oreo"] },
  { ar: "شيكولاتة", en: ["chocolate", "nutella", "mocha", "brownie"] },
  { ar: "فانيليا", en: ["vanilla"] },
  { ar: "كراميل", en: ["caramel"] },
  { ar: "بندق", en: ["hazelnut"] },
  { ar: "فستق", en: ["pistachio"] },
  { ar: "نوتيلا", en: ["nutella"] },
  { ar: "لوتس", en: ["lotus"] },
  { ar: "جبنة", en: ["cheese", "mozzarella", "formaggio"] },
  { ar: "جبن", en: ["cheese", "mozzarella"] },
  { ar: "دجاج", en: ["chicken"] },
  { ar: "فراخ", en: ["chicken"] },
  { ar: "لحم", en: ["beef", "steak", "meat"] },
  { ar: "لحوم", en: ["beef", "steak"] },
  { ar: "جمبري", en: ["shrimp", "prawn"] },
  { ar: "شريمب", en: ["shrimp", "prawn"] },
  { ar: "روبيان", en: ["shrimp"] },
  { ar: "سالمون", en: ["salmon"] },
  { ar: "سلمون", en: ["salmon"] },
  { ar: "تونة", en: ["tuna"] },
  { ar: "تونا", en: ["tuna"] },
  { ar: "بطاطس", en: ["fries", "potato"] },
  { ar: "برجر", en: ["burger"] },
  { ar: "بيتزا", en: ["pizza"] },
  { ar: "مكرونة", en: ["pasta", "spaghetti", "penne", "fettuccine"] },
  { ar: "باستا", en: ["pasta"] },
  { ar: "سلطة", en: ["salad"] },
  { ar: "شوربة", en: ["soup"] },
  { ar: "حلويات", en: ["dessert", "cheesecake", "cake", "pancake", "brownie", "cinnabon"] },
  { ar: "حلو", en: ["dessert", "cheesecake", "cake", "pancake"] },
  { ar: "مشروبات", en: ["drinks"] },
  { ar: "عصير", en: ["juice"] },
  { ar: "سموذي", en: ["smoothie"] },
  { ar: "ميلك شيك", en: ["milkshake", "milk shake"] },
  { ar: "ماتشا", en: ["matcha"] },
  { ar: "سوشي", en: ["sushi", "nigiri", "sashimi", "maki", "roll", "uramaki", "temaki"] },
  { ar: "نودلز", en: ["noodles"] },
  { ar: "فاهيتا", en: ["fajita"] },
  { ar: "مقبلات", en: ["appetizer", "fries", "mozzarella", "onion rings", "dumpling", "spring roll"] },
  { ar: "خضار", en: ["vegetables", "salad"] },
  { ar: "أرز", en: ["rice"] },
  { ar: "رز", en: ["rice"] },
];

function expandSearchText(raw: string): string {
  const normalized = normalizeSearch(raw);
  let out = raw;
  for (const syn of SEARCH_SYNONYMS) {
    const arNorm = normalizeSearch(syn.ar);
    const hitAr = normalized.includes(arNorm);
    const hitEn = syn.en.some((word) => normalized.includes(word));
    if (hitAr) out += ` ${syn.en.join(" ")}`;
    if (hitEn) out += ` ${syn.ar}`;
  }
  return out;
}

export function getDishBadge(name: string, description: string): Dish["badge"] {
  const text = `${name} ${description}`.toLowerCase();
  if (text.includes("bestseller") || text.includes("الأكثر مبيع")) return "bestseller";
  if (text.includes("spicy") || text.includes("سبايسي") || text.includes("حار")) return "spicy";
  return null;
}

/**
 * Build the visible parent groups (same grouping rules as the legacy menu),
 * keeping only sections that actually contain items.
 */
export function buildConciergeGroups(
  categories: MenuCategory[],
  items: MenuItem[]
): ConciergeGroup[] {
  const categoriesWithItems = new Set(
    items.map((item) => item.category).filter(Boolean)
  );

  const matched = MENU_GROUPS.filter((group) =>
    group.children.some((child) => categoriesWithItems.has(child))
  );
  const covered = new Set(matched.flatMap((group) => group.children));

  const result: ConciergeGroup[] = matched.map((group) => ({
    label: group.label,
    labelEn: group.labelEn,
    emoji: group.icon || "",
    children: group.children.filter((child) => categoriesWithItems.has(child)),
  }));

  // Keep custom / renamed / newly-added categories visible as their own groups.
  const seen = new Set<string>();
  for (const category of categories) {
    const name = category.name;
    if (!name || !categoriesWithItems.has(name) || covered.has(name) || seen.has(name)) {
      continue;
    }
    seen.add(name);
    result.push({
      label: name,
      labelEn: CATEGORY_EN[name] || name,
      emoji: category.icon || "🍽️",
      children: [name],
    });
  }

  return result;
}

/**
 * Group duplicate items that share the same name inside one category
 * (e.g. 4 Pieces / 8 Pieces, Single / Double) into a single dish with variants.
 */
export function buildDishesByCategory(items: MenuItem[]): Record<string, Dish[]> {
  const byCategory = new Map<string, Map<string, Dish>>();

  items.forEach((item, index) => {
    const category = item.category || "";
    if (!category) return;

    let dishes = byCategory.get(category);
    if (!dishes) {
      dishes = new Map<string, Dish>();
      byCategory.set(category, dishes);
    }

    const name = (item.name || "").trim();
    const key = `${category}::${normalizeName(name)}`;
    const description = (item.description || "").trim();
    const label = (item.size || "").trim();

    const existing = dishes.get(key);
    if (existing) {
      existing.variants.push({ item, index, label });
      if (!existing.description && description) {
        existing.description = description;
      }
      if (!existing.image && item.image) {
        existing.image = item.image;
      }
    } else {
      dishes.set(key, {
        key,
        name: name || "—",
        category,
        description,
        variants: [{ item, index, label }],
        badge: getDishBadge(name, description),
        image: item.image,
      });
    }
  });

  const result: Record<string, Dish[]> = {};
  for (const [category, dishes] of byCategory) {
    result[category] = Array.from(dishes.values());
  }
  return result;
}

export function buildSearchEntries(
  groups: ConciergeGroup[],
  dishesByCategory: Record<string, Dish[]>
): DishEntry[] {
  const entries: DishEntry[] = [];
  for (const group of groups) {
    for (const category of group.children) {
      const dishes = dishesByCategory[category] || [];
      for (const dish of dishes) {
        const sizes = dish.variants.map((v) => v.label).join(" ");
        const raw = `${dish.name} ${dish.description} ${dish.category} ${group.label} ${group.labelEn} ${sizes}`;
        entries.push({
          dish,
          group,
          haystack: normalizeSearch(expandSearchText(raw)),
        });
      }
    }
  }
  return entries;
}

export function searchDishEntries(entries: DishEntry[], query: string): DishEntry[] {
  const normalized = normalizeSearch(query);
  if (!normalized) return [];
  const tokens = normalized.split(" ").filter(Boolean);
  return entries.filter((entry) =>
    tokens.every((token) => entry.haystack.includes(token))
  );
}

export function formatPrice(value: string | undefined): string {
  const price = (value || "").trim();
  if (!price) return "—";
  if (/^\d+\.00$/.test(price)) return price.replace(/\.00$/, "");
  return price;
}

export function getCategoryIcon(
  categories: MenuCategory[],
  categoryName: string
): string {
  return categories.find((c) => c.name === categoryName)?.icon || "";
}

export function countGroupDishes(
  group: ConciergeGroup,
  dishesByCategory: Record<string, Dish[]>
): number {
  return group.children.reduce(
    (total, category) => total + (dishesByCategory[category]?.length || 0),
    0
  );
}
