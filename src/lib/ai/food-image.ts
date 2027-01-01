import { v2 as cloudinary } from "cloudinary";
import { requestText } from "@/lib/outreach/http";
import { chatText } from "@/lib/outreach/llm";
import {
  buildFallbackFoodPrompt,
  buildFoodImagePrompt,
  cleanImagePrompt,
  type FoodPromptItem,
} from "./food-prompt";

let promptLlmCooldownUntil = 0;

const CLOUDFLARE_MODEL =
  process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell";

export type FoodImageErrorCode = "quota" | "config" | "generation";

export class FoodImageError extends Error {
  code: FoodImageErrorCode;
  resetAt?: number;

  constructor(code: FoodImageErrorCode, message: string, resetAt?: number) {
    super(message);
    this.name = "FoodImageError";
    this.code = code;
    this.resetAt = resetAt;
  }
}

export function isFoodImageGenerationConfigured(): boolean {
  return !!(
    (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim() &&
    (process.env.CLOUDFLARE_API_TOKEN || "").trim()
  );
}

/** Cloudflare Workers AI free allocation resets at 00:00 UTC. */
export function nextQuotaResetAt(now = Date.now()): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
}

function looksLikeQuotaError(status: number, text: string): boolean {
  if (status === 429) return true;
  const lower = (text || "").toLowerCase();
  return (
    lower.includes("neuron") ||
    lower.includes("daily") ||
    lower.includes("quota") ||
    lower.includes("limit exceeded") ||
    lower.includes("too many requests") ||
    lower.includes("used up") ||
    lower.includes("free allocation")
  );
}

/* ------------------------------------------------------------------ */
/* Prompt generation (LLM with deterministic fallback)                 */
/* ------------------------------------------------------------------ */

const PROMPT_SYSTEM = `You translate Egyptian restaurant menu items (Arabic name, optional description, category) into concise English descriptions of ONLY the visible fillings/toppings/ingredients (max 18 words).

Rules:
- Describe the real food inside or on top of the item, accurate to its Arabic name and description. Never invent unrelated food.
- Do NOT describe serving dishes or presentation. NEVER use words like: plate, platter, bowl, cup, glass, box, paper, wrapped, cone, crepe, sandwich, burger, bun, wrap, roll, waffle, pizza. Presentation is added separately.
- Examples:
  * name "تركي دومينوز", description "3 قطع كرسبي + 1 قطعة تركي وش جبنة" -> "crispy spicy chicken strips, smoked turkey and melted cheese"
  * name "برجر جبنة" -> "grilled beef patty with melted cheese, lettuce, tomato and pickles"
  * name "كريب بطاطس" -> "golden crispy french fries"
  * name "وافل شوكليت" -> "golden waffle with melted chocolate sauce"
  * name "بانيه فارم", description "قطع بانيه - بطاطس - رانش - خضروات" -> "crispy breaded chicken cutlet, french fries, ranch sauce and fresh vegetables"
  * name "كاليفورنيا رول", description "كابوريا وأفوكادو وخيار" -> "crab, avocado and cucumber"
  * name "عصير مانجو", description "مانجو طازج مع ثلج" -> "fresh mango juice with ice"
  * name "آيس لاتيه" -> "creamy iced latte coffee"
- Return ONLY valid JSON in this exact shape: {"fillings": ["...", "..."]} with the same number of items and the same order as the input.`;

function extractPrompts(text: string, expected: number): string[] | null {
  let cleaned = (text || "").trim();
  cleaned = cleaned.replace(/^```[a-z]*\s*/i, "").replace(/\s*```$/i, "");
  const candidates: unknown[] = [];
  try {
    candidates.push(JSON.parse(cleaned));
  } catch {
    // try to locate a JSON object/array inside the text
    const objStart = cleaned.indexOf("{");
    const objEnd = cleaned.lastIndexOf("}");
    if (objStart >= 0 && objEnd > objStart) {
      try {
        candidates.push(JSON.parse(cleaned.slice(objStart, objEnd + 1)));
      } catch {
        // ignore
      }
    }
    const arrStart = cleaned.indexOf("[");
    const arrEnd = cleaned.lastIndexOf("]");
    if (arrStart >= 0 && arrEnd > arrStart) {
      try {
        candidates.push(JSON.parse(cleaned.slice(arrStart, arrEnd + 1)));
      } catch {
        // ignore
      }
    }
  }

  for (const candidate of candidates) {
    let list: unknown = candidate;
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      const record = candidate as Record<string, unknown>;
      list = record.fillings ?? record.descriptions ?? record.prompts ?? record.prompt ?? record.items ?? null;
    }
    if (!Array.isArray(list) || list.length !== expected) continue;
    const prompts = list.map((p) => (typeof p === "string" ? cleanImagePrompt(p) : ""));
    if (prompts.filter(Boolean).length === expected) return prompts;
  }
  return null;
}

