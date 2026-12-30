import { normalizeArabic } from "./extract";
import type { KbEntry } from "./types";

const AR_STOPWORDS = new Set([
  "في", "من", "على", "علي", "عن", "الى", "إلى", "ان", "أن", "إن", "انه", "أنه",
  "و", "او", "أو", "يا", "مع", "ده", "دي", "هو", "هي", "احنا", "إحنا", "انا", "أنا",
  "انت", "أنت", "ال", "كل", "اي", "أي", "ايه", "إيه", "ليه", "ازاي", "إزاي",
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "our", "your",
]);

function lightStem(token: string): string {
  let t = token;
  if (t.startsWith("ال") && t.length > 4) t = t.slice(2);
  if (t.startsWith("و") && t.length > 4) t = t.slice(1);
  if (t.startsWith("ب") && t.length > 4) t = t.slice(1);
  if (t.startsWith("ل") && t.length > 4) t = t.slice(1);
  if (/(ات|ون|ين|ها|هم)$/.test(t) && t.length > 4) {
    t = t.slice(0, -2);
  } else if (/[هي]$/.test(t) && t.length > 3) {
    t = t.slice(0, -1);
  }
  return t;
}

export function tokenize(text: string): string[] {
  return normalizeArabic(text || "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !AR_STOPWORDS.has(t))
    .map(lightStem)
    .filter((t) => t.length > 1);
}

export interface RetrievedKb {
  entry: KbEntry;
  score: number;
}

/**
 * Lightweight BM25 retrieval over the (small) outreach knowledge base.
 * Runs fully locally — no external embedding API or cost.
 */
export function retrieveKb(query: string, entries: KbEntry[], k = 4): RetrievedKb[] {
  const enabled = entries.filter((e) => e.enabled !== false);
  if (enabled.length === 0) return [];

  const docs = enabled.map((entry) => {
    const text = `${entry.title} ${entry.title} ${entry.content} ${(entry.tags || []).join(" ")}`;
    return tokenize(text);
  });

  const N = docs.length;
  const avgdl = docs.reduce((sum, d) => sum + d.length, 0) / N || 1;
  const df = new Map<string, number>();
  for (const doc of docs) {
    for (const term of new Set(doc)) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  const qTerms = Array.from(new Set(tokenize(query))).slice(0, 40);
  if (qTerms.length === 0) {
    return enabled.slice(0, Math.min(k, enabled.length)).map((entry) => ({ entry, score: 0 }));
  }

  const k1 = 1.5;
  const b = 0.75;

  const scored: RetrievedKb[] = docs.map((doc, i) => {
    let score = 0;
    const dl = doc.length || 1;
    const tf = new Map<string, number>();
    for (const term of doc) tf.set(term, (tf.get(term) || 0) + 1);
    for (const term of qTerms) {
      const f = tf.get(term);
      if (!f) continue;
      const n = df.get(term) || 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + b * (dl / avgdl))));
    }
    return { entry: enabled[i], score };
  });

  const hits = scored
    .filter((s) => s.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, k);

  if (hits.length === 0) {
    return enabled.slice(0, Math.min(k, enabled.length)).map((entry) => ({ entry, score: 0 }));
  }
  return hits;
}
