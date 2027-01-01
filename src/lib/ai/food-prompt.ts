/**
 * Client-safe helpers for building AI food photography prompts.
 */

export interface FoodPromptItem {
  name: string;
  description?: string;
  category?: string;
}

export const FOOD_STYLE_SUFFIX =
  "professional commercial food photography, warm natural window light, rustic dark wooden table, tasteful complementary props like dipping sauce fresh herbs and a drink, blurred cozy restaurant background with soft golden bokeh, 45 degree angle, shallow depth of field, appetizing, photorealistic, high detail, 85mm lens, no text, no watermark, no logos, no hands, no people";

const FOOD_TERMS: [RegExp, string][] = [
  [/كشري|كشرى/, "Egyptian koshari bowl with rice, lentils, pasta, chickpeas, fried onions and tomato sauce"],
  [/حواوش/, "Egyptian hawawshi, crispy baladi flatbread stuffed with spiced minced beef, parsley and onions"],
  [/طاجن|طواجن/, "traditional Egyptian tagine casserole"],
  [/عكاوي|عكاوى/, "slow-cooked tender lamb shank"],
  [/كبدة|كبده/, "spiced sautéed beef liver"],
  [/سجق/, "Egyptian spiced sausage"],
  [/ملوخية|ملوخيه/, "Egyptian molokhia green soup with garlic"],
  [/بامية|باميه/, "okra stew with tomato and garlic"],
  [/فاصوليا|فاصوليه/, "white bean stew in tomato sauce"],
  [/حمام/, "stuffed roasted pigeon"],
  [/عصافير/, "grilled quail birds"],
  [/لسان/, "slow-cooked beef tongue"],
  [/كوارع/, "Egyptian trotters stew"],
  [/رقاق|رقاق/, "Egyptian roqaq crispy flatbread"],
  [/صيادية|صياديه/, "Egyptian sayadieh fish and spiced rice"],
  [/حمص/, "creamy hummus with olive oil"],
  [/بابا غنوج|بابا غنوج|بابا غنوج/, "smoky baba ghanoush dip"],
  [/طحينة|طحينه/, "creamy tahini dip"],
  [/ثومية|ثوميه/, "garlic sauce"],
  [/مخلل/, "pickled vegetables"],
  [/ام علي|أم علي/, "Egyptian om ali dessert with milk and nuts"],
  [/رز بلبن/, "creamy rice pudding"],
  [/مهلبية|مهلبيه/, "muhallabia milk pudding"],
  [/قطايف/, "stuffed qatayef pancakes"],
  [/شكشوكة|شكشوكه/, "shakshuka eggs in tomato sauce"],
  [/حلومي/, "grilled halloumi cheese"],
  [/جبنة رومي|جبنه رومي|رومي/, "aged roumy cheese"],
  [/مشكل/, "mixed platter"],
  [/تشيكن|تشكن|تشيكن/, "chicken"],
  [/شاورما/, "shawarma wrap with garlic sauce and pickles"],
  [/بروست|دجاج مقلي|فرايد تشيكن/, "crispy golden broasted fried chicken pieces"],
  [/زنجر/, "spicy crispy chicken zinger sandwich with lettuce and sauce"],
  [/نوجتس/, "crispy chicken nuggets with dipping sauce"],
  [/كباب/, "char-grilled beef kebab skewers"],
  [/كفتة|كفته/, "Egyptian grilled kofta meat skewers"],
  [/مشويات|مشوي/, "mixed grill platter with grilled meats and vegetables"],
  [/فراخ|دجاج/, "grilled chicken"],
  [/لحم|لحوم|بقري|بيف/, "tender beef"],
  [/سمك|بحري/, "fresh grilled fish"],
  [/جمبري|روبيان|shrimp/i, "grilled shrimp"],
  [/بيتزا/, "fresh baked pizza with melted mozzarella cheese"],
  [/مكرونة|باستا|بستا/, "pasta dish with rich sauce"],
  [/برجر|برغر/, "juicy beef burger in a toasted bun with lettuce tomato and cheese"],
  [/ساندوتش|سندوتش|توست/, "freshly made sandwich"],
  [/كريب/, "stuffed crepe"],
  [/فطير|فطيرة/, "Egyptian feteer, flaky layered pastry"],
  [/فول/, "Egyptian ful medames, fava beans with olive oil"],
  [/طعمي|طعمية|فلافل/, "crispy Egyptian falafel patties with tahini"],
  [/ممبار/, "Egyptian stuffed sausage"],
  [/محشي/, "stuffed vine leaves and vegetables"],
  [/فتة|فته/, "Egyptian fatta with rice, crispy bread and meat"],
  [/ارز|أرز|رز/, "fluffy rice dish"],
  [/بطاطس/, "golden french fries"],
  [/سلطة|سلطه/, "fresh colorful salad"],
  [/شوربة|شوربه|سوب/, "hot soup bowl"],
  [/مشروم/, "mushrooms"],
  [/موتزاريلا|جبنة|جبنه|جبن/, "melted cheese"],
  [/خضار|خضروات/, "fresh vegetables"],
  [/حلواني|حلويات|حلو/, "Oriental dessert"],
  [/كنافة|كنافه/, "Egyptian kunafa dessert with syrup and nuts"],
  [/بسبوسة|بسبوسه/, "basbousa semolina cake with syrup"],
  [/تشيز كيك/, "creamy cheesecake slice"],
  [/براوني/, "chocolate brownie"],
  [/آيس كريم|ايس كريم/, "ice cream scoops"],
  [/وافل/, "waffle with toppings"],
  [/بان كيك|بانكيك/, "pancake stack"],
  [/قهوة|قهوه|كوفي/, "freshly brewed coffee cup"],
  [/لاتيه/, "latte with art"],
  [/كابتشينو/, "cappuccino with foam art"],
  [/اسبرسو|إسبريسو/, "espresso shot"],
  [/شاي/, "hot tea glass"],
  [/عصير/, "fresh fruit juice glass"],
  [/مانجا|مانجو/, "fresh mango juice"],
  [/برتقال/, "fresh orange juice"],
  [/ليمون/, "lemonade with mint"],
  [/نعناع/, "fresh mint"],
  [/فراولة|فراوله/, "fresh strawberries"],
  [/موز/, "banana"],
  [/مياة|مياه|ماء/, "chilled mineral water glass"],
  [/مشروب غازي|بيبسي|كولا/, "soft drink glass with ice"],
  [/ميلك شيك|ميلكشيك/, "creamy milkshake"],
  [/سموذي|سموثي/, "fruit smoothie glass"],
  [/عسل/, "golden honey"],
  [/طماطم/, "fresh tomatoes"],
  [/بصل/, "onions"],
  [/بقدونس|كزبرة|كزبره/, "fresh parsley and coriander"],
  [/ثوم/, "garlic"],
  [/فلفل/, "bell pepper"],
  [/بيض/, "eggs"],
  [/عيش|خبز/, "fresh Egyptian bread"],
  [/متبل|متبلة|صوص|صالصة/, "rich seasoned sauce"],
  [/وجبة|وجبه|عرض|بوكس|ميكس|كومبو/, "generous meal platter"],
];

