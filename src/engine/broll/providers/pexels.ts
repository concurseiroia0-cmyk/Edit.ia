import { SearchProvider, SearchOptions, AssetMetadata } from "../types";

/**
 * Pexels Provider
 * Free API: https://www.pexels.com/api/
 * Get API key at: https://www.pexels.com/api/
 * Set PEXELS_API_KEY in .env.local
 */
export class PexelsProvider implements SearchProvider {
  name = "Pexels";
  id = "pexels";
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_PEXELS_API_KEY || "";
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async searchImages(query: string, options: SearchOptions = {}): Promise<AssetMetadata[]> {
    if (!this.isConfigured()) return [];

    const { limit = 5, orientation, page = 1 } = options;
    const params = new URLSearchParams({
      query,
      per_page: String(Math.min(limit, 15)),
      page: String(page),
    });
    if (orientation === "landscape") params.set("orientation", "landscape");
    if (orientation === "portrait") params.set("orientation", "portrait");
    if (orientation === "square") params.set("orientation", "square");

    try {
      const res = await fetch(`https://api.pexels.com/v1/search?${params}`, {
        headers: { Authorization: this.apiKey },
      });
      if (!res.ok) return [];
      const data = await res.json();

      return (data.photos || []).map((photo: any): AssetMetadata => ({
        id: `pexels-img-${photo.id}`,
        type: "image",
        url: photo.src.large2x || photo.src.large || photo.src.original,
        previewUrl: photo.src.medium || photo.src.small,
        width: photo.width,
        height: photo.height,
        source: "pexels",
        author: photo.photographer || "Unknown",
        license: "Pexels License (free for commercial use)",
        tags: [],
        query,
      }));
    } catch {
      return [];
    }
  }

  async searchVideos(query: string, options: SearchOptions = {}): Promise<AssetMetadata[]> {
    if (!this.isConfigured()) return [];

    const { limit = 5, orientation, page = 1 } = options;
    const params = new URLSearchParams({
      query,
      per_page: String(Math.min(limit, 15)),
      page: String(page),
    });
    if (orientation === "landscape") params.set("orientation", "landscape");
    if (orientation === "portrait") params.set("orientation", "portrait");

    try {
      const res = await fetch(`https://api.pexels.com/videos/search?${params}`, {
        headers: { Authorization: this.apiKey },
      });
      if (!res.ok) return [];
      const data = await res.json();

      return (data.videos || []).map((video: any): AssetMetadata => {
        const bestFile = (video.video_files || [])
          .sort((a: any, b: any) => (b.width * b.height) - (a.width * a.height))[0];
        return {
          id: `pexels-vid-${video.id}`,
          type: "video",
          url: bestFile?.link || "",
          previewUrl: video.image || "",
          width: bestFile?.width || 0,
          height: bestFile?.height || 0,
          duration: video.duration || 0,
          source: "pexels",
          author: video.user?.name || "Unknown",
          license: "Pexels License (free for commercial use)",
          tags: [],
          query,
        };
      });
    } catch {
      return [];
    }
  }
}
