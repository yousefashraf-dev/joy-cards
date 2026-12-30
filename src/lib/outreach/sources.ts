import {
  classifyCategory,
  cleanSocialTitle,
  decodeEntities,
  detectSocialUrl,
  extractPhones,
  extractSocialLinks,
  isGenericPlaceName,
  isValidLeadName,
  nameKey,
  normalizeArabic,
  normalizePhone,
  normalizeSocialUrl,
  stripHtml,
} from "./extract";
import { requestText } from "./http";
import type {
  DiscoveredLead,
  LeadCategory,
  SocialPlatform,
  SourceEvent,
} from "./types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36";

/* ------------------------------------------------------------------ */
/* Fetch helpers                                                       */
/* ------------------------------------------------------------------ */

async function fetchText(
  url: string,
  timeoutMs: number,
  headers: Record<string, string> = {}
): Promise<{ status: number; text: string }> {
  const res = await requestText(url, {
    headers: {
      "User-Agent": UA,
      "Accept-Language": "ar-EG,ar;q=0.9,en;q=0.8",
      Accept: "text/html,application/json;q=0.9,*/*;q=0.8",
      ...headers,
    },
    timeoutMs,
  });
  return { status: res.status, text: res.text };
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label}: انتهى الوقت المسموح`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

/* ------------------------------------------------------------------ */
/* DuckDuckGo HTML search (free, no key)                               */
/* ------------------------------------------------------------------ */

export interface DdgResult {
  title: string;
  url: string;
  snippet: string;
}

function resolveDdgHref(href: string): string | null {
  let h = decodeEntities(href).trim();
  if (!h) return null;
  if (h.startsWith("//")) h = `https:${h}`;
  try {
    const u = new URL(h);
    if (u.hostname.endsWith("duckduckgo.com")) {
      if (u.pathname.startsWith("/l/")) {
        const target = u.searchParams.get("uddg");
        if (!target) return null;
        const decoded = decodeURIComponent(target);
        return /^https?:\/\//i.test(decoded) ? decoded : null;
      }
      return null; // ads / internal links
    }
    return u.toString();
  } catch {
    return null;
  }
}

const ddgCache = new Map<string, { at: number; results: DdgResult[] }>();
let ddgBlockedUntil = 0;

export async function searchDuckDuckGo(
  query: string,
  limit = 10,
  offset = 0
): Promise<DdgResult[]> {
  const safeOffset = Math.max(0, Math.min(50, Math.floor(offset || 0)));
  const cacheKey = `${query}|${safeOffset}`;
  const cached = ddgCache.get(cacheKey);
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) {
    return cached.results.slice(0, limit);
  }
  if (Date.now() < ddgBlockedUntil) {
    throw new Error("DuckDuckGo حظر البحث مؤقتاً — استنى دقيقة وجرب تاني");
  }

  const offsetParam = safeOffset > 0 ? `&s=${safeOffset}` : "";
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}${offsetParam}`;
  const { status, text } = await fetchText(url, 12000);
  if (status === 202 || status === 429) {
    ddgBlockedUntil = Date.now() + 75 * 1000;
    throw new Error("DuckDuckGo حظر البحث مؤقتاً — استنى دقيقة وجرب تاني");
  }
  if (status !== 200) {
    throw new Error(`DuckDuckGo HTTP ${status}`);
  }

  const titles: { title: string; url: string }[] = [];
  const snippets: string[] = [];

  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorRe.exec(text)) !== null) {
    const attrs = match[1] || "";
    const body = match[2] || "";
    const classMatch = attrs.match(/class="([^"]*)"/i);
    if (!classMatch) continue;
    const classes = classMatch[1];
    if (/\bresult__a\b/.test(classes)) {
      const hrefMatch = attrs.match(/href="([^"]*)"/i);
      if (!hrefMatch) continue;
      const resolved = resolveDdgHref(hrefMatch[1]);
      if (!resolved) continue;
      const title = stripHtml(body);
      if (!title) continue;
      titles.push({ title, url: resolved });
    } else if (/\bresult__snippet\b/.test(classes)) {
      snippets.push(stripHtml(body));
    }
  }

  const results = titles.slice(0, limit).map((item, i) => ({
    ...item,
    snippet: snippets[i] || "",
  }));
  ddgCache.set(cacheKey, { at: Date.now(), results });
  return results;
}