function extractFillingText(raw: string): string | undefined {
  let value = (raw || "").replace(/\s+/g, " ").trim();
  value = value.replace(/^(?:fillings?|toppings?|ingredients?)\s*[:\-]\s*/i, "").trim();
  if (!value) return undefined;
  if (/[\u0600-\u06FF]/.test(value)) return undefined;
  if (value.split(/\s+/).length < 2) return undefined;
  if (value.length > 220) value = value.slice(0, 217).trimEnd() + "...";
  return value;
}

export async function generatePromptsForItems(items: FoodPromptItem[]): Promise<string[]> {
  if (items.length === 0) return [];
  const fallback = items.map((item) => buildFallbackFoodPrompt(item));

  // While the text LLM is in cooldown use the rich deterministic fallback.
  if (Date.now() < promptLlmCooldownUntil) {
    return fallback;
  }

  try {
    const userPayload = items.map((item, i) => ({
      index: i + 1,
      name: item.name,
      description: item.description || "",
    }));
    const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error("prompt timeout")), ms)),
      ]);

    const { text } = await withTimeout(
      chatText(
        [
          { role: "system", content: PROMPT_SYSTEM },
          {
            role: "user",
            content: `List the visible fillings/toppings in English for these menu items:\n${JSON.stringify(userPayload, null, 2)}`,
          },
        ],
        { temperature: 0.2, maxTokens: 2400 }
      ),
      22000
    );
    const parsed = extractPrompts(text, items.length);
    if (parsed) {
      return parsed.map((rawFilling, i) =>
        buildFoodImagePrompt(items[i], extractFillingText(rawFilling))
      );
    }
    promptLlmCooldownUntil = Date.now() + 3 * 60 * 1000;
  } catch (error) {
    promptLlmCooldownUntil = Date.now() + 3 * 60 * 1000;
    console.warn("[food-image] prompt LLM failed, using fallback:", error instanceof Error ? error.message : error);
  }

  return fallback;
}

/* ------------------------------------------------------------------ */
/* Image generation via Cloudflare Workers AI + Cloudinary storage     */
/* ------------------------------------------------------------------ */

function configureCloudinary(): void {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

async function uploadFoodImageToCloudinary(buffer: Buffer): Promise<string> {
  configureCloudinary();
  if (!process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new FoodImageError("config", "إعدادات Cloudinary غير مكتملة");
  }
  return new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        folder: "gotap/menu-ai",
        format: "webp",
        quality: "auto:good",
        transformation: [{ width: 1024, height: 1024, crop: "fill", gravity: "auto" }],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(new FoodImageError("generation", "تعذر رفع الصورة المولّدة على Cloudinary"));
          return;
        }
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export async function generateFoodImage(rawPrompt: string): Promise<{ url: string; prompt: string }> {
  const prompt = cleanImagePrompt(rawPrompt);
  if (!prompt) {
    throw new FoodImageError("generation", "وصف الصورة فارغ");
  }

  const accountId = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  const token = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
  if (!accountId || !token) {
    throw new FoodImageError(
      "config",
      "خدمة توليد الصور غير مفعّلة — أضف CLOUDFLARE_ACCOUNT_ID و CLOUDFLARE_API_TOKEN"
    );
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${CLOUDFLARE_MODEL}`;
  let status = 0;
  let bodyText = "";
  try {
    const res = await requestText(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ prompt: prompt.slice(0, 2000), steps: 4 }),
      timeoutMs: 90000,
    });
    status = res.status;
    bodyText = res.text;
  } catch (error) {
    throw new FoodImageError(
      "generation",
      `تعذر الاتصال بخدمة توليد الصور: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  if (status === 401 || status === 403) {
    throw new FoodImageError("config", "مفتاح Cloudflare مرفوض — تأكد من CLOUDFLARE_API_TOKEN وصلاحيات Workers AI");
  }

  let data: {
    success?: boolean;
    result?: { image?: string };
    errors?: { message?: string }[];
  } | null = null;
  try {
    data = JSON.parse(bodyText);
  } catch {
    data = null;
  }

  if (status < 200 || status >= 300 || !data?.success) {
    if (looksLikeQuotaError(status, bodyText)) {
      throw new FoodImageError(
        "quota",
        "تم استهلاك الحد المجاني اليومي لتوليد الصور من Cloudflare",
        nextQuotaResetAt()
      );
    }
    const message = data?.errors?.map((e) => e?.message).filter(Boolean).join(" — ");
    throw new FoodImageError(
      "generation",
      `فشل توليد الصورة: ${message || `HTTP ${status}`}`
    );
  }

  const base64 = data?.result?.image;
  if (!base64 || typeof base64 !== "string") {
    throw new FoodImageError("generation", "خدمة توليد الصور لم تُرجع صورة");
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(base64, "base64");
  } catch {
    throw new FoodImageError("generation", "صورة غير صالحة من خدمة التوليد");
  }
  if (buffer.length < 1000) {
    throw new FoodImageError("generation", "صورة غير صالحة من خدمة التوليد");
  }

  const imageUrl = await uploadFoodImageToCloudinary(buffer);
  return { url: imageUrl, prompt };
}
