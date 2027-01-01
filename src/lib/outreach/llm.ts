import { requestText } from "./http";
import { retrieveKb } from "./rag";
import type {
  KbEntry,
  MessageType,
  OutreachLead,
  OutreachSettings,
} from "./types";
import { categoryLabel } from "./types";

export class LlmError extends Error {}

const DEFAULT_MODELS = [
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "z-ai/glm-5.3:free",
  "liquid/lfm-3-1.7b:free",
  "openrouter/auto",
];

function modelChain(): string[] {
  const configured = (process.env.OPENROUTER_MODELS || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return configured.length > 0 ? configured : DEFAULT_MODELS;
}

function apiKey(): string {
  return (process.env.OPENROUTER_API_KEY || "").trim();
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function chatText(
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number } = {}
): Promise<{ text: string; model: string }> {
  const key = apiKey();
  if (!key) throw new LlmError("OPENROUTER_API_KEY غير موجود في ملف البيئة");

  const baseUrl = (process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");
  let lastError = "unknown error";

  for (const model of modelChain()) {
    try {
      const res = await requestText(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "X-Title": "gotap-outreach",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: opts.temperature ?? 0.6,
          max_tokens: opts.maxTokens ?? 700,
        }),
        timeoutMs: 32000,
      });

      if (res.status === 401 || res.status === 403) {
        throw new LlmError("مفتاح OpenRouter مرفوض (401)");
      }

      if (res.status >= 200 && res.status < 300) {
        try {
          const data = JSON.parse(res.text);
          const content = data?.choices?.[0]?.message?.content;
          if (typeof content === "string" && content.trim()) {
            return { text: content.trim(), model: data?.model || model };
          }
          lastError = `${model}: رد فاضي ${res.text.slice(0, 200)}`;
          console.warn("[outreach/llm]", lastError);
        } catch {
          lastError = `${model}: رد غير صالح`;
          console.warn("[outreach/llm]", lastError);
        }
        continue;
      }

      lastError = `${model}: HTTP ${res.status} ${res.text.slice(0, 160)}`;
      console.warn("[outreach/llm]", lastError);
      // 429 / 404 / 5xx -> try next model
    } catch (error) {
      if (error instanceof LlmError) throw error;
      lastError = `${model}: ${error instanceof Error ? error.message : String(error)}`;
      console.warn("[outreach/llm]", lastError);
    }
  }

  throw new LlmError(`تعذر توليد الرسالة من الـ AI (${lastError})`);
}