/* ------------------------------------------------------------------ */
/* DuckDuckGo discovery                                                */
/* ------------------------------------------------------------------ */

type QueryTemplate = (area: string) => string;

const CAFE_QUERY_TEMPLATES: QueryTemplate[] = [
  (a) => `site:facebook.com كافيهات ${a}`,
  (a) => `site:instagram.com كافيهات ${a}`,
  (a) => `كافيهات ${a} انستجرام`,
  (a) => `كافيهات ${a} تليفون`,
  (a) => `كافيهات ${a} فيسبوك`,
  (a) => `كافي شوب ${a}`,
  (a) => `كافيه ${a}`,
  (a) => `قهوة ${a} انستجرام`,
  (a) => `كوفي شوب ${a}`,
  (a) => `كافيهات ${a} وسط البلد`,
  (a) => `site:tiktok.com كافيه ${a}`,
  (a) => `كافيهات ${a} شارع`,
];

const RESTAURANT_QUERY_TEMPLATES: QueryTemplate[] = [
  (a) => `site:facebook.com مطاعم ${a}`,
  (a) => `site:instagram.com مطاعم ${a}`,
  (a) => `مطاعم ${a} تليفون`,
  (a) => `مطاعم ${a} فيسبوك`,
  (a) => `مطاعم ${a} انستجرام`,
  (a) => `مشويات ${a}`,
  (a) => `بيتزا ${a}`,
  (a) => `كشري ${a}`,
  (a) => `بروست ${a}`,
  (a) => `شاورما ${a}`,
  (a) => `مطاعم ${a} دليفري`,
  (a) => `site:tiktok.com مطعم ${a}`,
];

interface DdgDiscoveryQuery {
  query: string;
  category: LeadCategory;
  offset: number;
}

function buildDdgQueries(
  area: string,
  categories: LeadCategory[],
  round: number
): DdgDiscoveryQuery[] {
  const active = categories.filter(
    (c): c is "cafe" | "restaurant" => c === "cafe" || c === "restaurant"
  );
  const perCategory: Partial<Record<"cafe" | "restaurant", DdgDiscoveryQuery[]>> = {};

  for (const category of active) {
    const templates = category === "cafe" ? CAFE_QUERY_TEMPLATES : RESTAURANT_QUERY_TEMPLATES;
    const list: DdgDiscoveryQuery[] = [];
    // Two query variants per round. Once the templates cycle, move to deeper
    // result pages so repeated searches keep surfacing new places.
    for (let j = 0; j < 2; j++) {
      const slot = round * 2 + j;
      const index = slot % templates.length;
      const cycle = Math.floor(slot / templates.length);
      const offset = (cycle % 3) * 10;
      list.push({ query: templates[index](area), category, offset });
    }
    perCategory[category] = list;
  }

  // Interleave categories so throttling still leaves us with results from both.
  const queries: DdgDiscoveryQuery[] = [];
  const maxLen = Math.max(0, ...Object.values(perCategory).map((l) => (l ? l.length : 0)));
  for (let i = 0; i < maxLen; i++) {
    for (const category of active) {
      const item = perCategory[category]?.[i];
      if (item) queries.push(item);
    }
  }
  return queries;
}

const ARTICLE_TITLE_RE =
  /دليلك|أفضل\s+(كافيهات|مطاعم|اماكن|أماكن)|افضل\s+(كافيهات|مطاعم)|احلي\s+(كافيهات|مطاعم)|أحلى\s+(كافيهات|مطاعم)|أماكن\s+الخروج|اسعارها|أسعارها|قائمة\s+(أفضل|افضل)/;

