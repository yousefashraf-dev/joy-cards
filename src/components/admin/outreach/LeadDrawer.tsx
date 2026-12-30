"use client";

import { useEffect, useState, useCallback } from "react";
import {
  X,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Phone,
  MessageCircle,
  Globe,
  AtSign,
  Music2,
  Sparkles,
  Search,
  Trash2,
  Save,
  Clock,
  Send,
  Link2,
} from "lucide-react";
import {
  formatPhone,
  normalizePhone,
  searchLinks,
  whatsappLink,
} from "@/lib/outreach/extract";
import {
  LEAD_CATEGORIES,
  LEAD_STATUSES,
  categoryLabel,
  hasContactChannel,
  statusLabel,
  type LeadStatus,
  type MessageType,
  type OutreachLead,
  type SourceEvent,
} from "@/lib/outreach/types";

const inputCls =
  "w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm text-[#1D1D1F] outline-none transition placeholder:text-[#A1A1A6] focus:border-[#1D1D1F] focus:ring-2 focus:ring-[#1D1D1F]/10";

const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-semibold text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50";
const btnSuccess =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-green-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50";

interface LeadDrawerProps {
  lead: OutreachLead;
  now: number;
  onClose: () => void;
  onChanged: (lead: OutreachLead) => void;
  onDeleted: (id: string) => void;
}

const MSG_TYPES: { value: MessageType; label: string }[] = [
  { value: "first", label: "أول تواصل" },
  { value: "short", label: "أول تواصل قصير (بدون لينكات)" },
  { value: "followup", label: "متابعة" },
  { value: "reply", label: "رد على سؤال" },
];