function sanitizeMessage(raw: string): string {
  let text = (raw || "").replace(/\r/g, "").trim();
  // Strip markdown code fences if the model wrapped the answer.
  text = text.replace(/^```[a-z]*\s*/i, "").replace(/\s*```$/i, "");
  // Convert markdown links [label](url) -> "label: url".
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1: $2");
  // Remove bold/italic markers and heading hashes.
  text = text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1");
  text = text.replace(/^#{1,6}\s*/gm, "");
  // Collapse 3+ blank lines.
  text = text.replace(/\n{3,}/g, "\n\n").trim();
  // If the model started with a quotation mark, remove it.
  text = text.replace(/^["«]([\s\S]*)["»]$/, "$1").trim();
  return text;
}

export function buildTemplateMessage(params: {
  lead: Pick<OutreachLead, "name" | "category">;
  settings: OutreachSettings;
  type: MessageType;
  note?: string;
}): string {
  const { lead, settings, type, note } = params;
  const placeFormal =
    lead.category === "cafe" ? "كافيهكم" : lead.category === "restaurant" ? "مطعمكم" : "مكانكم";
  const sender = settings.senderName?.trim() || "فريق GoTap";

  if (type === "short") {
    return [
      "السلام عليكم،",
      `نحن ${sender}، ونقدم ل${placeFormal} بروفايلاً رقمياً متكاملاً: منيو رقمي بكود QR وNFC على قطعة أكريليك شيك، مع كل صفحات السوشيال ميديا وتقييم جوجل في مكان واحد.`,
      "القطعة تبدأ من 250 جنيه، وفيه خصومات على الأعداد.",
      "لو حابب أبعثلك التفاصيل والنموذج التجريبي، قوللي وأنا أرسلهم على طول.",
    ].join("\n");
  }

  if (type === "followup") {
    return [
      "السلام عليكم،",
      `نحن ${sender}، ونود متابعة رسالتنا السابقة بخصوص خدمة GoTap للبروفايل الرقمي المتكامل (المنيو الرقمي + السوشيال ميديا + تقييم جوجل) ل${placeFormal}.`,
      `يمكنكم مشاهدة النموذج التجريبي من هنا: ${settings.demoUrl}`,
      "وفي حال رغبتكم في معرفة التفاصيل، يسعدنا الرد عليكم في أي وقت.",
      "شكراً لوقتكم.",
    ].join("\n");
  }

  if (type === "reply") {
    return [
      "السلام عليكم،",
      "شكراً لتواصلكم معنا.",
      note?.trim() ? `بخصوص استفساركم: ${note.trim()}` : "يسعدنا مساعدتكم فيما تحتاجونه.",
      `يمكنكم أيضاً الاطلاع على صفحتنا: ${settings.pageUrl}`,
      `وإذا رغبتم في تجهيز عرض مناسب ل${placeFormal}، يسعدنا التواصل معكم.`,
    ].join("\n");
  }

  return [
    "السلام عليكم،",
    `نحن ${sender}، ونقدم ل${placeFormal} بروفايلاً رقمياً متكاملاً يجمع كل ما يحتاجه عملاؤكم في مكان واحد:`,
    "• المنيو الرقمي بكود QR وNFC على قطعة أكريليك شيك.",
    "• كل صفحات السوشيال ميديا (فيسبوك، إنستجرام، تيك توك) وتقييم جوجل والمراجعات.",
    "• تعديل الأسعار والأصناف في أي وقت دون إعادة طباعة المنيو.",
    "• القطعة تبدأ من 250 جنيه، مع خصومات على الأعداد.",
    `يمكنكم مشاهدة النموذج التجريبي من هنا: ${settings.demoUrl}`,
    `وللتعرف على خدماتنا وحساباتنا: ${settings.pageUrl}`,
    "هل ترغبون في تجهيز بروفايل رقمي متكامل يناسب احتياجاتكم؟ يسعدنا التواصل معكم.",
  ].join("\n");
}

const SYSTEM_PROMPT = `أنت مسؤول تسويق مصري محترف تكتب رسائل تواصل رسمية ومهذبة وجذابة لأصحاب المطاعم والكافيهات عبر واتساب أو فيسبوك ماسنجر نيابةً عن GoTap.

مهم جداً: GoTap ليست مجرد منيو رقمي — هي بروفايل رقمي متكامل يجمع كل حاجة عن المكان في مكان واحد: المنيو الرقمي (QR وNFC على قطعة أكريليك شيك)، وكل صفحات السوشيال ميديا (فيسبوك، إنستجرام، تيك توك)، وتقييم جوجل والمراجعات، والموقع ووسائل التواصل. لازم توضح هذه الخدمة المتكاملة في الرسالة ولا تتكلم عن المنيو فقط.

القواعد المهمة:
- الأسلوب رسمي ومهذب وطبيعي ومباشر، وقوي ومقنع بدون مبالغة (فصحى مبسطة أو عامية رسمية خفيفة) — وليس عامية سوقية ولا رسائل طويلة.
- ابدأ الرسالة بعبارة «السلام عليكم» مباشرةً في أول سطر، وممنوع استخدام «تحية طيبة وبعد» أو «تحية طيبة من» أو أي مقدمات تقليدية مشابهة.
- نظّم الرسالة كالتالي: «السلام عليكم» مباشرة، ثم تعريف موجز بـ GoTap كبروفايل رقمي متكامل، ثم 3 أو 4 نقاط قصيرة تبدأ بـ "•" (منها جمع السوشيال ميديا وتقييم جوجل، والمنيو الرقمي بـ QR/NFC، والتعديل الفوري بدون إعادة طباعة، والسعر: القطعة تبدأ من 250 جنيه مع خصومات على الأعداد)، لينك الديمو في سطر مستقل، لينك صفحة GoTap في سطر مستقل، ثم سؤال ختامي مهذب.
- الطول مناسب للشات ومش طويل: لا يزيد عن 8–10 سطور قصيرة.
- اذكر السعر بوضوح: القطعة تبدأ من 250 جنيه، مع خصومات على الأعداد — ومتذكرش أي أرقام أو أسعار تانية غير كده.
- استخدم فقط المعلومات الموجودة في "قاعدة المعرفة" والإعدادات، ولا تخترع أسعاراً أو وعوداً أو أرقاماً غير موجودة.
- انسخ اللينكات الموجودة في الإعدادات كما هي بالضبط دون تغيير أي حرف.
- لا تستخدم تنسيق Markdown (مثل ** أو ## أو [نص](رابط)) ولا مقدمات إنشائية طويلة.
- إيموجي واحد كحد أقصى أو بدون إيموجي.
- خاطب صاحب المكان بأسلوب مهذب وراقٍ، ويمكنك ذكر اسم المكان في صدر الرسالة.
- المنتج يتضمن كود QR وخاصية NFC لكل تربيزة على قطعة أكريليك شيك (الزبون يمسح الكود أو يقرّب موبايله) — لا تذكر "الستيكر" ولا مقاومة المياه أو أي مواد لاصقة نهائياً.
- اختم بسؤال واضح ومهذب يفتح باب الرد.
- لا تذكر أنك ذكاء اصطناعي ولا تكتب أي مقدمات عن نفسك كمساعد.`;

export interface GenerateMessageResult {
  message: string;
  model: string;
  usedKb: string[];
  fallback: boolean;
  fallbackReason?: string;
}

export async function generateOutreachMessage(params: {
  lead: Pick<OutreachLead, "name" | "category" | "area" | "notes" | "address">;
  settings: OutreachSettings;
  kb: KbEntry[];
  type: MessageType;
  note?: string;
}): Promise<GenerateMessageResult> {
  const { lead, settings, kb, type, note } = params;

  const query = [
    lead.name,
    categoryLabel(lead.category),
    lead.area,
    lead.notes || "",
    type === "first" || type === "short"
      ? "بروفايل رقمي متكامل سوشيال ميديا تقييم جوجل منيو رقمي QR NFC طباعة تعديل سعر 250 خصومات الأعداد"
      : "",
    type === "followup" ? "متابعة" : "",
    note || "",
  ]
    .filter(Boolean)
    .join(" ");

  const hits = retrieveKb(query, kb, 5);
  const kbBlock =
    hits.length > 0
      ? hits
          .map((h, i) => `[${i + 1}] ${h.entry.title}\n${h.entry.content}`)
          .join("\n\n")
      : "لا توجد معلومات إضافية.";

  const typeInstructions: Record<MessageType, string> = {
    first:
      'النوع: أول تواصل. اكتب رسالة قصيرة (8–10 سطور كحد أقصى) رسمية ومهذبة وقوية وجذابة: ابدأ بـ «السلام عليكم» مباشرةً (بدون «تحية طيبة وبعد» أو أي مقدمة تقليدية)، ثم تعريف موجز بفريق GoTap والخدمة كبروفايل رقمي متكامل يجمع (المنيو الرقمي بكود QR وNFC + كل صفحات السوشيال ميديا + تقييم جوجل والمراجعات + وسائل التواصل) في مكان واحد، ثم 4 نقاط قصيرة تبدأ بـ "•" (جمع السوشيال ميديا وتقييم جوجل، المنيو الرقمي بكود QR/NFC على قطعة أكريليك شيك، تعديل الأسعار فورًا بدون إعادة طباعة، وأن القطعة تبدأ من 250 جنيه مع خصومات على الأعداد)، ثم لينك الديمو في سطر، ثم لينك صفحة GoTap في سطر، ثم سؤال ختامي مهذب.',
    short:
      'النوع: أول تواصل قصير جداً وبدون أي لينكات نهائياً (ممنوع وضع أي رابط في الرسالة). ابدأ بـ «السلام عليكم» مباشرةً بدون «تحية طيبة وبعد»، ثم سطرين أو ثلاثة فقط: عرّف بفريق GoTap وأن الخدمة بروفايل رقمي متكامل يجمع المنيو الرقمي (QR وNFC على قطعة أكريليك شيك) مع كل صفحات السوشيال ميديا وتقييم جوجل، واذكر أن القطعة تبدأ من 250 جنيه مع خصومات على الأعداد، واختم بسؤال مهذب: هل ترغب أن نرسل لك التفاصيل والنموذج التجريبي؟ لا تضع أي لينكات ولا قوائم نقطية.',
    followup:
      "النوع: متابعة رسمية مهذبة بعد عدم الرد. من 3 لـ 4 سطور قصيرة، ذكّر برسالتك السابقة بلطف، وأعد إرسال لينك الديمو، دون أي إلحاح، واختم بعبارة مهذبة.",
    reply:
      `النوع: رد رسمي مهذب ومختصر على رسالة العميل. رسالة العميل أو ملخصها: "${note || "لم يذكر"}". أجب من قاعدة المعرفة بوضوح، واختم بسؤال أو عرض للمساعدة في تجهيز عرض مناسب، دون إطالة.`,
  };

  const userPrompt = `بيانات المكان:
- الاسم: ${lead.name}
- النوع: ${categoryLabel(lead.category)}
- المنطقة: ${lead.area}
${lead.address ? `- العنوان: ${lead.address}\n` : ""}${lead.notes ? `- ملاحظات: ${lead.notes}\n` : ""}
إعدادات المرسل:
- اسم المرسل: ${settings.senderName}
- لينك الديمو: ${settings.demoUrl}
- لينك صفحة GoTap: ${settings.pageUrl}
${settings.extraNote ? `- ملاحظات إضافية: ${settings.extraNote}\n` : ""}
قاعدة المعرفة (استخرج منها الحقائق فقط):
${kbBlock}

المطلوب:
${typeInstructions[type]}
اكتب نص الرسالة فقط بدون أي شرح أو مقدمات.`;

  try {
    const { text, model } = await chatText(
      [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      { temperature: type === "first" || type === "short" ? 0.55 : 0.4, maxTokens: 2000 }
    );

    let message = sanitizeMessage(text);
    // Label bare link lines so the prospect immediately knows what each link is.
    message = message
      .split("\n")
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed === settings.demoUrl) return `النموذج التجريبي: ${settings.demoUrl}`;
        if (trimmed === settings.pageUrl) return `صفحتنا: ${settings.pageUrl}`;
        return line;
      })
      .join("\n");

    // Short intro messages must never contain links (better for Facebook deliverability).
    if (type === "short") {
      message = message
        .split("\n")
        .filter((line) => !/https?:\/\//i.test(line))
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }

    // Safety net: make sure the key links survived generation.
    if (type === "first") {
      if (settings.demoUrl && !message.includes(settings.demoUrl)) {
        message += `\nيمكنكم مشاهدة النموذج التجريبي من هنا: ${settings.demoUrl}`;
      }
      if (settings.pageUrl && !message.includes(settings.pageUrl)) {
        message += `\nوللتعرف على خدماتنا: ${settings.pageUrl}`;
      }
    } else if (type === "followup" && settings.demoUrl && !message.includes(settings.demoUrl)) {
      message += `\nيمكنكم مشاهدة النموذج التجريبي من هنا: ${settings.demoUrl}`;
    }

    return {
      message,
      model,
      usedKb: hits.map((h) => h.entry.title),
      fallback: false,
    };
  } catch (error) {
    return {
      message: buildTemplateMessage({ lead, settings, type, note }),
      model: "template",
      usedKb: hits.map((h) => h.entry.title),
      fallback: true,
      fallbackReason: error instanceof Error ? error.message : String(error),
    };
  }
}