async function duckduckgoDiscover(params: {
  area: string;
  categories: LeadCategory[];
  round?: number;
}): Promise<{ items: DiscoveredLead[]; detail: string }> {
  const { area, categories } = params;
  const round = Math.max(0, Math.floor(params.round || 0));
  const queries = buildDdgQueries(area, categories, round);
  const start = Date.now();
  const deadlineMs = 24000;

  const items: DiscoveredLead[] = [];
  const seen = new Set<string>();
  let okQueries = 0;
  let failedQueries = 0;
  let lastError = "";

  for (const { query, category, offset } of queries) {
    if (Date.now() - start > deadlineMs) break;
    try {
      const results = await searchDuckDuckGo(query, 10, offset);
      okQueries += 1;
      for (const r of results) {
        const social = detectSocialUrl(r.url);
        if (!social) continue; // only profile links become candidates

        const name = cleanSocialTitle(r.title, social.platform);
        if (!isValidLeadName(name) || isGenericPlaceName(name, area)) continue;
        if (name.length > 60 || ARTICLE_TITLE_RE.test(name)) continue;

        const dedupeKey = `${social.platform}:${social.url.toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const phones = extractPhones(`${r.title} ${r.snippet}`);
        const refined = classifyCategory(`${name} ${r.snippet}`, category);
        const item: DiscoveredLead = {
          name,
          category: refined === "other" ? category : refined,
          area,
          source: "duckduckgo",
          sourceUrl: r.url,
          snippet: r.snippet || undefined,
        };
        if (phones[0]) item.phone = phones[0];
        item[social.platform] = social.url;
        items.push(item);
      }
    } catch (error) {
      failedQueries += 1;
      lastError = error instanceof Error ? error.message : String(error);
      if (lastError.includes("حظر")) break;
    }
    // Small pause to be polite with the free endpoint.
    await new Promise((r) => setTimeout(r, 1200));
  }

  if (okQueries === 0) {
    throw new Error(lastError || "تعذر الاتصال ببحث DuckDuckGo");
  }

  const roundNote = round > 0 ? ` (جولة ${round + 1})` : "";
  const detail =
    failedQueries > 0
      ? `تم تشغيل ${okQueries} بحث${roundNote} (فشل ${failedQueries})`
      : `تم تشغيل ${okQueries} بحث${roundNote}`;
  return { items, detail };
}

/* ------------------------------------------------------------------ */
/* MenuEgypt directory (Shebin El-Kom)                                 */
/* ------------------------------------------------------------------ */

const SHEBIN_LAT = 30.554;
const SHEBIN_LON = 31.01;

// Filter out non-target listings and branches from other cities that appear on the directory page.
const MENUEGYPT_SKIP_RE =
  /أسواق|اسواق|سوبر\s*ماركت|هايبر|بقاله|بقالة|صيدليه|صيدلية|اسيوط|أسيوط|الدقي|الدقى|مدينة نصر|مدينه نصر|جسر السويس|الف مسكن|ألف مسكن|الزقازيق|طنطا|المنصورة|الاسكندرية|الإسكندرية|بورسعيد|السويس|دمياط|الفيوم|سوهاج|قنا|الأقصر|الاقصر|أسوان|اسوان|الغردقة|الغردقه|شرم الشيخ|مطروح|المنيا|بنى سويف|بني سويف|دمنهور|بنها|كفر الشيخ|شبين القناطر|العاشر|التجمع|المعادى|المعادي|المهندسين|مصر الجديدة|شبرا|حلوان|الهرم|فيصل/;

function isShebinArea(area: string): boolean {
  return normalizeArabic(area).includes("شبين");
}

async function menuegyptDiscover(area: string): Promise<{ items: DiscoveredLead[]; detail: string }> {
  if (!isShebinArea(area)) {
    return { items: [], detail: "دليل MenuEgypt متاح حالياً لشبين الكوم فقط" };
  }
  const url = `https://menuegypt.com/ar/menus/${encodeURIComponent("شبين-الكوم")}`;
  const { status, text } = await fetchText(url, 22000);
  if (status !== 200) throw new Error(`MenuEgypt HTTP ${status}`);

  const items: DiscoveredLead[] = [];
  const seen = new Set<string>();
  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorRe.exec(text)) !== null) {
    const attrs = match[1] || "";
    const hrefMatch = attrs.match(/href="([^"]*)"/i);
    if (!hrefMatch) continue;
    const href = decodeEntities(hrefMatch[1]);
    if (!/^https:\/\/menuegypt\.com\/ar\//i.test(href)) continue;
    if (href.includes("/menus/")) continue;

    const relMatch = attrs.match(/rel="([^"]*)"/i);
    const titleMatch = attrs.match(/title="([^"]*)"/i);
    const rel = relMatch ? decodeEntities(relMatch[1]) : "";
    let name = rel
      .replace(/شبين\s*-?\s*الكوم/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!name && titleMatch) {
      name = decodeEntities(titleMatch[1])
        .replace(/^منيو\s+/, "")
        .replace(/شبين\s*-?\s*الكوم.*$/, "")
        .replace(/\s+/g, " ")
        .trim();
    }
    if (!isValidLeadName(name)) continue;
    if (MENUEGYPT_SKIP_RE.test(name)) continue;
    // The directory occasionally includes stray Latin-only junk pages.
    if (/^[A-Za-z][A-Za-z\s.'-]+$/.test(name)) continue;

    const key = nameKey(name, "شبين الكوم");
    if (!key || seen.has(key)) continue;
    seen.add(key);

    items.push({
      name,
      category: classifyCategory(name, "restaurant"),
      area,
      source: "menuegypt",
      sourceUrl: href,
    });
  }

  if (items.length === 0) throw new Error("لم يتم العثور على أماكن في دليل MenuEgypt");
  return { items: items.slice(0, 80), detail: `${items.length} مكان من دليل MenuEgypt` };
}

/* ------------------------------------------------------------------ */
/* OpenStreetMap (Overpass)                                            */
/* ------------------------------------------------------------------ */

async function geocodeArea(area: string): Promise<{ lat: number; lon: number } | null> {
  if (isShebinArea(area)) return { lat: SHEBIN_LAT, lon: SHEBIN_LON };
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(`${area} مصر`)}`;
    const { status, text } = await fetchText(url, 10000, {
      Accept: "application/json",
      "Accept-Encoding": "identity",
    });
    if (status !== 200) return null;
    const data = JSON.parse(text) as { lat: string; lon: string }[];
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = Number(data[0].lat);
    const lon = Number(data[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  } catch {
    return null;
  }
}

function socialFromOsmTag(value: string | undefined, platform: "facebook" | "instagram" | "tiktok"): string | undefined {
  if (!value) return undefined;
  const clean = value.trim();
  if (!clean) return undefined;
  if (/^https?:\/\//i.test(clean) || /(facebook|instagram|tiktok)\.com/i.test(clean)) {
    return normalizeSocialUrl(clean, platform)?.url;
  }
  const handle = clean.replace(/^@/, "").split(/[\s;,]/)[0];
  if (!handle) return undefined;
  const base =
    platform === "facebook"
      ? `https://www.facebook.com/${handle}`
      : platform === "instagram"
        ? `https://www.instagram.com/${handle}`
        : `https://www.tiktok.com/@${handle}`;
  return normalizeSocialUrl(base, platform)?.url;
}

