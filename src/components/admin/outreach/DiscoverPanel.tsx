"use client";

import { useMemo, useState, useCallback } from "react";
import {
  Search,
  Loader2,
  Plus,
  ExternalLink,
  Phone,
  Globe,
  AtSign,
  Music2,
  AlertCircle,
} from "lucide-react";
import { formatPhone, nameKey } from "@/lib/outreach/extract";
import {
  categoryLabel,
  type DiscoveredLead,
  type LeadCategory,
  type SourceEvent,
} from "@/lib/outreach/types";

const inputCls =
  "w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm text-[#1D1D1F] outline-none transition placeholder:text-[#A1A1A6] focus:border-[#1D1D1F] focus:ring-2 focus:ring-[#1D1D1F]/10";

const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50";
const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-semibold text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-50";

interface DiscoverPanelProps {
  defaultArea: string;
  onAdded: () => void;
}

function candidateKey(c: DiscoveredLead): string {
  return nameKey(c.name, c.area) || c.name.trim().toLowerCase();
}

function mergeCandidate(prev: DiscoveredLead, next: DiscoveredLead): DiscoveredLead {
  return {
    ...prev,
    ...next,
    phone: next.phone || prev.phone,
    facebook: next.facebook || prev.facebook,
    instagram: next.instagram || prev.instagram,
    tiktok: next.tiktok || prev.tiktok,
    sourceUrl: next.sourceUrl || prev.sourceUrl,
    snippet: next.snippet || prev.snippet,
    exists: prev.exists || next.exists,
    sources: Array.from(
      new Set([...(prev.sources || [prev.source]), ...(next.sources || [next.source])])
    ),
  };
}

