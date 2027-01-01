"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import type { Dish } from "@/lib/concierge-menu";

/* ------------------------------------------------------------------ */
/*  Color helpers                                                      */
/* ------------------------------------------------------------------ */

const C = {
  chocolate: "#7A4A2E",
  caramel: "#C78745",
  pistachio: "#9FB978",
  strawberry: "#E66B7A",
  blueberry: "#6A5DA8",
  berry: "#8E5A9E",
  mango: "#F2A43A",
  lemon: "#E5CE48",
  guava: "#F0A69C",
  watermelon: "#E45A66",
  banana: "#F2DF8B",
  cream: "#F2E3C8",
  matcha: "#88AE63",
  blue: "#5BA7D8",
  lotus: "#B9773E",
  nutella: "#6D4228",
  salmon: "#F28C5B",
  tuna: "#C94A4E",
  shrimp: "#F6A26B",
  eel: "#7A4B2E",
  octopus: "#A65B7C",
  crab: "#D9534F",
  avocado: "#8BB35C",
  golden: "#E1A449",
  brown: "#8A5A38",
  red: "#CF4F3C",
  green: "#6FA85A",
  white: "#FFFDF8",
  ink: "#3B2A1E",
} as const;

function flavor(name: string): { accent: string; accent2: string } {
  const n = (name || "").toLowerCase();
  if (/blueberry|blue berry|بلو بيري/.test(n)) return { accent: C.blueberry, accent2: C.blue };
  if (/strawberry|فراولة/.test(n)) return { accent: C.strawberry, accent2: "#F7B4BD" };
  if (/mixberry|mix berry|mixberry|berry|توت/.test(n)) return { accent: C.berry, accent2: C.strawberry };
  if (/pistachio|بيستاشيو|فستق/.test(n)) return { accent: C.pistachio, accent2: "#DDE8C2" };
  if (/matcha|ماتشا/.test(n)) return { accent: C.matcha, accent2: "#C7DBA8" };
  if (/lotus|لوتس/.test(n)) return { accent: C.lotus, accent2: "#E8C79A" };
  if (/caramel|كراميل/.test(n)) return { accent: C.caramel, accent2: "#F1D3A2" };
  if (/nutella|نوتيلا/.test(n)) return { accent: C.nutella, accent2: "#B07B52" };
  if (/oreo|اوريو/.test(n)) return { accent: "#4B4038", accent2: "#D8D0C7" };
  if (/snickers|سنيكرز/.test(n)) return { accent: "#8B5A36", accent2: "#E0B878" };
  if (/kitkat|كيتكات/.test(n)) return { accent: "#7B3F2A", accent2: "#E7C08A" };
  if (/kinder|كيندر/.test(n)) return { accent: "#C98F5A", accent2: "#F4E5CF" };
  if (/brownie|براوني/.test(n)) return { accent: "#6B412B", accent2: "#C99A6B" };
  if (/chocolate|choco|شوكولاتة|شيكولاتة/.test(n)) return { accent: C.chocolate, accent2: "#B77A52" };
  if (/mango|مانجو/.test(n)) return { accent: C.mango, accent2: "#F7C36B" };
  if (/passion|باشن/.test(n)) return { accent: "#F2B33D", accent2: "#F6D25B" };
  if (/peach|خوخ/.test(n)) return { accent: "#F4A98A", accent2: "#F8C8A8" };
  if (/lemon|ليمون/.test(n)) {
    if (/mint|نعناع/.test(n)) return { accent: C.lemon, accent2: C.green };
    return { accent: C.lemon, accent2: "#F4E88A" };
  }
  if (/guava|جوافة/.test(n)) return { accent: C.guava, accent2: "#F7C7C1" };
  if (/watermelon|بطيخ/.test(n)) return { accent: C.watermelon, accent2: C.green };
  if (/cantaloup|كنتالوب|كانتلوب/.test(n)) return { accent: "#F3A85B", accent2: "#F8C98C" };
  if (/dates|بلح|تمر/.test(n)) return { accent: "#8A5A36", accent2: "#C99A6B" };
  if (/banana|موز/.test(n)) return { accent: C.banana, accent2: "#F7ECB8" };
  if (/vanilla|فانيليا/.test(n)) return { accent: "#F1DDBA", accent2: "#FBF1DD" };
  if (/blue|بلو/.test(n)) return { accent: C.blue, accent2: "#BFE3F0" };
  if (/pina colada|أناناس|pineapple/.test(n)) return { accent: "#F5E3B0", accent2: "#F2C35B" };
  if (/cheese cake|cheesecake|تشيز/.test(n)) return { accent: C.cream, accent2: "#E3C99B" };
  return { accent: C.caramel, accent2: "#F1D3A2" };
}

function proteinFromName(name: string): string {
  const n = name.toLowerCase();
  if (/شريمب|جمبري|جمبرى|shrimp|prawn/.test(n)) return C.shrimp;
  if (/سالمون|salmon/.test(n)) return C.salmon;
  if (/تونا|تونه|tuna/.test(n)) return C.tuna;
  if (/كراب|crab/.test(n)) return C.crab;
  if (/اخطبوط|أخطبوط|octopus/.test(n)) return C.octopus;
  if (/ايل|إيل|eel|unagi/.test(n)) return C.eel;
  if (/دجاج|فراخ|تشكن|chicken/.test(n)) return C.golden;
  if (/لحم|لحوم|بيف|beef|steak|ستيك/.test(n)) return C.brown;
  return C.salmon;
}

/* ------------------------------------------------------------------ */
/*  Types + public mapping                                             */
/* ------------------------------------------------------------------ */

export type FoodKind =
  | "burger"
  | "pizza"
  | "pasta"
  | "steak"
  | "chickenPlate"
  | "fajita"
  | "friedChicken"
  | "quesadilla"
  | "salad"
  | "soup"
  | "cheeseSticks"
  | "onionRings"
  | "fries"
  | "tenders"
  | "tartar"
  | "dumplings"
  | "springRolls"
  | "tempuraShrimp"
  | "noodleSoup"
  | "nigiri"
  | "sashimi"
  | "maki"
  | "hotRoll"
  | "uramaki"
  | "specialRoll"
  | "dynamiteRoll"
  | "temaki"
  | "comboPlatter"
  | "espresso"
  | "latteCup"
  | "coffeeCup"
  | "turkishCoffee"
  | "teaGlass"
  | "hotChocolate"
  | "sahlab"
  | "mugDrink"
  | "coffeeBag"
  | "milkshake"
  | "frappe"
  | "juice"
  | "smoothie"
  | "cocktail"
  | "fruitBowl"
  | "icedCoffee"
  | "icedMatcha"
  | "boba"
  | "can"
  | "waterBottle"
  | "sauceBowl"
  | "milkGlass"
  | "iceCreamCup"
  | "creamSwirl"
  | "cheesecake"
  | "cinnamonRoll"
  | "chocolateCake"
  | "brownie"
  | "fondue"
  | "pancake"
  | "crepe"
  | "sandwich"
  | "wrap"
  | "waffle"
  | "genericDish";

export interface FoodVisual {
  kind: FoodKind;
  accent?: string;
  accent2?: string;
}