async function osmDiscover(area: string): Promise<{ items: DiscoveredLead[]; detail: string }> {
  const coords = await geocodeArea(area);
  if (!coords) throw new Error("تعذر تحديد موقع المنطقة على الخريطة");

  const query = `[out:json][timeout:15];(node["amenity"~"^(cafe|restaurant|fast_food)$"](around:7000,${coords.lat},${coords.lon});way["amenity"~"^(cafe|restaurant|fast_food)$"](around:7000,${coords.lat},${coords.lon}););out center tags;`;
  const endpoints = [
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass-api.de/api/interpreter",
  ];

  let text = "";
  let lastError = "";
  for (const endpoint of endpoints) {
    try {
      const res = await fetchText(`${endpoint}?data=${encodeURIComponent(query)}`, 14000, {
        Accept: "application/json",
        "Accept-Encoding": "identity",
      });
      if (res.status === 200) {
        text = res.text;
        break;
      }
      lastError = `HTTP ${res.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      console.error("[outreach/osm] endpoint failed:", endpoint, lastError);
    }
  }
  if (!text) throw new Error(`OpenStreetMap: ${lastError || "تعذر الاتصال"}`);

  let data: { elements?: { type?: string; id?: number; tags?: Record<string, string> }[] };
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("OpenStreetMap: رد غير صالح");
  }

  const items: DiscoveredLead[] = [];
  const seen = new Set<string>();
  for (const el of data.elements || []) {
    const tags = el.tags || {};
    const name = (tags.name || tags["name:ar"] || tags["name:en"] || "").trim();
    if (!isValidLeadName(name)) continue;
    const key = nameKey(name, area);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const category: LeadCategory = tags.amenity === "cafe" ? "cafe" : "restaurant";
    const item: DiscoveredLead = {
      name,
      category,
      area,
      source: "osm",
      sourceUrl: el.type && el.id ? `https://www.openstreetmap.org/${el.type}/${el.id}` : undefined,
    };

    const rawPhone = tags.phone || tags["contact:phone"] || tags.mobile || tags["contact:mobile"] || "";
    const phones = extractPhones(rawPhone);
    if (phones[0]) item.phone = phones[0];
    else {
      const normalized = normalizePhone(rawPhone.split(/[;,]/)[0] || "");
      if (normalized) item.phone = normalized;
    }

    const facebook = socialFromOsmTag(tags["contact:facebook"], "facebook");
    if (facebook) item.facebook = facebook;
    const instagram = socialFromOsmTag(tags["contact:instagram"], "instagram");
    if (instagram) item.instagram = instagram;
    const tiktok = socialFromOsmTag(tags["contact:tiktok"], "tiktok");
    if (tiktok) item.tiktok = tiktok;

    if (tags.website) {
      const social = detectSocialUrl(tags.website);
      if (social && !item[social.platform]) item[social.platform] = social.url;
    }
    if (tags["addr:street"]) item.snippet = String(tags["addr:street"]);

    items.push(item);
  }

  return { items, detail: `${items.length} مكان من OpenStreetMap` };
}