export default function DiscoverPanel({ defaultArea, onAdded }: DiscoverPanelProps) {
  const [area, setArea] = useState(defaultArea || "شبين الكوم");
  const [cafeChecked, setCafeChecked] = useState(true);
  const [restaurantChecked, setRestaurantChecked] = useState(true);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [candidates, setCandidates] = useState<DiscoveredLead[]>([]);
  const [events, setEvents] = useState<SourceEvent[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [round, setRound] = useState(0);

  const categories = useMemo(() => {
    const list: LeadCategory[] = [];
    if (cafeChecked) list.push("cafe");
    if (restaurantChecked) list.push("restaurant");
    return list;
  }, [cafeChecked, restaurantChecked]);

  const handleSearch = useCallback(async () => {
    if (categories.length === 0) {
      setNotice("اختار كافيهات أو مطاعم الأول");
      return;
    }
    setLoading(true);
    setNotice(null);
    setEvents([]);
    try {
      const res = await fetch("/api/outreach/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ area: area.trim(), categories, round }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "تعذر البحث");
        return;
      }
      const list: DiscoveredLead[] = Array.isArray(data.candidates) ? data.candidates : [];
      setEvents(Array.isArray(data.events) ? data.events : []);
      setHasSearched(true);
      setRound((r) => r + 1);

      const existingKeys = new Set(candidates.map(candidateKey));
      const incomingNewKeys = Array.from(
        new Set(
          list
            .map(candidateKey)
            .filter((key, idx) => !list[idx].exists && !existingKeys.has(key))
        )
      );
      setCandidates((prev) => {
        const merged = [...prev];
        const indexByKey = new Map<string, number>();
        merged.forEach((c, i) => indexByKey.set(candidateKey(c), i));
        for (const candidate of list) {
          const key = candidateKey(candidate);
          const idx = indexByKey.get(key);
          if (idx !== undefined) {
            merged[idx] = mergeCandidate(merged[idx], candidate);
          } else {
            indexByKey.set(key, merged.length);
            merged.push(candidate);
          }
        }
        return merged;
      });
      setSelected((prev) => new Set([...prev, ...incomingNewKeys]));

      if (list.length === 0) {
        setNotice("مفيش نتايج جديدة في الجولة دي — اضغط بحث تاني بعد شوية أو استخدم اللينكات السريعة تحت.");
      } else if (incomingNewKeys.length === 0) {
        setNotice("النتايج دي كانت موجودة بالفعل — اضغط بحث تاني لجولة جديدة.");
      }
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  }, [area, categories, round, candidates]);

  const handleClearResults = useCallback(() => {
    setCandidates([]);
    setSelected(new Set());
    setEvents([]);
    setHasSearched(false);
    setRound(0);
    setNotice(null);
  }, []);

  const toggle = useCallback((key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    const selectable = candidates.filter((c) => !c.exists);
    const allSelected = selectable.length > 0 && selectable.every((c) => selected.has(candidateKey(c)));
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(selectable.map((c) => candidateKey(c))));
  }, [candidates, selected]);

  const handleAdd = useCallback(async () => {
    const chosen = candidates.filter((c) => selected.has(candidateKey(c)) && !c.exists);
    if (chosen.length === 0) {
      setNotice("اختار ليد واحد على الأقل");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/outreach/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leads: chosen.map((c) => ({
            name: c.name,
            category: c.category,
            area: c.area,
            phone: c.phone,
            facebook: c.facebook,
            instagram: c.instagram,
            tiktok: c.tiktok,
            source: c.source,
            sourceUrl: c.sourceUrl,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "تعذر إضافة الليدز");
        return;
      }
      const addedNames = new Set<string>((data.added || []).map((l: { name: string }) => nameKey(l.name)));
      setCandidates((prev) =>
        prev.map((c) => (addedNames.has(nameKey(c.name)) ? { ...c, exists: true } : c))
      );
      setSelected(new Set());
      const addedCount = data.addedCount ?? 0;
      const skippedCount = Array.isArray(data.skipped) ? data.skipped.length : 0;
      setNotice(
        `تمت إضافة ${addedCount} ليد${skippedCount > 0 ? ` · تم تخطي ${skippedCount} (موجود بالفعل)` : ""}`
      );
      onAdded();
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setAdding(false);
    }
  }, [candidates, selected, onAdded]);

  const mapsLink = `https://www.google.com/maps/search/${encodeURIComponent(`مطاعم وكافيهات ${area}`)}`;
  const fbSearchLink = `https://www.facebook.com/search/pages/?q=${encodeURIComponent(`مطاعم كافيهات ${area}`)}`;

  const selectedCount = candidates.filter((c) => selected.has(candidateKey(c)) && !c.exists).length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E5E5EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <h3 className="text-sm font-bold text-[#1D1D1F]">اكتشاف مطاعم وكافيهات</h3>
        <p className="mt-1 text-xs text-[#86868B]">
          البحث بيشتغل بمصادر مجانية (DuckDuckGo + MenuEgypt + OpenStreetMap + Foursquare) وبيجيب وسائل
          التواصل المتاحة: فيسبوك، إنستجرام، تيك توك، أو رقم تليفون. كل ضغطة &quot;ابحث&quot; بتعمل جولة جديدة
          وتجيب نتايج إضافية مختلفة — والنتايج بتتراكم عندك.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#6E6E73]">المنطقة</label>
            <input
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className={inputCls}
              placeholder="مثلاً: شبين الكوم"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => void handleSearch()}
              disabled={loading}
              className={`${btnPrimary} h-[38px] px-5`}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {loading ? "بيدور..." : round > 0 ? "ابحث (جولة جديدة)" : "ابحث"}
            </button>
            {(candidates.length > 0 || round > 0) && (
              <button
                type="button"
                onClick={handleClearResults}
                disabled={loading}
                className={`${btnSecondary} h-[38px]`}
              >
                مسح النتائج
              </button>
            )}
          </div>
        </div>
        {round > 0 && (
          <p className="mt-2 text-[11px] text-[#86868B]">
            تم تشغيل {round} جولة بحث — اضغط &quot;ابحث&quot; تاني عشان تجيب أماكن جديدة.
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-[#1D1D1F]">
            <input
              type="checkbox"
              checked={cafeChecked}
              onChange={(e) => setCafeChecked(e.target.checked)}
              className="h-4 w-4 accent-[#1D1D1F]"
            />
            كافيهات
          </label>
          <label className="flex items-center gap-2 text-sm text-[#1D1D1F]">
            <input
              type="checkbox"
              checked={restaurantChecked}
              onChange={(e) => setRestaurantChecked(e.target.checked)}
              className="h-4 w-4 accent-[#1D1D1F]"
            />
            مطاعم
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F0F0F2] pt-3">
          <span className="text-[11px] text-[#86868B]">محتاج تدور بنفسك؟</span>
          <a href={mapsLink} target="_blank" rel="noreferrer" className={btnSecondary}>
            <ExternalLink className="h-3.5 w-3.5" /> بحث جوجل مابس
          </a>
          <a href={fbSearchLink} target="_blank" rel="noreferrer" className={btnSecondary}>
            <ExternalLink className="h-3.5 w-3.5" /> بحث فيسبوك
          </a>
          <span className="text-[11px] text-[#86868B]">
            انسخ الاسم/الرقم/اللينك وحطّه في تبويب الليدز بـ &quot;لصق ذكي&quot;.
          </span>
        </div>

        {loading && (
          <p className="mt-3 text-xs text-[#6E6E73]">
            بندور على أكتر من مصدر... ممكن ياخد من 10 لـ 25 ثانية.
          </p>
        )}

        {events.length > 0 && (
          <ul className="mt-3 space-y-1 rounded-xl bg-[#F5F5F7] p-3 text-[11px]">
            {events.map((ev, i) => (
              <li key={`${ev.source}-${i}`} className={ev.ok ? "text-[#6E6E73]" : "text-red-600"}>
                {ev.ok ? "✓" : "✕"} {ev.label}: {ev.message}
              </li>
            ))}
          </ul>
        )}

        {notice && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#1D1D1F]">
            <AlertCircle className="h-3.5 w-3.5" /> {notice}
          </p>
        )}
      </div>

      {candidates.length > 0 && (
        <div className="rounded-2xl border border-[#E5E5EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#1D1D1F]">
              نتايج البحث <span className="font-normal text-[#86868B]">({candidates.length})</span>
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={toggleAll} className={btnSecondary}>
                تحديد / إلغاء الكل
              </button>
              <button
                type="button"
                onClick={() => void handleAdd()}
                disabled={adding || selectedCount === 0}
                className={btnPrimary}
              >
                {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                إضافة المحدد ({selectedCount})
              </button>
            </div>
          </div>

          <ul className="space-y-2">
            {candidates.map((c) => {
              const key = candidateKey(c);
              const checked = selected.has(key);
              return (
                <li
                  key={key}
                  className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                    c.exists ? "border-[#F0F0F2] bg-[#FAFAFB]" : "border-[#E5E5EA] bg-white hover:border-[#D2D2D7]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!!c.exists}
                    onChange={() => toggle(key)}
                    className="mt-1 h-4 w-4 accent-[#1D1D1F]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#1D1D1F]">{c.name}</span>
                      <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] text-[#6E6E73]">
                        {categoryLabel(c.category)}
                      </span>
                      {(c.sources || [c.source]).filter(Boolean).map((s) => (
                        <span key={s} className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] text-[#86868B]">
                          {s}
                        </span>
                      ))}
                      {c.exists && (
                        <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                          موجود بالفعل
                        </span>
                      )}
                      {!c.phone && !c.facebook && !c.instagram && !c.tiktok && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          ناقص وسيلة تواصل
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6E73]">
                      {c.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {formatPhone(c.phone)}
                        </span>
                      )}
                      {c.facebook && (
                        <span className="inline-flex items-center gap-1">
                          <Globe className="h-3 w-3" /> فيسبوك
                        </span>
                      )}
                      {c.instagram && (
                        <span className="inline-flex items-center gap-1">
                          <AtSign className="h-3 w-3" /> إنستجرام
                        </span>
                      )}
                      {c.tiktok && (
                        <span className="inline-flex items-center gap-1">
                          <Music2 className="h-3 w-3" /> تيك توك
                        </span>
                      )}
                      {c.sourceUrl && (
                        <a
                          href={c.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#1D1D1F] underline-offset-2 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" /> المصدر
                        </a>
                      )}
                    </div>
                    {c.snippet && (
                      <p className="mt-1 line-clamp-2 text-[11px] text-[#A1A1A6]">{c.snippet}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {hasSearched && !loading && candidates.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#D2D2D7] bg-white p-8 text-center text-sm text-[#86868B]">
          مفيش نتايج — جرّب تغيّر المنطقة أو تستخدم أزرار البحث السريع فوق.
        </div>
      )}
    </div>
  );
}