export function getDishVisual(dish: Dish): FoodVisual {
  const name = dish.name || "";
  const n = name.toLowerCase();
  const catRaw = (dish.category || "").trim();
  const cat = catRaw.toUpperCase();
  const f = flavor(name);

  // Generic Egyptian / crepe house categories (e.g. Teka menu)
  if (/كريبات|كريب|crepe/i.test(catRaw) || /كريب|crepe/i.test(n)) {
    const sweet =
      /شوكليت|شوكولات|chocolate|لوتس|lotus|عسل|honey|مربى|jam/.test(n) ||
      /حلويات/.test(catRaw);
    if (sweet) {
      let accent: string = f.accent;
      if (/عسل|honey/.test(n)) accent = "#E9AE3C";
      else if (/مربى|jam/.test(n)) accent = C.strawberry;
      else if (/لوتس|lotus/.test(n)) accent = C.lotus;
      else if (/شوكليت|شوكولات|chocolate/.test(n)) accent = C.chocolate;
      return { kind: "crepe", accent, accent2: "#FBF1DD" };
    }
    let accent: string = C.golden;
    if (/جبن|cheese|رومي|موزاريلا|فريسكاس/.test(n)) accent = "#F0D39A";
    else if (/مشروم|mushroom/.test(n)) accent = "#C9A876";
    else if (/لحوم|لحم|برجر|سجق|كفتة|روزبيف|رستوبيف/.test(n)) accent = C.brown;
    else if (/فراخ|دجاج|بانيه|كرسبي|شيش|شاورما|زنجر|استربس|كوردن|فاهيتا/.test(n)) accent = C.golden;
    return { kind: "crepe", accent, accent2: C.green };
  }
  if (/ساندوتش|sandwich/i.test(catRaw) || /ساندوتش/.test(n)) {
    if (/برجر|burger/.test(n)) return { kind: "burger", accent: C.brown };
    if (/بطاطس|fries/.test(n)) return { kind: "fries", accent: C.golden };
    if (/مكس جبن|جبن|cheese/.test(n)) return { kind: "sandwich", accent: "#F0D39A", accent2: C.green };
    if (/كفتة|سجق|رومي|روزبيف/.test(n)) return { kind: "sandwich", accent: C.brown, accent2: C.green };
    if (/هوت دوج|hot\s*dog/.test(n)) return { kind: "sandwich", accent: "#D97742", accent2: C.golden };
    return { kind: "sandwich", accent: C.golden, accent2: C.green };
  }
  if (/سوري|رول|roll|wrap/i.test(catRaw) || /^رول|رول /.test(n)) {
    let accent: string = C.golden;
    if (/جبن|موزاريلا|cheese/.test(n)) accent = "#F0D39A";
    else if (/برجر|كفتة|سجق|روزبيف/.test(n)) accent = C.brown;
    else if (/هوت دوج|hot\s*dog/.test(n)) accent = "#D97742";
    else if (/شاورما|استربس|بانيه|فراخ|شيش/.test(n)) accent = C.golden;
    else if (/بطاطس/.test(n)) accent = C.golden;
    return { kind: "wrap", accent, accent2: /بطاطس/.test(n) ? "#F2D24C" : C.green };
  }
  if (/إضافات|add-ons/i.test(catRaw)) {
    if (/بطاطس|fries/.test(n)) return { kind: "fries", accent: C.golden };
    if (/صوص|رانش|هوت صوص|sauce|بابريكا/.test(n)) {
      return { kind: "sauceBowl", accent: /هوت/.test(n) ? C.red : "#EAC07A" };
    }
    if (/مشروم|mushroom/.test(n)) return { kind: "sauceBowl", accent: "#B68B68", accent2: C.brown };
    if (/جبن|cheese|موزاريلا/.test(n)) return { kind: "cheeseSticks", accent: C.golden };
    return { kind: "sauceBowl", accent: C.caramel };
  }
  if (/حلويات|dessert|sweet/i.test(catRaw)) {
    if (/كريب|crepe/.test(n)) {
      return {
        kind: "crepe",
        accent: /لوتس|lotus/.test(n) ? C.lotus : C.chocolate,
        accent2: "#FBF1DD",
      };
    }
    let accent: string = f.accent;
    let accent2: string = f.accent2;
    if (/شوكليت|شوكولات|chocolate/.test(n)) {
      accent = C.chocolate;
      accent2 = "#B77A52";
    } else if (/عسل|honey/.test(n)) {
      accent = "#E9AE3C";
      accent2 = "#F6D58F";
    } else if (/مربى|jam/.test(n)) {
      accent = C.strawberry;
      accent2 = "#F7B4BD";
    } else if (/لوتس|lotus/.test(n)) {
      accent = C.lotus;
      accent2 = "#E8C79A";
    } else if (/نصفين|mix/.test(n)) {
      accent = C.chocolate;
      accent2 = C.lotus;
    }
    return { kind: "waffle", accent, accent2 };
  }
  if (/بيتزا|pizza/i.test(catRaw) || /بيتزا|pizza/.test(n)) {
    let accent: string = C.red;
    if (/جمبري|شريمب|shrimp/.test(n)) accent = C.shrimp;
    else if (/سجق|هوت دوج|ببروني|pepperoni/.test(n)) accent = "#B8453C";
    else if (/خضروات|veg/.test(n)) accent = C.green;
    else if (/فراخ|chicken|كرانشى/.test(n)) accent = C.golden;
    else if (/مكس جبن|جبن|cheese|مارجريتا/.test(n)) accent = C.golden;
    return { kind: "pizza", accent };
  }
  if (/new mix/i.test(catRaw)) {
    return { kind: "crepe", accent: C.golden, accent2: C.red };
  }

  switch (cat) {
    case "BURGER":
      return { kind: "burger", accent: n.includes("chicken") ? C.golden : C.brown };
    case "PIZZA":
      return { kind: "pizza", accent: n.includes("chicken") ? C.golden : C.red };
    case "PASTA": {
      const creamy = /alfredo|lemon|mac|white/.test(n);
      const seafood = /seafood|shrimp|negresco/.test(n);
      return {
        kind: "pasta",
        accent: creamy ? "#F1D7A4" : seafood ? "#E9A36C" : "#CE563C",
        accent2: seafood ? C.shrimp : C.green,
      };
    }
    case "BEEF MEAL":
      return { kind: "steak", accent: C.brown };
    case "CHICKEN MEAL":
      return { kind: "chickenPlate", accent: C.golden };
    case "FAJITA":
      return { kind: "fajita", accent: /shrimp|جمبري/.test(n) ? C.shrimp : /steak|لحم/.test(n) ? C.brown : C.golden };
    case "FRIED CHICKEN":
      return { kind: "friedChicken", accent: C.golden };
    case "QUESADILLA":
      return { kind: "quesadilla", accent: /shrimp|جمبري/.test(n) ? C.shrimp : /beef|لحم/.test(n) ? C.brown : C.golden };
    case "SALAD":
      return { kind: "salad", accent: proteinFromName(name), accent2: /greek|يوناني/.test(n) ? "#F5F1E6" : C.avocado };
    case "SOUP":
      return { kind: "soup", accent: /seafood|shrimp|جمبري/.test(n) ? "#E8B07A" : "#E8CF9E", accent2: /shrimp|جمبري/.test(n) ? C.shrimp : C.brown };
    case "TREE APPETIZER":
      if (/mozzarella|موتزاريلا|موتزريلا/.test(n)) return { kind: "cheeseSticks", accent: C.golden };
      if (/onion|بصل/.test(n)) return { kind: "onionRings", accent: C.golden };
      if (/finger/.test(n)) return { kind: "tenders", accent: C.golden };
      if (/tartar|تارتار/.test(n)) return { kind: "tartar", accent: proteinFromName(name) };
      return { kind: "fries", accent: C.golden };
    case "ASIAN APPETIZER":
      if (/دمبلينج|دمبلنج|dumpling|يون بون/.test(n)) return { kind: "dumplings", accent: proteinFromName(name) };
      if (/اسبرنج|spring/.test(n)) return { kind: "springRolls", accent: C.golden };
      if (/سالاد|salad/.test(n)) return { kind: "salad", accent: proteinFromName(name), accent2: C.avocado };
      return { kind: "tempuraShrimp", accent: C.shrimp };
    case "ASIAN SOUP":
      return { kind: "noodleSoup", accent: /تام يام|tom yam/.test(n) ? "#D9603F" : "#D9A55C", accent2: proteinFromName(name) };
    case "NIGIRI":
      return { kind: "nigiri", accent: proteinFromName(name), accent2: C.green };
    case "SASHIMI":
      return { kind: "sashimi", accent: /ميكس|mix/.test(n) ? C.salmon : proteinFromName(name), accent2: /ميكس|mix/.test(n) ? C.tuna : C.green };
    case "HOSOMAKI":
      return { kind: "maki", accent: proteinFromName(name), accent2: C.green };
    case "HOT ROLL":
      return { kind: "hotRoll", accent: /شريمب|جمبري/.test(n) ? C.shrimp : C.red, accent2: C.golden };
    case "ORAMAKI":
      return { kind: "uramaki", accent: proteinFromName(name), accent2: C.avocado };
    case "SPECIAL URA": {
      let accent: string = C.salmon;
      if (/بينك|pink/.test(n)) accent = "#E88BA4";
      else if (/سبايسي|حار|spicy/.test(n)) accent = C.red;
      else if (/شريمب|جمبري/.test(n)) accent = C.shrimp;
      else if (/كرسبي|fried|سمسم|smoke/.test(n)) accent = C.golden;
      else if (/اخطبوط|octopus/.test(n)) accent = C.octopus;
      return { kind: "specialRoll", accent, accent2: /رينبو|rainbow/.test(n) ? C.avocado : C.avocado };
    }
    case "DYNAMITE ROLL":
      return { kind: "dynamiteRoll", accent: /شريمب|جمبري/.test(n) ? C.shrimp : C.salmon, accent2: "#F4A340" };
    case "TEMAKI":
      return { kind: "temaki", accent: proteinFromName(name), accent2: C.green };
    case "COMBO SITION":
      return { kind: "comboPlatter", accent: C.salmon, accent2: C.shrimp };
    case "TREE CLASSICS": {
      if (/matcha|ماتشا/.test(n)) return { kind: "latteCup", accent: C.matcha, accent2: "#F4EBDD" };
      if (/turkish|تركي/.test(n)) return { kind: "turkishCoffee", accent: C.brown };
      if (/esspresso|espresso|macchiato|macchito|cortado/.test(n)) return { kind: "espresso", accent: "#5A3421" };
      if (/latte|cappu|flat white|mocha|hazelnut|caramel|pistachio|cookies|snickers|lotus|spanish|avocado/.test(n)) {
        return { kind: "latteCup", accent: f.accent === C.caramel && /spanish/.test(n) ? "#E7BE8A" : f.accent, accent2: "#F7EFE1" };
      }
      return { kind: "coffeeCup", accent: "#5A3421" };
    }
    case "HOT DRINKS": {
      if (/tea|شاي|herbs|اعشاب|أعشاب/.test(n)) {
        return { kind: "teaGlass", accent: /green/.test(n) ? "#B7A545" : C.caramel, accent2: /green|herbs/.test(n) ? C.green : C.lemon };
      }
      if (/chocolate/.test(n)) return { kind: "hotChocolate", accent: C.chocolate, accent2: f.accent2 };
      if (/sahlab|سحلب/.test(n)) return { kind: "sahlab", accent: "#F7EFE1", accent2: f.accent2 };
      return { kind: "mugDrink", accent: "#C17A3E", accent2: C.red };
    }
    case "TREE SPECIAL COFFEE":
      return { kind: "coffeeBag", accent: /hazelnut/.test(n) ? "#A66A3A" : "#6B432A" };
    case "MILK SHAKE":
      return { kind: "milkshake", accent: f.accent, accent2: f.accent2 };
    case "FRAPPE":
    case "FRAPPUCCINO":
      return { kind: "frappe", accent: f.accent, accent2: f.accent2 };
    case "TREE JUICES":
      return { kind: "juice", accent: f.accent, accent2: f.accent2 };
    case "TREE SMOOTHIES":
      return { kind: "smoothie", accent: f.accent, accent2: f.accent2 };
    case "TREE COCKTAILS": {
      if (/fruit salad/.test(n)) return { kind: "fruitBowl", accent: C.strawberry, accent2: C.mango };
      if (/mojito|موهيتو/.test(n)) return { kind: "cocktail", accent: "#8DC66E", accent2: C.green };
      if (/lemonade|lemon/.test(n)) return { kind: "cocktail", accent: f.accent, accent2: C.lemon };
      if (/yoghurt|yogurt/.test(n)) return { kind: "cocktail", accent: f.accent, accent2: "#F7EFE1" };
      if (/blue/.test(n)) return { kind: "cocktail", accent: C.blue, accent2: C.blueberry };
      if (/passion/.test(n)) return { kind: "cocktail", accent: "#F2B33D", accent2: "#F6D25B" };
      if (/strawberry/.test(n)) return { kind: "cocktail", accent: C.strawberry, accent2: "#F7B4BD" };
      if (/peach/.test(n)) return { kind: "cocktail", accent: "#F4A98A", accent2: "#F8C8A8" };
      if (/hibiscus/.test(n)) return { kind: "cocktail", accent: "#B6374B", accent2: C.red };
      if (/tea/.test(n)) return { kind: "cocktail", accent: f.accent, accent2: C.lemon };
      if (/soda/.test(n)) return { kind: "cocktail", accent: C.blue, accent2: "#BFE3F0" };
      if (/baby love|love/.test(n)) return { kind: "cocktail", accent: "#E88BA4", accent2: "#F7C6D4" };
      if (/tranquilo/.test(n)) return { kind: "cocktail", accent: C.blue, accent2: "#BFE3F0" };
      if (/tripple|triple/.test(n)) return { kind: "cocktail", accent: C.mango, accent2: C.strawberry };
      if (/flex|alexander/.test(n)) return { kind: "cocktail", accent: "#9B6AA8", accent2: C.berry };
      return { kind: "cocktail", accent: f.accent, accent2: f.accent2 };
    }
    case "ICE COFFEE":
      return { kind: "icedCoffee", accent: f.accent, accent2: /white/.test(n) ? "#F7EFE1" : "#F4E6D0" };
    case "ICE MATCHA":
      return { kind: "icedMatcha", accent: C.matcha, accent2: f.accent === C.matcha ? "#F4EBDD" : f.accent };
    case "BOBA":
      if (/mojito/.test(n)) return { kind: "boba", accent: "#8DC66E", accent2: C.green };
      if (/milk shake|milkshake/.test(n)) return { kind: "boba", accent: "#C9A27C", accent2: C.chocolate };
      return { kind: "boba", accent: "#C89A6B", accent2: C.chocolate };
    case "SOFT DRINKS":
      if (/water/.test(n)) return { kind: "waterBottle", accent: C.blue };
      if (/7up/.test(n)) return { kind: "can", accent: "#3B9B57", accent2: "#D8F0D8" };
      if (/diet/.test(n)) return { kind: "can", accent: "#C9D3DC", accent2: C.blue };
      if (/redbull/.test(n)) return { kind: "can", accent: "#C9CED6", accent2: "#D33B3B" };
      return { kind: "can", accent: "#1F5FAD", accent2: "#DCE9F8" };
    case "EXTRAS": {
      if (/milk/.test(n)) return { kind: "milkGlass", accent: "#F7F2E9" };
      if (/ice cream/.test(n)) return { kind: "iceCreamCup", accent: "#F4D6C4", accent2: C.strawberry };
      if (/web cream|cream/.test(n)) return { kind: "creamSwirl", accent: "#FBF4E7" };
      if (/honey/.test(n)) return { kind: "sauceBowl", accent: "#F0B43C" };
      if (/nuts/.test(n)) return { kind: "sauceBowl", accent: "#A97445", accent2: C.brown };
      if (/topping/.test(n)) return { kind: "sauceBowl", accent: C.chocolate };
      return { kind: "sauceBowl", accent: C.caramel };
    }
    case "TREE DESSERT":
      if (/cheese cake|cheesecake/.test(n)) return { kind: "cheesecake", accent: f.accent, accent2: f.accent2 };
      if (/cinnabon/.test(n)) return { kind: "cinnamonRoll", accent: f.accent, accent2: f.accent2 };
      if (/brownie/.test(n)) return { kind: "brownie", accent: C.chocolate, accent2: "#F4E7D2" };
      if (/fundo/.test(n)) return { kind: "fondue", accent: C.chocolate, accent2: C.strawberry };
      return { kind: "chocolateCake", accent: C.chocolate, accent2: "#F4E7D2" };
    case "PANCAKE":
      return { kind: "pancake", accent: f.accent, accent2: f.accent2 };
    default:
      return { kind: "genericDish", accent: C.golden };
  }
}

export function getGroupVisual(groupEn: string): FoodVisual {
  switch ((groupEn || "").trim().toUpperCase()) {
    case "SUSHI":
      return { kind: "nigiri", accent: C.salmon, accent2: C.green };
    case "SALAD":
      return { kind: "salad", accent: C.golden, accent2: C.avocado };
    case "SOUP":
      return { kind: "soup", accent: "#E8CF9E", accent2: C.brown };
    case "TREE APPETIZER":
      return { kind: "cheeseSticks", accent: C.golden };
    case "PIZZA":
      return { kind: "pizza", accent: C.red };
    case "PASTA":
      return { kind: "pasta", accent: "#CE563C", accent2: C.green };
    case "BURGER":
      return { kind: "burger", accent: C.brown };
    case "BEEF MEAL":
      return { kind: "steak", accent: C.brown };
    case "CHICKEN MEAL":
      return { kind: "chickenPlate", accent: C.golden };
    case "FAJITA":
      return { kind: "fajita", accent: C.golden };
    case "FRIED CHICKEN":
      return { kind: "friedChicken", accent: C.golden };
    case "QUESADILLA":
      return { kind: "quesadilla", accent: C.golden };
    case "COLD DRINKS":
      return { kind: "cocktail", accent: C.mango, accent2: C.strawberry };
    case "HOT DRINKS":
      return { kind: "latteCup", accent: C.caramel, accent2: "#F7EFE1" };
    case "DESSERTS":
      return { kind: "cheesecake", accent: C.caramel, accent2: "#F1D3A2" };
    case "CHICKEN CREPES":
      return { kind: "crepe", accent: C.golden, accent2: C.green };
    case "LIGHT CREPES":
      return { kind: "crepe", accent: "#F0D39A", accent2: C.green };
    case "MIX CREPES":
      return { kind: "crepe", accent: C.golden, accent2: C.red };
    case "MEAT CREPES":
      return { kind: "crepe", accent: C.brown, accent2: C.green };
    case "SANDWICHES":
      return { kind: "sandwich", accent: C.golden, accent2: C.green };
    case "SYRIAN ROLLS":
      return { kind: "wrap", accent: C.golden, accent2: C.red };
    case "ADD-ONS":
      return { kind: "fries", accent: C.golden };
    case "NEW MIX":
      return { kind: "crepe", accent: C.red, accent2: C.golden };
    default:
      return { kind: "genericDish", accent: C.golden };
  }
}