function stripLinks(text: string): string {
  const kept: string[] = [];
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/https?:\/\//i.test(line)) {
      const rest = line
        .replace(/https?:\/\/\S+/gi, "")
        .replace(/[:：\-–—]\s*$/, "")
        .trim();
      // Drop pure link lines or short link labels left behind.
      if (rest.length < 12) continue;
      kept.push(rest);
    } else {
      kept.push(line);
    }
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export default function LeadDrawer({ lead, now, onClose, onChanged, onDeleted }: LeadDrawerProps) {
  const [form, setForm] = useState({
    name: lead.name,
    category: lead.category,
    area: lead.area,
    phone: lead.phone || "",
    facebook: lead.facebook || "",
    instagram: lead.instagram || "",
    tiktok: lead.tiktok || "",
    notes: lead.notes || "",
    status: lead.status,
  });
  const [message, setMessage] = useState(lead.messageDraft || "");
  const [msgType, setMsgType] = useState<MessageType>(lead.lastMessageType || "first");
  const [replyNote, setReplyNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [marking, setMarking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPlain, setCopiedPlain] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [aiInfo, setAiInfo] = useState<string | null>(null);
  const [events, setEvents] = useState<SourceEvent[]>([]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const copyText = useCallback(async (text: string): Promise<boolean> => {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      window.prompt("انسخ الرسالة:", text);
      return true;
    }
  }, []);

  const handleCopy = useCallback(async () => {
    if (!message.trim()) {
      setNotice("ولّد رسالة الأول");
      return;
    }
    const ok = await copyText(message);
    if (ok) {
      setCopied(true);
      setNotice("تم نسخ الرسالة");
      setTimeout(() => setCopied(false), 2000);
    }
  }, [message, copyText]);

  const handleCopyWithoutLinks = useCallback(async () => {
    if (!message.trim()) {
      setNotice("ولّد رسالة الأول");
      return;
    }
    const plain = stripLinks(message);
    if (!plain) {
      setNotice("الرسالة الحالية مفيهاش لينكات — انسخها عادي");
      return;
    }
    const ok = await copyText(plain);
    if (ok) {
      setCopiedPlain(true);
      setNotice("تم نسخ الرسالة بدون لينكات");
      setTimeout(() => setCopiedPlain(false), 2000);
    }
  }, [message, copyText]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/outreach/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "حدث خطأ أثناء الحفظ");
        return;
      }
      if (data.lead) onChanged(data.lead as OutreachLead);
      setNotice("تم حفظ البيانات");
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setSaving(false);
    }
  }, [form, lead.id, onChanged]);

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    setAiInfo(null);
    try {
      const res = await fetch("/api/outreach/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: lead.id,
          type: msgType,
          note: msgType === "reply" ? replyNote : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "تعذر توليد الرسالة");
        return;
      }
      setMessage(data.message || "");
      if (data.lead) onChanged(data.lead as OutreachLead);
      if (data.fallback) {
        setAiInfo("خدمة الـ AI مش متاحة دلوقتي — استخدمنا قالب جاهز تقدر تعدله.");
      } else {
        const kbUsed = Array.isArray(data.usedKb) && data.usedKb.length > 0
          ? ` · استعان بـ: ${data.usedKb.slice(0, 3).join("، ")}`
          : "";
        setAiInfo(`تم التوليد (${data.model || "AI"})${kbUsed}`);
      }
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setGenerating(false);
    }
  }, [lead.id, msgType, replyNote, onChanged]);

  const handleEnrich = useCallback(async () => {
    setEnriching(true);
    setEvents([]);
    try {
      const res = await fetch("/api/outreach/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lead.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "تعذر البحث عن وسيلة تواصل");
        return;
      }
      if (Array.isArray(data.events)) setEvents(data.events as SourceEvent[]);
      if (data.lead) {
        const updated = data.lead as OutreachLead;
        onChanged(updated);
        setForm((prev) => ({
          ...prev,
          phone: updated.phone || prev.phone,
          facebook: updated.facebook || prev.facebook,
          instagram: updated.instagram || prev.instagram,
          tiktok: updated.tiktok || prev.tiktok,
        }));
      }
      const added = Array.isArray(data.added) ? data.added : [];
      setNotice(added.length > 0 ? `تم العثور على: ${added.join("، ")}` : "لم يتم العثور على وسيلة تواصل جديدة");
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setEnriching(false);
    }
  }, [lead.id, onChanged]);

  const openWhatsApp = useCallback(() => {
    const raw = form.phone.trim();
    if (!raw) {
      setNotice("ضيف رقم تليفون/واتساب الأول");
      return;
    }
    const intl = normalizePhone(raw) || raw.replace(/\D/g, "");
    const link = whatsappLink(intl, message.trim() || undefined);
    if (!link) {
      setNotice("رقم غير صالح");
      return;
    }
    window.open(link, "_blank", "noopener,noreferrer");
  }, [form.phone, message]);

  const openSocial = useCallback(
    async (platform: "facebook" | "instagram" | "tiktok") => {
      const url = form[platform].trim();
      if (!url) {
        setNotice(`ضيف لينك ${platform === "facebook" ? "فيسبوك" : platform === "instagram" ? "إنستجرام" : "تيك توك"} الأول`);
        return;
      }
      if (message.trim()) {
        if (platform === "facebook") {
          const plain = stripLinks(message);
          await copyText(plain || message);
          setNotice("تم نسخ الرسالة بدون لينكات (فيسبوك بيرفض اللينكات) — الصقها في الشات بعد ما الصفحة تفتح");
        } else {
          await copyText(message);
          setNotice("تم نسخ الرسالة — الصقها في الشات بعد ما الصفحة تفتح");
        }
      }
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [form, message, copyText]
  );

  const handleMarkSent = useCallback(async () => {
    setMarking(true);
    try {
      const now = Date.now();
      const res = await fetch(`/api/outreach/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          messageDraft: message,
          lastMessageType: msgType,
          status: "contacted",
          lastContactedAt: now,
          followUpAt: now + 3 * 24 * 60 * 60 * 1000,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "تعذر تحديث الحالة");
        return;
      }
      if (data.lead) onChanged(data.lead as OutreachLead);
      setForm((prev) => ({ ...prev, status: "contacted" }));
      setNotice("تم تسجيل التواصل — هنفكرك بالمتابعة بعد 3 أيام");
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setMarking(false);
    }
  }, [lead.id, message, msgType, form, onChanged]);

  const handleStatusQuick = useCallback(
    async (status: LeadStatus) => {
      try {
        const res = await fetch(`/api/outreach/leads/${lead.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.lead) {
          onChanged(data.lead as OutreachLead);
          setForm((prev) => ({ ...prev, status }));
        }
      } catch {
        setNotice("تعذر تحديث الحالة");
      }
    },
    [lead.id, onChanged]
  );

  const handleDelete = useCallback(async () => {
    if (!window.confirm(`هل أنت متأكد من حذف "${lead.name}"؟`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/outreach/leads/${lead.id}`, { method: "DELETE" });
      if (!res.ok) {
        setNotice("تعذر حذف الليد");
        return;
      }
      onDeleted(lead.id);
      onClose();
    } catch {
      setNotice("تعذر الاتصال بالسيرفر");
    } finally {
      setDeleting(false);
    }
  }, [lead.id, lead.name, onDeleted, onClose]);

  const links = searchLinks(form.name || lead.name, form.area || lead.area);
  const ready = hasContactChannel({
    phone: form.phone,
    facebook: form.facebook,
    instagram: form.instagram,
    tiktok: form.tiktok,
  });
  const followupDue =
    now > 0 &&
    !!lead.followUpAt &&
    lead.followUpAt <= now &&
    lead.status !== "customer" &&
    lead.status !== "rejected";

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#E5E5EA] bg-white/95 px-5 py-4 backdrop-blur">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-bold text-[#1D1D1F]">{form.name || lead.name}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusColorClass(form.status)}`}>
                {statusLabel(form.status)}
              </span>
              <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[11px] text-[#6E6E73]">
                {categoryLabel(form.category)}
              </span>
              {followupDue && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  متابعة مستحقة
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#86868B]">{form.area || "بدون منطقة"}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#D2D2D7] text-[#6E6E73] transition hover:bg-[#F5F5F7]"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {notice && (
          <div className="mx-5 mt-3 rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3 py-2 text-xs font-medium text-[#1D1D1F]">
            {notice}
          </div>
        )}

        <div className="flex-1 space-y-5 p-5">
          {/* Quick channels */}
          <section className="rounded-2xl border border-[#E5E5EA] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1D1D1F]">التواصل السريع</h3>
              {!ready && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                  ناقص وسيلة تواصل
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={openWhatsApp} className={btnSecondary} disabled={!form.phone}>
                <MessageCircle className="h-3.5 w-3.5" /> واتساب
              </button>
              <button
                type="button"
                onClick={() => void openSocial("facebook")}
                className={btnSecondary}
                disabled={!form.facebook}
              >
                <Globe className="h-3.5 w-3.5" /> فيسبوك
              </button>
              <button
                type="button"
                onClick={() => void openSocial("instagram")}
                className={btnSecondary}
                disabled={!form.instagram}
              >
                <AtSign className="h-3.5 w-3.5" /> إنستجرام
              </button>
              <button
                type="button"
                onClick={() => void openSocial("tiktok")}
                className={btnSecondary}
                disabled={!form.tiktok}
              >
                <Music2 className="h-3.5 w-3.5" /> تيك توك
              </button>
              <button type="button" onClick={() => void handleCopy()} className={btnSecondary}>
                {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "تم النسخ" : "نسخ الرسالة"}
              </button>
              <button type="button" onClick={() => void handleCopyWithoutLinks()} className={btnSecondary}>
                {copiedPlain ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Link2 className="h-3.5 w-3.5" />}
                {copiedPlain ? "تم النسخ" : "نسخ بدون لينكات"}
              </button>
            </div>
            {form.phone && (
              <p className="mt-2 flex items-center gap-1 text-xs text-[#6E6E73]">
                <Phone className="h-3 w-3" /> {formatPhone(form.phone)}
              </p>
            )}
          </section>

          {/* Message */}
          <section className="rounded-2xl border border-[#E5E5EA] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#1D1D1F]">
                <Sparkles className="h-4 w-4" /> الرسالة
              </h3>
              <div className="flex items-center gap-2">
                <select
                  value={msgType}
                  onChange={(e) => setMsgType(e.target.value as MessageType)}
                  className="rounded-full border border-[#D2D2D7] bg-white px-3 py-1.5 text-xs font-medium outline-none"
                >
                  {MSG_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={generating}
                  className={btnPrimary}
                >
                  {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {generating ? "بيلولّد..." : "ولّد رسالة"}
                </button>
              </div>
            </div>

            {msgType === "reply" && (
              <textarea
                value={replyNote}
                onChange={(e) => setReplyNote(e.target.value)}
                placeholder="اكتب سؤال العميل أو ملخص رسالته هنا..."
                rows={2}
                className={`${inputCls} mb-3`}
              />
            )}

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="الرسالة هتظهر هنا بعد التوليد — وتقدر تعدلها براحتك..."
              rows={7}
              className={`${inputCls} leading-7`}
            />
            {aiInfo && <p className="mt-2 text-[11px] text-[#86868B]">{aiInfo}</p>}

            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => void handleCopy()} className={btnSecondary} disabled={!message.trim()}>
                <Copy className="h-3.5 w-3.5" /> نسخ الرسالة
              </button>
              <button
                type="button"
                onClick={() => void handleCopyWithoutLinks()}
                className={btnSecondary}
                disabled={!message.trim()}
              >
                {copiedPlain ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Link2 className="h-3.5 w-3.5" />}
                {copiedPlain ? "تم النسخ" : "نسخ بدون لينكات"}
              </button>
              <button type="button" onClick={openWhatsApp} className={btnSecondary} disabled={!form.phone}>
                <Send className="h-3.5 w-3.5" /> فتح واتساب بالرسالة
              </button>
              <button
                type="button"
                onClick={() => void handleMarkSent()}
                disabled={marking}
                className={btnSuccess}
              >
                {marking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                تم الإرسال
              </button>
            </div>
            {lead.followUpAt && (
              <p className="mt-2 flex items-center gap-1 text-[11px] text-[#86868B]">
                <Clock className="h-3 w-3" />
                متابعة: {new Date(lead.followUpAt).toLocaleDateString("ar-EG", { day: "numeric", month: "long" })}
              </p>
            )}
          </section>

          {/* Status quick */}
          <section className="rounded-2xl border border-[#E5E5EA] p-4">
            <h3 className="mb-2 text-sm font-bold text-[#1D1D1F]">الحالة</h3>
            <div className="flex flex-wrap gap-2">
              {LEAD_STATUSES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => void handleStatusQuick(s.value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    form.status === s.value
                      ? "bg-[#1D1D1F] text-white"
                      : `border border-[#E5E5EA] bg-white text-[#6E6E73] hover:bg-[#F5F5F7]`
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          {/* Enrich */}
          <section className="rounded-2xl border border-[#E5E5EA] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1D1D1F]">تكميل وسيلة التواصل</h3>
              <button
                type="button"
                onClick={() => void handleEnrich()}
                disabled={enriching}
                className={btnSecondary}
              >
                {enriching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                {enriching ? "بيدور..." : "ابحث عن وسيلة تواصل"}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#86868B]">
              بيدور في نتايج البحث العامة عن صفحة فيسبوك/إنستجرام/تيك توك أو رقم تليفون للمكان ده.
            </p>
            {events.length > 0 && (
              <ul className="mt-2 space-y-1 text-[11px]">
                {events.map((ev, i) => (
                  <li key={i} className={ev.ok ? "text-[#6E6E73]" : "text-red-600"}>
                    {ev.ok ? "✓" : "✕"} {ev.label}: {ev.message}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={links.facebook} target="_blank" rel="noreferrer" className={btnSecondary}>
                <ExternalLink className="h-3.5 w-3.5" /> ابحث في فيسبوك
              </a>
              <a href={links.google} target="_blank" rel="noreferrer" className={btnSecondary}>
                <ExternalLink className="h-3.5 w-3.5" /> ابحث في جوجل
              </a>
            </div>
          </section>

          {/* Details form */}
          <section className="rounded-2xl border border-[#E5E5EA] p-4">
            <h3 className="mb-3 text-sm font-bold text-[#1D1D1F]">بيانات الليد</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">الاسم</span>
                <input value={form.name} onChange={(e) => setField("name", e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">النوع</span>
                <select
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                  className={inputCls}
                >
                  {LEAD_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">المنطقة</span>
                <input value={form.area} onChange={(e) => setField("area", e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">رقم التليفون / واتساب</span>
                <input
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  className={inputCls}
                  placeholder="010xxxxxxxx"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">لينك فيسبوك</span>
                <input
                  value={form.facebook}
                  onChange={(e) => setField("facebook", e.target.value)}
                  className={inputCls}
                  dir="ltr"
                  placeholder="https://facebook.com/..."
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">لينك إنستجرام</span>
                <input
                  value={form.instagram}
                  onChange={(e) => setField("instagram", e.target.value)}
                  className={inputCls}
                  dir="ltr"
                  placeholder="https://instagram.com/..."
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">لينك تيك توك</span>
                <input
                  value={form.tiktok}
                  onChange={(e) => setField("tiktok", e.target.value)}
                  className={inputCls}
                  dir="ltr"
                  placeholder="https://tiktok.com/@..."
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[11px] font-medium text-[#6E6E73]">ملاحظات</span>
                <textarea
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                  rows={2}
                  className={inputCls}
                />
              </label>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button type="button" onClick={() => void handleSave()} disabled={saving} className={btnPrimary}>
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                حفظ التعديلات
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                حذف الليد
              </button>
            </div>
          </section>

          {/* Activity */}
          {lead.activities && lead.activities.length > 0 && (
            <section className="rounded-2xl border border-[#E5E5EA] p-4">
              <h3 className="mb-2 text-sm font-bold text-[#1D1D1F]">السجل</h3>
              <ul className="space-y-1.5">
                {[...lead.activities].reverse().slice(0, 15).map((act, i) => (
                  <li key={`${act.at}-${i}`} className="flex items-start justify-between gap-2 text-[11px] text-[#6E6E73]">
                    <span>
                      {actLabel(act.type)}
                      {act.note ? ` — ${act.note}` : ""}
                    </span>
                    <span className="shrink-0 text-[#A1A1A6]">
                      {new Date(act.at).toLocaleDateString("ar-EG", { day: "numeric", month: "short" })}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function statusColorClass(status: LeadStatus): string {
  switch (status) {
    case "contacted":
      return "bg-blue-50 text-blue-700";
    case "replied":
      return "bg-indigo-50 text-indigo-700";
    case "interested":
      return "bg-amber-50 text-amber-700";
    case "customer":
      return "bg-green-50 text-green-700";
    case "rejected":
      return "bg-red-50 text-red-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function actLabel(type: string): string {
  switch (type) {
    case "created":
      return "إضافة";
    case "status":
      return "تغيير حالة";
    case "enriched":
      return "بحث عن تواصل";
    case "message_generated":
      return "توليد رسالة";
    default:
      return type;
  }
}
