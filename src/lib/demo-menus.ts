import type { FoodVisual } from "@/components/menu/concierge/FoodIllustration";

export type DemoMenuId = "classic" | "botanical" | "indigo";

export interface DemoDish {
  name: string;
  desc: string;
  price: string;
  visual: FoodVisual;
  tag?: string;
}

export interface DemoCategory {
  id: string;
  name: string;
  items: DemoDish[];
}

export interface DemoMenu {
  id: DemoMenuId;
  name: string;
  tagline: string;
  themeLabel: string;
  categories: DemoCategory[];
}

export const DEMO_MENUS: DemoMenu[] = [
  {
    id: "classic",
    name: "Velvet Bistro",
    tagline: "Modern European Kitchen",
    themeLabel: "Classic",
    categories: [
      {
        id: "starters",
        name: "Starters",
        items: [
          {
            name: "Burrata & Heirloom Tomato",
            desc: "Basil oil, aged balsamic & sourdough crumb",
            price: "EGP 140",
            visual: { kind: "salad", accent: "#D9533A", accent2: "#8BB35C" },
            tag: "Chef's pick",
          },
          {
            name: "Golden Truffle Arancini",
            desc: "Crispy risotto bites, truffle aioli & parmesan",
            price: "EGP 120",
            visual: { kind: "dumplings", accent: "#D39A4A" },
          },
          {
            name: "Roasted Pumpkin Velvet Soup",
            desc: "Toasted pumpkin seeds & creme fraiche",
            price: "EGP 95",
            visual: { kind: "soup", accent: "#E8B45A", accent2: "#B9773E" },
          },
        ],
      },
      {
        id: "mains",
        name: "Mains",
        items: [
          {
            name: "Truffle Mushroom Risotto",
            desc: "Wild mushrooms, arborio rice & shaved black truffle",
            price: "EGP 180",
            visual: { kind: "pasta", accent: "#B9773E", accent2: "#6FA85A" },
            tag: "Signature",
          },
          {
            name: "Charred Lemon Chicken",
            desc: "Roasted garlic jus & seasonal greens",
            price: "EGP 220",
            visual: { kind: "chickenPlate", accent: "#D39A4A" },
          },
          {
            name: "Herb-Crusted Beef Tenderloin",
            desc: "Red wine reduction & potato mille-feuille",
            price: "EGP 320",
            visual: { kind: "steak", accent: "#8A5A38" },
          },
        ],
      },
      {
        id: "desserts",
        name: "Desserts",
        items: [
          {
            name: "Classic Tiramisu",
            desc: "Espresso-soaked savoiardi & mascarpone cream",
            price: "EGP 110",
            visual: { kind: "chocolateCake", accent: "#7A4A2E", accent2: "#F4E7D2" },
            tag: "House favorite",
          },
          {
            name: "Vanilla Bean Crème Brûlée",
            desc: "Silky custard & caramelized sugar crust",
            price: "EGP 95",
            visual: { kind: "cheesecake", accent: "#E1A449", accent2: "#F7EFE1" },
          },
          {
            name: "Dark Chocolate Fondant",
            desc: "Molten center & berry compote",
            price: "EGP 120",
            visual: { kind: "brownie", accent: "#6B412B", accent2: "#C99A6B" },
          },
        ],
      },
    ],
  },
  {
    id: "botanical",
    name: "Moss & Mocha",
    tagline: "Specialty Coffee & Garden Bites",
    themeLabel: "Botanical",
    categories: [
      {
        id: "coffee",
        name: "Coffee",
        items: [
          {
            name: "Honeycomb Flat White",
            desc: "Double ristretto, silky microfoam & raw honeycomb",
            price: "EGP 55",
            visual: { kind: "latteCup", accent: "#C78745", accent2: "#F7EFE1" },
            tag: "Best seller",
          },
          {
            name: "Matcha Cloud Latte",
            desc: "Ceremonial matcha, milk & a soft vanilla cloud",
            price: "EGP 65",
            visual: { kind: "icedMatcha", accent: "#88AE63", accent2: "#F4EBDD" },
          },
          {
            name: "Spanish Cortado",
            desc: "Bold espresso with a touch of warm steamed milk",
            price: "EGP 48",
            visual: { kind: "espresso", accent: "#4A2A18" },
          },
        ],
      },
      {
        id: "bakery",
        name: "Bakery",
        items: [
          {
            name: "Pistachio Rose Croissant",
            desc: "Buttery croissant, pistachio cream & rose petals",
            price: "EGP 70",
            visual: { kind: "cinnamonRoll", accent: "#9FB978", accent2: "#F1D3A2" },
            tag: "New",
          },
          {
            name: "Cinnamon Pecan Roll",
            desc: "Warm cinnamon swirl & toasted pecan glaze",
            price: "EGP 60",
            visual: { kind: "cinnamonRoll", accent: "#C78745", accent2: "#F1D3A2" },
          },
          {
            name: "Banana Walnut Loaf",
            desc: "Slow-baked with caramelized banana & walnuts",
            price: "EGP 55",
            visual: { kind: "waffle", accent: "#D9A441", accent2: "#FBF1DD" },
          },
        ],
      },
      {
        id: "brunch",
        name: "Brunch",
        items: [
          {
            name: "Avocado Sourdough Toast",
            desc: "Smashed avocado, chili oil & toasted seeds",
            price: "EGP 95",
            visual: { kind: "sandwich", accent: "#88AE63", accent2: "#F2C35B" },
            tag: "Popular",
          },
          {
            name: "Garden Harvest Bowl",
            desc: "Seasonal greens, roasted grains & tahini dressing",
            price: "EGP 110",
            visual: { kind: "fruitBowl", accent: "#E66B7A", accent2: "#F2A43A" },
          },
          {
            name: "Berry Ricotta Pancakes",
            desc: "Fluffy ricotta pancakes & berry compote",
            price: "EGP 90",
            visual: { kind: "pancake", accent: "#C78745", accent2: "#F1D3A2" },
          },
        ],
      },
    ],
  },
  {
    id: "indigo",
    name: "Azure Sushi",
    tagline: "Contemporary Japanese Dining",
    themeLabel: "Indigo",
    categories: [
      {
        id: "rolls",
        name: "Signature Rolls",
        items: [
          {
            name: "Dragon Roll",
            desc: "Crispy shrimp, avocado, unagi glaze & sesame",
            price: "EGP 160",
            visual: { kind: "specialRoll", accent: "#F28C5B", accent2: "#8BB35C" },
            tag: "Most loved",
          },
          {
            name: "Rainbow Uramaki",
            desc: "Salmon, tuna, avocado & citrus soy drizzle",
            price: "EGP 150",
            visual: { kind: "uramaki", accent: "#F28C5B", accent2: "#8BB35C" },
          },
          {
            name: "Spicy Salmon Crispy Rice",
            desc: "Torched salmon, chili mayo & sushi rice bites",
            price: "EGP 130",
            visual: { kind: "sashimi", accent: "#F28C5B", accent2: "#6FA85A" },
          },
        ],
      },
      {
        id: "small-plates",
        name: "Small Plates",
        items: [
          {
            name: "Yuzu Miso Soup",
            desc: "White miso broth, silken tofu & wakame",
            price: "EGP 70",
            visual: { kind: "soup", accent: "#E8CF9E", accent2: "#C78745" },
          },
          {
            name: "Crispy Shrimp Tempura",
            desc: "Light tempura batter & warm tentsuyu dip",
            price: "EGP 125",
            visual: { kind: "tempuraShrimp", accent: "#F6A26B" },
            tag: "Crispy",
          },
          {
            name: "Salmon Sashimi Trio",
            desc: "Fresh salmon cuts, wasabi & pickled ginger",
            price: "EGP 145",
            visual: { kind: "sashimi", accent: "#F28C5B", accent2: "#8BB35C" },
          },
        ],
      },
      {
        id: "drinks",
        name: "Drinks",
        items: [
          {
            name: "Yuzu Sparkling Lemonade",
            desc: "Bright citrus, soda & a hint of yuzu zest",
            price: "EGP 45",
            visual: { kind: "cocktail", accent: "#F2B33D", accent2: "#F6D25B" },
            tag: "Refreshing",
          },
          {
            name: "Iced Matcha Tonic",
            desc: "Earthy matcha layered over sparkling tonic",
            price: "EGP 55",
            visual: { kind: "icedMatcha", accent: "#88AE63", accent2: "#F4EBDD" },
          },
          {
            name: "Jasmine Cold Brew",
            desc: "Slow-steeped coffee with floral jasmine notes",
            price: "EGP 40",
            visual: { kind: "icedCoffee", accent: "#C78745", accent2: "#F4E6D0" },
          },
        ],
      },
    ],
  },
];
