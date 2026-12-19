export interface MenuShowcaseSlide {
  id: "classic" | "botanical" | "indigo";
  image: string;
  name: string;
  theme: string;
}

export const MENU_SHOWCASE_SLIDES: MenuShowcaseSlide[] = [
  {
    id: "classic",
    image: "/marketing/digital-menu/classic-menu.webp",
    name: "Velvet Bistro",
    theme: "Classic",
  },
  {
    id: "botanical",
    image: "/marketing/digital-menu/botanical-menu.webp",
    name: "Moss & Mocha",
    theme: "Botanical",
  },
  {
    id: "indigo",
    image: "/marketing/digital-menu/indigo-menu.webp",
    name: "Azure Sushi",
    theme: "Indigo",
  },
];

export const MENU_SHOWCASE_INTERVAL_MS = 5000;