/* ------------------------------------------------------------------ */
/*  Reusable SVG bits                                                  */
/* ------------------------------------------------------------------ */

function Shadow({ cy = 84, rx = 28, ry = 5 }: { cy?: number; rx?: number; ry?: number }) {
  return <ellipse cx="50" cy={cy} rx={rx} ry={ry} fill="#3B2A1E" opacity="0.10" />;
}

function Plate({
  cx = 50,
  cy = 58,
  rx = 35,
  ry = 29,
  fill = "#F7F1E6",
}: {
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  fill?: string;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} stroke="#E8DCC9" strokeWidth="1.4" />
      <ellipse cx={cx} cy={cy} rx={rx - 7} ry={ry - 6} fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.75" />
    </g>
  );
}

function Steam({ xs = [42, 50, 58], top = 8, bottom = 26, color = "#C9BBA6" }: { xs?: number[]; top?: number; bottom?: number; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.65">
      {xs.map((x, i) => (
        <path key={i} d={`M${x} ${bottom} C${x - 4} ${bottom - 6} ${x + 4} ${bottom - 11} ${x} ${top}`} />
      ))}
    </g>
  );
}

function Leaf({
  x = 0,
  y = 0,
  rotate = 0,
  scale = 1,
  fill = C.green,
}: {
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
  fill?: string;
}) {
  return (
    <path
      d="M0 0 C5 -8 16 -9 22 -1 C15 7 5 7 0 0 Z"
      fill={fill}
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
    />
  );
}

function Cherry({ x = 50, y = 20 }: { x?: number; y?: number }) {
  return (
    <g>
      <path d={`M${x} ${y} C${x + 2} ${y - 6} ${x + 5} ${y - 8} ${x + 8} ${y - 7}`} fill="none" stroke="#5A6B3A" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={x} cy={y + 1} r="4.2" fill="#D53A45" />
      <circle cx={x - 1.3} cy={y - 0.4} r="1.1" fill="#F58A92" opacity="0.8" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN COURSES                                                       */
/* ------------------------------------------------------------------ */

function Burger({ accent = C.brown }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={28} />
      <rect x="24" y="64" width="52" height="12" rx="6" fill="#E0A45E" stroke="#B8783B" strokeWidth="1.4" />
      <rect x="22" y="56" width="56" height="10" rx="5" fill={accent} stroke="#4F2A18" strokeWidth="1" />
      <path d="M22 54 L78 54 L75 60 L68 56 L62 62 L55 56 L48 62 L41 56 L34 61 L28 56Z" fill="#F4C34E" />
      <path d="M23 50 C26 46 32 48 36 45 C41 42 45 47 50 45 C55 43 58 48 64 46 C69 44 74 47 77 50 C72 53 28 53 23 50Z" fill={C.green} />
      <rect x="26" y="44" width="48" height="6" rx="3" fill="#E4573D" />
      <path d="M23 44 C23 26 36 17 50 17 C64 17 77 26 77 44 Z" fill="#E7AC63" stroke="#B8783B" strokeWidth="1.4" />
      <g fill="#FBEFD3">
        <ellipse cx="38" cy="30" rx="2.4" ry="1.3" transform="rotate(-20 38 30)" />
        <ellipse cx="50" cy="25" rx="2.4" ry="1.3" />
        <ellipse cx="61" cy="31" rx="2.4" ry="1.3" transform="rotate(18 61 31)" />
        <ellipse cx="45" cy="37" rx="2.2" ry="1.2" transform="rotate(8 45 37)" />
        <ellipse cx="57" cy="38" rx="2.2" ry="1.2" transform="rotate(-12 57 38)" />
      </g>
    </>
  );
}

function Pizza({ accent = C.red }: { accent?: string }) {
  const pepperonis = [
    [41, 42],
    [60, 44],
    [48, 58],
    [64, 60],
    [36, 60],
    [52, 31],
  ];
  return (
    <>
      <Shadow cy={83} rx={29} />
      <Plate cy={54} rx={36} ry={33} />
      <circle cx="50" cy="52" r="27" fill="#E8B15A" stroke="#C98A3C" strokeWidth="1.5" />
      <circle cx="50" cy="52" r="22.5" fill="#F4C55C" />
      <circle cx="50" cy="52" r="22.5" fill="none" stroke={accent} strokeWidth="2.4" opacity="0.75" />
      {pepperonis.map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="3.6" fill={accent} />
          <circle cx={cx - 1} cy={cy - 1} r="1" fill="#F08C7C" opacity="0.7" />
        </g>
      ))}
      <Leaf x={52} y={50} rotate={-30} scale={0.55} fill={C.green} />
      <Leaf x={39} y={49} rotate={140} scale={0.45} fill="#5D8F45" />
      <g stroke="#FFF3D2" strokeWidth="1" opacity="0.55">
        <path d="M50 52 L50 29.5" />
        <path d="M50 52 L69 42" />
        <path d="M50 52 L68 65" />
        <path d="M50 52 L32 65" />
        <path d="M50 52 L31 42" />
      </g>
    </>
  );
}

function Pasta({ accent = "#CE563C", accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={62} rx={35} ry={23} />
      <g fill="none" stroke="#E3B14E" strokeWidth="5" strokeLinecap="round">
        <path d="M32 56 C36 42 64 40 66 54 C68 64 46 68 34 60 C26 54 38 45 52 47 C64 48 66 56 54 60 C44 63 36 58 42 52" />
        <path d="M38 52 C46 46 58 46 62 54" stroke="#F2CE79" strokeWidth="2.2" />
      </g>
      <path d="M36 50 C44 40 62 42 66 52 C58 56 44 56 36 50Z" fill={accent} opacity="0.92" />
      <circle cx="52" cy="48" r="3" fill={accent2} />
      <Leaf x={46} y={45} rotate={-24} scale={0.58} fill={C.green} />
      <Leaf x={56} y={54} rotate={130} scale={0.42} fill="#5D8F45" />
      <circle cx="61" cy="50" r="2.4" fill="#E4573D" />
    </>
  );
}

function Steak({ accent = C.brown }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={58} rx={36} ry={28} />
      <path
        d="M24 44 C32 33 62 31 74 41 C84 49 78 65 64 69 C48 73 28 67 22 55 C20 51 21 47 24 44Z"
        fill={accent}
        stroke="#5F2E1D"
        strokeWidth="1.4"
      />
      <path d="M30 46 C40 40 58 40 68 46 C64 54 40 58 30 46Z" fill="#B96F4F" opacity="0.65" />
      <g stroke="#4A2416" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
        <path d="M33 50 L55 39" />
        <path d="M40 57 L65 44" />
        <path d="M50 62 L70 51" />
      </g>
      <path d="M66 38 C64 32 74 29 81 34 C84 37 82 42 78 43" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round" />
      <Leaf x={72} y={34} rotate={-45} scale={0.4} fill={C.green} />
      <circle cx="32" cy="62" r="4" fill="#E4573D" />
      <circle cx="31" cy="61" r="1.2" fill="#F58A7C" opacity="0.8" />
    </>
  );
}

function ChickenPlate({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={29} />
      <Plate cy={59} rx={36} ry={27} />
      <path
        d="M26 49 C28 35 44 28 58 34 C70 39 74 51 67 62 C59 72 39 72 30 62 C26 58 25 53 26 49Z"
        fill={accent}
        stroke="#B8783B"
        strokeWidth="1.4"
      />
      <g stroke="#A8692F" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
        <path d="M36 42 C42 46 42 54 36 60" />
        <path d="M46 37 C52 43 52 54 46 63" />
        <path d="M56 37 C62 43 62 54 56 61" />
      </g>
      <g transform="translate(68 62)">
        <circle r="8.5" fill="#F2D24C" stroke="#D9B62E" strokeWidth="1.2" />
        <circle r="6" fill="#F8E27D" />
        <path d="M0 -6 L0 6 M-6 0 L6 0 M-4 -4 L4 4 M4 -4 L-4 4" stroke="#E6C43C" strokeWidth="0.8" />
      </g>
      <Leaf x={28} y={62} rotate={-30} scale={0.42} fill={C.green} />
    </>
  );
}

function Fajita({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={32} />
      <path d="M70 58 L88 54" stroke="#3A3430" strokeWidth="6" strokeLinecap="round" />
      <circle cx="88" cy="54" r="3.6" fill="#3A3430" />
      <ellipse cx="46" cy="58" rx="33" ry="20" fill="#3B3733" />
      <ellipse cx="46" cy="58" rx="28" ry="16.5" fill="#524B44" />
      <g strokeLinecap="round" strokeWidth="4">
        <path d="M25 58 C31 48 43 46 49 52" stroke="#E4573D" />
        <path d="M34 66 C44 62 56 64 63 55" stroke={C.green} />
        <path d="M29 52 C35 44 42 45 48 43" stroke="#F2C94C" />
        <path d="M46 66 C54 62 60 55 67 58" stroke={accent} />
        <path d="M38 46 C43 48 48 58 44 66" stroke="#F7EFE1" strokeWidth="3" opacity="0.9" />
      </g>
      <g fill="none" stroke="#D8C8B6" strokeWidth="2" strokeLinecap="round" opacity="0.6">
        <path d="M36 34 C33 29 39 25 36 20" />
        <path d="M50 31 C47 26 53 22 50 17" />
        <path d="M62 34 C59 29 65 25 62 20" />
      </g>
    </>
  );
}

function FriedChicken({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={29} />
      <Plate cy={62} rx={35} ry={23} />
      <g>
        <path d="M30 44 C30 33 43 29 50 34 C58 28 70 35 68 47 C67 58 56 63 46 58 C35 63 29 54 30 44Z" fill={accent} stroke="#B8783B" strokeWidth="1.4" />
        <g fill="#F2C16B" opacity="0.8">
          <circle cx="39" cy="42" r="2.2" />
          <circle cx="47" cy="48" r="2.6" />
          <circle cx="56" cy="42" r="2" />
          <circle cx="61" cy="51" r="2.4" />
          <circle cx="36" cy="51" r="1.8" />
        </g>
      </g>
      <g transform="rotate(22 52 58)">
        <path d="M42 54 C42 48 52 45 58 49 C65 54 62 65 52 66 C45 66 41 61 42 54Z" fill="#D9963F" stroke="#AE6E2E" strokeWidth="1.2" />
        <path d="M58 62 L69 66" stroke="#F7EFE1" strokeWidth="4" strokeLinecap="round" />
        <circle cx="70" cy="67" r="2.8" fill="#F7EFE1" />
      </g>
      <circle cx="30" cy="68" r="3.5" fill={C.green} />
      <circle cx="36" cy="70" r="2.5" fill="#5D8F45" />
    </>
  );
}

function Quesadilla({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={61} rx={35} ry={23} />
      <g>
        <path d="M28 54 L56 36 L62 60 Z" fill="#E8B45C" stroke="#C58E3C" strokeWidth="1.3" />
        <path d="M34 58 L62 40 L68 64 Z" fill="#F0C372" stroke="#C58E3C" strokeWidth="1.3" />
        <path d="M40 63 L68 45 L74 69 Z" fill="#F4CE83" stroke="#C58E3C" strokeWidth="1.3" />
        <path d="M44 62 L68 48 L72 66 Z" fill={accent} opacity="0.85" />
        <circle cx="34" cy="50" r="1.2" fill="#B8783B" opacity="0.6" />
        <circle cx="46" cy="55" r="1.1" fill="#B8783B" opacity="0.6" />
        <circle cx="55" cy="62" r="1.2" fill="#B8783B" opacity="0.6" />
      </g>
      <g transform="translate(74 64)">
        <ellipse rx="9" ry="6" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse rx="6" ry="3.8" fill={C.red} />
      </g>
      <g transform="translate(28 67)">
        <circle r="7" fill="#7FB05A" stroke="#5E8C3E" strokeWidth="1.2" />
        <circle r="4.6" fill="#C7E39E" />
      </g>
    </>
  );
}

