"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2, Plus, Save, Trash2, Pencil, X, Check } from "lucide-react";
import {
  KB_CATEGORIES,
  type KbEntry,
  type OutreachSettings,
} from "@/lib/outreach/types";

const inputCls =
  "w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm text-[#1D1D1F] outline-none transition placeholder:text-[#A1A1A6] focus:border-[#1D1D1F] focus:ring-2 focus:ring-[#1D1D1F]/10";
const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50";
const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-semibold text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-50";

function categoryLabel(value: string): string {
  return KB_CATEGORIES.find((c) => c.value === value)?.label || value;
}

interface EntryForm {
  title: string;
  content: string;
  tags: string;
  category: string;
}

const EMPTY_ENTRY: EntryForm = { title: "", content: "", tags: "", category: "features" };

export default function KnowledgePanel() {
  const [settings, setSettings] = useState<OutreachSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<string | null>(null);

  const [entries, setEntries] = useState<KbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [kbNotice, setKbNotice] = useState<string | null>(null);

  const [newEntry, setNewEntry] = useState<EntryForm>(EMPTY_ENTRY);
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEntry, setEditEntry] = useState<EntryForm>(EMPTY_ENTRY);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/outreach/settings", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch("/api/outreach/kb", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([settingsData, kbData]) => {
      if (!active) return;
      if (settingsData?.settings) setSettings(settingsData.settings);
      if (Array.isArray(kbData?.entries)) setEntries(kbData.entries);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = useCallback(async () => {
    if (!settings) return;
    setSavingSettings(true);
    setSettingsNotice(null);
    try {
      const res = await fetch("/api/outreach/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSettingsNotice(data?.error || "تعذر حفظ الإعدادات");
        return;
      }
      if (data.settings) setSettings(data.settings);
      setSettingsNotice("تم حفظ الإعدادات");
    } catch {
      setSettingsNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setSavingSettings(false);
    }
  }, [settings]);

  const handleCreate = useCallback(async () => {
    if (!newEntry.title.trim() || !newEntry.content.trim()) {
      setKbNotice("العنوان والمحتوى مطلوبان");
      return;
    }
    setCreating(true);
    setKbNotice(null);
    try {
      const res = await fetch("/api/outreach/kb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newEntry.title,
          content: newEntry.content,
          category: newEntry.category,
          tags: newEntry.tags,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setKbNotice(data?.error || "تعذر إضافة العنصر");
        return;
      }
      if (data.entry) setEntries((prev) => [...prev, data.entry]);
      setNewEntry(EMPTY_ENTRY);
      setKbNotice("تمت الإضافة");
    } catch {
      setKbNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setCreating(false);
    }
  }, [newEntry]);

  const startEdit = useCallback((entry: KbEntry) => {
    setEditingId(entry.id);
    setEditEntry({
      title: entry.title,
      content: entry.content,
      tags: (entry.tags || []).join(", "),
      category: entry.category,
    });
    setKbNotice(null);
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editingId) return;
    if (!editEntry.title.trim() || !editEntry.content.trim()) {
      setKbNotice("العنوان والمحتوى مطلوبان");
      return;
    }
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/outreach/kb/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editEntry.title,
          content: editEntry.content,
          category: editEntry.category,
          tags: editEntry.tags,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setKbNotice(data?.error || "تعذر الحفظ");
        return;
      }
      if (data.entry) {
        setEntries((prev) => prev.map((e) => (e.id === editingId ? data.entry : e)));
      }
      setEditingId(null);
      setKbNotice("تم حفظ التعديل");
    } catch {
      setKbNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setSavingEdit(false);
    }
  }, [editingId, editEntry]);

  const handleToggleEnabled = useCallback(async (entry: KbEntry) => {
    try {
      const res = await fetch(`/api/outreach/kb/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !entry.enabled }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.entry) {
        setEntries((prev) => prev.map((e) => (e.id === entry.id ? data.entry : e)));
      }
    } catch {
      setKbNotice("تعذر تحديث الحالة");
    }
  }, []);

  const handleDelete = useCallback(async (entry: KbEntry) => {
    if (!window.confirm(`حذف "${entry.title}"؟`)) return;
    try {
      const res = await fetch(`/api/outreach/kb/${entry.id}`, { method: "DELETE" });
      if (!res.ok) {
        setKbNotice("تعذر الحذف");
        return;
      }
      setEntries((prev) => prev.filter((e) => e.id !== entry.id));
    } catch {
      setKbNotice("تعذر الاتصال بالسيرفر");
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E5E5EA] bg-white p-12 text-sm text-[#6E6E73]">
        <Loader2 className="h-4 w-4 animate-spin" /> جاري التحميل...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Settings */}
      <section className="rounded-2xl border border-[#E5E5EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <h3 className="text-sm font-bold text-[#1D1D1F]">الإعدادات واللينكات</h3>
        <p className="mt-1 text-xs text-[#86868B]">
          اللينكات والبيانات دي بتتحط تلقائياً في الرسالة اللي الـ AI بيكتبها.
        </p>
        {settings && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">اسم المرسل</span>
              <input
                value={settings.senderName}
                onChange={(e) => setSettings({ ...settings, senderName: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">المنطقة الافتراضية</span>
              <input
                value={settings.defaultArea}
                onChange={(e) => setSettings({ ...settings, defaultArea: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">لينك الديمو (المنيو)</span>
              <input
                value={settings.demoUrl}
                onChange={(e) => setSettings({ ...settings, demoUrl: e.target.value })}
                className={inputCls}
                dir="ltr"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">لينك صفحة GoTap</span>
              <input
                value={settings.pageUrl}
                onChange={(e) => setSettings({ ...settings, pageUrl: e.target.value })}
                className={inputCls}
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">رقم واتساب GoTap</span>
              <input
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className={inputCls}
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">ملاحظة إضافية للـ AI (اختياري)</span>
              <input
                value={settings.extraNote}
                onChange={(e) => setSettings({ ...settings, extraNote: e.target.value })}
                className={inputCls}
                placeholder="مثلاً: اذكر عرض تجربة مجاني"
              />
            </label>
          </div>
        )}
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSaveSettings()}
            disabled={savingSettings || !settings}
            className={btnPrimary}
          >
            {savingSettings ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            حفظ الإعدادات
          </button>
          {settingsNotice && <span className="text-xs text-[#6E6E73]">{settingsNotice}</span>}
        </div>
      </section>

      {/* New KB entry */}
      <section className="rounded-2xl border border-[#E5E5EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <h3 className="text-sm font-bold text-[#1D1D1F]">إضافة عنصر لقاعدة المعرفة</h3>
        <p className="mt-1 text-xs text-[#86868B]">
          العناصر دي هي اللي الـ RAG بيرجع لها لما يكتب الرسالة — خليها حقائق قصيرة ومفيدة.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">العنوان</span>
            <input
              value={newEntry.title}
              onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">التصنيف</span>
            <select
              value={newEntry.category}
              onChange={(e) => setNewEntry({ ...newEntry, category: e.target.value })}
              className={inputCls}
            >
              {KB_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">كلمات مفتاحية (اختياري، مفصولة بفاصلة)</span>
            <input
              value={newEntry.tags}
              onChange={(e) => setNewEntry({ ...newEntry, tags: e.target.value })}
              className={inputCls}
              placeholder="QR, طباعة, أسعار"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">المحتوى</span>
            <textarea
              value={newEntry.content}
              onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
              rows={3}
              className={inputCls}
            />
          </label>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button type="button" onClick={() => void handleCreate()} disabled={creating} className={btnPrimary}>
            {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            إضافة العنصر
          </button>
          {kbNotice && <span className="text-xs text-[#6E6E73]">{kbNotice}</span>}
        </div>
      </section>

      {/* KB list */}
      <section className="rounded-2xl border border-[#E5E5EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <h3 className="text-sm font-bold text-[#1D1D1F]">
          قاعدة المعرفة <span className="font-normal text-[#86868B]">({entries.length})</span>
        </h3>
        <ul className="mt-3 space-y-3">
          {entries.map((entry) => {
            const isEditing = editingId === entry.id;
            return (
              <li
                key={entry.id}
                className={`rounded-xl border p-4 ${entry.enabled ? "border-[#E5E5EA]" : "border-[#F0F0F2] bg-[#FAFAFB]"}`}
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        value={editEntry.title}
                        onChange={(e) => setEditEntry({ ...editEntry, title: e.target.value })}
                        className={inputCls}
                        placeholder="العنوان"
                      />
                      <select
                        value={editEntry.category}
                        onChange={(e) => setEditEntry({ ...editEntry, category: e.target.value })}
                        className={inputCls}
                      >
                        {KB_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      value={editEntry.tags}
                      onChange={(e) => setEditEntry({ ...editEntry, tags: e.target.value })}
                      className={inputCls}
                      placeholder="كلمات مفتاحية مفصولة بفاصلة"
                    />
                    <textarea
                      value={editEntry.content}
                      onChange={(e) => setEditEntry({ ...editEntry, content: e.target.value })}
                      rows={3}
                      className={inputCls}
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSaveEdit()}
                        disabled={savingEdit}
                        className={btnPrimary}
                      >
                        {savingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                        حفظ
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className={btnSecondary}>
                        <X className="h-3.5 w-3.5" /> إلغاء
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-[#1D1D1F]">{entry.title}</h4>
                        <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] text-[#6E6E73]">
                          {categoryLabel(entry.category)}
                        </span>
                        {!entry.enabled && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] text-amber-700">
                            معطّل
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleEnabled(entry)}
                          className="rounded-full border border-[#D2D2D7] px-2.5 py-1 text-[11px] font-medium text-[#6E6E73] transition hover:bg-[#F5F5F7]"
                        >
                          {entry.enabled ? "تعطيل" : "تفعيل"}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(entry)}
                          className="grid h-7 w-7 place-items-center rounded-full border border-[#D2D2D7] text-[#6E6E73] transition hover:bg-[#F5F5F7]"
                          aria-label="تعديل"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(entry)}
                          className="grid h-7 w-7 place-items-center rounded-full border border-red-200 text-red-500 transition hover:bg-red-50"
                          aria-label="حذف"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#6E6E73]">{entry.content}</p>
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {entry.tags.map((tag) => (
                          <span key={tag} className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] text-[#86868B]">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