/* ------------------------------------------------------------------ */
/* Foursquare Places (free tier, no credit card, needs API key)        */
/* ------------------------------------------------------------------ */

interface FoursquarePlace {
  fsq_place_id?: string;
  name?: string;
  tel?: string | null;
  website?: string | null;
  social_media?: {
    facebook_id?: string | null;
    instagram?: string | null;
  } | null;
  categories?: { fsq_category_id?: string; name?: string }[];
  location?: {
    formatted_address?: string;
    locality?: string;
    region?: string;
  };
}

function socialUrlFromHandle(
  raw: string | null | undefined,
  platform: SocialPlatform
): string | undefined {
  if (!raw) return undefined;
  const value = raw.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) {
    return normalizeSocialUrl(value, platform)?.url;
  }
  const handle = value.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  if (!handle) return undefined;
  const url =
    platform === "instagram"
      ? `https://www.instagram.com/${handle}`
      : platform === "facebook"
        ? `https://www.facebook.com/${handle}`
        : `https://www.tiktok.com/@${handle}`;
  return normalizeSocialUrl(url, platform)?.url;
}

async function foursquareDiscover(params: {
  area: string;
  categories: LeadCategory[];
}): Promise<{ items: DiscoveredLead[]; detail: string }> {
  const key = (process.env.FOURSQUARE_API_KEY || "").trim();
  if (!key) {
    return {
      items: [],
      detail: "غير مفعّل — أضف FOURSQUARE_API_KEY المجاني (بدون بطاقة) من foursquare.com/developers",
    };
  }

  const { area, categories } = params;
  const coords = await geocodeArea(area);
  if (!coords) throw new Error("تعذر تحديد موقع المنطقة");

  const queries: { query: string; fallback: LeadCategory }[] = [];
  if (categories.includes("cafe")) {
    queries.push({ query: "cafe", fallback: "cafe" });
    queries.push({ query: "coffee", fallback: "cafe" });
  }
  if (categories.includes("restaurant")) {
    queries.push({ query: "restaurant", fallback: "restaurant" });
    queries.push({ query: "مطعم", fallback: "restaurant" });
  }
  if (queries.length === 0) {
    queries.push({ query: "cafe", fallback: "cafe" });
    queries.push({ query: "restaurant", fallback: "restaurant" });
  }

  const items: DiscoveredLead[] = [];
  const seen = new Set<string>();
  let okCalls = 0;
  let lastError = "";

  for (const q of queries) {
    try {
      const searchParams = new URLSearchParams({
        query: q.query,
        ll: `${coords.lat},${coords.lon}`,
        radius: "7000",
        limit: "50",
        sort: "DISTANCE",
        fields: "fsq_place_id,name,location,tel,website,social_media,categories,latitude,longitude",
      });
      const res = await requestText(
        `https://places-api.foursquare.com/places/search?${searchParams.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${key}`,
            "X-Places-Api-Version": "2025-06-17",
            Accept: "application/json",
          },
          timeoutMs: 16000,
        }
      );
      if (res.status === 401 || res.status === 403) {
        throw new Error("مفتاح Foursquare مرفوض — تأكد أنه Service API Key");
      }
      if (res.status !== 200) {
        lastError = `HTTP ${res.status}`;
        continue;
      }
      okCalls += 1;

      let data: { results?: FoursquarePlace[] };
      try {
        data = JSON.parse(res.text) as { results?: FoursquarePlace[] };
      } catch {
        lastError = "رد غير صالح من Foursquare";
        continue;
      }

      for (const place of data.results || []) {
        const name = (place.name || "").replace(/\s+/g, " ").trim();
        if (!isValidLeadName(name) || isGenericPlaceName(name, area)) continue;

        const keyName = nameKey(name, area);
        if (!keyName || seen.has(keyName)) continue;
        seen.add(keyName);

        const categoryText = (place.categories || [])
          .map((c) => c.name || "")
          .join(" ");
        const refined = classifyCategory(`${categoryText} ${name}`, q.fallback);

        const item: DiscoveredLead = {
          name,
          category: refined === "other" ? q.fallback : refined,
          area,
          source: "foursquare",
          snippet: place.location?.formatted_address || undefined,
        };

        if (place.tel) {
          const phone = extractPhones(place.tel)[0] || normalizePhone(place.tel) || undefined;
          if (phone) item.phone = phone;
        }
        const instagram = socialUrlFromHandle(place.social_media?.instagram, "instagram");
        if (instagram) item.instagram = instagram;
        const facebook = socialUrlFromHandle(place.social_media?.facebook_id, "facebook");
        if (facebook) item.facebook = facebook;

        if (place.website) {
          const social = detectSocialUrl(place.website);
          if (social && !item[social.platform]) item[social.platform] = social.url;
        }
        items.push(item);
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (lastError.includes("مرفوض")) throw new Error(lastError);
    }
  }

  if (okCalls === 0) {
    throw new Error(lastError || "تعذر الاتصال بـ Foursquare");
  }
  return { items, detail: `${items.length} مكان من Foursquare (${okCalls} بحث)` };
}

