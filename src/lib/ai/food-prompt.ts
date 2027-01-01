/**
 * Client-safe helpers for building accurate AI food photography prompts.
 *
 * The prompt is assembled from two parts:
 *  1) A strict presentation/form template chosen from the dish category & name
 *     (e.g. crepe wrap in paper, sandwich in bread, burger in bun, waffle on plate)
 *     so the model never draws a sandwich as a plate of pasta.
 *  2) An English description of the fillings/toppings (from the text LLM or a
 *     deterministic Arabic food dictionary).
 */

export interface FoodPromptItem {
  name: string;
  description?: string;
  category?: string;
}

export const FOOD_STYLE_SUFFIX =
  "professional commercial food photography, warm natural window light, rustic dark wooden table, tasteful complementary props like dipping sauce fresh herbs and a drink, blurred cozy restaurant background with soft golden bokeh, 45 degree angle, shallow depth of field, appetizing, photorealistic, high detail, 85mm lens, no text, no watermark, no logos, no hands, no people";

type FormKind =
  | "crepe"
  | "crepeDessert"
  | "sandwich"
  | "burger"
  | "hotdog"
  | "roll"
  | "pizza"
  | "waffle"
  | "fries"
  | "sauce"
  | "bowl"
  | "dessert"
  | "drink"
  | "grilled"
  | "pasta"
  | "salad"
  | "soup"
  | "rice"
  | "generic";

