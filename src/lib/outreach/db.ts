import { getAdminDb } from "@/lib/firebase";
import { DEFAULT_KB, DEFAULT_SETTINGS } from "./kb-seed";
import {
  classifyCategory,
  isValidLeadName,
  nameKey,
  normalizePhone,
  normalizeSocialUrl,
} from "./extract";
import type {
  KbEntry,
  LeadActivity,
  LeadCategory,
  LeadStatus,
  OutreachLead,
  OutreachSettings,
  ParsedLead,
  SocialPlatform,
} from "./types";

const LEADS_COLLECTION = "outreach_leads";
const KB_COLLECTION = "outreach_kb";
const SETTINGS_COLLECTION = "outreach_settings";
const SETTINGS_DOC = "main";

export function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) out[key] = value;
  }
  return out as T;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeCategory(value: unknown, fallbackName = ""): LeadCategory {
  if (value === "cafe" || value === "restaurant" || value === "other") return value;
  return classifyCategory(fallbackName, "other");
}

function normalizeStatus(value: unknown): LeadStatus {
  const allowed: LeadStatus[] = ["new", "contacted", "replied", "interested", "customer", "rejected"];
  return allowed.includes(value as LeadStatus) ? (value as LeadStatus) : "new";
}

export function serializeLead(id: string, data: Record<string, unknown>): OutreachLead {
  const lead: OutreachLead = {
    id,
    name: asString(data.name),
    category: normalizeCategory(data.category, asString(data.name)),
    area: asString(data.area),
    status: normalizeStatus(data.status),
    createdAt: asNumber(data.createdAt, Date.now()),
    updatedAt: asNumber(data.updatedAt, asNumber(data.createdAt, Date.now())),
  };
  if (asString(data.address)) lead.address = asString(data.address);
  if (asString(data.phone)) lead.phone = asString(data.phone);
  if (asString(data.facebook)) lead.facebook = asString(data.facebook);
  if (asString(data.instagram)) lead.instagram = asString(data.instagram);
  if (asString(data.tiktok)) lead.tiktok = asString(data.tiktok);
  if (asString(data.source)) lead.source = asString(data.source);
  if (asString(data.sourceUrl)) lead.sourceUrl = asString(data.sourceUrl);
  if (asString(data.notes)) lead.notes = asString(data.notes);
  if (asString(data.messageDraft)) lead.messageDraft = asString(data.messageDraft);
  if (
    data.lastMessageType === "first" ||
    data.lastMessageType === "short" ||
    data.lastMessageType === "followup" ||
    data.lastMessageType === "reply"
  ) {
    lead.lastMessageType = data.lastMessageType;
  }
  if (typeof data.followUpAt === "number") lead.followUpAt = data.followUpAt;
  if (typeof data.lastContactedAt === "number") lead.lastContactedAt = data.lastContactedAt;
  if (Array.isArray(data.activities)) {
    lead.activities = (data.activities as LeadActivity[]).filter(
      (a) => a && typeof a.at === "number" && typeof a.type === "string"
    );
  }
  return lead;
}

function serializeKbEntry(id: string, data: Record<string, unknown>): KbEntry {
  const category = data.category;
  return {
    id,
    title: asString(data.title),
    content: asString(data.content),
    tags: Array.isArray(data.tags) ? (data.tags as unknown[]).filter((t): t is string => typeof t === "string") : [],
    category:
      category === "pricing" || category === "faq" || category === "objections" || category === "links"
        ? category
        : "features",
    enabled: data.enabled !== false,
    createdAt: asNumber(data.createdAt, Date.now()),
    updatedAt: asNumber(data.updatedAt, Date.now()),
  };
}

function serializeSettings(data: Record<string, unknown>): OutreachSettings {
  return {
    demoUrl: asString(data.demoUrl) || DEFAULT_SETTINGS.demoUrl,
    pageUrl: asString(data.pageUrl) || DEFAULT_SETTINGS.pageUrl,
    senderName: asString(data.senderName) || DEFAULT_SETTINGS.senderName,
    contactPhone: asString(data.contactPhone) || DEFAULT_SETTINGS.contactPhone,
    defaultArea: asString(data.defaultArea) || DEFAULT_SETTINGS.defaultArea,
    extraNote: asString(data.extraNote),
  };
}

/* ------------------------------------------------------------------ */
/* Seeding                                                             */
/* ------------------------------------------------------------------ */

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedInternal().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

