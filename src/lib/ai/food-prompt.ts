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
  | "sushiRoll"
  | "sushiNigiri"
  | "sushiSashimi"
  | "sushiTemaki"
  | "sushiBowl"
  | "sushiPlatter"
  | "juice"
  | "smoothie"
  | "milkshake"
  | "mojito"
  | "soda"
  | "water"
  | "teaDrink"
  | "coffeeHot"
  | "coffeeIced"
  | "hotDrink"
  | "icedDrink"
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

  // Drinks & flavors
  { keywords: ["قهوة", "قهوه", "كوفي", "coffee"], en: "freshly brewed coffee" },
  { keywords: ["لاتيه", "latte"], en: "creamy latte" },
  { keywords: ["كابتشينو", "cappuccino"], en: "frothy cappuccino" },
  { keywords: ["اسبرسو", "إسبريسو", "espresso"], en: "rich espresso" },
  { keywords: ["موكا", "mocha"], en: "chocolate mocha coffee" },
  { keywords: ["فرابيه", "frappe"], en: "iced blended frappe coffee" },
  { keywords: ["نسكافيه"], en: "instant coffee" },
  { keywords: ["شاي", "tea"], en: "hot tea" },
  { keywords: ["شاي اخضر", "green tea"], en: "green tea" },
  { keywords: ["كركديه", "كركدية"], en: "iced hibiscus karkadeh drink" },
  { keywords: ["عرقسوس"], en: "liquorice drink" },
  { keywords: ["تمر هندي"], en: "tamarind drink" },
  { keywords: ["سوبيا"], en: "creamy sobia drink" },
  { keywords: ["ينسون"], en: "anise tea" },
  { keywords: ["قرفه", "قرفة"], en: "cinnamon drink" },
  { keywords: ["عصير", "juice"], en: "fresh fruit juice" },
  { keywords: ["مانجا", "مانجو", "mango"], en: "fresh mango" },
  { keywords: ["برتقال", "orange"], en: "fresh orange" },
  { keywords: ["ليمون", "lemon"], en: "lemon with mint" },
  { keywords: ["ليموناضه", "lemonade"], en: "fresh lemonade" },
  { keywords: ["نعناع", "mint"], en: "fresh mint" },
  { keywords: ["فراولة", "فراوله", "strawberry"], en: "fresh strawberries" },
  { keywords: ["موز", "banana"], en: "banana" },
  { keywords: ["كيوي", "kiwi"], en: "fresh kiwi" },
  { keywords: ["اناناس", "أناناس", "pineapple"], en: "fresh pineapple" },
  { keywords: ["تفاح", "apple"], en: "fresh apple" },
  { keywords: ["بطيخ", "watermelon"], en: "fresh watermelon" },
  { keywords: ["افوكادو", "أفوكادو", "avocado"], en: "creamy avocado" },
  { keywords: ["توت", "berry", "berries"], en: "mixed berries" },
  { keywords: ["رمان", "pomegranate"], en: "fresh pomegranate" },
  { keywords: ["جوافه", "جوافة", "guava"], en: "fresh guava" },
  { keywords: ["خوخ", "peach"], en: "fresh peach" },
  { keywords: ["مشمش", "apricot"], en: "fresh apricot" },
  { keywords: ["قشطه", "قشطة"], en: "rich cream" },
  { keywords: ["حليب", "milk"], en: "fresh milk" },
  { keywords: ["زبادي", "yogurt"], en: "creamy yogurt" },
  { keywords: ["شوكولاتة", "شوكولاته", "chocolate"], en: "rich chocolate" },
  { keywords: ["فانيليا", "vanilla"], en: "vanilla" },
  { keywords: ["كراميل", "caramel"], en: "caramel" },
  { keywords: ["بندق", "hazelnut"], en: "hazelnut" },
  { keywords: ["مياه", "مياة", "ماء", "water"], en: "chilled mineral water" },
  { keywords: ["مشروب", "غازي", "بيبسي", "كولا", "cola", "soda", "sprite", "سبرايت", "فانتا", "fanta"], en: "chilled soft drink" },
  { keywords: ["ميلك", "شيك", "ميلكشيك", "milkshake"], en: "creamy milkshake" },
  { keywords: ["سموذي", "سموثي", "smoothie"], en: "fruit smoothie" },
  { keywords: ["موهيتو", "mojito"], en: "fresh mojito with mint and lime" },
  { keywords: ["كوكتيل", "cocktail"], en: "mixed fruit cocktail" },
  { keywords: ["ثلج", "ice"], en: "ice cubes" },

  // Sushi & Japanese ingredients
  { keywords: ["سلمون", "salmon"], en: "fresh salmon" },
  { keywords: ["تونة", "تونه", "tuna"], en: "fresh tuna" },
  { keywords: ["كابوريا", "كراب", "crab"], en: "crab meat" },
  { keywords: ["جمبري", "روبيان", "shrimp", "ebi"], en: "cooked shrimp" },
  { keywords: ["كريمي", "cream cheese"], en: "cream cheese" },
  { keywords: ["انقليس", "أنقليس", "eel"], en: "grilled eel" },
  { keywords: ["تمبورا", "tempura"], en: "crispy tempura" },
  { keywords: ["سبايسي", "حار", "spicy"], en: "spicy mayo" },
  { keywords: ["سمسم", "sesame"], en: "toasted sesame seeds" },
  { keywords: ["نوري", "nori", " seaweed"], en: "toasted nori seaweed" },
  { keywords: ["كاليفورنيا", "california"], en: "crab, avocado and cucumber" },
  { keywords: ["فيلادلفيا", "philadelphia"], en: "salmon, cream cheese and cucumber" },
  { keywords: ["دراجون", "dragon"], en: "grilled eel, avocado and cucumber" },
  { keywords: ["رينبو", "rainbow"], en: "assorted fish and avocado" },
  { keywords: ["بركان", "فولكانو", "volcano"], en: "spicy tuna and crispy tempura" },
  { keywords: ["تيرياكي", "teriyaki"], en: "teriyaki sauce" },
  { keywords: ["زنجبيل", "ginger"], en: "pickled ginger" },
  { keywords: ["واسابي", "wasabi"], en: "wasabi" },
  { keywords: ["صويا", "soy"], en: "soy sauce" },
  { keywords: ["ارز ياباني", "sushi rice"], en: "seasoned sushi rice" },
  { keywords: ["بوكي", "poke"], en: "diced fish, avocado and vegetables" },
  { keywords: ["مشروم", "mushroom"], en: "sautéed mushrooms" },
  { keywords: ["فلفل", "pepper"], en: "bell pepper" },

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

  // Sushi (must be checked before the generic "roll" rule)
  const sushiSignal = includesAny(both, [
    "سوشي", "سوشى", "sushi", "ماكي", "ماكى", "مكي", "maki", "نيجيري", "نيجيرى", "nigiri",
    "ساشيمي", "ساشيمى", "sashimi", "تماكي", "تماكى", "temaki", "بوكي", "بوكى", "poke",
    "كاليفورنيا رول", "دراجون رول", "فيلادلفيا رول", "california roll", "dragon roll",
    "philadelphia roll", "rainbow roll",
  ]);
  if (sushiSignal) {
    if (includesAny(both, ["ساشيمي", "ساشيمى", "sashimi"])) return "sushiSashimi";
    if (includesAny(both, ["نيجيري", "نيجيرى", "nigiri"])) return "sushiNigiri";
    if (includesAny(both, ["تماكي", "تماكى", "temaki"])) return "sushiTemaki";
    if (includesAny(both, ["بوكي", "بوكى", "poke", "بول", "bowl"])) return "sushiBowl";
    if (includesAny(both, ["بلاتر", "platter", "طبق سوشي", "مشكل", "كومبو", "combo"])) return "sushiPlatter";
    return "sushiRoll";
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
    includesAny(cat, ["حلويات", "حلو", "dessert", "sweets"]) ||
    includesAny(both, ["وافل", "بان كيك", "بانكيك", "كنافه", "كنافة", "بسبوسه", "قطايف", "تشيز", "براوني", "مهلبيه", "رز بلبن", "كيك"])
  ) {
    return "dessert";
  }

  // Drinks (category or clear drink names)
  const drinkCategory = includesAny(cat, [
    "مشروبات", "مشروب", "عصائر", "عصير", "drinks", "beverages", "juices", "coffee", "قهوة", "قهوه", "hot drinks", "cold drinks",
  ]);
  const drinkName = includesAny(both, [
    "عصير", "juice", "قهوه", "قهوة", "كوفي", "coffee", "لاتيه", "latte", "كابتشينو", "cappuccino",
    "اسبرسو", "إسبريسو", "espresso", "موكا", "mocha", "فرابيه", "frappe", "نسكافيه",
    "شاي", "tea", "كركديه", "عرقسوس", "تمر هندي", "سوبيا", "ينسون", "قرفه", "قرفة",
    "سموذي", "سموثي", "smoothie", "ميلك شيك", "ميلكشيك", "milkshake", "موهيتو", "mojito",
    "كوكتيل", "cocktail", "ليموناضه", "lemonade", "مياه", "مياة", "ماء", "water",
    "مشروب غازي", "غازي", "بيبسي", "كولا", "cola", "soda", "sprite", "سبرايت", "فانتا", "fanta", "صودا",
  ]);
  if (drinkCategory || drinkName) {
    if (includesAny(both, ["مياه", "مياة", "water"]) && !includesAny(both, ["عصير", "juice"])) return "water";
    if (includesAny(both, ["ميلك شيك", "ميلكشيك", "milkshake"])) return "milkshake";
    if (includesAny(both, ["سموذي", "سموثي", "smoothie"])) return "smoothie";
    if (includesAny(both, ["موهيتو", "mojito"])) return "mojito";
    if (includesAny(both, ["مشروب غازي", "غازي", "بيبسي", "كولا", "cola", "soda", "sprite", "سبرايت", "فانتا", "fanta", "صودا"])) return "soda";
    if (
      includesAny(both, ["شاي", "tea", "كركديه", "عرقسوس", "تمر هندي", "سوبيا", "ينسون", "قرفه", "قرفة"]) &&
      !includesAny(both, ["لاتيه", "كابتشينو", "قهوه", "قهوة", "coffee"])
    ) {
      return "teaDrink";
    }
    if (
      includesAny(both, [
        "قهوه", "قهوة", "كوفي", "coffee", "لاتيه", "latte", "كابتشينو", "cappuccino",
        "اسبرسو", "إسبريسو", "espresso", "موكا", "mocha", "فرابيه", "frappe", "نسكافيه",
      ])
    ) {
      return /ايس|آيس|مثلج|iced|فرابيه|frappe/.test(both) ? "coffeeIced" : "coffeeHot";
    }
    if (includesAny(both, ["عصير", "juice"])) return "juice";
    return /ساخن|hot/.test(both) ? "hotDrink" : "icedDrink";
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

const DRINK_FORMS = new Set<FormKind>([
  "juice",
  "smoothie",
  "milkshake",
  "mojito",
  "soda",
  "water",
  "teaDrink",
  "coffeeHot",
  "coffeeIced",
  "hotDrink",
  "icedDrink",
  "drink",
]);

const DRINK_IGNORE_WORDS: Partial<Record<FormKind, Set<string>>> = {
  juice: new Set(["ice", "cubes", "cube", "with"]),
  smoothie: new Set(["ice", "cubes", "smoothie", "with"]),
  milkshake: new Set(["ice", "cubes", "milkshake", "with"]),
  mojito: new Set(["mojito", "ice", "cubes", "crushed", "fresh", "mint", "lime", "leaves", "with", "and"]),
  soda: new Set(["soft", "drink", "carbonated", "water", "ice", "cubes", "chilled", "sparkling", "with", "soda"]),
  water: new Set(["mineral", "water", "chilled", "ice", "cold"]),
  teaDrink: new Set(["hot", "ice", "cubes", "with"]),
  coffeeHot: new Set(["hot", "ice", "cubes", "with"]),
  coffeeIced: new Set(["iced", "ice", "cubes", "cold", "with"]),
};

function stripIgnoredWords(part: string, ignore: Set<string>): string {
  const words = part
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "";
  const kept = words.filter((w) => !ignore.has(w));
  if (kept.length === 0) return "";
  return kept.join(" ");
}

function cleanDrinkFilling(filling: string, form: FormKind, parts: string[]): string {
  if (form === "water") return "";
  const ignore = DRINK_IGNORE_WORDS[form];
  let cleanedParts = parts;
  if (ignore) {
    cleanedParts = [];
    for (const part of parts) {
      const cleaned = stripIgnoredWords(part, ignore);
      if (!cleaned) continue;
      cleanedParts.push(cleaned);
    }
  }

  // Drop generic duplicates like "fresh fruit juice" when a specific flavor exists.
  if (form === "juice" && cleanedParts.length > 1) {
    cleanedParts = cleanedParts.filter((p) => !/^(fresh )?fruit juice$/i.test(p));
  }

  // Remove single generic words already contained in a richer part (e.g. "tea" vs "green tea").
  cleanedParts = cleanedParts.filter((part, idx) => {
    if (part.trim().split(/\s+/).length !== 1) return true;
    const word = part.trim().toLowerCase();
    return !cleanedParts.some((other, j) => j !== idx && other.toLowerCase().includes(word));
  });

  let result = trimFilling(cleanedParts.join(", "));
  if (form === "juice" && result && !/\b(juice|nectar|lemonade)\b/i.test(result)) {
    result = `${result} juice`;
  }
  if (form === "smoothie" && result && !/smoothie/i.test(result)) {
    result = `${result} smoothie`;
  }
  if (form === "milkshake" && result && !/milkshake/i.test(result)) {
    result = `${result} milkshake`;
  }
  if (!result) {
    if (form === "mojito" || form === "soda") return "";
    return filling ? trimFilling(filling.split(",")[0]) : "";
  }
  return result;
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

  const preferDict = DRINK_FORMS.has(form) && dictTerms.length > 0;
  let parts: string[] = [];
  if (!preferDict && fromLlm && /^[\x20-\x7E\u2010-\u203A]+$/.test(fromLlm)) {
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

  if (DRINK_FORMS.has(form)) {
    return cleanDrinkFilling(parts.join(", "), form, parts);
  }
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
    sushiRoll: "fresh salmon, avocado and cucumber",
    sushiNigiri: "fresh salmon",
    sushiSashimi: "fresh salmon and tuna",
    sushiTemaki: "salmon, avocado and cucumber",
    sushiBowl: "diced salmon, avocado and vegetables",
    sushiPlatter: "salmon, tuna and avocado",
    juice: "fresh fruit juice",
    smoothie: "mixed fruit",
    milkshake: "vanilla",
    mojito: "classic",
    soda: "",
    water: "",
    teaDrink: "black tea",
    coffeeHot: "freshly brewed coffee",
    coffeeIced: "coffee with milk",
    hotDrink: "hot beverage",
    icedDrink: "chilled fresh drink",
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
    case "sushiRoll":
      subject = `a sushi maki roll — sliced pieces of sushi roll showing white sushi rice, dark nori seaweed and ${withFilling} filling, arranged on a black slate sushi board with pickled ginger, wasabi and soy sauce (sushi, not pasta and not a rice plate)`;
      break;
    case "sushiNigiri":
      subject = `two pieces of sushi nigiri — slices of ${withFilling} placed over pressed sushi rice, served on a black slate board with pickled ginger and wasabi`;
      break;
    case "sushiSashimi":
      subject = `fresh sashimi slices of ${withFilling}, elegantly arranged on a black slate board with pickled ginger, wasabi and daikon`;
      break;
    case "sushiTemaki":
      subject = `a sushi temaki hand roll — a crisp nori seaweed cone filled with sushi rice and ${withFilling}, served upright on a wooden board`;
      break;
    case "sushiBowl":
      subject = `a colorful sushi poke bowl filled with sushi rice and ${withFilling}, topped with avocado, sesame seeds and soy sauce`;
      break;
    case "sushiPlatter":
      subject = `a large sushi platter with an assortment of maki rolls and nigiri including ${withFilling}, arranged on a wooden sushi board with wasabi and pickled ginger`;
      break;
    case "juice":
      subject = `a tall clear glass of ${withFilling}, with ice cubes and a fruit garnish, on a rustic wooden table`;
      break;
    case "smoothie":
      subject = `a tall clear glass of thick creamy ${withFilling}, topped with fresh fruit, on a wooden table`;
      break;
    case "milkshake":
      subject = `a tall milkshake glass filled with creamy ${withFilling}, topped with whipped cream and sauce drizzle`;
      break;
    case "mojito":
      subject = `a tall glass of ${withFilling} mojito with crushed ice, fresh mint leaves and lime slices`;
      break;
    case "soda":
      subject = `a tall glass of chilled sparkling soda with ice cubes and bubbles${filling ? `, ${filling} flavor` : ""}`;
      break;
    case "water":
      subject = `a chilled clear glass bottle and a glass of mineral water on a wooden table`;
      break;
    case "teaDrink":
      subject = `a glass cup of hot ${withFilling} on a wooden table`;
      break;
    case "coffeeHot":
      subject = `a ceramic coffee cup of hot ${withFilling}, on a saucer with a spoon beside it`;
      break;
    case "coffeeIced":
      subject = `a tall clear glass of iced ${withFilling}, with ice cubes and milk swirls`;
      break;
    case "hotDrink":
      subject = `a warm cup of ${withFilling} on a wooden table`;
      break;
    case "icedDrink":
      subject = `a tall clear glass of chilled ${withFilling} with ice cubes and a fruit garnish`;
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
