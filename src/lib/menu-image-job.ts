import type { MenuItem } from "./cafe-schema";

export const MENU_IMAGES_EVENT = "gotap:generate-menu-images";
export const MENU_IMAGE_QUOTA_STORAGE_KEY = "gotap_menu_image_quota_reset_at";

export interface MenuImageJobItem {
  index: number;
  name: string;
  description?: string;
  category?: string;
  /** Pre-computed English image prompt (skips prompt generation when present). */
  prompt?: string;
}

export interface MenuImageJobDetail {
  menuId: string;
  menuName: string;
  items: MenuImageJobItem[];
}

export interface MenuImageStats {
  total: number;
  withImage: number;
  pending: number;
  failed: number;
  skipped: number;
}

export function getMenuImageStats(items: MenuItem[] | undefined): MenuImageStats {
  const list = Array.isArray(items) ? items : [];
  let withImage = 0;
  let pending = 0;
  let failed = 0;
  let skipped = 0;
  for (const item of list) {
    if (item.image) {
      withImage += 1;
      continue;
    }
    if (item.imageStatus === "pending") pending += 1;
    else if (item.imageStatus === "failed") failed += 1;
    else if (item.imageStatus === "skipped") skipped += 1;
  }
  return { total: list.length, withImage, pending, failed, skipped };
}