function Salad({ accent = C.golden, accent2 = C.avocado }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={29} />
      <path d="M20 52 C20 72 80 72 80 52 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <ellipse cx="50" cy="52" rx="30" ry="9" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
      <g>
        <Leaf x={30} y={48} rotate={-35} scale={1.1} fill={C.green} />
        <Leaf x={42} y={44} rotate={-10} scale={1.15} fill="#7FB05A" />
        <Leaf x={55} y={45} rotate={20} scale={1.1} fill="#5D8F45" />
        <Leaf x={66} y={49} rotate={45} scale={0.95} fill={C.green} />
        <Leaf x={37} y={54} rotate={-80} scale={0.8} fill="#8FBE6B" />
        <Leaf x={60} y={54} rotate={85} scale={0.8} fill="#4E8040" />
      </g>
      <g>
        <circle cx="35" cy="48" r="4" fill="#E4573D" />
        <circle cx="34" cy="47" r="1.1" fill="#F58A7C" opacity="0.8" />
        <circle cx="53" cy="56" r="3.8" fill="#E4573D" />
        <circle cx="52" cy="55" r="1" fill="#F58A7C" opacity="0.8" />
        <circle cx="68" cy="53" r="3.4" fill="#E4573D" />
      </g>
      <g>
        <circle cx="45" cy="58" r="3.6" fill="#D6E9B8" stroke="#8BB35C" strokeWidth="1.2" />
        <circle cx="29" cy="57" r="3.2" fill="#D6E9B8" stroke="#8BB35C" strokeWidth="1.2" />
        <circle cx="60" cy="50" r="3.2" fill="#F7F1E6" stroke="#E3D5BF" strokeWidth="1.1" />
      </g>
      <path d="M40 51 C44 48 48 50 50 54 C52 48 57 46 62 49" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="55" cy="51" r="3.4" fill={accent2} opacity="0.85" />
    </>
  );
}

function Soup({ accent = "#E8CF9E", accent2 = C.brown }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={30} />
      <Steam xs={[42, 50, 58]} top={10} bottom={28} />
      <path d="M20 48 C20 72 80 72 80 48 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <ellipse cx="50" cy="48" rx="30" ry="10" fill={accent} stroke="#D7C6AC" strokeWidth="1.4" />
      <path d="M36 48 C42 42 56 42 62 48 C56 52 44 52 36 48Z" fill="#FFF7EA" opacity="0.75" />
      <g>
        <ellipse cx="57" cy="46" rx="4.4" ry="3" fill={accent2} opacity="0.85" transform="rotate(-15 57 46)" />
        <circle cx="38" cy="48" r="2.6" fill={accent2} opacity="0.7" />
        <Leaf x={46} y={43} rotate={-20} scale={0.38} fill={C.green} />
      </g>
      <g transform="rotate(-25 68 43)">
        <rect x="66" y="26" width="4" height="20" rx="2" fill="#D8C8B6" />
        <ellipse cx="68" cy="46" rx="4" ry="5" fill="#EAE0D2" stroke="#CFC0AB" strokeWidth="1" />
      </g>
    </>
  );
}

function CheeseSticks({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={62} rx={35} ry={22} />
      <g strokeLinecap="round">
        <rect x="26" y="38" width="10" height="28" rx="5" fill={accent} stroke="#B8783B" strokeWidth="1.2" transform="rotate(-18 31 52)" />
        <rect x="44" y="34" width="10" height="30" rx="5" fill={accent} stroke="#B8783B" strokeWidth="1.2" transform="rotate(-2 49 49)" />
        <rect x="61" y="39" width="10" height="27" rx="5" fill={accent} stroke="#B8783B" strokeWidth="1.2" transform="rotate(17 66 52)" />
        <path d="M36 55 C40 50 46 50 50 55" fill="none" stroke="#F5D26A" strokeWidth="2.5" />
      </g>
      <g transform="translate(50 68)">
        <ellipse rx="12" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse rx="8" ry="4.4" fill={C.red} />
      </g>
      <circle cx="30" cy="50" r="2.4" fill="#F2C94C" opacity="0.8" />
      <Leaf x={68} y={44} rotate={-35} scale={0.36} fill={C.green} />
    </>
  );
}

function OnionRings({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={63} rx={35} ry={22} />
      {[
        [40, 47, 14],
        [58, 49, 13],
        [49, 57, 15],
        [35, 59, 12],
        [63, 60, 12],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={accent} strokeWidth="6.5" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#B8783B" strokeWidth="1.2" opacity="0.5" />
          <circle cx={cx} cy={cy} r={r - 3.2} fill="none" stroke="#F5D486" strokeWidth="1.4" opacity="0.85" />
        </g>
      ))}
      <g transform="translate(72 68)">
        <ellipse rx="8.5" ry="5.5" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse rx="5.4" ry="3.4" fill="#E0A54A" />
      </g>
    </>
  );
}

function Fries({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={27} />
      <g>
        {[
          [35, 32, -12],
          [42, 27, -4],
          [50, 25, 2],
          [58, 28, 9],
          [65, 33, 15],
          [46, 30, -7],
          [55, 31, 8],
        ].map(([x, y, rot], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="7"
            height="30"
            rx="3.5"
            fill={i % 2 ? "#F2C15D" : accent}
            stroke="#C58E3C"
            strokeWidth="1"
            transform={`rotate(${rot} ${x + 3.5} ${y + 15})`}
          />
        ))}
      </g>
      <path d="M31 54 L69 54 L64 80 L36 80 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M42 54 C46 63 54 63 58 54" fill="none" stroke="#E4573D" strokeWidth="3" opacity="0.8" />
      <path d="M38 62 C46 68 56 68 62 61" fill="none" stroke="#F4C34E" strokeWidth="2.4" opacity="0.9" />
      <circle cx="50" cy="70" r="3.4" fill="#E4573D" opacity="0.8" />
    </>
  );
}

function Tenders({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={62} rx={35} ry={22} />
      <g strokeLinecap="round">
        <path d="M27 45 C33 39 45 42 46 52 C47 62 35 67 29 60 C25 55 24 49 27 45Z" fill={accent} stroke="#B8783B" strokeWidth="1.3" />
        <path d="M44 42 C52 37 63 41 63 51 C63 61 50 66 44 59 C40 54 40 46 44 42Z" fill="#E6AD57" stroke="#B8783B" strokeWidth="1.3" />
        <path d="M56 50 C63 46 74 51 73 59 C72 67 60 69 55 63 C52 58 53 53 56 50Z" fill={accent} stroke="#B8783B" strokeWidth="1.3" />
      </g>
      <g transform="translate(72 70)">
        <ellipse rx="8" ry="5.2" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse rx="5" ry="3" fill="#E0A54A" />
      </g>
    </>
  );
}