function normalizeForMatch(value: string): string {
  return (value || "")
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();
}

/** Returns the matched English food descriptions for an item (empty if unknown). */
export function matchFoodTerms(item: FoodPromptItem): string[] {
  // Only the dish name + category — descriptions often mention ingredients of
  // other dishes and can confuse the visual description.
  const text = normalizeForMatch(`${item.name} ${item.category || ""}`);
  const terms: string[] = [];
  for (const [pattern, english] of FOOD_TERMS) {
    if (pattern.test(text) && !terms.includes(english)) {
      terms.push(english);
    }
  }
  return terms;
}

/** Deterministic fallback prompt when the text LLM is unavailable. */
export function buildFallbackFoodPrompt(item: FoodPromptItem): string {
  const terms = matchFoodTerms(item);
  const subject = terms.length > 0 ? terms.slice(0, 3).join(", ") : item.name.trim() || "signature dish";
  const original = item.name.trim();
  const namePart = terms.length > 0 && original ? `${subject} (${original})` : subject;
  return cleanImagePrompt(
    `Professional food photography of ${namePart}, freshly prepared and beautifully plated, ${FOOD_STYLE_SUFFIX}`
  );
}

export function cleanImagePrompt(raw: string): string {
  let text = (raw || "").replace(/\s+/g, " ").trim();
  text = text.replace(/^["'`]+|["'`]+$/g, "").trim();
  if (text.length > 600) text = text.slice(0, 597).trimEnd() + "...";
  return text;
}