/* ------------------------------------------------------------------ */
/* Director: run all sources in parallel, merge & dedupe               */
/* ------------------------------------------------------------------ */

function hasAnyContact(item: DiscoveredLead): boolean {
  return !!(item.phone || item.facebook || item.instagram || item.tiktok);
}

function mergeInto(base: DiscoveredLead, incoming: DiscoveredLead): void {
  if (!base.phone && incoming.phone) base.phone = incoming.phone;
  if (!base.facebook && incoming.facebook) base.facebook = incoming.facebook;
  if (!base.instagram && incoming.instagram) base.instagram = incoming.instagram;
  if (!base.tiktok && incoming.tiktok) base.tiktok = incoming.tiktok;
  if (!base.sourceUrl && incoming.sourceUrl) base.sourceUrl = incoming.sourceUrl;
  if (!base.snippet && incoming.snippet) base.snippet = incoming.snippet;
  if (incoming.source && incoming.source !== base.source) {
    base.sources = Array.from(new Set([...(base.sources || [base.source]), incoming.source]));
  }
}

export async function runDiscovery(params: {
  area: string;
  categories: LeadCategory[];
  round?: number;
}): Promise<{ candidates: DiscoveredLead[]; events: SourceEvent[] }> {
  const area = params.area.trim() || "شبين الكوم";
  const categories = params.categories.length
    ? params.categories
    : (["cafe", "restaurant"] as LeadCategory[]);
  const round = Math.max(0, Math.floor(params.round || 0));

  const tasks: {
    source: string;
    label: string;
    timeoutMs: number;
    run: () => Promise<{ items: DiscoveredLead[]; detail: string }>;
  }[] = [
    {
      source: "foursquare",
      label: "Foursquare Places",
      timeoutMs: 45000,
      run: () => foursquareDiscover({ area, categories }),
    },
    {
      source: "duckduckgo",
      label: "بحث الويب (DuckDuckGo)",
      timeoutMs: 30000,
      run: () => duckduckgoDiscover({ area, categories, round }),
    },
    {
      source: "menuegypt",
      label: "دليل MenuEgypt",
      timeoutMs: 28000,
      run: () => menuegyptDiscover(area),
    },
    {
      source: "osm",
      label: "OpenStreetMap",
      timeoutMs: 45000,
      run: () => osmDiscover(area),
    },
  ];

  const settled = await Promise.allSettled(
    tasks.map((t) => withTimeout(t.run(), t.timeoutMs, t.label))
  );

  const events: SourceEvent[] = [];
  const all: DiscoveredLead[] = [];

  settled.forEach((result, i) => {
    const task = tasks[i];
    if (result.status === "fulfilled") {
      const items = result.value.items || [];
      all.push(...items);
      events.push({
        source: task.source,
        label: task.label,
        ok: true,
        count: items.length,
        message: result.value.detail || `${items.length} نتيجة`,
      });
    } else {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      events.push({
        source: task.source,
        label: task.label,
        ok: false,
        count: 0,
        message: reason,
      });
    }
  });

  // Merge & dedupe by normalized name and by phone.
  const byName = new Map<string, DiscoveredLead>();
  const byPhone = new Map<string, DiscoveredLead>();
  const merged: DiscoveredLead[] = [];

  for (const item of all) {
    if (!isValidLeadName(item.name)) continue;
    const key = nameKey(item.name, area);
    const phoneKey = item.phone ? normalizePhone(item.phone) || item.phone : "";
    const existing = (key && byName.get(key)) || (phoneKey && byPhone.get(phoneKey)) || undefined;

    if (existing) {
      mergeInto(existing, item);
      if (phoneKey && !byPhone.has(phoneKey)) byPhone.set(phoneKey, existing);
      if (key && !byName.has(key)) byName.set(key, existing);
    } else {
      const candidate: DiscoveredLead = { ...item, area };
      merged.push(candidate);
      if (key) byName.set(key, candidate);
      if (phoneKey) byPhone.set(phoneKey, candidate);
    }
  }

  merged.sort((a, b) => {
    const contactDiff = Number(hasAnyContact(b)) - Number(hasAnyContact(a));
    if (contactDiff !== 0) return contactDiff;
    return a.name.localeCompare(b.name, "ar");
  });

  return { candidates: merged, events };
}

