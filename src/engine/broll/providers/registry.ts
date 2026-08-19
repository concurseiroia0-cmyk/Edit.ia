import { SearchProvider, AssetMetadata, SearchOptions } from "../types";
import { PexelsProvider } from "./pexels";

/**
 * Demo/Fallback Provider
 * Returns curated placeholder assets when no real provider is configured.
 * Useful for testing the B-roll pipeline without API keys.
 */
class DemoProvider implements SearchProvider {
  name = "Demo";
  id = "demo";

  private demoAssets: AssetMetadata[] = [
    {
      id: "demo-1", type: "image", url: "", previewUrl: "",
      width: 1920, height: 1080, source: "demo", author: "Demo",
      license: "Demo asset", tags: ["office", "work", "laptop"],
      query: "",
    },
    {
      id: "demo-2", type: "image", url: "", previewUrl: "",
      width: 1920, height: 1080, source: "demo", author: "Demo",
      license: "Demo asset", tags: ["nature", "mountain", "sunset"],
      query: "",
    },
    {
      id: "demo-3", type: "image", url: "", previewUrl: "",
      width: 1920, height: 1080, source: "demo", author: "Demo",
      license: "Demo asset", tags: ["city", "building", "skyline"],
      query: "",
    },
    {
      id: "demo-4", type: "image", url: "", previewUrl: "",
      width: 1920, height: 1080, source: "demo", author: "Demo",
      license: "Demo asset", tags: ["technology", "computer", "screen"],
      query: "",
    },
    {
      id: "demo-5", type: "image", url: "", previewUrl: "",
      width: 1920, height: 1080, source: "demo", author: "Demo",
      license: "Demo asset", tags: ["food", "healthy", "meal"],
      query: "",
    },
  ];

  isConfigured(): boolean {
    return true; // Always available
  }

  async searchImages(query: string, options: SearchOptions = {}): Promise<AssetMetadata[]> {
    const limit = options.limit || 5;
    // Return demo assets with the query attached
    return this.demoAssets.slice(0, limit).map((a) => ({
      ...a,
      query,
      id: `demo-img-${Math.random().toString(36).slice(2, 8)}`,
    }));
  }

  async searchVideos(query: string, options: SearchOptions = {}): Promise<AssetMetadata[]> {
    const limit = options.limit || 3;
    return this.demoAssets.slice(0, limit).map((a) => ({
      ...a,
      id: `demo-vid-${Math.random().toString(36).slice(2, 8)}`,
      type: "video" as const,
      duration: 5,
      query,
    }));
  }
}

// ─── Provider Registry ───────────────────────────────────────────────
const providers: Map<string, SearchProvider> = new Map();
let initialized = false;

function ensureInit() {
  if (initialized) return;
  initialized = true;
  providers.set("pexels", new PexelsProvider());
  providers.set("demo", new DemoProvider());
}

export function getProvider(id: string): SearchProvider | undefined {
  ensureInit();
  return providers.get(id);
}

export function getAllProviders(): SearchProvider[] {
  ensureInit();
  return Array.from(providers.values());
}

export function getConfiguredProviders(): SearchProvider[] {
  return getAllProviders().filter((p) => p.isConfigured());
}

export function searchImages(
  query: string,
  providerIds: string[],
  options: SearchOptions = {}
): Promise<AssetMetadata[]> {
  ensureInit();
  const activeProviders = providerIds
    .map((id) => providers.get(id))
    .filter((p): p is SearchProvider => !!p && p.isConfigured());

  if (activeProviders.length === 0) {
    // Fallback to demo
    const demo = providers.get("demo");
    if (demo) return demo.searchImages(query, options);
    return Promise.resolve([]);
  }

  // Search all configured providers and merge results
  return Promise.all(
    activeProviders.map((p) => p.searchImages(query, options))
  ).then((results) => results.flat());
}

export function searchVideos(
  query: string,
  providerIds: string[],
  options: SearchOptions = {}
): Promise<AssetMetadata[]> {
  ensureInit();
  const activeProviders = providerIds
    .map((id) => providers.get(id))
    .filter((p): p is SearchProvider => !!p && p.isConfigured());

  if (activeProviders.length === 0) {
    const demo = providers.get("demo");
    if (demo) return demo.searchVideos(query, options);
    return Promise.resolve([]);
  }

  return Promise.all(
    activeProviders.map((p) => p.searchVideos(query, options))
  ).then((results) => results.flat());
}
