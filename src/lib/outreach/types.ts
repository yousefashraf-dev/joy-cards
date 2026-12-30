export type LeadStatus =
  | "new"
  | "contacted"
  | "replied"
  | "interested"
  | "customer"
  | "rejected";

export type LeadCategory = "cafe" | "restaurant" | "other";

export type MessageType = "first" | "short" | "followup" | "reply";

export type SocialPlatform = "facebook" | "instagram" | "tiktok";

export interface LeadActivity {
  at: number;
  type: string;
  note?: string;
}

export interface OutreachLead {
  id: string;
  name: string;
  category: LeadCategory;
  area: string;
  address?: string;
  phone?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  source?: string;
  sourceUrl?: string;
  status: LeadStatus;
  notes?: string;
  messageDraft?: string;
  lastMessageType?: MessageType;
  followUpAt?: number | null;
  lastContactedAt?: number | null;
  activities?: LeadActivity[];
  createdAt: number;
  updatedAt: number;
}

export interface DiscoveredLead {
  name: string;
  category: LeadCategory;
  area: string;
  phone?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  source: string;
  sources?: string[];
  sourceUrl?: string;
  snippet?: string;
  exists?: boolean;
}

export interface SourceEvent {
  source: string;
  label: string;
  ok: boolean;
  count: number;
  message: string;
}

export interface KbCategory {
  value: "features" | "pricing" | "faq" | "objections" | "links";
  label: string;
}

export const KB_CATEGORIES: KbCategory[] = [
  { value: "features", label: "المميزات" },
  { value: "pricing", label: "الأسعار" },
  { value: "faq", label: "أسئلة شائعة" },
  { value: "objections", label: "الرد على الاعتراضات" },
  { value: "links", label: "لينكات ومعلومات" },
];

export interface KbEntry {
  id: string;
  title: string;
  content: string;
  tags: string[];
  category: KbCategory["value"];
  enabled: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface OutreachSettings {
  demoUrl: string;
  pageUrl: string;
  senderName: string;
  contactPhone: string;
  defaultArea: string;
  extraNote: string;
}

export interface ParsedLead {
  name: string;
  category: LeadCategory;
  area: string;
  phone?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
}

export const LEAD_STATUSES: { value: LeadStatus; label: string; color: string }[] = [
  { value: "new", label: "جديد", color: "bg-slate-100 text-slate-600" },
  { value: "contacted", label: "تم التواصل", color: "bg-blue-50 text-blue-700" },
  { value: "replied", label: "رد", color: "bg-indigo-50 text-indigo-700" },
  { value: "interested", label: "مهتم", color: "bg-amber-50 text-amber-700" },
  { value: "customer", label: "عميل", color: "bg-green-50 text-green-700" },
  { value: "rejected", label: "مرفوض", color: "bg-red-50 text-red-600" },
];

export const LEAD_CATEGORIES: { value: LeadCategory; label: string }[] = [
  { value: "cafe", label: "كافيه" },
  { value: "restaurant", label: "مطعم" },
  { value: "other", label: "غير محدد" },
];

export function statusLabel(status: LeadStatus): string {
  return LEAD_STATUSES.find((s) => s.value === status)?.label || "جديد";
}

export function statusColor(status: LeadStatus): string {
  return LEAD_STATUSES.find((s) => s.value === status)?.color || "bg-slate-100 text-slate-600";
}

export function categoryLabel(category: LeadCategory): string {
  return LEAD_CATEGORIES.find((c) => c.value === category)?.label || "غير محدد";
}

export function hasContactChannel(lead: Pick<OutreachLead, "phone" | "facebook" | "instagram" | "tiktok">): boolean {
  return !!(lead.phone || lead.facebook || lead.instagram || lead.tiktok);
}