/* ------------------------------------------------------------------ */
/* Enrichment: find missing contact channels for one lead              */
/* ------------------------------------------------------------------ */

export interface EnrichResult {
  phones: string[];
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  events: SourceEvent[];
}

function matchesLeadName(name: string, title: string, url: string): boolean {
  const tokens = nameKey(name).split(" ").filter((t) => t.length >= 3);
  if (tokens.length === 0) return true;
  let decodedUrl = url;
  try {
    decodedUrl = decodeURIComponent(url);
  } catch {
    // keep raw url
  }
  const haystack = normalizeArabic(`${title} ${decodedUrl}`);
  return tokens.some((token) => haystack.includes(token));
}

export async function enrichLeadContacts(lead: {
  name: string;
  area: string;
}): Promise<EnrichResult> {
  const name = lead.name.trim();
  const area = lead.area.trim() || "شبين الكوم";
  const queries = [
    { label: "فيسبوك/إنستجرام", query: `"${name}" ${area} فيسبوك انستجرام` },
    { label: "تيك توك", query: `"${name}" ${area} تيك توك` },
    { label: "تليفون", query: `"${name}" ${area} تليفون` },
  ];

  const phones: string[] = [];
  const socials: { facebook?: string; instagram?: string; tiktok?: string } = {};
  const events: SourceEvent[] = [];
  const start = Date.now();

  for (const q of queries) {
    if (Date.now() - start > 22000) break;
    try {
      const results = await searchDuckDuckGo(q.query, 8);
      let foundCount = 0;

      for (const r of results) {
        const text = `${r.title} ${r.snippet}`;
        for (const phone of extractPhones(text)) {
          if (!phones.includes(phone)) {
            phones.push(phone);
            foundCount += 1;
          }
        }

        const direct = detectSocialUrl(r.url);
        if (direct && matchesLeadName(name, r.title, r.url)) {
          if (!socials[direct.platform]) {
            socials[direct.platform] = direct.url;
            foundCount += 1;
          }
        }

        const fromSnippet = extractSocialLinks(text);
        (Object.keys(fromSnippet) as ("facebook" | "instagram" | "tiktok")[]).forEach((platform) => {
          const url = fromSnippet[platform];
          if (url && !socials[platform]) {
            socials[platform] = url;
            foundCount += 1;
          }
        });
      }

      events.push({
        source: "duckduckgo",
        label: `بحث ${q.label}`,
        ok: true,
        count: foundCount,
        message: `${results.length} نتيجة`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      events.push({
        source: "duckduckgo",
        label: `بحث ${q.label}`,
        ok: false,
        count: 0,
        message,
      });
      if (message.includes("حظر")) break;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }

  return {
    phones,
    facebook: socials.facebook,
    instagram: socials.instagram,
    tiktok: socials.tiktok,
    events,
  };
}
