import { AssetMetadata } from "./types";

interface CacheEntry {
  query: string;
  timestamp: number;
  images: AssetMetadata[];
  videos: AssetMetadata[];
}

const CACHE_KEY = "broll-search-cache";
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

// ─── In-memory cache ─────────────────────────────────────────────────
let memoryCache: Map<string, CacheEntry> = new Map();

// ─── Initialize from localStorage ────────────────────────────────────
function loadFromStorage() {
  if (typeof window === "undefined") return;
  try {
    const data = localStorage.getItem(CACHE_KEY);
    if (data) {
      const entries: CacheEntry[] = JSON.parse(data);
      for (const entry of entries) {
        memoryCache.set(entry.query.toLowerCase(), entry);
      }
    }
  } catch {}
}

function saveToStorage() {
  if (typeof window === "undefined") return;
  try {
    const entries = Array.from(memoryCache.values());
    localStorage.setItem(CACHE_KEY, JSON.stringify(entries.slice(-50))); // keep last 50
  } catch {}
}

// ─── Get cached results ──────────────────────────────────────────────
export function getCachedResults(
  query: string
): { images: AssetMetadata[]; videos: AssetMetadata[] } | null {
  loadFromStorage();
  const key = query.toLowerCase();
  const entry = memoryCache.get(key);

  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    memoryCache.delete(key);
    return null;
  }

  return { images: entry.images, videos: entry.videos };
}

// ─── Set cached results ──────────────────────────────────────────────
export function setCachedResults(
  query: string,
  images: AssetMetadata[],
  videos: AssetMetadata[]
) {
  memoryCache.set(query.toLowerCase(), {
    query: query.toLowerCase(),
    timestamp: Date.now(),
    images,
    videos,
  });
  saveToStorage();
}

// ─── Clear cache ─────────────────────────────────────────────────────
export function clearCache() {
  memoryCache.clear();
  if (typeof window !== "undefined") {
    localStorage.removeItem(CACHE_KEY);
  }
}

// ─── Check if query is cached ────────────────────────────────────────
export function isCached(query: string): boolean {
  loadFromStorage();
  const key = query.toLowerCase();
  const entry = memoryCache.get(key);
  if (!entry) return false;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    memoryCache.delete(key);
    return false;
  }
  return true;
}
