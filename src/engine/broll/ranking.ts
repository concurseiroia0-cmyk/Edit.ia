import { AssetMetadata, BRollSettings } from "./types";

// ─── Score an Asset ──────────────────────────────────────────────────
export function scoreAsset(
  asset: AssetMetadata,
  projectFormat: string,
  preferOrientation: boolean
): number {
  let score = 0;

  // ── Resolution quality ──
  const pixels = asset.width * asset.height;
  if (pixels >= 1920 * 1080) score += 3;
  else if (pixels >= 1280 * 720) score += 2;
  else if (pixels >= 640 * 480) score += 1;

  // ── Orientation match ──
  if (preferOrientation) {
    const [pw, ph] = projectFormat.split("x").map(Number);
    const projectIsVertical = ph > pw;
    const assetIsVertical = asset.height > asset.width;

    if (projectIsVertical === assetIsVertical) {
      score += 4; // Strong bonus for matching orientation
    } else {
      score -= 2; // Penalize mismatched orientation
    }
  }

  // ── Asset type preference ──
  if (asset.type === "image") score += 1; // Images are simpler and more reliable
  if (asset.type === "video" && asset.duration && asset.duration > 0 && asset.duration <= 15) {
    score += 2; // Short videos are great for B-roll
  }

  // ── Has preview ──
  if (asset.previewUrl) score += 1;

  // ── Source reliability ──
  if (asset.source === "pexels") score += 2; // Free, reliable
  if (asset.source === "unsplash") score += 2;

  // ── Penalty for no URL ──
  if (!asset.url) score -= 10;

  return score;
}

// ─── Rank Assets ─────────────────────────────────────────────────────
export function rankAssets(
  assets: AssetMetadata[],
  projectFormat: string,
  preferOrientation: boolean,
  usedAssetIds: Set<string>
): AssetMetadata[] {
  const scored = assets
    .filter((a) => a.url) // Must have a URL
    .map((asset) => ({
      asset,
      score: scoreAsset(asset, projectFormat, preferOrientation),
      used: usedAssetIds.has(asset.id),
    }))
    .sort((a, b) => {
      // Never-used assets first
      if (a.used !== b.used) return a.used ? 1 : -1;
      // Then by score
      return b.score - a.score;
    });

  return scored.map((s) => s.asset);
}

// ─── Select Best Asset ───────────────────────────────────────────────
export function selectBestAsset(
  assets: AssetMetadata[],
  projectFormat: string,
  preferOrientation: boolean,
  usedAssetIds: Set<string>
): AssetMetadata | null {
  const ranked = rankAssets(assets, projectFormat, preferOrientation, usedAssetIds);
  return ranked[0] || null;
}

// ─── Deduplicate Assets ──────────────────────────────────────────────
export function deduplicateAssets(assets: AssetMetadata[]): AssetMetadata[] {
  const seen = new Set<string>();
  return assets.filter((asset) => {
    // Check URL dedup
    if (seen.has(asset.url)) return false;
    seen.add(asset.url);
    return true;
  });
}

// ─── Select Top N Diverse Assets ─────────────────────────────────────
export function selectTopN(
  assets: AssetMetadata[],
  n: number,
  projectFormat: string,
  preferOrientation: boolean,
  usedAssetIds: Set<string>
): AssetMetadata[] {
  const ranked = rankAssets(
    deduplicateAssets(assets),
    projectFormat,
    preferOrientation,
    usedAssetIds
  );
  return ranked.slice(0, n);
}
