"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import type { MenuItem } from "@/lib/cafe-schema";
import { buildFallbackFoodPrompt, cleanImagePrompt } from "@/lib/ai/food-prompt";
import {
  MENU_IMAGES_EVENT,
  MENU_IMAGE_QUOTA_STORAGE_KEY,
  type MenuImageJobDetail,
  type MenuImageJobItem,
} from "@/lib/menu-image-job";

type ItemStatus = "queued" | "running" | "done" | "failed";

interface JobItem extends MenuImageJobItem {
  status: ItemStatus;
  prompt?: string;
  image?: string;
  error?: string;
}

type JobStatus = "queued" | "running" | "paused_quota" | "done" | "error";

interface Job {
  menuId: string;
  menuName: string;
  items: JobItem[];
  status: JobStatus;
  error?: string;
}

const PROMPT_CHUNK_SIZE = 6;

function nextQuotaResetAt(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
}

function readStoredQuotaReset(): number | null {
  try {
    const raw = localStorage.getItem(MENU_IMAGE_QUOTA_STORAGE_KEY);
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return "الآن";
  const totalMinutes = Math.ceil(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours} ساعة و${minutes} دقيقة`;
  return `${minutes} دقيقة`;
}

function cloneJobs(jobs: Job[]): Job[] {
  return jobs.map((job) => ({
    ...job,
    items: job.items.map((item) => ({ ...item })),
  }));
}

interface MenuImageJobsHostProps {
  onMenusChanged?: () => void;
}

export default function MenuImageJobsHost({ onMenusChanged }: MenuImageJobsHostProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [minimized, setMinimized] = useState(false);
  const [quotaResetAt, setQuotaResetAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  const jobsRef = useRef<Job[]>([]);
  const processingRef = useRef(false);
  const quotaResetAtRef = useRef<number | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onMenusChangedRef = useRef(onMenusChanged);
  const resumePausedRef = useRef<() => void>(() => {});

  useEffect(() => {
    onMenusChangedRef.current = onMenusChanged;
  }, [onMenusChanged]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const initial = setTimeout(tick, 0);
    const interval = setInterval(tick, 30 * 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, []);

  const syncUi = useCallback(() => {
    setJobs(cloneJobs(jobsRef.current));
  }, []);

  const scheduleResumeAt = useCallback((resetAt: number) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    const delay = Math.max(2000, resetAt - Date.now() + 1500);
    resumeTimerRef.current = setTimeout(() => {
      quotaResetAtRef.current = null;
      setQuotaResetAt(null);
      try {
        localStorage.removeItem(MENU_IMAGE_QUOTA_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      resumePausedRef.current();
    }, delay);
  }, []);

  const processQueue = useCallback(async () => {
    if (processingRef.current) return;
    const activeQuota = quotaResetAtRef.current;
    if (activeQuota && Date.now() < activeQuota) return;
    processingRef.current = true;

    try {
      while (true) {
        const job = jobsRef.current.find((j) => j.status === "queued" || j.status === "running");
        if (!job) break;

        job.status = "running";
        job.error = undefined;
        syncUi();

        const queuedItems = job.items.filter((item) => item.status === "queued");
        if (queuedItems.length === 0) {
          const hasActive = job.items.some((item) => item.status === "running");
          job.status = hasActive ? "done" : "done";
          syncUi();
          continue;
        }

        // 1) Generate prompts in small chunks (LLM with deterministic fallback).
        for (let start = 0; start < queuedItems.length; start += PROMPT_CHUNK_SIZE) {
          const chunk = queuedItems.slice(start, start + PROMPT_CHUNK_SIZE).filter((item) => !item.prompt);
          if (chunk.length === 0) continue;

          let prompts: string[] | null = null;
          try {
            const res = await fetch("/api/menus/generate-prompts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                items: chunk.map((item) => ({
                  name: item.name,
                  description: item.description || "",
                  category: item.category || "",
                })),
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && Array.isArray(data.prompts) && data.prompts.length === chunk.length) {
              prompts = data.prompts;
            }
          } catch {
            prompts = null;
          }

          chunk.forEach((item, index) => {
            const fromLlm = prompts?.[index];
            item.prompt = cleanImagePrompt(
              typeof fromLlm === "string" && fromLlm.trim()
                ? fromLlm
                : buildFallbackFoodPrompt({
                    name: item.name,
                    description: item.description,
                    category: item.category,
                  })
            );
          });
          syncUi();
        }

        // 2) Generate images sequentially.
        let paused = false;
        for (const item of job.items) {
          if (item.status !== "queued") continue;
          item.status = "running";
          item.error = undefined;
          syncUi();

          const prompt =
            item.prompt ||
            buildFallbackFoodPrompt({
              name: item.name,
              description: item.description,
              category: item.category,
            });

          let succeeded = false;
          let lastError = "";

          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              const res = await fetch("/api/menus/generate-image", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt, itemName: item.name }),
              });
              const data = await res.json().catch(() => ({}));

              if (!res.ok) {
                if (data?.code === "QUOTA_EXCEEDED") {
                  const resetAt =
                    typeof data.resetAt === "number" && data.resetAt > Date.now()
                      ? data.resetAt
                      : nextQuotaResetAt(Date.now());
                  item.status = "queued";
                  job.status = "paused_quota";
                  quotaResetAtRef.current = resetAt;
                  setQuotaResetAt(resetAt);
                  try {
                    localStorage.setItem(MENU_IMAGE_QUOTA_STORAGE_KEY, String(resetAt));
                  } catch {
                    // ignore storage errors
                  }
                  syncUi();
                  scheduleResumeAt(resetAt);
                  paused = true;
                  break;
                }

                if (data?.code === "CONFIG_ERROR") {
                  item.status = "queued";
                  job.status = "error";
                  job.error = data?.error || "خدمة توليد الصور غير مفعّلة";
                  syncUi();
                  paused = true;
                  break;
                }

                lastError = data?.error || "فشل توليد الصورة";
                if (res.status === 400) break;
              } else if (data?.url) {
                const patchRes = await fetch(`/api/menus/${job.menuId}/item-image`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    index: item.index,
                    name: item.name,
                    image: data.url,
                    imagePrompt: prompt,
                    imageStatus: "done",
                  }),
                });
                if (!patchRes.ok) {
                  const patchData = await patchRes.json().catch(() => ({}));
                  lastError = patchData?.error || "تعذر حفظ الصورة في المنيو";
                } else {
                  item.status = "done";
                  item.image = data.url;
                  succeeded = true;
                  syncUi();
                  onMenusChangedRef.current?.();
                  break;
                }
              } else {
                lastError = data?.error || "فشل توليد الصورة";
              }
            } catch {
              lastError = "تعذر الاتصال بالسيرفر";
            }

            if (attempt < 2) {
              await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)));
            }
          }

          if (paused) break;

          if (!succeeded) {
            item.status = "failed";
            item.error = lastError || "فشل توليد الصورة";
            try {
              await fetch(`/api/menus/${job.menuId}/item-image`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  index: item.index,
                  name: item.name,
                  imageStatus: "failed",
                }),
              });
            } catch {
              // ignore persistence error; UI still reflects failure locally
            }
            syncUi();
            onMenusChangedRef.current?.();
          }
        }

        if (paused) return;

        const remaining = job.items.some((item) => item.status === "queued" || item.status === "running");
        job.status = remaining ? "queued" : "done";
        syncUi();
        onMenusChangedRef.current?.();
      }
    } finally {
      processingRef.current = false;
    }
  }, [syncUi, scheduleResumeAt]);

  const enqueueJob = useCallback(
    (detail: MenuImageJobDetail) => {
      const incoming = detail.items.filter((item) => item && item.name && item.name.trim());
      if (!detail.menuId || incoming.length === 0) return;

      const quotaActive = !!quotaResetAtRef.current && Date.now() < quotaResetAtRef.current;
      let job = jobsRef.current.find((j) => j.menuId === detail.menuId);
      if (job) {
        const existingIndexes = new Set(job.items.map((item) => item.index));
        let changed = false;
        for (const item of incoming) {
          if (!existingIndexes.has(item.index)) {
            job.items.push({ ...item, status: "queued" });
            changed = true;
          }
        }
        if (changed) {
          job.items.sort((a, b) => a.index - b.index);
          if (job.status === "done" || job.status === "error") {
            job.status = quotaActive ? "paused_quota" : "queued";
            job.error = undefined;
          }
        }
      } else {
        job = {
          menuId: detail.menuId,
          menuName: detail.menuName || "منيو",
          items: incoming.map((item) => ({ ...item, status: "queued" })),
          status: quotaActive ? "paused_quota" : "queued",
        };
        jobsRef.current.push(job);
      }
      syncUi();

      if (quotaActive) {
        scheduleResumeAt(quotaResetAtRef.current as number);
      } else {
        void processQueue();
      }
    },
    [processQueue, scheduleResumeAt, syncUi]
  );

  const resumePaused = useCallback(() => {
    let changed = false;
    jobsRef.current = jobsRef.current.map((job) => {
      if (job.status !== "paused_quota") return job;
      changed = true;
      return { ...job, status: "queued" };
    });
    if (changed) syncUi();
    void processQueue();
  }, [processQueue, syncUi]);

  useEffect(() => {
    resumePausedRef.current = resumePaused;
  }, [resumePaused]);

  useEffect(() => {
    const storedReset = readStoredQuotaReset();
    if (storedReset && storedReset > Date.now()) {
      quotaResetAtRef.current = storedReset;
      setTimeout(() => setQuotaResetAt(storedReset), 0);
      scheduleResumeAt(storedReset);
    } else {
      try {
        localStorage.removeItem(MENU_IMAGE_QUOTA_STORAGE_KEY);
      } catch {
        // ignore
      }
    }

    const onEvent = (event: Event) => {
      const detail = (event as CustomEvent<MenuImageJobDetail>).detail;
      if (detail?.menuId && Array.isArray(detail.items)) enqueueJob(detail);
    };
    window.addEventListener(MENU_IMAGES_EVENT, onEvent);

    let active = true;
    fetch("/api/menus", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((menus) => {
        if (!active || !Array.isArray(menus)) return;
        const activeQuota = !!quotaResetAtRef.current && Date.now() < quotaResetAtRef.current;
        let added = false;
        for (const menu of menus) {
          const items = Array.isArray(menu?.items) ? (menu.items as MenuItem[]) : [];
          const pending: MenuImageJobItem[] = [];
          items.forEach((item, index) => {
            if (!item.image && item.imageStatus === "pending") {
              const savedPrompt =
                item.imagePrompt &&
                item.imagePrompt.length > 30 &&
                !/[\u0600-\u06FF]/.test(item.imagePrompt)
                  ? item.imagePrompt
                  : undefined;
              pending.push({
                index,
                name: item.name,
                description: item.description,
                category: item.category,
                prompt: savedPrompt,
              });
            }
          });
          if (pending.length === 0) continue;
          if (jobsRef.current.some((j) => j.menuId === menu.id)) continue;
          jobsRef.current.push({
            menuId: menu.id,
            menuName: menu.name || "منيو",
            items: pending.map((item) => ({ ...item, status: "queued" })),
            status: activeQuota ? "paused_quota" : "queued",
          });
          added = true;
        }
        if (added) {
          syncUi();
          if (!activeQuota) void processQueue();
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      window.removeEventListener(MENU_IMAGES_EVENT, onEvent);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [enqueueJob, processQueue, scheduleResumeAt, syncUi]);

  if (jobs.length === 0) return null;

  const quotaActive = !!quotaResetAt && now > 0 && quotaResetAt > now;
  const totalPending = jobs.reduce(
    (sum, job) => sum + job.items.filter((item) => item.status === "queued" || item.status === "running").length,
    0
  );
  const hasRunning = jobs.some((job) => job.status === "running" || job.status === "queued");
  const allDone = !hasRunning && !quotaActive && totalPending === 0 && jobs.every((job) => job.status === "done" || job.status === "error");

  const dismissFinished = () => {
    jobsRef.current = jobsRef.current.filter((job) => job.status !== "done");
    syncUi();
  };

  return (
    <div
      dir="rtl"
      className="fixed bottom-4 left-4 z-[75] w-[min(92vw,390px)] overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white text-[#1D1D1F] shadow-[0_18px_50px_rgba(0,0,0,0.18)]"
    >
      <button
        type="button"
        onClick={() => setMinimized((v) => !v)}
        className="flex w-full items-center justify-between gap-2 bg-[#1D1D1F] px-4 py-3 text-white"
      >
        <span className="flex items-center gap-2 text-xs font-bold">
          {hasRunning ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : allDone ? (
            <Check className="h-4 w-4 text-green-400" />
          ) : quotaActive ? (
            <Clock className="h-4 w-4 text-amber-300" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          توليد صور المنيو
          {totalPending > 0 && (
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
              باقي {totalPending}
            </span>
          )}
        </span>
        <span className="flex items-center gap-1 text-white/70">
          {minimized ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {!minimized && (
        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-4">
          {quotaActive && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900">
              <p className="font-bold">⏳ وصلنا للحد المجاني اليومي لتوليد الصور من Cloudflare.</p>
              <p>
                ✅ الصور اللي خلصت محفوظة والداتا كلها محفوظة.
              </p>
              <p>
                🔄 باقي الصور هتتولد تلقائياً بعد تجديد الحد الساعة{" "}
                {new Date(quotaResetAt as number).toLocaleTimeString("ar-EG", {
                  hour: "2-digit",
                  minute: "2-digit",
                  timeZone: "Africa/Cairo",
                })}{" "}
                بتوقيت القاهرة (فاضل {formatRemaining((quotaResetAt as number) - now)}). مش محتاج تعمل حاجة، تقدر تقفل الصفحة وتنام.
              </p>
            </div>
          )}

          {jobs.map((job) => {
            const total = job.items.length;
            const done = job.items.filter((item) => item.status === "done").length;
            const failed = job.items.filter((item) => item.status === "failed").length;
            const remaining = job.items.filter((item) => item.status === "queued" || item.status === "running").length;
            const current = job.items.find((item) => item.status === "running");
            const percent = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <div key={job.menuId} className="rounded-xl border border-[#E5E5EA] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold">{job.menuName}</span>
                  <span className="shrink-0 text-[10px] text-[#86868B]">
                    {done} من {total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F0F2]">
                  <div
                    className="h-full rounded-full bg-[#1D1D1F] transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                {job.status === "running" || job.status === "queued" ? (
                  <p className="mt-2 text-[11px] text-[#6E6E73]">
                    {current ? (
                      <>
                        جاري توليد صورة: <span className="font-semibold text-[#1D1D1F]">{current.name}</span>
                      </>
                    ) : (
                      "جاري تجهيز أوصاف الصور..."
                    )}
                    {" · "}البيانات محفوظة تلقائياً
                  </p>
                ) : null}

                {job.status === "paused_quota" && !quotaActive && (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                    <span>تم تجديد الحد — جاري الاستكمال تلقائياً...</span>
                  </div>
                )}

                {job.status === "error" && (
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] text-red-600">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {job.error || "تعذر توليد الصور"}
                  </p>
                )}

                {job.status === "done" && failed === 0 && (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-green-700">
                    <Check className="h-3.5 w-3.5" /> تم توليد كل الصور وحفظها في المنيو.
                  </p>
                )}

                {failed > 0 && (
                  <p className="mt-2 text-[11px] text-[#86868B]">
                    ⚠️ {failed} صورة فشلت — هتظهر بالرسمة العادية، وتقدر تعيد المحاولة من تعديل المنيو.
                  </p>
                )}

                {remaining > 0 && !quotaActive && job.status !== "running" && job.status !== "queued" && (
                  <p className="mt-2 text-[11px] text-[#86868B]">
                    باقي {remaining} صورة{job.status === "paused_quota" ? " في انتظار تجديد الحد" : ""}.
                  </p>
                )}
              </div>
            );
          })}

          {quotaActive && (
            <p className="text-center text-[10px] text-[#86868B]">
              الصور اللي خلصت محفوظة في المنيو — والباقي هيكمل لوحده بعد التجديد.
            </p>
          )}

          {!quotaActive && !hasRunning && (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void processQueue()}
                disabled={totalPending === 0}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] px-3 py-2 text-[11px] font-semibold text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-40"
              >
                استكمال الصور الناقصة
              </button>
              <button
                type="button"
                onClick={dismissFinished}
                className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] px-3 py-2 text-[11px] font-semibold text-[#6E6E73] transition hover:bg-[#F5F5F7]"
              >
                <X className="h-3.5 w-3.5" /> إخفاء
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