export function normalizeArabicText(value: string): string {
  return (value || "")
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

function tokenVariants(text: string): Set<string> {
  const out = new Set<string>();
  const tokens = normalizeArabicText(text)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  for (const token of tokens) {
    out.add(token);
    const afterAl = token.startsWith("ال") && token.length > 3 ? token.slice(2) : null;
    if (afterAl) out.add(afterAl);
    for (const base of [token, afterAl].filter(Boolean) as string[]) {
      if ((base.startsWith("و") || base.startsWith("ف") || base.startsWith("ب") || base.startsWith("ل")) && base.length > 3) {
        out.add(base.slice(1));
      }
      if (base.endsWith("ات") && base.length > 4) out.add(base.slice(0, -2));
      if (base.endsWith("ين") && base.length > 4) out.add(base.slice(0, -2));
      if (base.endsWith("ون") && base.length > 4) out.add(base.slice(0, -2));
      if (base.endsWith("ها") && base.length > 4) out.add(base.slice(0, -2));
      if (base.endsWith("ه") && base.length > 3) out.add(base.slice(0, -1));
    }
  }
  return out;
}

interface FoodTerm {
  keywords: string[];
  en: string;
  /** True when the term describes a serving form (crepe/sandwich…), not a filling. */
  formOnly?: boolean;
}

const FOOD_TERMS: FoodTerm[] = [
  // Main composite dishes
  { keywords: ["حواوشي", "حواوشى"], en: "spiced minced beef hawawshi filling with parsley and onions" },
  { keywords: ["كشري", "كشرى"], en: "rice, lentils, pasta, chickpeas, fried onions and tomato sauce" },
  { keywords: ["شاورما"], en: "shawarma meat with garlic sauce and pickles" },
  { keywords: ["بروست"], en: "crispy golden broasted fried chicken" },
  { keywords: ["زنجر"], en: "spicy crispy chicken zinger strips" },
  { keywords: ["نوجتس", "ناجتس"], en: "crispy chicken nuggets" },
  { keywords: ["كباب"], en: "char-grilled beef kebab" },
  { keywords: ["كفته", "كفتة"], en: "grilled Egyptian kofta" },
  { keywords: ["مشويات", "مشوي"], en: "mixed grilled meats and vegetables" },
  { keywords: ["جمبري", "روبيان", "shrimp"], en: "grilled shrimp" },
  { keywords: ["سمك", "بحري"], en: "fresh grilled fish" },
  { keywords: ["تونة", "تونه"], en: "flaky tuna" },
  { keywords: ["فول"], en: "Egyptian fava beans" },
  { keywords: ["طعمية", "طعميه", "فلافل"], en: "crispy falafel patties" },
  { keywords: ["ممبار"], en: "Egyptian stuffed sausage" },
  { keywords: ["محشي"], en: "stuffed vine leaves and vegetables" },
  { keywords: ["فتة", "فته"], en: "rice, crispy bread and meat" },
  { keywords: ["ملوخية", "ملوخيه"], en: "Egyptian molokhia green soup with garlic" },
  { keywords: ["طاجن", "طواجن"], en: "traditional Egyptian tagine casserole" },
  { keywords: ["عكاوي", "عكاوى"], en: "slow-cooked tender lamb shank" },
  { keywords: ["كبدة", "كبده"], en: "spiced sautéed beef liver" },
  { keywords: ["كوارع"], en: "Egyptian trotters stew" },
  { keywords: ["حمام"], en: "stuffed roasted pigeon" },
  { keywords: ["رقاق"], en: "crispy roqaq flatbread" },
  { keywords: ["صيادية", "صياديه"], en: "fish with spiced rice" },

  // Proteins & fillings
  { keywords: ["بانيه", "بانيه"], en: "crispy breaded chicken cutlet" },
  { keywords: ["كرسبي"], en: "crispy spicy fried chicken strips" },
  { keywords: ["استربس"], en: "crispy chicken strips" },
  { keywords: ["شيش", "طاووق"], en: "grilled shish taouk chicken" },
  { keywords: ["فاهيتا"], en: "sautéed chicken fajita strips with peppers" },
  { keywords: ["كوردن", "بلو"], en: "cordon bleu chicken stuffed with cheese and smoked turkey" },
  { keywords: ["روزبيف", "رستوبيف"], en: "sliced roast beef" },
  { keywords: ["تركي"], en: "smoked turkey slices" },
  { keywords: ["برجر", "برغر"], en: "beef patty", formOnly: true },
  { keywords: ["هوت دوج", "هوتدوج"], en: "grilled hot dog sausage" },
  { keywords: ["سجق"], en: "spiced Egyptian sausage" },
  { keywords: ["بيض"], en: "fried egg" },
  { keywords: ["فراخ", "دجاج"], en: "chicken" },
  { keywords: ["لحم", "لحوم", "بقري", "بيف"], en: "tender beef" },
  { keywords: ["تشيكن", "تشكن"], en: "chicken" },
  { keywords: ["كرانشى", "كرانشي", "كرانش"], en: "crispy crunchy chicken pieces" },
  { keywords: ["ببروني", "بيبروني"], en: "beef pepperoni slices" },

  // Cheeses & vegetables
  { keywords: ["موزاريلا"], en: "melted mozzarella cheese" },
  { keywords: ["كيري"], en: "creamy Kiri cheese" },
  { keywords: ["ريكفورت"], en: "blue Roquefort cheese" },
  { keywords: ["رومي"], en: "aged roumy cheese" },
  { keywords: ["مكس جبن", "ميكس جبن"], en: "mixed melted cheese" },
  { keywords: ["جبنة", "جبنه", "جبن"], en: "melted cheese" },
  { keywords: ["مشروم"], en: "sautéed mushrooms" },
  { keywords: ["خضروات", "خضار"], en: "fresh vegetables" },
  { keywords: ["خيار"], en: "cucumber" },
  { keywords: ["طماطم"], en: "tomatoes" },
  { keywords: ["بصل"], en: "onions" },
  { keywords: ["بقدونس", "كزبرة", "كزبره"], en: "fresh parsley" },
  { keywords: ["ثوم"], en: "garlic" },
  { keywords: ["فلفل"], en: "bell pepper" },
  { keywords: ["زيتون"], en: "olives" },
  { keywords: ["بطاطس", "فرايز"], en: "golden french fries" },
  { keywords: ["مارجريتا", "مارغريتا"], en: "tomato sauce, fresh mozzarella and basil" },
  { keywords: ["نصفين"], en: "half-and-half assorted toppings" },

  // Sauces & toppings
  { keywords: ["رانش"], en: "creamy ranch sauce" },
  { keywords: ["بابريكا"], en: "smoky paprika sauce" },
  { keywords: ["باربيكيو"], en: "barbecue sauce" },
  { keywords: ["مايونيز"], en: "mayonnaise" },
  { keywords: ["فريسكاس"], en: "creamy special frieskis sauce" },
  { keywords: ["صوص", "صوصات"], en: "creamy dipping sauce" },
  { keywords: ["طحينة", "طحينه"], en: "creamy tahini sauce" },
  { keywords: ["ثومية", "ثوميه"], en: "garlic sauce" },
  { keywords: ["عسل"], en: "golden honey" },
  { keywords: ["شوكليت", "شوكولاتة", "شوكولاته"], en: "melted chocolate sauce" },
  { keywords: ["مربى", "مربي"], en: "sweet fruit jam" },
  { keywords: ["لوتس"], en: "Lotus biscoff spread" },
  { keywords: ["نار"], en: "spicy chili" },

  // Desserts
  { keywords: ["كنافة", "كنافه"], en: "Egyptian kunafa with syrup and nuts" },
  { keywords: ["بسبوسة", "بسبوسه"], en: "basbousa semolina cake with syrup" },
  { keywords: ["تشيز", "كيك"], en: "creamy cheesecake" },
  { keywords: ["براوني"], en: "chocolate brownie" },
  { keywords: ["قطايف"], en: "stuffed qatayef pancakes" },
  { keywords: ["مهلبية", "مهلبيه"], en: "muhallabia milk pudding" },
  { keywords: ["رز", "بلبن"], en: "creamy rice pudding" },
  { keywords: ["ام", "علي"], en: "Egyptian om ali with milk and nuts" },
  { keywords: ["شكشوكة", "شكشوكه"], en: "shakshuka eggs in tomato sauce" },
  { keywords: ["حلومي"], en: "grilled halloumi cheese" },

  // Drinks
  { keywords: ["قهوة", "قهوه", "كوفي"], en: "freshly brewed coffee" },
  { keywords: ["لاتيه"], en: "creamy latte" },
  { keywords: ["كابتشينو"], en: "frothy cappuccino" },
  { keywords: ["اسبرسو", "إسبريسو"], en: "rich espresso" },
  { keywords: ["شاي"], en: "hot tea" },
  { keywords: ["عصير"], en: "fresh fruit juice" },
  { keywords: ["مانجا", "مانجو"], en: "fresh mango" },
  { keywords: ["برتقال"], en: "fresh orange" },
  { keywords: ["ليمون"], en: "lemon with mint" },
  { keywords: ["نعناع"], en: "fresh mint" },
  { keywords: ["فراولة", "فراوله"], en: "fresh strawberries" },
  { keywords: ["موز"], en: "banana" },
  { keywords: ["مياه", "مياة", "ماء"], en: "chilled mineral water" },
  { keywords: ["مشروب", "غازي", "بيبسي", "كولا"], en: "chilled soft drink" },
  { keywords: ["ميلك", "شيك", "ميلكشيك"], en: "creamy milkshake" },
  { keywords: ["سموذي", "سموثي"], en: "fruit smoothie" },

  // Carbs & bases
  { keywords: ["ارز", "أرز"], en: "fluffy rice" },
  { keywords: ["مكرونة", "مكرونه", "باستا", "بستا"], en: "pasta with rich sauce" },
  { keywords: ["سلطة", "سلطه"], en: "fresh colorful salad" },
  { keywords: ["شوربة", "شوربه", "سوب"], en: "hot soup" },
  { keywords: ["عيش", "خبز"], en: "fresh Egyptian bread" },

  // Form-only keywords (their presentation is described separately)
  { keywords: ["كريب"], en: "crepe", formOnly: true },
  { keywords: ["ساندوتش", "سندوتش", "توست"], en: "sandwich", formOnly: true },
  { keywords: ["بيتزا"], en: "pizza", formOnly: true },
  { keywords: ["وافل"], en: "waffle", formOnly: true },
  { keywords: ["رول"], en: "roll", formOnly: true },
];

const normalizedTermKeywords: { keywords: string[]; en: string; formOnly?: boolean }[] = FOOD_TERMS.map((term) => ({
  ...term,
  keywords: term.keywords.map((k) => normalizeArabicText(k)),
}));

function textHasKeyword(normalizedTextPadded: string, variants: Set<string>, keyword: string): boolean {
  const kw = normalizeArabicText(keyword);
  if (!kw) return false;
  if (kw.includes(" ")) {
    return normalizedTextPadded.includes(` ${kw} `);
  }
  const kwVariants = tokenVariants(kw);
  for (const v of kwVariants) {
    if (variants.has(v)) return true;
  }
  return false;
}

/** Extract English filling/topping terms from the item name + description. */
export function matchFoodTerms(item: FoodPromptItem): string[] {
  const raw = `${item.name} ${item.description || ""}`;
  const variants = tokenVariants(raw);
  const normalizedPadded = ` ${normalizeArabicText(raw).replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim()} `;
  const terms: string[] = [];
  for (const term of normalizedTermKeywords) {
    if (term.formOnly) continue;
    if (terms.includes(term.en)) continue;
    if (term.keywords.some((kw) => textHasKeyword(normalizedPadded, variants, kw))) {
      terms.push(term.en);
    }
  }
  return terms;
}

function includesAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

export function detectFoodForm(item: FoodPromptItem): FormKind {
  const name = normalizeArabicText(item.name);
  const cat = normalizeArabicText(item.category || "");
  const both = `${name} ${cat}`;

  // Add-ons: sauce cups, cheese bowls, fries packets
  if (
    includesAny(cat, ["اضافات", "اضافه"]) ||
    name.startsWith("اضافه") ||
    name.startsWith("اضافات") ||
    name.startsWith("اي نوع") ||
    name.startsWith("علبه") ||
    name.startsWith("باكيت")
  ) {
    if (name.includes("بطاطس") || name.includes("فرايز")) return "fries";
    if (name.includes("صوص") || name.includes("رانش") || name.includes("هوت")) return "sauce";
    return "bowl";
  }
  if (includesAny(name, ["علبه صوص"])) return "sauce";

  // Waffles / sweet crepes / pancakes
  if (includesAny(both, ["وافل"])) return "waffle";
  if (includesAny(both, ["بان كيك", "بانكيك"])) return "dessert";

  // "New Mix" is Teka's mixed crepe section.
  if (cat.includes("new mix")) return "crepe";

  // Crepes (Teka's signature): always a rolled wrap, never a plate
  if (includesAny(both, ["كريب", "كريبات"])) {
    if (includesAny(cat, ["حلويات", "حلو"]) || includesAny(name, ["شوكليت", "شوكولاته", "عسل", "مربى", "لوتس"])) {
      return "crepeDessert";
    }
    return "crepe";
  }

  // Syrian rolls
  if (includesAny(cat, ["سوري"]) || name.includes("رول")) return "roll";

  // Pizza (before burger so "بيتزا برجر" stays a pizza)
  if (includesAny(both, ["بيتزا", "مارجريتا", "مارجريتا"])) return "pizza";

  // Sandwiches
  if (includesAny(cat, ["ساندوتش", "سندوتش"])) {
    if (name.includes("برجر")) return "burger";
    if (includesAny(name, ["هوت دوج", "هوتدوج"])) return "hotdog";
    return "sandwich";
  }
  if (name.includes("برجر")) return "burger";
  if (includesAny(name, ["هوت دوج", "هوتدوج"])) return "hotdog";
  if (includesAny(both, ["ساندوتش", "سندوتش", "توست"])) return "sandwich";

  // Desserts
  if (
    includesAny(both, ["حلويات", "حلو", "كنافه", "كنافة", "بسبوسه", "قطايف", "تشيز", "براوني", "مهلبيه", "رز بلبن"])
  ) {
    return "dessert";
  }

  // Drinks
  if (includesAny(both, ["عصير", "مشروب", "قهوه", "قهوة", "كوفي", "لاتيه", "كابتشينو", "اسبرسو", "شاي", "سموذي", "ميلك شيك", "مياه", "مياة"])) {
    return "drink";
  }

  // Fries packets
  if (includesAny(name, ["باكيت بطاطس", "بطاطس"])) return "fries";

  // Main plated categories
  if (includesAny(both, ["مكرونة", "مكرونه", "باستا", "بستا"])) return "pasta";
  if (includesAny(both, ["سلطة", "سلطه"])) return "salad";
  if (includesAny(both, ["شوربة", "شوربه", "سوب"])) return "soup";
  if (includesAny(both, ["ارز", "أرز", "رز"])) return "rice";
  if (includesAny(both, ["مشويات", "مشوي", "كباب", "كفته", "كفتة", "فراخ", "دجاج", "سمك", "طاجن", "عكاوي"])) {
    return "grilled";
  }

  return "generic";
}

function trimFilling(value: string): string {
  return (value || "")
    .replace(/^(?:filled with|topped with|with|contains|a|an)\s+/i, "")
    .replace(/[.\s,]+$/g, "")
    .trim();
}

function buildFillingText(item: FoodPromptItem, form: FormKind, extraFilling?: string): string {
  const fromLlm = extraFilling ? trimFilling(extraFilling) : "";
  const dictTerms = matchFoodTerms(item).slice(0, 6);

  // Fillings that come from the dish name for forms whose template already
  // describes the base (e.g. "رول برجر" needs beef patty pieces as filling).
  const rawName = normalizeArabicText(item.name);
  if (rawName.includes("برجر") && form !== "burger" && !dictTerms.includes("seasoned beef burger pieces")) {
    dictTerms.unshift("seasoned beef burger pieces");
  }

  let parts: string[] = [];
  if (fromLlm && /^[\x20-\x7E\u2010-\u203A]+$/.test(fromLlm)) {
    parts = fromLlm.split(/[,;]/).map((p) => p.trim()).filter(Boolean);
  } else {
    parts = dictTerms.join(", ").split(/[,;]/).map((p) => p.trim()).filter(Boolean);
  }

  // Remove redundant/generic bits that clash with the form template.
  parts = parts.filter((part) => {
    const lower = part.toLowerCase();
    if (form === "fries" && lower.includes("french fries")) return false;
    if (form === "burger" && /(beef patty|burger)/i.test(part)) return false;
    if (form === "sauce" && /^(sauce|creamy dipping sauce)$/i.test(part)) return false;
    return true;
  });

  // Deduplicate generic single words already contained in a richer part.
  parts = parts.filter((part, idx) => {
    if (parts.findIndex((p) => p.toLowerCase() === part.toLowerCase()) !== idx) return false;
    if (part.trim().split(/\s+/).length === 1) {
      const word = part.trim().toLowerCase();
      return !parts.some((other, j) => j !== idx && other.toLowerCase().includes(word));
    }
    return true;
  });

  return trimFilling(parts.join(", "));
}

/** Builds the final image prompt with a strict, category-aware presentation. */
export function buildFoodImagePrompt(item: FoodPromptItem, extraFilling?: string): string {
  const form = detectFoodForm(item);
  const filling = buildFillingText(item, form, extraFilling);
  const defaultFilling: Record<FormKind, string> = {
    crepe: "assorted savory crepe fillings",
    crepeDessert: "sweet chocolate and nuts",
    sandwich: "seasoned filling",
    burger: "melted cheese and pickles",
    hotdog: "sausage and toppings",
    roll: "seasoned filling",
    pizza: "cheese and tomato sauce",
    waffle: "sweet sauce",
    fries: "",
    sauce: "rich creamy dipping sauce",
    bowl: "fresh ingredients",
    dessert: "sweet toppings",
    drink: "fresh fruit",
    grilled: "grilled meats and vegetables",
    pasta: "rich sauce",
    salad: "fresh vegetables",
    soup: "vegetables",
    rice: "seasoned rice",
    generic: "freshly prepared ingredients",
  };
  const withFilling = filling || defaultFilling[form];

  let subject = "";
  switch (form) {
    case "crepe":
      subject = `an Egyptian crepe wrap — a thin golden crepe rolled tightly around ${withFilling} and wrapped in paper like a cone, the filling visible at the open top, served upright on a wooden board (a rolled crepe wrap, not a flat plate)`;
      break;
    case "crepeDessert":
      subject = `a sweet Egyptian crepe wrap — a thin golden crepe rolled around ${withFilling} and wrapped in paper, dusted with powdered sugar, filling visible at the top`;
      break;
    case "sandwich":
      subject = `an Egyptian sandwich — fresh soft bread roll filled generously with ${withFilling}, wrapped in paper and cut in half to show the filling, served on a wooden board (a handheld sandwich, not a plated pasta dish)`;
      break;
    case "burger":
      subject = `a juicy beef burger — a toasted burger bun filled with a grilled beef patty${filling ? ` and ${filling}` : ""}, wrapped in paper, served on a wooden board`;
      break;
    case "hotdog":
      subject = `a hot dog — a soft bun filled with a grilled sausage and ${withFilling}, served in a paper tray`;
      break;
    case "roll":
      subject = `a Syrian-style wrap roll — thin shami flatbread rolled around ${withFilling}, wrapped in paper, cut end showing the filling, served upright on a wooden board`;
      break;
    case "pizza":
      subject = /mozzarella/i.test(withFilling)
        ? `a freshly baked round pizza topped with ${withFilling}, sliced into slices on a wooden pizza board`
        : `a freshly baked round pizza topped with melted mozzarella and ${withFilling}, sliced into slices on a wooden pizza board`;
      break;
    case "waffle":
      subject = `a golden Belgian waffle on a round ceramic dessert plate, topped with ${withFilling}`;
      break;
    case "fries":
      subject = `golden crispy french fries in a paper fries box${filling ? `, topped with ${filling}` : ""}`;
      break;
    case "sauce":
      subject = `a small metal dipping sauce cup filled with ${withFilling}`;
      break;
    case "bowl":
      subject = `a small white ceramic bowl filled with ${withFilling}`;
      break;
    case "dessert":
      subject = `a plated Egyptian dessert: ${withFilling}`;
      break;
    case "drink":
      subject = `a refreshing drink served in a tall glass: ${withFilling}`;
      break;
    case "pasta":
      subject = `a bowl of freshly cooked pasta with ${withFilling}`;
      break;
    case "salad":
      subject = `a fresh bowl of salad with ${withFilling}`;
      break;
    case "soup":
      subject = `a warm bowl of soup with ${withFilling}`;
      break;
    case "rice":
      subject = `a plate of fluffy rice with ${withFilling}`;
      break;
    case "grilled":
      subject = `a traditional Egyptian platter with ${withFilling}, served on a ceramic plate`;
      break;
    default:
      subject = `an Egyptian dish of ${withFilling}, freshly prepared and served as a neat portion`;
      break;
  }

  return cleanImagePrompt(`Professional food photography of ${subject}, ${FOOD_STYLE_SUFFIX}`);
}

/** Deterministic fallback prompt when the text LLM is unavailable. */
export function buildFallbackFoodPrompt(item: FoodPromptItem): string {
  return buildFoodImagePrompt(item);
}

export function cleanImagePrompt(raw: string): string {
  let text = (raw || "").replace(/\s+/g, " ").trim();
  text = text.replace(/^["'`]+|["'`]+$/g, "").trim();
  if (text.length > 900) text = text.slice(0, 897).trimEnd() + "...";
  return text;
}
