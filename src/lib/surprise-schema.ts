export interface GalleryPhoto {
  url: string;
  caption: string;
}

export type SurpriseTheme = "classic" | "birthday";

export const SURPRISE_THEMES: SurpriseTheme[] = ["classic", "birthday"];

export function normalizeSurpriseTheme(value: unknown): SurpriseTheme {
  return value === "birthday" ? "birthday" : "classic";
}

export interface Surprise {
  id?: string;
  theme?: SurpriseTheme;
  title: string;
  message: string;
  password: string;
  senderName?: string;
  recipientName?: string;
  musicUrl?: string;
  songTitle?: string;
  songArtist?: string;
  coverPhoto?: string;
  caption?: string;
  startDate?: string;
  startDateLabel?: string;
  confessionDate?: string;
  confessionLabel?: string;
  photos?: GalleryPhoto[];
  finalLetter?: string;
  active: boolean;
  createdAt?: number;
  createdVia?: "admin" | "link";
}

export interface SurpriseViewData {
  id?: string;
  theme?: SurpriseTheme;
  title: string;
  message: string;
  senderName?: string;
  recipientName?: string;
  musicUrl?: string;
  songTitle?: string;
  songArtist?: string;
  coverPhoto?: string;
  caption?: string;
  startDate?: string;
  startDateLabel?: string;
  confessionDate?: string;
  confessionLabel?: string;
  photos?: GalleryPhoto[];
  finalLetter?: string;
  active?: boolean;
  createdAt?: number;
  createdVia?: "admin" | "link";
}

export function validateSurprise(data: Partial<Surprise>): string | null {
  if (!data.title?.trim()) return "العنوان مطلوب";
  if (!data.message?.trim()) return "الرسالة مطلوبة";
  if (!data.password?.trim()) return "كلمة السر مطلوبة";
  return null;
}
