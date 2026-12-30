import type {
  LeadCategory,
  ParsedLead,
  SocialPlatform,
} from "./types";

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

const AR_DIGIT_MAP: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
};

export function normalizeDigits(input: string): string {
  return (input || "").replace(/[٠-٩۰-۹]/g, (d) => AR_DIGIT_MAP[d] || d);
}

/** Normalizes Arabic letters for matching / dedupe purposes only (never for display). */
export function normalizeArabic(input: string): string {
  return (input || "")
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

export function decodeEntities(input: string): string {
  return (input || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

export function stripHtml(input: string): string {
  return decodeEntities((input || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Phone numbers (Egypt focused)                                       */
/* ------------------------------------------------------------------ */

/** Converts a raw phone into international digits (e.g. 201012345678). */
export function normalizePhone(raw: string, defaultCountry = "20"): string | null {
  if (!raw) return null;
  const cleaned = normalizeDigits(String(raw)).trim();
  const hasPlus = cleaned.startsWith("+") || cleaned.startsWith("00");
  let digits = cleaned.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("00")) digits = digits.slice(2);

  if (defaultCountry === "20") {
    // 0020 / +20
    if (digits.startsWith("20")) {
      const rest = digits.slice(2);
      if (/^1[0125]\d{8}$/.test(rest)) return `20${rest}`;
      if (/^[2-9]\d{7,8}$/.test(rest)) return `20${rest}`;
    }
    // local mobile 01012345678
    if (/^01[0125]\d{8}$/.test(digits)) return `20${digits.slice(1)}`;
    // local landline 0481234567
    if (/^0[2-9]\d{7,8}$/.test(digits)) return `20${digits.slice(1)}`;
    // mobile without leading zero 1012345678
    if (/^1[0125]\d{8}$/.test(digits)) return `20${digits}`;
    return null;
  }

  if (digits.length >= 10 && digits.length <= 15 && (hasPlus || digits.startsWith(defaultCountry))) {
    return digits;
  }
  return null;
}

export function formatPhone(phone?: string | null): string {
  if (!phone) return "";
  if (phone.startsWith("20") && phone.length === 12) {
    return `0${phone.slice(2)}`;
  }
  return phone;
}

export function extractPhones(text: string): string[] {
  if (!text) return [];
  const normalized = normalizeDigits(text);
  const found: string[] = [];
  const patterns = [
    /(?:\+?20|0020)[\s\-.]?1[0125](?:[\s\-.]?\d){8}(?!\d)/g,
    /(?<!\d)01[0125](?:[\s\-.]?\d){8}(?!\d)/g,
    /(?<!\d)0[2-9](?:[\s\-.]?\d){7,8}(?!\d)/g,
  ];
  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(normalized)) !== null) {
      const phone = normalizePhone(m[0]);
      if (phone && !found.includes(phone)) found.push(phone);
    }
  }
  return found;
}

/* ------------------------------------------------------------------ */
/* Social links                                                        */
/* ------------------------------------------------------------------ */

const FB_RESERVED = new Set([
  "groups", "posts", "post", "photo", "photos", "videos", "video", "watch",
  "reel", "reels", "share", "sharer", "login", "search", "hashtag", "events",
  "marketplace", "messages", "story", "stories", "permalink.php", "notes",
  "help", "policy", "policies", "settings", "bookmarks", "feed", "home.php",
  "pages", "people", "profile.php", "pg", "ads", "business", "login.php",
  "dialog", "plugins", "connect", "sharer.php", "checkpoint", "recover",
]);

const INSTAGRAM_RESERVED = new Set([
  "p", "reel", "reels", "explore", "tv", "stories", "accounts", "direct",
  "emoji", "developer", "about", "legal", "privacy", "terms", "api",
  "graphql", "challenge", "session", "web", "directory", "locations",
]);

const TIKTOK_RESERVED = new Set([
  "video", "tag", "music", "discover", "foryou", "live", "search", "upload",
  "login", "signup", "about", "legal", "t", "share",
]);

function normalizeHost(url: URL): string {
  return url.hostname.toLowerCase().replace(/^(www\.|m\.|web\.|mbasic\.|mobile\.)/, "");
}

export function normalizeSocialUrl(
  raw: string,
  expected?: SocialPlatform
): { platform: SocialPlatform; url: string } | null {
  if (!raw) return null;
  let value = decodeEntities(String(raw)).trim().replace(/[.,;،)）」』]+$/g, "");
  if (!value) return null;
  if (value.startsWith("//")) value = `https:${value}`;
  else if (!/^https?:\/\//i.test(value)) value = `https://${value}`;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  const host = normalizeHost(url);
  let platform: SocialPlatform | null = null;
  if (host === "facebook.com" || host === "fb.com" || host === "fb.me") platform = "facebook";
  else if (host === "instagram.com" || host === "instagr.am") platform = "instagram";
  else if (host === "tiktok.com") platform = "tiktok";
  if (!platform) return null;
  if (expected && platform !== expected) return null;

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  if (platform === "facebook") {
    if (host === "fb.me") {
      // Short link cannot be expanded without following redirects.
      return { platform, url: `https://fb.me/${segments.join("/")}` };
    }
    const first = segments[0].toLowerCase();
    if (first === "profile.php") {
      const id = url.searchParams.get("id");
      if (id && /^\d+$/.test(id)) return { platform, url: `https://www.facebook.com/profile.php?id=${id}` };
      return null;
    }
    if (first === "p" || first === "people" || first === "pages") {
      // /p/Name-123 or /people/Name-123
      const kept = segments.slice(0, 2).join("/");
      return { platform, url: `https://www.facebook.com/${kept}` };
    }
    if (FB_RESERVED.has(first)) return null;
    // For post/video links (/name/posts/123) derive the page profile link.
    const profile = segments[0];
    return { platform, url: `https://www.facebook.com/${profile}` };
  }

  if (platform === "instagram") {
    const first = segments[0].toLowerCase();
    if (INSTAGRAM_RESERVED.has(first)) return null;
    return { platform, url: `https://www.instagram.com/${segments[0]}/` };
  }

  // tiktok
  const first = segments[0];
  if (!first.startsWith("@") || first.length < 2) return null;
  if (segments[1] && TIKTOK_RESERVED.has(segments[1].toLowerCase())) {
    // video link -> still points to the creator profile
  }
  return { platform, url: `https://www.tiktok.com/${first}` };
}

export function detectSocialUrl(raw: string): { platform: SocialPlatform; url: string } | null {
  return normalizeSocialUrl(raw);
}

const SOCIAL_URL_RE =
  /(?:https?:\/\/)?(?:www\.|m\.|web\.|mbasic\.)?(?:facebook\.com|fb\.com|fb\.me|instagram\.com|instagr\.am|tiktok\.com)\/[^\s"'<>،)\]]+/gi;

export function extractSocialLinks(text: string): {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
} {
  const out: { facebook?: string; instagram?: string; tiktok?: string } = {};
  if (!text) return out;
  const matches = text.match(SOCIAL_URL_RE) || [];
  for (const m of matches) {
    const normalized = normalizeSocialUrl(m);
    if (!normalized) continue;
    if (!out[normalized.platform]) out[normalized.platform] = normalized.url;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Names / categories / dedupe                                         */
/* ------------------------------------------------------------------ */

const GENERIC_NAME_TOKENS = new Set([
  "مطعم", "مطاعم", "كافيه", "كافيهات", "كافي", "كوفي", "قهوه", "كافتيريا",
  "كافيتريا", "cafe", "cafes", "coffee", "restaurant", "restaurants", "shop",
  "store", "egypt", "مصر", "المنوفيه", "المنوفية", "منوفيه", "محافظه",
  "شبين", "الكوم", "شبين-الكوم", "shebin", "elkom", "shebeen", "shibin",
  "al", "el", "kom", "kawm",
]);

function meaningfulNameTokens(name: string, area?: string): string[] {
  const areaTokens = new Set(
    normalizeArabic(area || "")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter(Boolean)
  );
  return normalizeArabic(name || "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t && !GENERIC_NAME_TOKENS.has(t) && !areaTokens.has(t));
}

export function isGenericPlaceName(name: string, area?: string): boolean {
  return meaningfulNameTokens(name, area).length === 0;
}

export function nameKey(name: string, area?: string): string {
  const tokens = meaningfulNameTokens(name, area);
  const key = tokens.join(" ").trim();
  if (key) return key;
  return normalizeArabic(name || "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function cleanSocialTitle(title: string, platform: SocialPlatform): string {
  let name = stripHtml(title);
  // Remove hidden bidi / zero-width characters.
  name = name.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
  name = name.replace(/\s*\(@[\w.\-_]+\)\s*/g, " ");
  // Remove location suffixes like "| Shebin al-Kom" or "| شبين الكوم".
  name = name.replace(
    /\s*[|•·\-–—]\s*(?:shebin|shibin|shebeen)\s+(?:al|el)[\s-]?(?:kom|kawm).*$/i,
    ""
  );
  name = name.replace(/\s*[|•·\-–—]\s*شبين\s*-?\s*الكوم.*$/, "");
  if (platform === "facebook") {
    name = name.replace(/\s*[|•·\-–—]\s*(facebook|فيسبوك).*$/i, "");
  } else if (platform === "instagram") {
    name = name.replace(/\s*[|•·\-–—]\s*(instagram|انستجرام|إنستجرام|انستقرام).*$/i, "");
  } else {
    name = name.replace(/\s*[|•·\-–—]\s*(tiktok|تيك توك|تيكتوك).*$/i, "");
  }
  name = name.replace(/\s*[|•·\-–—]\s*(يلوبيدجز|yellowpages|tripadvisor|restaurant guru|menu egypt|elmenus|طلبات|talabat).*$/i, "");
  return name.replace(/^["'«»\s]+|["'«»\s]+$/g, "").trim();
}

const CAFE_RE = /كافيه|كافي|كوفي|قهوه|قهوة|كافيتريا|كافتيريا|coffee|cafe|cafeteria/;
const RESTAURANT_RE =
  /مطعم|مطاعم|مشويات|مشوي|كشري|بيتزا|بروست|شاورما|فول|طعميه|طعمية|فلافل|سمك|كباب|مأكولات|ماكولات|اكل|أكل|حلواني|حلويات|restaurant|food|grill|pizza|burger|shawarma|fried/;

export function classifyCategory(text: string, fallback: LeadCategory = "other"): LeadCategory {
  const n = normalizeArabic(text || "");
  if (CAFE_RE.test(n)) return "cafe";
  if (RESTAURANT_RE.test(n)) return "restaurant";
  return fallback;
}

export function isValidLeadName(name: string): boolean {
  const cleaned = (name || "").replace(/\s+/g, " ").trim();
  if (cleaned.length < 2 || cleaned.length > 120) return false;
  if (/^[\d\s+\-().]+$/.test(cleaned)) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* Smart paste                                                         */
/* ------------------------------------------------------------------ */

function cleanLabeledValue(value: string): string {
  return value
    .replace(
      /^\s*(?:الاسم|اسم(?:\s*المكان|\s*المطعم|\s*الكافيه|\s*الكافيهات|\s*المحل)?|name(?:\s*of\s*place)?|place)\s*[:：-]\s*/i,
      ""
    )
    .replace(/^\s*(?:رقم(?:\s*التليفون|\s*الهاتف|\s*الموبايل)?|تليفون|موبايل|هاتف|واتساب|whatsapp|phone|tel|mobile)\s*[:：-]\s*/i, "")
    .replace(/^\s*(?:فيسبوك|فيس بوك|facebook|fb)\s*[:：-]\s*/i, "")
    .replace(/^\s*(?:انستجرام|إنستجرام|انستقرام|instagram|insta)\s*[:：-]\s*/i, "")
    .replace(/^\s*(?:تيك توك|تيكتوك|tiktok)\s*[:：-]\s*/i, "")
    .trim();
}

function parseRecord(raw: string, defaults: { area: string; category: LeadCategory }): ParsedLead | null {
  const line = raw.trim();
  if (!line) return null;

  const phones = extractPhones(line);
  const socials = extractSocialLinks(line);

  // Split possible name/contact segments.
  const segments = line
    .split(/\s*[|\t]\s*|\s+[-–—]\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  let name = "";
  for (const seg of segments) {
    const candidate = cleanLabeledValue(seg);
    if (!candidate) continue;
    if (/^\+?[\d\s().\-]+$/.test(candidate)) continue;
    if (/^https?:\/\//i.test(candidate) || /^(?:www\.)?(?:facebook|fb|instagram|tiktok)\.com\//i.test(candidate)) continue;
    if (extractPhones(candidate).length > 0 && candidate.replace(/[\d\s+\-().]/g, "").length < 3) continue;
    // Remove trailing phone / url from name if glued in one segment.
    const cleaned = candidate
      .replace(SOCIAL_URL_RE, " ")
      .replace(/(?:\+?20|0020)?[\s\-.]?01[0125](?:[\s\-.]?\d){8}/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^[-–—:،,\s]+|[-–—:،,\s]+$/g, "")
      .trim();
    if (isValidLeadName(cleaned)) {
      name = cleaned;
      break;
    }
  }

  if (!name) return null;
  return {
    name,
    category: classifyCategory(line, defaults.category),
    area: defaults.area,
    phone: phones[0],
    facebook: socials.facebook,
    instagram: socials.instagram,
    tiktok: socials.tiktok,
  };
}

/**
 * Parses free-form pasted text (CSV-like lines, lists, or a block copied from
 * Google Maps / Facebook) into candidate leads using regex extraction.
 */
export function parseSmartPaste(
  text: string,
  defaults: { area: string; category: LeadCategory }
): ParsedLead[] {
  const raw = (text || "").replace(/\r/g, "").trim();
  if (!raw) return [];

  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const contactLines = lines.filter(
    (l) => extractPhones(l).length > 0 || Object.keys(extractSocialLinks(l)).length > 0
  );

  const results: ParsedLead[] = [];
  const seen = new Set<string>();

  const push = (lead: ParsedLead | null) => {
    if (!lead) return;
    const key = `${nameKey(lead.name, lead.area)}|${lead.phone || ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(lead);
  };

  const hasSeparators = lines.some((l) => /[|\t]|\s+[-–—]\s+/.test(l));

  if (lines.length > 1 && contactLines.length >= 2 && hasSeparators) {
    // Many records, one per line.
    for (const line of lines) push(parseRecord(line, defaults));
  } else if (contactLines.length === 0 && lines.every((l) => l.length <= 80)) {
    // A plain list of names.
    for (const line of lines) {
      const lead = parseRecord(line, defaults);
      if (lead) push(lead);
    }
  } else {
    // One block copied as a whole (e.g. from a Facebook page or Maps card).
    const blockLead = parseRecord(lines.join(" | "), defaults);
    if (blockLead) {
      // If the block had no contacts but had multiple lines, try each line as name.
      push(blockLead);
    } else {
      for (const line of lines) push(parseRecord(line, defaults));
    }
  }

  return results;
}

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */

export function whatsappLink(phone: string | undefined, message?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function searchLinks(name: string, area: string) {
  const q = encodeURIComponent(`${name} ${area}`.trim());
  return {
    facebook: `https://www.facebook.com/search/pages/?q=${q}`,
    instagram: `https://www.google.com/search?q=${encodeURIComponent(`site:instagram.com ${name} ${area}`)}`,
    tiktok: `https://www.google.com/search?q=${encodeURIComponent(`site:tiktok.com ${name} ${area}`)}`,
    google: `https://www.google.com/search?q=${encodeURIComponent(`"${name}" ${area} تليفون فيسبوك`)}`,
  };
}
