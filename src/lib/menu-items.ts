import type { MenuItem, MenuItemImageStatus } from "./cafe-schema";

const IMAGE_STATUSES: MenuItemImageStatus[] = ["pending", "done", "failed", "skipped"];

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

/** Normalizes one raw Firestore menu item, preserving AI image fields. */
export function normalizeMenuItem(raw: Record<string, unknown>): MenuItem {
  const prices = (raw.prices as { label: string; price: string }[] | undefined) || [];
  const status = raw.imageStatus as MenuItemImageStatus | undefined;
  const item: MenuItem = {
    name: (raw.name as string) || "",
    price: (raw.price as string) || "",
    category: (raw.category as string) || "",
    size: asString(raw.size),
    description: asString(raw.description),
    prices,
    sizes:
      (raw.sizes as { label: string; price: string }[] | undefined) ||
      prices ||
      [],
  };
  const image = asString(raw.image);
  if (image) item.image = image;
  const imagePrompt = asString(raw.imagePrompt);
  if (imagePrompt) item.imagePrompt = imagePrompt;
  if (status && IMAGE_STATUSES.includes(status)) item.imageStatus = status;
  if (typeof raw.imageUpdatedAt === "number") item.imageUpdatedAt = raw.imageUpdatedAt;
  return item;
}

export function normalizeMenuItems(rawItems: unknown): MenuItem[] {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map(normalizeMenuItem);
}
