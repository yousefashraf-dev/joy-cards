import { v2 as cloudinary } from "cloudinary";
import { requestText } from "@/lib/outreach/http";
import { chatText } from "@/lib/outreach/llm";
import {
  buildFallbackFoodPrompt,
  cleanImagePrompt,
  FOOD_STYLE_SUFFIX,
  matchFoodTerms,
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

const PROMPT_SYSTEM = `You are a professional food photographer helping generate images for an Egyptian restaurant menu.

For every menu item you receive (Arabic name + optional Arabic description), write ONE short, vivid English description of how that exact dish looks (max 25 words): main ingredients, cooking style, plating.
Rules:
- Translate and describe the real Egyptian dish accurately; never invent unrelated food.
- Plain English only, no Arabic, no quotes, no explanations.
- Return ONLY valid JSON: {"descriptions": ["description 1", "description 2", ...]} with the same number of items in the same order.`;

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
      list = record.descriptions ?? record.prompts ?? record.prompt ?? record.items ?? null;
    }
    if (!Array.isArray(list) || list.length !== expected) continue;
    const prompts = list.map((p) => (typeof p === "string" ? cleanImagePrompt(p) : ""));
    if (prompts.filter(Boolean).length === expected) return prompts;
  }
  return null;
}

/** Extracts the dish description part from an LLM prompt, removing our style boilerplate. */
function extractPromptSubject(prompt: string): string {
  let core = prompt;
  const styleMarkers = [
    "professional commercial food photography",
    "professional food photography",
    "commercial food photography",
    "food photography,",
  ];
  const lower = core.toLowerCase();
  for (const marker of styleMarkers) {
    const idx = lower.indexOf(marker);
    if (idx > 0) {
      core = core.slice(0, idx);
      break;
    }
  }
  core = core
    .replace(/^(?:a\s+)?(?:professional\s+)?(?:food\s+)?photography\s+of\s+/i, "")
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/[,.\s]+$/g, "")
    .trim();
  return core;
}

export async function generatePromptsForItems(items: FoodPromptItem[]): Promise<string[]> {
  if (items.length === 0) return [];
  const fallback = items.map((item) => buildFallbackFoodPrompt(item));
  const known = items.map((item) => matchFoodTerms(item).length > 0);

  // If every item is a known dish, the rich deterministic descriptions are
  // already excellent — skip the slow text LLM entirely.
  if (known.every(Boolean) || Date.now() < promptLlmCooldownUntil) {
    return fallback;
  }

  try {
    const userPayload = items.map((item, i) => ({
      index: i + 1,
      name: item.name,
      description: item.description || "",
      category: item.category || "",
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
            content: `Describe these menu items in English for a food photo:\n${JSON.stringify(userPayload, null, 2)}`,
          },
        ],
        { temperature: 0.3, maxTokens: 2400 }
      ),
      20000
    );
    const parsed = extractPrompts(text, items.length);
    if (parsed) {
      return parsed.map((rawDescription, i) => {
        // Prefer our detailed deterministic description for known dishes.
        if (known[i]) return fallback[i];
        const subject = extractPromptSubject(rawDescription);
        if (
          !subject ||
          /[\u0600-\u06FF]/.test(subject) ||
          subject.split(/\s+/).length < 2
        ) {
          return fallback[i];
        }
        const original = items[i].name.trim();
        return cleanImagePrompt(
          `Professional food photography of ${subject}${original ? ` (${original})` : ""}, freshly prepared and beautifully plated, ${FOOD_STYLE_SUFFIX}`
        );
      });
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