async function seedInternal(): Promise<void> {
  const db = getAdminDb();
  const settingsRef = db.collection(SETTINGS_COLLECTION).doc(SETTINGS_DOC);
  const settingsSnap = await settingsRef.get();
  const now = Date.now();

  if (!settingsSnap.exists) {
    await settingsRef.set({
      ...DEFAULT_SETTINGS,
      kbSeeded: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  const kbSeeded = settingsSnap.exists ? settingsSnap.data()?.kbSeeded === true : false;
  if (!kbSeeded) {
    const batch = db.batch();
    DEFAULT_KB.forEach((entry, index) => {
      const ref = db.collection(KB_COLLECTION).doc(`seed-${index + 1}`);
      batch.set(ref, {
        ...entry,
        createdAt: now,
        updatedAt: now,
      });
    });
    batch.set(settingsRef, { kbSeeded: true }, { merge: true });
    await batch.commit();
  }
}

/* ------------------------------------------------------------------ */
/* Leads                                                               */
/* ------------------------------------------------------------------ */

export interface LeadInput extends ParsedLead {
  address?: string;
  notes?: string;
  source?: string;
  sourceUrl?: string;
  status?: LeadStatus;
}

export function buildLeadDoc(input: LeadInput, defaultArea: string, now: number) {
  const name = (input.name || "").replace(/\s+/g, " ").trim();
  const area = (input.area || "").trim() || defaultArea || DEFAULT_SETTINGS.defaultArea;
  const rawPhone = input.phone ? input.phone.trim() : "";
  const phone = rawPhone ? normalizePhone(rawPhone) || undefined : undefined;

  const socials: Partial<Record<SocialPlatform, string>> = {};
  for (const platform of ["facebook", "instagram", "tiktok"] as SocialPlatform[]) {
    const raw = input[platform];
    if (!raw || !raw.trim()) continue;
    const normalized = normalizeSocialUrl(raw, platform);
    if (normalized) socials[platform] = normalized.url;
  }

  const activities: LeadActivity[] = [{ at: now, type: "created" }];
  if (input.source) activities[0].note = `المصدر: ${input.source}`;

  const doc = {
    name,
    category: normalizeCategory(input.category, name),
    area,
    phone,
    facebook: socials.facebook,
    instagram: socials.instagram,
    tiktok: socials.tiktok,
    address: input.address?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    source: input.source?.trim() || undefined,
    sourceUrl: input.sourceUrl?.trim() || undefined,
    status: input.status ? normalizeStatus(input.status) : "new",
    activities,
    createdAt: now,
    updatedAt: now,
  };
  return stripUndefined(doc);
}

export function addActivity(
  lead: Pick<OutreachLead, "activities">,
  type: string,
  note?: string
): LeadActivity[] {
  const now = Date.now();
  const list = [...(lead.activities || []), stripUndefined({ at: now, type, note })];
  return list.slice(-60);
}

export async function listLeads(): Promise<OutreachLead[]> {
  const snap = await getAdminDb().collection(LEADS_COLLECTION).get();
  return snap.docs
    .map((d) => serializeLead(d.id, d.data()))
    .filter((l) => !!l.name)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getLead(id: string): Promise<OutreachLead | null> {
  const snap = await getAdminDb().collection(LEADS_COLLECTION).doc(id).get();
  if (!snap.exists) return null;
  return serializeLead(snap.id, snap.data() || {});
}

export async function insertLeads(
  inputs: LeadInput[]
): Promise<{ added: OutreachLead[]; skipped: { name: string; reason: string }[] }> {
  await ensureSeeded();
  const settings = await getSettings();
  const db = getAdminDb();
  const existing = await listLeads();

  const existingNameKeys = new Set(existing.map((l) => nameKey(l.name, l.area)).filter(Boolean));
  const existingPhones = new Set(existing.map((l) => l.phone).filter(Boolean) as string[]);
  const existingSocials = new Set(
    existing.flatMap((l) => [l.facebook, l.instagram, l.tiktok].filter(Boolean) as string[])
  );

  const added: OutreachLead[] = [];
  const skipped: { name: string; reason: string }[] = [];
  const batch = db.batch();
  const now = Date.now();

  for (const input of inputs) {
    const name = (input.name || "").replace(/\s+/g, " ").trim();
    if (!isValidLeadName(name)) {
      skipped.push({ name: name || "(بدون اسم)", reason: "الاسم غير صالح" });
      continue;
    }

    const docData = buildLeadDoc({ ...input, name }, settings.defaultArea, now);
    const key = nameKey(name, docData.area);
    const phone = docData.phone as string | undefined;
    const socialUrls = [docData.facebook, docData.instagram, docData.tiktok].filter(Boolean) as string[];

    const duplicate =
      (key && existingNameKeys.has(key)) ||
      (phone && existingPhones.has(phone)) ||
      socialUrls.some((u) => existingSocials.has(u));

    if (duplicate) {
      skipped.push({ name, reason: "موجود بالفعل" });
      continue;
    }

    const ref = db.collection(LEADS_COLLECTION).doc();
    batch.set(ref, docData);
    existingNameKeys.add(key);
    if (phone) existingPhones.add(phone);
    socialUrls.forEach((u) => existingSocials.add(u));
    added.push(serializeLead(ref.id, docData));
  }

  if (added.length > 0) await batch.commit();
  return { added, skipped };
}

export async function patchLead(
  id: string,
  patch: Record<string, unknown>
): Promise<OutreachLead | null> {
  const ref = getAdminDb().collection(LEADS_COLLECTION).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;

  const cleaned: Record<string, unknown> = { ...stripUndefined(patch), updatedAt: Date.now() };
  await ref.update(cleaned);
  return serializeLead(id, { ...(snap.data() || {}), ...cleaned });
}

export async function deleteLead(id: string): Promise<boolean> {
  const ref = getAdminDb().collection(LEADS_COLLECTION).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}

/* ------------------------------------------------------------------ */
/* Knowledge base                                                      */
/* ------------------------------------------------------------------ */

export async function listKb(): Promise<KbEntry[]> {
  await ensureSeeded();
  const snap = await getAdminDb().collection(KB_COLLECTION).get();
  const order: Record<string, number> = { features: 0, pricing: 1, objections: 2, faq: 3, links: 4 };
  return snap.docs
    .filter((d) => !d.id.startsWith("_"))
    .map((d) => serializeKbEntry(d.id, d.data()))
    .filter((e) => !!e.title)
    .sort((a, b) => (order[a.category] ?? 9) - (order[b.category] ?? 9));
}

export async function createKbEntry(input: {
  title: string;
  content: string;
  tags?: string[];
  category?: string;
  enabled?: boolean;
}): Promise<KbEntry> {
  await ensureSeeded();
  const now = Date.now();
  const data = {
    title: input.title.trim(),
    content: input.content.trim(),
    tags: Array.isArray(input.tags) ? input.tags.map((t) => t.trim()).filter(Boolean) : [],
    category: ["features", "pricing", "faq", "objections", "links"].includes(input.category || "")
      ? input.category
      : "features",
    enabled: input.enabled !== false,
    createdAt: now,
    updatedAt: now,
  };
  const ref = await getAdminDb().collection(KB_COLLECTION).add(data);
  return serializeKbEntry(ref.id, data);
}

export async function patchKbEntry(
  id: string,
  patch: Record<string, unknown>
): Promise<KbEntry | null> {
  const ref = getAdminDb().collection(KB_COLLECTION).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const cleaned: Record<string, unknown> = { ...stripUndefined(patch), updatedAt: Date.now() };
  await ref.update(cleaned);
  return serializeKbEntry(id, { ...(snap.data() || {}), ...cleaned });
}

export async function deleteKbEntry(id: string): Promise<boolean> {
  const ref = getAdminDb().collection(KB_COLLECTION).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export async function getSettings(): Promise<OutreachSettings> {
  await ensureSeeded();
  const snap = await getAdminDb().collection(SETTINGS_COLLECTION).doc(SETTINGS_DOC).get();
  if (!snap.exists) return { ...DEFAULT_SETTINGS };
  return serializeSettings(snap.data() || {});
}

export async function saveSettings(patch: Partial<OutreachSettings>): Promise<OutreachSettings> {
  await ensureSeeded();
  const allowed: (keyof OutreachSettings)[] = [
    "demoUrl",
    "pageUrl",
    "senderName",
    "contactPhone",
    "defaultArea",
    "extraNote",
  ];
  const cleaned: Record<string, unknown> = { updatedAt: Date.now() };
  for (const key of allowed) {
    if (typeof patch[key] === "string") cleaned[key] = (patch[key] as string).trim();
  }
  const ref = getAdminDb().collection(SETTINGS_COLLECTION).doc(SETTINGS_DOC);
  await ref.set(cleaned, { merge: true });
  return getSettings();
}
