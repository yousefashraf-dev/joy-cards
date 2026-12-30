"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  ClipboardPaste,
  Loader2,
  Users,
  UserCheck,
  Clock,
  AlertCircle,
  Phone,
  Globe,
  AtSign,
  Music2,
  Sparkles,
  Check,
  X,
  Trash2,
  Compass,
  BookOpen,
} from "lucide-react";
import LeadDrawer from "./LeadDrawer";
import DiscoverPanel from "./DiscoverPanel";
import KnowledgePanel from "./KnowledgePanel";
import {
  formatPhone,
  normalizeArabic,
  normalizeDigits,
  parseSmartPaste,
} from "@/lib/outreach/extract";
import {
  LEAD_CATEGORIES,
  LEAD_STATUSES,
  categoryLabel,
  hasContactChannel,
  statusColor,
  statusLabel,
  type LeadCategory,
  type LeadStatus,
  type OutreachLead,
  type OutreachSettings,
  type ParsedLead,
} from "@/lib/outreach/types";

const inputCls =
  "w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm text-[#1D1D1F] outline-none transition placeholder:text-[#A1A1A6] focus:border-[#1D1D1F] focus:ring-2 focus:ring-[#1D1D1F]/10";
const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50";
const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-semibold text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-50";

type SubTab = "leads" | "discover" | "kb";

const EMPTY_FORM = {
  name: "",
  category: "other" as LeadCategory,
  area: "",
  phone: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  notes: "",
};

function isFollowupDue(lead: OutreachLead, now: number): boolean {
  return (
    now > 0 &&
    !!lead.followUpAt &&
    lead.followUpAt <= now &&
    lead.status !== "customer" &&
    lead.status !== "rejected"
  );
}