function Tartar({ accent = C.salmon }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={29} />
      <Plate cy={62} rx={35} ry={22} />
      <rect x="36" y="43" width="28" height="14" rx="6" fill={C.avocado} opacity="0.85" />
      <rect x="35" y="34" width="30" height="14" rx="6" fill={accent} stroke="#B85A3C" strokeWidth="1" />
      <g fill="#FFF7EA" opacity="0.6">
        <circle cx="43" cy="39" r="1.4" />
        <circle cx="51" cy="36" r="1.2" />
        <circle cx="58" cy="41" r="1.4" />
      </g>
      <Leaf x={49} y={32} rotate={-70} scale={0.42} fill={C.green} />
      <g fill="#E8B15A">
        <path d="M30 58 L38 54 L36 62 Z" />
        <path d="M66 54 L74 58 L68 62 Z" />
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  ASIAN                                                              */
/* ------------------------------------------------------------------ */

function Dumplings({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={63} rx={35} ry={22} />
      <g>
        {[
          [36, 52, -8],
          [51, 48, 0],
          [65, 53, 8],
        ].map(([x, y, rot], i) => (
          <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
            <path d={`M${x - 12} ${y + 5} C${x - 12} ${y - 8} ${x + 12} ${y - 8} ${x + 12} ${y + 5} C${x + 7} ${y + 9} ${x - 7} ${y + 9} ${x - 12} ${y + 5}Z`} fill="#F6E7C8" stroke="#D9BE8C" strokeWidth="1.3" />
            <path d={`M${x - 7} ${y - 2} C${x - 5} ${y - 6} ${x - 3} ${y - 3} ${x - 1} ${y - 6} C${x + 2} ${y - 3} ${x + 4} ${y - 6} ${x + 7} ${y - 2}`} fill="none" stroke="#D9BE8C" strokeWidth="1.2" />
            <circle cx={x} cy={y + 3} r="2" fill={accent} opacity="0.5" />
          </g>
        ))}
      </g>
      <g transform="translate(74 65)">
        <ellipse rx="9" ry="6" fill="#4B3A2D" />
        <ellipse rx="6" ry="3.6" fill="#2E2118" />
      </g>
      <path d="M24 40 L44 52 M28 35 L48 47" stroke="#B8875A" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

function SpringRolls({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={63} rx={35} ry={22} />
      <g>
        <rect x="28" y="46" width="42" height="12" rx="6" fill={accent} stroke="#B8783B" strokeWidth="1.4" transform="rotate(-12 49 52)" />
        <rect x="32" y="55" width="42" height="12" rx="6" fill="#E8B45C" stroke="#B8783B" strokeWidth="1.4" transform="rotate(4 53 61)" />
        <rect x="36" y="42" width="34" height="11" rx="5.5" fill="#F2C66F" stroke="#B8783B" strokeWidth="1.4" transform="rotate(22 53 47)" />
        <g stroke="#C58E3C" strokeWidth="1" opacity="0.6">
          <path d="M36 48 L42 54 M44 46 L50 52 M52 45 L58 51" />
        </g>
      </g>
      <g transform="translate(72 68)">
        <ellipse rx="8" ry="5" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse rx="5" ry="3" fill="#B07B3E" />
      </g>
      <Leaf x={28} y={66} rotate={-20} scale={0.6} fill={C.green} />
    </>
  );
}

function TempuraShrimp({ accent = C.shrimp }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={63} rx={35} ry={22} />
      {[
        [38, 50, -18],
        [50, 46, 0],
        [62, 50, 18],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
          <path d={`M${x - 6} ${y + 10} C${x - 8} ${y - 2} ${x - 2} ${y - 10} ${x + 4} ${y - 16} C${x + 8} ${y - 10} ${x + 10} ${y - 2} ${x + 8} ${y + 10} C${x + 2} ${y + 16} ${x - 2} ${y + 16} ${x - 6} ${y + 10}Z`} fill={accent} stroke="#C9704A" strokeWidth="1.2" />
          <path d={`M${x - 3} ${y + 6} C${x - 4} ${y - 1} ${x} ${y - 7} ${x + 4} ${y - 12} C${x + 7} ${y - 7} ${x + 8} ${y - 1} ${x + 6} ${y + 6}Z`} fill="#F6CE7B" stroke="#C99A45" strokeWidth="1.1" />
          <path d={`M${x + 4} ${y - 16} L${x + 8} ${y - 22}`} stroke="#C9704A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
      <g transform="translate(76 65)">
        <ellipse rx="8" ry="5" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse rx="5" ry="3" fill="#DFA44C" />
      </g>
      <g transform="translate(26 64)">
        <circle r="7" fill="#F2D24C" stroke="#D9B62E" strokeWidth="1.2" />
        <circle r="4.6" fill="#F8E27D" />
      </g>
    </>
  );
}

function NoodleSoup({ accent = "#D9603F", accent2 = C.shrimp }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={30} />
      <Steam xs={[40, 50, 60]} top={8} bottom={25} />
      <path d="M18 48 C18 74 82 74 82 48 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <ellipse cx="50" cy="48" rx="32" ry="11" fill={accent} stroke="#D7C6AC" strokeWidth="1.4" />
      <g fill="none" stroke="#F6E3A8" strokeWidth="2.8" strokeLinecap="round">
        <path d="M32 48 C38 43 44 53 50 48 C56 43 62 53 68 48" />
        <path d="M36 53 C42 48 48 57 54 52 C60 47 64 54 68 51" />
      </g>
      <g>
        <ellipse cx="58" cy="45" rx="6" ry="4.4" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1" />
        <ellipse cx="59" cy="45" rx="2.8" ry="2.2" fill="#F2C94C" />
        <ellipse cx="38" cy="51" rx="5" ry="3.4" fill={accent2} transform="rotate(-15 38 51)" />
        <Leaf x={48} y={43} rotate={-15} scale={0.42} fill={C.green} />
      </g>
      <path d="M70 36 L88 20 M75 42 L93 26" stroke="#8A5A36" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  SUSHI                                                              */
/* ------------------------------------------------------------------ */

function Nigiri({ accent = C.salmon, accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={28} />
      <Plate cy={62} rx={34} ry={22} />
      {[
        [38, 51],
        [62, 55],
      ].map(([x, y], i) => (
        <g key={i} transform={`rotate(${i === 0 ? -8 : 8} ${x} ${y})`}>
          <rect x={x - 12} y={y - 2} width="24" height="13" rx="6.5" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.2" />
          <path d={`M${x - 13} ${y + 1} C${x - 11} ${y - 8} ${x + 11} ${y - 8} ${x + 13} ${y + 1} C${x + 14} ${y + 5} ${x - 14} ${y + 5} ${x - 13} ${y + 1}Z`} fill={accent} stroke="#B85A3C" strokeWidth="1" />
          <rect x={x - 3} y={y - 3} width="6" height="15" rx="1.5" fill="#2E3B2C" />
          <path d={`M${x - 8} ${y - 2} C${x - 4} ${y - 5} ${x + 4} ${y - 5} ${x + 8} ${y - 2}`} fill="none" stroke="#FFF" strokeWidth="1" opacity="0.35" />
        </g>
      ))}
      <circle cx="74" cy="60" r="3.4" fill={accent2} />
      <circle cx="27" cy="59" r="3" fill="#E9A6B4" />
    </>
  );
}

function Sashimi({ accent = C.salmon, accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={29} />
      <Plate cy={60} rx={36} ry={25} />
      <g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${28 + i * 11} ${52 - (i % 2) * 5}) rotate(${-18 + i * 9})`}>
            <rect x="0" y="0" width="22" height="11" rx="5.5" fill={i % 2 && accent2 ? accent2 : accent} stroke="#B85A3C" strokeWidth="1" />
            <path d="M4 4 C9 2 14 2 18 4" fill="none" stroke="#FFF" strokeWidth="1.1" opacity="0.35" />
          </g>
        ))}
      </g>
      <Leaf x={62} y={57} rotate={-35} scale={0.62} fill={C.green} />
      <g transform="translate(32 68)">
        <circle r="6" fill="#F2D24C" stroke="#D9B62E" strokeWidth="1.1" />
      </g>
      <path d="M68 66 C74 63 80 65 82 70" fill="none" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
    </>
  );
}

function RollSlices({
  accent = C.salmon,
  accent2 = C.avocado,
  variant = "maki",
}: {
  accent?: string;
  accent2?: string;
  variant?: "maki" | "uramaki" | "hot" | "special" | "dynamite";
}) {
  const positions: [number, number][] = [
    [34, 49],
    [50, 44],
    [66, 50],
    [42, 62],
    [58, 62],
  ];
  return (
    <>
      <Shadow cy={82} rx={30} />
      <Plate cy={57} rx={36} ry={28} />
      {positions.map(([cx, cy], i) => {
        const outer = variant === "maki" ? "#2E3B2C" : "#FFFDF8";
        const inner = variant === "maki" ? "#FFFDF8" : accent;
        return (
          <g key={i}>
            {/* outer ring */}
            <circle cx={cx} cy={cy} r="10.5" fill={outer} stroke={variant === "maki" ? "#1F2B1E" : "#E3D5BF"} strokeWidth="1.2" />
            {variant === "maki" ? (
              <>
                <circle cx={cx} cy={cy} r="7.2" fill={inner} />
                <circle cx={cx} cy={cy} r="3.8" fill={accent} />
              </>
            ) : (
              <>
                <circle cx={cx} cy={cy} r="6.8" fill={accent} opacity="0.9" />
                <circle cx={cx} cy={cy} r="3" fill={accent2} />
                {variant === "uramaki" && (
                  <g fill="#5A4632" opacity="0.65">
                    <circle cx={cx - 8} cy={cy - 2} r="0.9" />
                    <circle cx={cx + 7} cy={cy + 3} r="0.9" />
                    <circle cx={cx} cy={cy - 8.4} r="0.9" />
                  </g>
                )}
                {variant === "special" && (
                  <>
                    <path d={`M${cx - 8} ${cy - 2} C${cx - 4} ${cy - 6} ${cx + 4} ${cy - 6} ${cx + 8} ${cy - 2}`} fill="none" stroke={accent2} strokeWidth="2" strokeLinecap="round" />
                    <circle cx={cx} cy={cy} r="1.8" fill="#F4A340" />
                  </>
                )}
                {variant === "hot" && (
                  <>
                    <circle cx={cx} cy={cy} r="4.5" fill={accent} />
                    <path d={`M${cx - 6} ${cy + 2} C${cx - 2} ${cy + 5} ${cx + 3} ${cy + 5} ${cx + 6} ${cy + 1}`} fill="none" stroke="#F4A340" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx={cx + 4} cy={cy - 4} r="1.2" fill="#F4C34E" />
                  </>
                )}
                {variant === "dynamite" && (
                  <>
                    <circle cx={cx} cy={cy} r="4.2" fill={accent} />
                    <path d={`M${cx - 7} ${cy - 3} C${cx - 2} ${cy - 7} ${cx + 2} ${cy + 1} ${cx + 7} ${cy - 4}`} fill="none" stroke={accent2} strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx={cx} cy={cy + 2} r="1.6" fill="#F4A340" />
                  </>
                )}
              </>
            )}
          </g>
        );
      })}
      {variant === "hot" && (
        <g transform="translate(73 34)">
          <path d="M0 8 C-5 3 0 -1 2 -6 C5 -1 7 3 3 8 C2 9 1 9 0 8Z" fill="#E4603C" />
          <path d="M1 6 C-1 3 1 1 2 -2 C3 1 4 3 2 6Z" fill="#F4C34E" />
        </g>
      )}
      {variant === "dynamite" && (
        <g>
          <ellipse cx="73" cy="68" rx="9" ry="5.5" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.2" />
          <ellipse cx="73" cy="68" rx="6" ry="3.4" fill={accent2} />
        </g>
      )}
    </>
  );
}

function Temaki({ accent = C.salmon, accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={28} />
      <Plate cy={63} rx={34} ry={22} />
      {[
        [37, 50, -8],
        [60, 54, 10],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
          <path d={`M${x - 14} ${y + 12} L${x} ${y - 18} L${x + 14} ${y + 12} Z`} fill="#2E3B2C" stroke="#1F2B1E" strokeWidth="1.2" />
          <path d={`M${x - 11} ${y + 10} L${x} ${y - 15} L${x + 11} ${y + 10} Z`} fill="#FFFDF8" opacity="0.92" />
          <path d={`M${x - 8} ${y + 5} L${x} ${y - 11} L${x + 8} ${y + 5} Z`} fill={accent} />
          <circle cx={x} cy={y - 4} r="3.2" fill={accent2} />
          <circle cx={x - 4} cy={y} r="1.8" fill="#F4A340" />
        </g>
      ))}
      <circle cx="73" cy="68" r="3" fill={accent2} />
    </>
  );
}

function ComboPlatter({ accent = C.salmon, accent2 = C.shrimp }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={32} />
      <Plate cy={57} rx={38} ry={29} />
      {/* maki slices */}
      {[
        [32, 52],
        [40, 65],
      ].map(([cx, cy], i) => (
        <g key={`m-${i}`}>
          <circle cx={cx} cy={cy} r="8.5" fill="#2E3B2C" />
          <circle cx={cx} cy={cy} r="5.8" fill="#FFFDF8" />
          <circle cx={cx} cy={cy} r="3" fill={i === 0 ? accent : C.tuna} />
        </g>
      ))}
      {/* nigiri */}
      <g transform="translate(57 46) rotate(-8)">
        <rect x="-12" y="-2" width="24" height="12" rx="6" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1" />
        <path d="M-13 0 C-10 -8 10 -8 13 0 C14 4 -14 4 -13 0Z" fill={accent} />
      </g>
      {/* uramaki */}
      {[
        [64, 62],
      ].map(([cx, cy], i) => (
        <g key={`u-${i}`}>
          <circle cx={cx} cy={cy} r="10" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.1" />
          <circle cx={cx} cy={cy} r="6.4" fill={accent2} opacity="0.85" />
          <circle cx={cx} cy={cy} r="3" fill={C.avocado} />
          <circle cx={cx + 6} cy={cy - 5} r="1" fill="#5A4632" opacity="0.6" />
        </g>
      ))}
      <Leaf x={46} y={55} rotate={-35} scale={0.45} fill={C.green} />
      <circle cx="77" cy="53" r="3" fill={C.green} />
      <circle cx="26" cy="63" r="2.6" fill="#E9A6B4" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  DRINKS                                                             */
/* ------------------------------------------------------------------ */

function Straw({ x1, y1, x2, y2, color = "#D9B45B" }: { x1: number; y1: number; x2: number; y2: number; color?: string }) {
  return (
    <g>
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={color} strokeWidth="3.6" strokeLinecap="round" />
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#FFFDF8" strokeWidth="1" strokeLinecap="round" opacity="0.45" />
    </g>
  );
}

function Milkshake({ accent = C.strawberry, accent2 = "#F7B4BD" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <Straw x1={58} y1={14} x2={48} y2={50} color={accent2} />
      {/* glass */}
      <path d="M32 36 C30 62 36 82 50 82 C64 82 70 62 68 36 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M34.5 42 C33 62 38 78 50 79 C62 78 67 62 65.5 42 Z" fill={accent} opacity="0.94" />
      <path d="M36 46 C35 61 39 72 46 76" fill="none" stroke="#FFF" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
      {/* whipped cream */}
      <path d="M32 36 C30 29 37 26 42 28 C44 21 56 21 58 28 C64 26 70 30 68 36 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M39 32 C43 29 57 29 61 32" fill="none" stroke="#F1E6D4" strokeWidth="1.6" />
      <Cherry x={50} y={22} />
      <circle cx="38" cy="52" r="1.4" fill="#FFF" opacity="0.5" />
      <circle cx="60" cy="64" r="1.2" fill="#FFF" opacity="0.4" />
    </>
  );
}

function Frappe({ accent = C.caramel, accent2 = "#F1D3A2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <Straw x1={58} y1={12} x2={48} y2={46} color={accent2} />
      <path d="M32 38 L36 80 C37 83 63 83 64 80 L68 38 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M34 50 L37.5 78 C40 80 60 80 62.5 78 L66 50 Z" fill={accent} opacity="0.95" />
      <path d="M34 50 C40 45 44 52 50 47 C56 42 60 51 66 47 L66 54 C56 58 44 58 34 54Z" fill={accent2} opacity="0.85" />
      <path d="M33 38 C33 31 41 29 45 31 C48 24 57 25 59 31 C65 30 69 34 67 38 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.3" />
      <path d="M40 35 C45 32 55 32 60 35" fill="none" stroke="#E8DCC8" strokeWidth="1.4" />
      <path d="M44 44 C48 47 52 47 56 44" fill="none" stroke="#7A4A2E" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <rect x="45" y="55" width="8" height="8" rx="2" fill="#FFF" opacity="0.28" transform="rotate(15 49 59)" />
    </>
  );
}

function Juice({ accent = C.mango, accent2 = "#F7C36B" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <Straw x1={59} y1={16} x2={48} y2={46} color={accent} />
      <path d="M33 38 L37 80 C38 83 62 83 63 80 L67 38 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M35 46 L38 78 C41 80 59 80 62 78 L65 46 Z" fill={accent} opacity="0.94" />
      <path d="M35 46 C44 49 56 49 65 46 L65 52 C56 55 44 55 35 52Z" fill={accent2} opacity="0.75" />
      <path d="M39 48 L41 72" stroke="#FFF" strokeWidth="2.4" opacity="0.3" strokeLinecap="round" />
      {/* fruit slice on rim */}
      <g transform="translate(70 38) rotate(20)">
        <circle r="9" fill={accent} stroke="#D7A03C" strokeWidth="1.2" />
        <circle r="6.4" fill={accent2} />
        <path d="M0 -6 L0 6 M-6 0 L6 0 M-4 -4 L4 4 M4 -4 L-4 4" stroke="#FFF3D2" strokeWidth="0.9" opacity="0.85" />
      </g>
      <rect x="44" y="44" width="9" height="9" rx="2" fill="#FFF" opacity="0.25" transform="rotate(-12 48 48)" />
    </>
  );
}

function Smoothie({ accent = C.berry, accent2 = C.strawberry }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={23} />
      <Straw x1={60} y1={14} x2={48} y2={48} color={C.green} />
      <path d="M30 42 C28 66 34 82 50 82 C66 82 72 66 70 42 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M33 46 C32 66 37 79 50 79 C63 79 68 66 67 46 Z" fill={accent} opacity="0.95" />
      <path d="M38 56 C42 52 46 58 50 54 C54 50 58 58 62 54" fill="none" stroke={accent2} strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
      <path d="M34 42 C36 35 44 34 50 36 C56 33 64 35 66 42 Z" fill={accent2} opacity="0.9" />
      <Leaf x={50} y={32} rotate={-45} scale={0.5} fill={C.green} />
      <circle cx="59" cy="30" r="3.2" fill={C.blueberry} />
      <circle cx="40" cy="62" r="1.3" fill="#FFF" opacity="0.45" />
    </>
  );
}

function Cocktail({ accent = C.mango, accent2 = C.strawberry }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <Straw x1={62} y1={14} x2={49} y2={46} color={accent2} />
      {/* tall glass */}
      <path d="M33 30 L37 80 C38 83 62 83 63 80 L67 30 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M35 40 L38 78 C41 80 59 80 62 78 L65 40 Z" fill={accent} opacity="0.9" />
      <path d="M35 54 C43 58 57 58 65 54 L64 66 C57 70 43 70 36 66Z" fill={accent2} opacity="0.7" />
      <g fill="#FFF" opacity="0.3">
        <rect x="42" y="40" width="9" height="9" rx="2" transform="rotate(12 46 44)" />
        <rect x="53" y="50" width="8" height="8" rx="2" transform="rotate(-10 57 54)" />
      </g>
      <Leaf x={67} y={30} rotate={-40} scale={0.55} fill={C.green} />
      <circle cx="72" cy="34" r="4" fill={C.lemon} stroke="#D9B62E" strokeWidth="1" />
      <path d="M33 30 C33 26 67 26 67 30" fill="none" stroke="#E3D5BF" strokeWidth="1.2" />
    </>
  );
}

function FruitBowl({ accent = C.strawberry, accent2 = C.mango }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={29} />
      <path d="M22 54 C22 74 78 74 78 54 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <ellipse cx="50" cy="54" rx="28" ry="9" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.1" />
      <g>
        <circle cx="35" cy="50" r="5" fill={accent} />
        <circle cx="46" cy="46" r="5" fill={accent2} />
        <circle cx="57" cy="48" r="5" fill={C.green} />
        <circle cx="66" cy="54" r="4.6" fill={accent2} />
        <circle cx="42" cy="58" r="4.6" fill="#F2D24C" />
        <circle cx="54" cy="59" r="4.4" fill={C.blueberry} />
        <Leaf x={48} y={42} rotate={-35} scale={0.5} fill={C.green} />
      </g>
    </>
  );
}

function IcedCoffee({ accent = C.caramel, accent2 = "#F4E6D0" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <Straw x1={58} y1={14} x2={47} y2={46} color={C.chocolate} />
      <path d="M32 34 L36 80 C37 83 63 83 64 80 L68 34 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M34 44 L37.5 78 C41 80 59 80 62.5 78 L66 44 Z" fill={accent2} opacity="0.9" />
      <path d="M34 44 C42 48 58 48 66 44 L65 56 C58 60 42 60 35 56Z" fill={accent} opacity="0.9" />
      <path d="M35 56 C42 60 58 60 65 56 L63 74 C57 78 43 78 37 74Z" fill="#6B432A" opacity="0.85" />
      <g fill="#FFF" opacity="0.35">
        <rect x="41" y="38" width="10" height="10" rx="2" transform="rotate(14 46 43)" />
        <rect x="54" y="46" width="9" height="9" rx="2" transform="rotate(-12 58 50)" />
      </g>
      <path d="M32 34 C32 30 68 30 68 34" fill="none" stroke="#E3D5BF" strokeWidth="1.2" />
    </>
  );
}

function IcedMatcha({ accent = C.matcha, accent2 = "#F4EBDD" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <Straw x1={58} y1={14} x2={47} y2={46} color={accent} />
      <path d="M32 34 L36 80 C37 83 63 83 64 80 L68 34 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M34 50 L37.5 78 C41 80 59 80 62.5 78 L66 50 Z" fill={accent} opacity="0.92" />
      <path d="M34 50 C42 54 58 54 66 50 L65 60 C58 64 42 64 35 60Z" fill={accent2} opacity="0.85" />
      <path d="M34 40 L34.8 50 L65.2 50 L66 40Z" fill="#F7EFE1" opacity="0.9" />
      <g fill="#FFF" opacity="0.35">
        <rect x="41" y="40" width="10" height="10" rx="2" transform="rotate(14 46 45)" />
        <rect x="54" y="46" width="9" height="9" rx="2" transform="rotate(-12 58 50)" />
      </g>
      <path d="M32 34 C32 30 68 30 68 34" fill="none" stroke="#E3D5BF" strokeWidth="1.2" />
    </>
  );
}

function Boba({ accent = "#C89A6B", accent2 = C.chocolate }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={23} />
      <Straw x1={55} y1={12} x2={51} y2={42} color={accent2} />
      <path d="M31 32 L36 81 C37 84 63 84 64 81 L69 32 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.6" />
      <path d="M33.5 42 L37.5 79 C41 81 59 81 62.5 79 L66.5 42 Z" fill={accent} opacity="0.92" />
      <path d="M31 32 L31.8 40 L68.2 40 L69 32 Z" fill="#FFFDF8" opacity="0.9" />
      <g fill="#2E2118">
        <circle cx="41" cy="75" r="3.2" />
        <circle cx="48" cy="77" r="3.2" />
        <circle cx="55" cy="75" r="3.2" />
        <circle cx="60" cy="72" r="2.8" />
        <circle cx="45" cy="69" r="2.6" opacity="0.85" />
        <circle cx="52" cy="68" r="2.6" opacity="0.85" />
      </g>
      <path d="M31 32 L36 32.5 L40 80" fill="none" stroke="#FFF" strokeWidth="1.6" opacity="0.3" />
    </>
  );
}

function Can({ accent = "#1F5FAD", accent2 = "#DCE9F8" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={20} />
      <rect x="33" y="22" width="34" height="60" rx="8" fill={accent} stroke="#2F2A24" strokeWidth="1" />
      <ellipse cx="50" cy="22" rx="17" ry="5" fill="#D8DEE4" stroke="#A9B1B8" strokeWidth="1.2" />
      <ellipse cx="50" cy="22" rx="10" ry="2.4" fill="#B9C1C8" />
      <path d="M33 38 C42 42 58 42 67 38 L67 58 C58 62 42 62 33 58 Z" fill={accent2} opacity="0.92" />
      <path d="M35 46 C44 50 56 50 65 46" fill="none" stroke={accent} strokeWidth="2" opacity="0.65" />
      <path d="M35 52 C44 56 56 56 65 52" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.5" />
      <g fill="#FFF" opacity="0.35">
        <circle cx="43" cy="66" r="1.8" />
        <circle cx="52" cy="70" r="1.4" />
        <circle cx="58" cy="64" r="1.6" />
      </g>
      <ellipse cx="50" cy="82" rx="17" ry="3.5" fill="#C9D0D6" />
    </>
  );
}

function WaterBottle({ accent = C.blue }: { accent?: string }) {
  return (
    <>
      <Shadow cy={84} rx={20} />
      <rect x="45" y="14" width="10" height="8" rx="3" fill={accent} />
      <path d="M44 22 L44 30 C36 34 34 40 34 48 L34 78 C34 82 40 84 50 84 C60 84 66 82 66 78 L66 48 C66 40 64 34 56 30 L56 22 Z" fill="#EAF6FC" stroke="#B7D9E8" strokeWidth="1.4" />
      <path d="M34 46 C42 51 58 51 66 46 L66 58 C58 63 42 63 34 58Z" fill={accent} opacity="0.75" />
      <path d="M39 78 L39 44" stroke="#FFF" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  HOT DRINKS                                                         */
/* ------------------------------------------------------------------ */

function LatteCup({ accent = C.caramel, accent2 = "#F7EFE1" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      <Steam xs={[42, 50, 58]} top={9} bottom={26} />
      <ellipse cx="50" cy="78" rx="31" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M26 44 L30 70 C31 76 69 76 70 70 L74 44 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M70 50 C84 48 84 66 69 64" fill="none" stroke="#E3D5BF" strokeWidth="4" />
      <ellipse cx="50" cy="44" rx="24" ry="7.5" fill={accent2} stroke="#E3D5BF" strokeWidth="1.2" />
      <ellipse cx="50" cy="44" rx="18" ry="5.4" fill={accent} />
      <path d="M43 44 C46 40 54 40 57 44 C54 48 46 48 43 44Z" fill={accent2} opacity="0.85" />
      <path d="M50 40 C52 42 52 46 50 48" fill="none" stroke={accent} strokeWidth="1.2" opacity="0.6" />
      <ellipse cx="50" cy="74" rx="16" ry="2.6" fill="#F1E6D4" opacity="0.8" />
    </>
  );
}

function CoffeeCup({ accent = "#5A3421" }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      <Steam xs={[40, 50, 60]} top={8} bottom={25} />
      <ellipse cx="50" cy="78" rx="31" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M28 42 L32 68 C33 75 67 75 68 68 L72 42 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M69 48 C84 46 84 64 67 62" fill="none" stroke="#E3D5BF" strokeWidth="4" />
      <ellipse cx="50" cy="42" rx="22" ry="7" fill={accent} />
      <ellipse cx="50" cy="41.5" rx="15" ry="4.2" fill="#D9A566" opacity="0.65" />
      <path d="M28 42 C28 38 72 38 72 42" fill="none" stroke="#E3D5BF" strokeWidth="1.4" />
      <ellipse cx="50" cy="74" rx="15" ry="2.4" fill="#F1E6D4" opacity="0.8" />
    </>
  );
}

function Espresso({ accent = "#4A2A18" }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={26} />
      <Steam xs={[43, 50, 57]} top={14} bottom={28} />
      <ellipse cx="50" cy="78" rx="28" ry="6.5" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M31 48 L34 68 C35 75 65 75 66 68 L69 48 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M67 53 C80 51 80 66 66 64" fill="none" stroke="#E3D5BF" strokeWidth="3.8" />
      <ellipse cx="50" cy="48" rx="19" ry="6" fill={accent} />
      <ellipse cx="50" cy="47.4" rx="12" ry="3.4" fill="#D9A566" opacity="0.7" />
      <ellipse cx="50" cy="74" rx="13" ry="2.2" fill="#F1E6D4" opacity="0.85" />
    </>
  );
}

function TurkishCoffee({ accent = "#6B432A" }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      <Steam xs={[42, 50, 58]} top={8} bottom={24} />
      <ellipse cx="50" cy="78" rx="31" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      {/* cezve pot */}
      <path d="M32 40 L38 72 C39 76 61 76 62 72 L68 40 Z" fill="#C88943" stroke="#9C632C" strokeWidth="1.5" />
      <path d="M32 40 C32 34 68 34 68 40 C62 44 38 44 32 40Z" fill="#E4AE64" stroke="#9C632C" strokeWidth="1.2" />
      <ellipse cx="50" cy="40" rx="17" ry="4.6" fill={accent} />
      <ellipse cx="50" cy="39.5" rx="10" ry="2.4" fill="#D9A566" opacity="0.75" />
      <path d="M66 40 L84 32" stroke="#9C632C" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 66 L44 78" stroke="#F7EFE1" strokeWidth="1.4" opacity="0.5" />
      {/* small cup */}
      <g transform="translate(70 66)">
        <path d="M-8 -4 L-6 9 C-5 12 5 12 6 9 L8 -4 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.2" />
        <ellipse cx="0" cy="-4" rx="8" ry="2.6" fill={accent} />
      </g>
    </>
  );
}

function TeaGlass({ accent = C.caramel, accent2 = C.green }: { accent?: string; accent2?: string }) {
  void accent2;
  return (
    <>
      <Shadow cy={83} rx={24} />
      <Steam xs={[43, 50, 57]} top={12} bottom={26} />
      <ellipse cx="50" cy="80" rx="24" ry="6" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.3" />
      {/* tulip glass */}
      <path d="M35 30 C31 44 36 52 38 56 C34 62 32 72 36 78 C41 82 59 82 64 78 C68 72 66 62 62 56 C64 52 69 44 65 30 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M37 50 C40 46 60 46 63 50 C61 57 58 60 50 60 C42 60 39 57 37 50Z" fill={accent} opacity="0.9" />
      <path d="M36 62 C40 58 60 58 64 62 C66 70 62 77 50 78 C38 77 34 70 36 62Z" fill={accent} opacity="0.92" />
      <path d="M37 50 C37 46 63 46 63 50" fill="none" stroke="#FFF" strokeWidth="1.2" opacity="0.5" />
      <Leaf x={64} y={36} rotate={-35} scale={0.55} fill={C.green} />
      <Leaf x={71} y={43} rotate={25} scale={0.42} fill="#5D8F45" />
      <path d="M35 34 L40 42" stroke="#FFF" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
    </>
  );
}

function HotChocolate({ accent = C.chocolate, accent2 = "#F1D3A2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      <Steam xs={[42, 50, 58]} top={9} bottom={28} />
      <ellipse cx="50" cy="79" rx="30" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M27 44 L31 72 C32 76 68 76 69 72 L73 44 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M70 50 C84 48 84 66 68 64" fill="none" stroke="#E3D5BF" strokeWidth="4" />
      <ellipse cx="50" cy="44" rx="23" ry="7" fill={accent} />
      <path d="M34 42 C34 35 42 33 46 36 C48 29 58 29 60 36 C66 34 70 39 66 44 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.3" />
      <path d="M40 39 C45 36 55 36 60 39" fill="none" stroke="#EFE3D0" strokeWidth="1.4" />
      <path d="M40 44 C46 48 54 48 60 44" fill="none" stroke={accent2} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      <circle cx="48" cy="40" r="2.2" fill={accent2} />
      <circle cx="55" cy="42" r="2" fill="#FFF" opacity="0.7" />
    </>
  );
}

function Sahlab({ accent = "#F7EFE1", accent2 = "#C99A6B" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      <Steam xs={[42, 50, 58]} top={10} bottom={28} />
      <ellipse cx="50" cy="79" rx="30" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M30 42 L34 72 C35 77 65 77 66 72 L70 42 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M67 50 C80 48 80 66 65 64" fill="none" stroke="#E3D5BF" strokeWidth="4" />
      <ellipse cx="50" cy="42" rx="20" ry="6.5" fill={accent} stroke="#E3D5BF" strokeWidth="1.2" />
      <path d="M36 42 C42 37 58 37 64 42 C58 46 42 46 36 42Z" fill="#FFFDF8" opacity="0.8" />
      <g fill={accent2}>
        <circle cx="42" cy="41" r="1.4" />
        <circle cx="48" cy="39" r="1.2" />
        <circle cx="54" cy="42" r="1.4" />
        <circle cx="60" cy="40" r="1.1" />
      </g>
      <path d="M45 40 C48 38 52 38 55 40" fill="none" stroke="#B98B5E" strokeWidth="1" opacity="0.7" />
    </>
  );
}

function MugDrink({ accent = "#C17A3E", accent2 = C.red }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      <Steam xs={[42, 50, 58]} top={9} bottom={26} />
      <ellipse cx="50" cy="78" rx="31" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.4" />
      <path d="M27 40 L31 70 C32 76 68 76 69 70 L73 40 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <path d="M70 47 C85 45 85 64 68 62" fill="none" stroke="#E3D5BF" strokeWidth="4.2" />
      <ellipse cx="50" cy="40" rx="23" ry="6.5" fill={accent} />
      <g transform="translate(54 39) rotate(-20)">
        <rect x="-2" y="-9" width="4" height="16" rx="2" fill="#8A5A36" />
        <path d="M-2 -9 L2 -9" stroke="#C99A6B" strokeWidth="1.4" />
      </g>
      <circle cx="40" cy="39" r="3.2" fill={accent2} />
    </>
  );
}

function CoffeeBag({ accent = "#6B432A" }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={28} />
      {/* bag */}
      <path d="M30 30 L47 25 L53 25 L70 30 L74 78 C74 82 26 82 26 78 Z" fill="#D8B88C" stroke="#B58F5F" strokeWidth="1.4" />
      <path d="M30 30 L47 25 L53 25 L70 30 L68 38 L32 38 Z" fill="#C6A273" />
      <rect x="34" y="43" width="32" height="25" rx="4" fill="#FFFDF8" stroke="#B58F5F" strokeWidth="1.2" />
      <ellipse cx="50" cy="55" rx="8" ry="6" fill={accent} />
      <path d="M50 49 C53 52 53 58 50 61" fill="none" stroke="#F7EFE1" strokeWidth="1.4" />
      <path d="M32 38 C42 42 58 42 68 38" fill="none" stroke="#A67F50" strokeWidth="1.2" />
      {/* beans */}
      <g fill={accent}>
        <ellipse cx="26" cy="76" rx="5" ry="3.4" transform="rotate(-20 26 76)" />
        <ellipse cx="38" cy="82" rx="4.6" ry="3.2" transform="rotate(15 38 82)" />
        <ellipse cx="72" cy="78" rx="5" ry="3.4" transform="rotate(22 72 78)" />
        <ellipse cx="62" cy="84" rx="4.4" ry="3" transform="rotate(-12 62 84)" />
      </g>
      <g stroke="#E8C9A0" strokeWidth="1" fill="none">
        <path d="M22 77 C26 75 30 76 31 78" />
        <path d="M68 79 C72 77 76 78 77 80" />
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  EXTRAS + DESSERTS                                                  */
/* ------------------------------------------------------------------ */

function SauceBowl({ accent = C.caramel, accent2 = C.brown }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={28} />
      <path d="M22 50 C22 72 78 72 78 50 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <ellipse cx="50" cy="50" rx="28" ry="9" fill={accent} />
      <path d="M34 49 C42 44 58 44 66 49 C58 54 42 54 34 49Z" fill="#FFF" opacity="0.25" />
      {/* dipper */}
      <path d="M59 46 L76 28" stroke="#D9C3A0" strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="45" r="5.5" fill={accent} stroke="#B8894C" strokeWidth="1" />
      <g fill={accent2}>
        <circle cx="40" cy="50" r="1.8" />
        <circle cx="48" cy="53" r="1.5" />
        <circle cx="56" cy="49" r="1.6" />
      </g>
      <Leaf x={30} y={44} rotate={-30} scale={0.36} fill={C.green} />
    </>
  );
}

function MilkGlass({ accent = "#F7F2E9" }: { accent?: string }) {
  return (
    <>
      <Shadow cy={84} rx={22} />
      <path d="M36 28 L40 80 C41 83 59 83 60 80 L64 28 Z" fill="#FFFDF8" stroke="#D8CCB8" strokeWidth="1.6" />
      <path d="M37.5 42 L40.5 78 C43 80 57 80 59.5 78 L62.5 42 Z" fill={accent} stroke="#E8DCC8" strokeWidth="1" />
      <ellipse cx="50" cy="28" rx="14" ry="4.5" fill={accent} stroke="#D8CCB8" strokeWidth="1.4" />
      <ellipse cx="50" cy="28" rx="9" ry="2.6" fill="#FFFDF8" opacity="0.8" />
      <path d="M41 50 L43 72" stroke="#FFF" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
    </>
  );
}

function IceCreamCup({ accent = "#F4D6C4", accent2 = C.strawberry }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={28} />
      <path d="M28 56 C28 74 72 74 72 56 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <ellipse cx="50" cy="56" rx="22" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.1" />
      <circle cx="40" cy="47" r="10" fill={accent} />
      <circle cx="57" cy="45" r="10.5" fill={accent2} />
      <circle cx="49" cy="37" r="10" fill="#FBF4E7" />
      <path d="M44 32 C46 29 50 30 51 33" fill="none" stroke="#F0E2CC" strokeWidth="1.6" />
      <Cherry x={49} y={26} />
      <g fill="#C99A6B" opacity="0.85">
        <circle cx="45" cy="46" r="1.2" />
        <circle cx="59" cy="44" r="1.1" />
      </g>
    </>
  );
}

function CreamSwirl({ accent = "#FBF4E7" }: { accent?: string }) {
  return (
    <>
      <Shadow cy={82} rx={26} />
      <path d="M28 50 C24 64 36 76 50 76 C64 76 76 64 72 50 Z" fill="#FFFDF8" stroke="#E3D5BF" strokeWidth="1.5" />
      <ellipse cx="50" cy="50" rx="22" ry="7" fill="#F7EFE1" stroke="#E3D5BF" strokeWidth="1.1" />
      <path d="M32 50 C30 42 38 38 42 42 C40 32 50 27 54 34 C58 26 68 32 64 42 C72 40 74 48 68 52 C62 58 38 58 32 50Z" fill={accent} stroke="#E3D5BF" strokeWidth="1.3" />
      <path d="M40 46 C44 41 50 42 50 47 C50 41 57 40 60 45" fill="none" stroke="#E8DCC8" strokeWidth="1.4" />
    </>
  );
}

function Cheesecake({ accent = C.caramel, accent2 = "#F1D3A2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={29} />
      <Plate cy={61} rx={35} ry={23} />
      {/* slice */}
      <g>
        <path d="M30 62 L68 44 L76 60 L42 76 Z" fill="#D9A45E" stroke="#B8783B" strokeWidth="1.2" />
        <path d="M30 56 L68 38 L76 54 L42 70 Z" fill="#FFF5E2" stroke="#E3D5BF" strokeWidth="1.3" />
        <path d="M38 50 L68 37 L72 45 L44 60 Z" fill={accent} opacity="0.92" />
        <path d="M32 55 L65 39" stroke={accent2} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        <circle cx="62" cy="46" r="3" fill={accent2} />
        <circle cx="53" cy="50" r="2.2" fill="#FFF" opacity="0.65" />
      </g>
      <Leaf x={28} y={65} rotate={-30} scale={0.42} fill={C.green} />
      <circle cx="26" cy="61" r="3" fill={C.strawberry} />
    </>
  );
}

function CinnamonRoll({ accent = C.caramel, accent2 = "#F1D3A2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={29} />
      <Plate cy={61} rx={34} ry={22} />
      <circle cx="50" cy="53" r="22" fill="#D99A5A" stroke="#B8783B" strokeWidth="1.4" />
      <path d="M50 53 C50 44 61 43 64 51 C67 60 58 69 48 68 C36 67 30 55 35 45 C41 34 57 31 67 39" fill="none" stroke="#F4E2C4" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M50 53 C50 44 61 43 64 51 C67 60 58 69 48 68 C36 67 30 55 35 45 C41 34 57 31 67 39" fill="none" stroke="#C58E4C" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      <path d="M36 46 C44 36 58 36 64 44" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
      <circle cx="55" cy="49" r="2.4" fill={accent2} />
      <circle cx="43" cy="56" r="1.8" fill={accent2} />
    </>
  );
}

function ChocolateCake({ accent = C.chocolate, accent2 = "#F4E7D2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={29} />
      <Plate cy={61} rx={35} ry={23} />
      <g>
        <path d="M32 40 L65 40 L71 68 L38 68 Z" fill={accent} stroke="#4D2A18" strokeWidth="1.3" />
        <path d="M32 40 L65 40 L67 50 L34 50 Z" fill="#5A3320" />
        <path d="M34 50 L67 50 L68.5 57 L35.5 57 Z" fill={accent2} />
        <path d="M35.5 57 L68.5 57 L69.6 64 L36.6 64 Z" fill={accent} />
        <path d="M60 40 L68 41 L70 50 L65 50" fill="#6B3C24" />
        <path d="M38 37 C42 31 54 30 60 35 C56 38 46 40 38 37Z" fill={accent2} opacity="0.95" />
        <Cherry x={52} y={28} />
      </g>
      <Leaf x={73} y={62} rotate={-35} scale={0.4} fill={C.green} />
    </>
  );
}

function Brownie({ accent = C.chocolate, accent2 = "#F4E7D2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={29} />
      <Plate cy={61} rx={35} ry={23} />
      <path d="M30 48 L62 42 L70 62 L38 70 Z" fill={accent} stroke="#4D2A18" strokeWidth="1.3" />
      <path d="M36 51 L64 46" stroke="#4D2A18" strokeWidth="1.2" opacity="0.5" />
      <g fill="#B77A52">
        <circle cx="43" cy="56" r="1.6" />
        <circle cx="52" cy="53" r="1.5" />
        <circle cx="60" cy="60" r="1.5" />
      </g>
      <g transform="translate(62 46)">
        <circle r="10" fill={accent2} stroke="#E3CFAE" strokeWidth="1.2" />
        <circle cx="-3" cy="-3" r="5" fill="#FFFDF8" />
        <path d="M-4 4 C0 8 5 6 7 2" fill="none" stroke="#E3CFAE" strokeWidth="1.2" />
      </g>
      <CircleMint />
    </>
  );
}

function CircleMint() {
  return (
    <g transform="translate(34 66)">
      <Leaf x={0} y={0} rotate={-30} scale={0.45} fill={C.green} />
      <Leaf x={0} y={0} rotate={30} scale={0.4} fill="#5D8F45" />
    </g>
  );
}

function Fondue({ accent = C.chocolate, accent2 = C.strawberry }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={82} rx={28} />
      <path d="M28 50 C28 72 72 72 72 50 Z" fill="#C88943" stroke="#9C632C" strokeWidth="1.5" />
      <ellipse cx="50" cy="50" rx="22" ry="7" fill={accent} />
      <path d="M40 50 C46 45 56 46 60 51" fill="none" stroke="#A66A3A" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <path d="M62 46 L80 30" stroke="#D9C3A0" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="63" cy="45" r="4.4" fill={accent2} />
      <g transform="translate(34 38)">
        <path d="M0 0 C-5 -6 2 -11 6 -6 C7 -10 14 -8 12 -2 C18 -2 18 5 12 6 C10 11 2 10 1 5 C-4 6 -7 1 0 0Z" fill={accent2} />
      </g>
    </>
  );
}

function Pancake({ accent = C.caramel, accent2 = "#F1D3A2" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={30} />
      <Plate cy={62} rx={35} ry={22} />
      <ellipse cx="50" cy="62" rx="23" ry="9" fill="#DFA24F" stroke="#B8783B" strokeWidth="1.3" />
      <ellipse cx="50" cy="55" rx="22" ry="8.5" fill="#EAB15E" stroke="#B8783B" strokeWidth="1.3" />
      <ellipse cx="50" cy="48" rx="20" ry="8" fill="#F2C172" stroke="#B8783B" strokeWidth="1.3" />
      <path d="M32 48 C34 55 42 58 48 60" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
      <path d="M44 42 C48 38 56 38 60 43 C56 46 48 46 44 42Z" fill={accent2} opacity="0.95" />
      <path d="M50 46 C54 50 58 55 62 58" fill="none" stroke={accent} strokeWidth="3.4" strokeLinecap="round" opacity="0.85" />
      <circle cx="36" cy="52" r="3.2" fill={C.strawberry} />
      <circle cx="64" cy="54" r="3" fill={C.blueberry} />
      <Leaf x={53} y={38} rotate={-40} scale={0.4} fill={C.green} />
    </>
  );
}

function Crepe({ accent = C.golden, accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={30} />
      <Plate cy={61} rx={35} ry={22} />
      <path
        d="M23 58 C26 43 41 32 58 33 C70 34 77 43 74 55 C71 68 57 74 45 72 C33 70 25 66 23 58Z"
        fill="#E8B45C"
        stroke="#C58E3C"
        strokeWidth="1.4"
      />
      <path d="M30 54 C38 42 54 38 64 44 C58 54 46 62 34 62Z" fill="#F3C97E" opacity="0.9" />
      <path
        d="M36 48 C46 58 58 62 70 58 C68 68 56 73 45 71 C39 70 35 66 33 62 C38 60 42 56 36 48Z"
        fill={accent}
        opacity="0.92"
      />
      <g>
        <circle cx="47" cy="62" r="2.2" fill={accent2} />
        <circle cx="55" cy="65" r="1.8" fill="#E4573D" />
        <circle cx="61" cy="62" r="1.8" fill="#F7EFE1" opacity="0.85" />
      </g>
      <path
        d="M32 50 C44 56 58 54 70 46"
        fill="none"
        stroke={accent2 === "#FBF1DD" ? accent : "#FBF1DD"}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.75"
      />
      <g fill="#B8783B" opacity="0.35">
        <circle cx="38" cy="45" r="1.4" />
        <circle cx="48" cy="40" r="1.2" />
        <circle cx="60" cy="42" r="1.3" />
      </g>
      <Leaf x={70} y={48} rotate={-35} scale={0.38} fill={C.green} />
    </>
  );
}

function Sandwich({ accent = C.golden, accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={84} rx={32} />
      <Plate cy={66} rx={37} ry={19} />
      <g transform="rotate(-10 50 56)">
        <rect x="17" y="51" width="66" height="16" rx="8" fill="#E3AA5F" stroke="#B8783B" strokeWidth="1.4" />
        <path
          d="M18 46 C24 41 30 48 36 43 C42 38 48 47 54 42 C60 38 66 46 72 42 C76 40 80 43 82 47 L81 52 L18 52Z"
          fill={accent2}
        />
        <rect x="20" y="43" width="60" height="7" rx="3.5" fill="#E4573D" />
        <rect x="22" y="41" width="56" height="7" rx="3.5" fill={accent} />
        <rect x="17" y="35" width="66" height="15" rx="7.5" fill="#EBB76B" stroke="#B8783B" strokeWidth="1.4" />
        <g stroke="#B8783B" strokeWidth="1.5" strokeLinecap="round" opacity="0.55">
          <path d="M30 35 L24 50" />
          <path d="M42 35 L36 50" />
          <path d="M54 35 L48 50" />
          <path d="M66 35 L60 50" />
          <path d="M76 35 L72 49" />
        </g>
        <g fill="#FBEFD3" opacity="0.85">
          <ellipse cx="32" cy="40" rx="1.8" ry="0.9" />
          <ellipse cx="50" cy="39" rx="1.8" ry="0.9" />
          <ellipse cx="68" cy="41" rx="1.8" ry="0.9" />
        </g>
      </g>
      <circle cx="28" cy="68" r="3.2" fill={C.strawberry} />
      <Leaf x={70} y={70} rotate={-25} scale={0.4} fill={C.green} />
    </>
  );
}

function Wrap({ accent = C.golden, accent2 = C.green }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={30} />
      <Plate cy={64} rx={35} ry={21} />
      <g transform="rotate(-18 50 55)">
        <rect x="22" y="35" width="54" height="17" rx="8.5" fill="#F0DCB8" stroke="#D3B78C" strokeWidth="1.4" />
        <path d="M28 39 C34 43 38 43 44 39" fill="none" stroke="#D3B78C" strokeWidth="1.1" opacity="0.7" />
        <path d="M54 39 C60 43 64 43 70 39" fill="none" stroke="#D3B78C" strokeWidth="1.1" opacity="0.7" />
        <ellipse cx="75" cy="43.5" rx="4.2" ry="8" fill={accent} />
        <circle cx="74" cy="40" r="1.6" fill={accent2} />
        <circle cx="77" cy="46" r="1.4" fill="#E4573D" />
      </g>
      <g transform="rotate(12 50 62)">
        <rect x="22" y="47" width="56" height="17" rx="8.5" fill="#E8CFA2" stroke="#C9AD80" strokeWidth="1.4" />
        <path d="M30 51 C36 55 40 55 46 51" fill="none" stroke="#C9AD80" strokeWidth="1.1" opacity="0.7" />
        <ellipse cx="76" cy="55.5" rx="4.2" ry="8" fill={accent} />
        <circle cx="75" cy="52" r="1.6" fill={accent2} />
        <circle cx="78" cy="58" r="1.4" fill="#E4573D" />
      </g>
      <Leaf x={24} y={70} rotate={-30} scale={0.4} fill={C.green} />
    </>
  );
}

function Waffle({ accent = C.chocolate, accent2 = "#FBF1DD" }: { accent?: string; accent2?: string }) {
  return (
    <>
      <Shadow cy={83} rx={30} />
      <Plate cy={63} rx={35} ry={22} />
      <g transform="rotate(-6 50 53)">
        <rect x="24" y="31" width="52" height="45" rx="11" fill="#E8B45C" stroke="#C58E3C" strokeWidth="1.6" />
        <rect x="28" y="35" width="44" height="37" rx="8" fill="none" stroke="#F4D28C" strokeWidth="1.4" opacity="0.7" />
        <g stroke="#B8783B" strokeWidth="1.6" opacity="0.6">
          <path d="M40 35 L40 72" />
          <path d="M50 35 L50 72" />
          <path d="M60 35 L60 72" />
          <path d="M28 46 L72 46" />
          <path d="M28 57 L72 57" />
          <path d="M28 68 L72 68" />
        </g>
        <path
          d="M32 45 C40 53 46 43 54 51 C60 57 66 47 70 52"
          fill="none"
          stroke={accent}
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path d="M38 36 C42 31 52 30 58 34 C54 39 44 40 38 36Z" fill={accent2} opacity="0.95" />
        <circle cx="63" cy="40" r="3.2" fill="#E4573D" />
        <circle cx="34" cy="60" r="2.6" fill={C.blueberry} />
        <circle cx="40" cy="66" r="2.2" fill="#E4573D" />
      </g>
      <Leaf x={28} y={42} rotate={-35} scale={0.4} fill={C.green} />
    </>
  );
}

function GenericDish({ accent = C.golden }: { accent?: string }) {
  return (
    <>
      <Shadow cy={83} rx={29} />
      <Plate cy={60} rx={36} ry={26} />
      <path d="M30 52 C34 38 66 38 70 52 C68 66 58 70 50 70 C42 70 32 66 30 52Z" fill={accent} />
      <path d="M38 52 C42 44 58 44 62 52" fill="none" stroke="#FFF7EA" strokeWidth="3" opacity="0.6" strokeLinecap="round" />
      <Leaf x={52} y={44} rotate={-35} scale={0.55} fill={C.green} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Renderer                                                           */
/* ------------------------------------------------------------------ */

function renderVisual(visual: FoodVisual): ReactNode {
  const a = visual.accent || C.caramel;
  const a2 = visual.accent2 || "#F1D3A2";
  switch (visual.kind) {
    case "burger": return <Burger accent={a} />;
    case "pizza": return <Pizza accent={a} />;
    case "pasta": return <Pasta accent={a} accent2={a2} />;
    case "steak": return <Steak accent={a} />;
    case "chickenPlate": return <ChickenPlate accent={a} />;
    case "fajita": return <Fajita accent={a} />;
    case "friedChicken": return <FriedChicken accent={a} />;
    case "quesadilla": return <Quesadilla accent={a} />;
    case "salad": return <Salad accent={a} accent2={a2} />;
    case "soup": return <Soup accent={a} accent2={a2} />;
    case "cheeseSticks": return <CheeseSticks accent={a} />;
    case "onionRings": return <OnionRings accent={a} />;
    case "fries": return <Fries accent={a} />;
    case "tenders": return <Tenders accent={a} />;
    case "tartar": return <Tartar accent={a} />;
    case "dumplings": return <Dumplings accent={a} />;
    case "springRolls": return <SpringRolls accent={a} />;
    case "tempuraShrimp": return <TempuraShrimp accent={a} />;
    case "noodleSoup": return <NoodleSoup accent={a} accent2={a2} />;
    case "nigiri": return <Nigiri accent={a} accent2={a2} />;
    case "sashimi": return <Sashimi accent={a} accent2={a2} />;
    case "maki": return <RollSlices accent={a} accent2={a2} variant="maki" />;
    case "uramaki": return <RollSlices accent={a} accent2={a2} variant="uramaki" />;
    case "hotRoll": return <RollSlices accent={a} accent2={a2} variant="hot" />;
    case "specialRoll": return <RollSlices accent={a} accent2={a2} variant="special" />;
    case "dynamiteRoll": return <RollSlices accent={a} accent2={a2} variant="dynamite" />;
    case "temaki": return <Temaki accent={a} accent2={a2} />;
    case "comboPlatter": return <ComboPlatter accent={a} accent2={a2} />;
    case "espresso": return <Espresso accent={a} />;
    case "latteCup": return <LatteCup accent={a} accent2={a2} />;
    case "coffeeCup": return <CoffeeCup accent={a} />;
    case "turkishCoffee": return <TurkishCoffee accent={a} />;
    case "teaGlass": return <TeaGlass accent={a} accent2={a2} />;
    case "hotChocolate": return <HotChocolate accent={a} accent2={a2} />;
    case "sahlab": return <Sahlab accent={a} accent2={a2} />;
    case "mugDrink": return <MugDrink accent={a} accent2={a2} />;
    case "coffeeBag": return <CoffeeBag accent={a} />;
    case "milkshake": return <Milkshake accent={a} accent2={a2} />;
    case "frappe": return <Frappe accent={a} accent2={a2} />;
    case "juice": return <Juice accent={a} accent2={a2} />;
    case "smoothie": return <Smoothie accent={a} accent2={a2} />;
    case "cocktail": return <Cocktail accent={a} accent2={a2} />;
    case "fruitBowl": return <FruitBowl accent={a} accent2={a2} />;
    case "icedCoffee": return <IcedCoffee accent={a} accent2={a2} />;
    case "icedMatcha": return <IcedMatcha accent={a} accent2={a2} />;
    case "boba": return <Boba accent={a} accent2={a2} />;
    case "can": return <Can accent={a} accent2={a2} />;
    case "waterBottle": return <WaterBottle accent={a} />;
    case "sauceBowl": return <SauceBowl accent={a} accent2={a2} />;
    case "milkGlass": return <MilkGlass accent={a} />;
    case "iceCreamCup": return <IceCreamCup accent={a} accent2={a2} />;
    case "creamSwirl": return <CreamSwirl accent={a} />;
    case "cheesecake": return <Cheesecake accent={a} accent2={a2} />;
    case "cinnamonRoll": return <CinnamonRoll accent={a} accent2={a2} />;
    case "chocolateCake": return <ChocolateCake accent={a} accent2={a2} />;
    case "brownie": return <Brownie accent={a} accent2={a2} />;
    case "fondue": return <Fondue accent={a} accent2={a2} />;
    case "pancake": return <Pancake accent={a} accent2={a2} />;
    case "crepe": return <Crepe accent={a} accent2={a2} />;
    case "sandwich": return <Sandwich accent={a} accent2={a2} />;
    case "wrap": return <Wrap accent={a} accent2={a2} />;
    case "waffle": return <Waffle accent={a} accent2={a2} />;
    default: return <GenericDish accent={a} />;
  }
}

export function FoodArt({
  visual,
  className = "h-full w-full",
}: {
  visual: FoodVisual;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      {renderVisual(visual)}
    </svg>
  );
}

export function FoodThumb({
  visual,
  image,
  className = "",
  size = "md",
}: {
  visual: FoodVisual;
  image?: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const radius =
    size === "sm" ? "rounded-xl" : size === "lg" ? "rounded-2xl" : "rounded-2xl";
  const showImage = !!image && !imageFailed;
  return (
    <div
      className={`relative shrink-0 overflow-hidden border ${radius} ${className}`}
      style={{
        backgroundColor: "#FFFDF8",
        borderColor: "#EEE4D3",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.6), 0 3px 10px rgba(36,27,20,0.05)",
      }}
    >
      {showImage ? (
        <Image
          src={image as string}
          alt=""
          fill
          sizes="(max-width: 640px) 96px, 160px"
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <>
          <span
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 35%, rgba(255,255,255,0.9), rgba(250,244,233,0.65) 70%, rgba(245,236,222,0.85))",
            }}
            aria-hidden="true"
          />
          <span className="relative block h-full w-full">
            <FoodArt visual={visual} />
          </span>
        </>
      )}
    </div>
  );
}