export default function OutreachPanel() {
  const [leads, setLeads] = useState<OutreachLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<SubTab>("leads");
  const [settings, setSettings] = useState<OutreachSettings | null>(null);
  const [now, setNow] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [followupOnly, setFollowupOnly] = useState(false);
  const [needsOnly, setNeedsOnly] = useState(false);

  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [addingLead, setAddingLead] = useState(false);

  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [parsed, setParsed] = useState<ParsedLead[]>([]);
  const [addingParsed, setAddingParsed] = useState(false);

  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const initial = setTimeout(() => setNow(Date.now()), 0);
    const interval = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, []);

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/outreach/leads", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "تعذر تحميل الليدز");
        return;
      }
      const list: OutreachLead[] = Array.isArray(data.leads) ? data.leads : [];
      setLeads(list);
      setError(null);
    } catch {
      setError("تعذر الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/outreach/leads", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("failed"))))
      .then((data) => {
        if (!active) return;
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        setError(null);
      })
      .catch(() => {
        if (active) setError("تعذر تحميل الليدز");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    fetch("/api/outreach/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        setSettings(data.settings);
        setAddForm((prev) => (prev.area ? prev : { ...prev, area: data.settings.defaultArea || "شبين الكوم" }));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = leads.length;
    const ready = leads.filter((l) => hasContactChannel(l)).length;
    const needs = total - ready;
    const contacted = leads.filter((l) =>
      ["contacted", "replied", "interested", "customer"].includes(l.status)
    ).length;
    const customers = leads.filter((l) => l.status === "customer").length;
    const followups = leads.filter((l) => isFollowupDue(l, now)).length;
    return { total, ready, needs, contacted, customers, followups };
  }, [leads, now]);

  const filteredLeads = useMemo(() => {
    const q = normalizeArabic(searchQuery.trim());
    const qDigits = normalizeDigits(searchQuery).replace(/\s+/g, "");
    return leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      if (followupOnly && !isFollowupDue(lead, now)) return false;
      if (needsOnly && hasContactChannel(lead)) return false;
      if (q) {
        const hay = normalizeArabic(`${lead.name} ${lead.area} ${lead.notes || ""}`);
        const phone = normalizeDigits(lead.phone || "").replace(/\D/g, "");
        if (!hay.includes(q) && !(qDigits && phone.includes(qDigits))) return false;
      }
      return true;
    });
  }, [leads, searchQuery, statusFilter, followupOnly, needsOnly, now]);

  const selectedLead = useMemo(
    () => (selectedLeadId ? leads.find((l) => l.id === selectedLeadId) || null : null),
    [leads, selectedLeadId]
  );

  const handleLeadChanged = useCallback((updated: OutreachLead) => {
    setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
  }, []);

  const handleLeadDeleted = useCallback((id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    setSelectedLeadId((prev) => (prev === id ? null : prev));
  }, []);

  const handleAddLead = useCallback(async () => {
    if (!addForm.name.trim()) {
      setNotice({ kind: "err", text: "اكتب اسم المكان الأول" });
      return;
    }
    setAddingLead(true);
    try {
      const res = await fetch("/api/outreach/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leads: [
            {
              ...addForm,
              area: addForm.area.trim() || settings?.defaultArea || "شبين الكوم",
              source: "manual",
            },
          ],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ kind: "err", text: data?.error || "تعذر إضافة الليد" });
        return;
      }
      const addedCount = data.addedCount ?? 0;
      if (addedCount === 0) {
        const reason = data.skipped?.[0]?.reason;
        setNotice({ kind: "err", text: reason === "موجود بالفعل" ? "الليد ده موجود بالفعل" : "تعذر إضافة الليد" });
        return;
      }
      setAddForm({ ...EMPTY_FORM, area: settings?.defaultArea || "شبين الكوم" });
      setShowAdd(false);
      setNotice({ kind: "ok", text: "تمت إضافة الليد" });
      await fetchLeads();
    } catch {
      setNotice({ kind: "err", text: "تعذر الاتصال بالسيرفر" });
    } finally {
      setAddingLead(false);
    }
  }, [addForm, settings, fetchLeads]);

  const handleParsePaste = useCallback(() => {
    const result = parseSmartPaste(pasteText, {
      area: settings?.defaultArea || "شبين الكوم",
      category: "other",
    });
    setParsed(result);
    if (result.length === 0) {
      setNotice({ kind: "err", text: "مش قادر أستخرج أسماء من النص ده — جرب تكتب سطر فيه الاسم والرقم" });
    }
  }, [pasteText, settings]);

  const handleAddParsed = useCallback(async () => {
    if (parsed.length === 0) return;
    setAddingParsed(true);
    try {
      const res = await fetch("/api/outreach/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leads: parsed.map((p) => ({ ...p, source: "smart-paste" })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ kind: "err", text: data?.error || "تعذر إضافة الليدز" });
        return;
      }
      const addedCount = data.addedCount ?? 0;
      const skippedCount = Array.isArray(data.skipped) ? data.skipped.length : 0;
      setNotice({
        kind: "ok",
        text: `تمت إضافة ${addedCount} ليد${skippedCount > 0 ? ` · تم تخطي ${skippedCount}` : ""}`,
      });
      setPasteText("");
      setParsed([]);
      setShowPaste(false);
      await fetchLeads();
    } catch {
      setNotice({ kind: "err", text: "تعذر الاتصال بالسيرفر" });
    } finally {
      setAddingParsed(false);
    }
  }, [parsed, fetchLeads]);

  const subTabs: { id: SubTab; label: string; icon: React.ReactNode }[] = [
    { id: "leads", label: `الليدز (${leads.length})`, icon: <Users className="h-3.5 w-3.5" /> },
    { id: "discover", label: "اكتشاف", icon: <Compass className="h-3.5 w-3.5" /> },
    { id: "kb", label: "المعرفة والإعدادات", icon: <BookOpen className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="إجمالي الليدز" value={stats.total} icon={<Users className="h-4 w-4" />} />
        <StatCard label="جاهز للتواصل" value={stats.ready} icon={<Phone className="h-4 w-4" />} />
        <StatCard label="ناقص وسيلة تواصل" value={stats.needs} icon={<AlertCircle className="h-4 w-4" />} />
        <StatCard label="تم التواصل" value={stats.contacted} icon={<UserCheck className="h-4 w-4" />} />
        <StatCard label="عملاء" value={stats.customers} icon={<Sparkles className="h-4 w-4" />} />
        <StatCard label="متابعات مستحقة" value={stats.followups} icon={<Clock className="h-4 w-4" />} />
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.kind === "ok"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.kind === "ok" ? <Check className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
          {notice.text}
        </div>
      )}

      {/* Sub tabs */}
      <div className="flex flex-wrap gap-2">
        {subTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition ${
              subTab === tab.id
                ? "bg-[#1D1D1F] text-white"
                : "border border-[#E5E5EA] bg-white text-[#6E6E73] hover:text-[#1D1D1F]"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "discover" && (
        <DiscoverPanel defaultArea={settings?.defaultArea || "شبين الكوم"} onAdded={() => void fetchLeads()} />
      )}

      {subTab === "kb" && <KnowledgePanel />}

      {subTab === "leads" && (
        <>
          {/* Toolbar */}
          <div className="rounded-2xl border border-[#E5E5EA] bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1A6]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث بالاسم أو المنطقة أو الرقم..."
                  className={`${inputCls} pe-9`}
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | LeadStatus)}
                className="rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="all">كل الحالات</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => setShowAdd((v) => !v)} className={btnSecondary}>
                <Plus className="h-3.5 w-3.5" /> إضافة ليد
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPaste((v) => !v);
                  setShowAdd(false);
                }}
                className={btnSecondary}
              >
                <ClipboardPaste className="h-3.5 w-3.5" /> لصق ذكي
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#6E6E73]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={followupOnly}
                  onChange={(e) => setFollowupOnly(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#1D1D1F]"
                />
                متابعات مستحقة فقط
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={needsOnly}
                  onChange={(e) => setNeedsOnly(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#1D1D1F]"
                />
                ناقصه وسيلة تواصل فقط
              </label>
              <span className="text-[#A1A1A6]">
                عرض {filteredLeads.length} من {leads.length}
              </span>
            </div>

            {/* Add form */}
            {showAdd && (
              <div className="mt-4 rounded-xl border border-[#E5E5EA] bg-[#FAFAFB] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#1D1D1F]">إضافة ليد يدوي</h4>
                  <button type="button" onClick={() => setShowAdd(false)} className="text-[#86868B] hover:text-[#1D1D1F]">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="اسم المطعم / الكافيه *"
                    className={inputCls}
                  />
                  <select
                    value={addForm.category}
                    onChange={(e) => setAddForm({ ...addForm, category: e.target.value as LeadCategory })}
                    className={inputCls}
                  >
                    {LEAD_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={addForm.area}
                    onChange={(e) => setAddForm({ ...addForm, area: e.target.value })}
                    placeholder="المنطقة"
                    className={inputCls}
                  />
                  <input
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    placeholder="رقم التليفون / واتساب"
                    className={inputCls}
                    dir="ltr"
                  />
                  <input
                    value={addForm.facebook}
                    onChange={(e) => setAddForm({ ...addForm, facebook: e.target.value })}
                    placeholder="لينك فيسبوك"
                    className={inputCls}
                    dir="ltr"
                  />
                  <input
                    value={addForm.instagram}
                    onChange={(e) => setAddForm({ ...addForm, instagram: e.target.value })}
                    placeholder="لينك إنستجرام"
                    className={inputCls}
                    dir="ltr"
                  />
                  <input
                    value={addForm.tiktok}
                    onChange={(e) => setAddForm({ ...addForm, tiktok: e.target.value })}
                    placeholder="لينك تيك توك"
                    className={inputCls}
                    dir="ltr"
                  />
                  <input
                    value={addForm.notes}
                    onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                    placeholder="ملاحظات (اختياري)"
                    className={inputCls}
                  />
                </div>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => void handleAddLead()}
                    disabled={addingLead}
                    className={btnPrimary}
                  >
                    {addingLead ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    حفظ الليد
                  </button>
                </div>
              </div>
            )}

            {/* Smart paste */}
            {showPaste && (
              <div className="mt-4 rounded-xl border border-[#E5E5EA] bg-[#FAFAFB] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-[#1D1D1F]">لصق ذكي</h4>
                    <p className="text-[11px] text-[#86868B]">
                      الصق أي نص من جوجل مابس أو فيسبوك — هنستخرج الاسم والرقم ولينكات السوشيال أوتوماتيك.
                      لو كذا مكان، خلي كل مكان في سطر.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaste(false);
                      setParsed([]);
                    }}
                    className="text-[#86868B] hover:text-[#1D1D1F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  rows={4}
                  placeholder={"مثال:\nكافيه الأصيل | 01012345678 | https://facebook.com/..."}
                  className={inputCls}
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={handleParsePaste} className={btnSecondary}>
                    <ClipboardPaste className="h-3.5 w-3.5" /> استخراج
                  </button>
                  {parsed.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleAddParsed()}
                      disabled={addingParsed}
                      className={btnPrimary}
                    >
                      {addingParsed ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                      إضافة الكل ({parsed.length})
                    </button>
                  )}
                </div>
                {parsed.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {parsed.map((p, i) => (
                      <li
                        key={`${p.name}-${i}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E5EA] bg-white px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#1D1D1F]">{p.name}</span>
                          <span className="ms-2 text-[#86868B]">
                            {[
                              p.phone ? formatPhone(p.phone) : "",
                              p.facebook ? "فيسبوك" : "",
                              p.instagram ? "إنستجرام" : "",
                              p.tiktok ? "تيك توك" : "",
                            ]
                              .filter(Boolean)
                              .join(" · ") || "بدون وسيلة تواصل"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setParsed((prev) => prev.filter((_, idx) => idx !== i))}
                          className="text-[#A1A1A6] hover:text-red-600"
                          aria-label="إزالة"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Leads list */}
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E5E5EA] bg-white p-12 text-sm text-[#6E6E73]">
              <Loader2 className="h-4 w-4 animate-spin" /> جاري تحميل الليدز...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
          ) : filteredLeads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D2D2D7] bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#1D1D1F]">
                {leads.length === 0 ? "لسه مفيش ليدز" : "مفيش نتايج مطابقة للفلاتر"}
              </p>
              <p className="mt-1 text-xs text-[#86868B]">
                {leads.length === 0
                  ? "ابدأ من تبويب \"اكتشاف\" تجيب مطاعم وكافيهات، أو استخدم \"لصق ذكي\" لإضافة أرقام وصفحات عندك."
                  : "غيّر الفلاتر أو كلمة البحث."}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLeads.map((lead) => {
                const ready = hasContactChannel(lead);
                const due = isFollowupDue(lead, now);
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="flex w-full items-start justify-between gap-3 rounded-2xl border border-[#E5E5EA] bg-white p-4 text-start shadow-[0_4px_16px_rgba(0,0,0,0.03)] transition hover:border-[#D2D2D7] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#1D1D1F]">{lead.name}</span>
                        <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] text-[#6E6E73]">
                          {categoryLabel(lead.category)}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusColor(lead.status)}`}>
                          {statusLabel(lead.status)}
                        </span>
                        {!ready && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            ناقص وسيلة تواصل
                          </span>
                        )}
                        {due && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                            متابعة مستحقة
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6E73]">
                        <span>{lead.area || "بدون منطقة"}</span>
                        {lead.phone && (
                          <span className="inline-flex items-center gap-1" dir="ltr">
                            <Phone className="h-3 w-3" /> {formatPhone(lead.phone)}
                          </span>
                        )}
                        {lead.facebook && (
                          <span className="inline-flex items-center gap-1">
                            <Globe className="h-3 w-3" /> فيسبوك
                          </span>
                        )}
                        {lead.instagram && (
                          <span className="inline-flex items-center gap-1">
                            <AtSign className="h-3 w-3" /> إنستجرام
                          </span>
                        )}
                        {lead.tiktok && (
                          <span className="inline-flex items-center gap-1">
                            <Music2 className="h-3 w-3" /> تيك توك
                          </span>
                        )}
                        {lead.followUpAt && !due && lead.status !== "customer" && lead.status !== "rejected" && (
                          <span className="inline-flex items-center gap-1 text-[#86868B]">
                            <Clock className="h-3 w-3" />
                            متابعة:{" "}
                            {new Date(lead.followUpAt).toLocaleDateString("ar-EG", {
                              day: "numeric",
                              month: "short",
                            })}
                          </span>
                        )}
                      </div>
                      {lead.messageDraft && (
                        <p className="mt-1.5 line-clamp-1 text-[11px] text-[#A1A1A6]">{lead.messageDraft}</p>
                      )}
                    </div>
                    <span className="mt-1 shrink-0 text-[11px] font-semibold text-[#6E6E73]">فتح ←</span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {selectedLead && (
        <LeadDrawer
          key={selectedLead.id}
          lead={selectedLead}
          now={now}
          onClose={() => setSelectedLeadId(null)}
          onChanged={handleLeadChanged}
          onDeleted={handleLeadDeleted}
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E5EA] bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
      <div className="flex items-center gap-1.5 text-[11px] text-[#86868B]">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-2xl font-bold text-[#1D1D1F]">{value}</p>
    </div>
  );
}
