import {
  BRollState,
  BRollSuggestion,
  BRollPlacement,
  BRollSettings,
  TranscriptSegment,
  TopicSegment,
  AssetMetadata,
  defaultBRollState,
} from "./types";
import { analyzeTranscript, shouldInsertBRoll, calculateBRollDuration } from "./analysis";
import { searchImages, searchVideos } from "./providers/registry";
import { rankAssets, selectTopN, deduplicateAssets } from "./ranking";
import { getCachedResults, setCachedResults } from "./cache";
import { DEFAULT_FPS, createImageElement, createVideoElement } from "../types/project";
import { defaultAnimationConfig } from "../types/animations";

// ─── State ───────────────────────────────────────────────────────────
let brollState: BRollState = defaultBRollState();
let stateListeners: ((state: BRollState) => void)[] = [];

export function getBRollState(): BRollState {
  return { ...brollState };
}

export function subscribeBRoll(listener: (state: BRollState) => void) {
  stateListeners.push(listener);
  return () => {
    stateListeners = stateListeners.filter((l) => l !== listener);
  };
}

function updateState(patch: Partial<BRollState>) {
  brollState = { ...brollState, ...patch };
  for (const listener of stateListeners) {
    listener(brollState);
  }
}

export function setBRollSettings(settings: Partial<BRollSettings>) {
  updateState({
    settings: { ...brollState.settings, ...settings },
  });
}

// ─── Main Pipeline ───────────────────────────────────────────────────
export async function runBRollPipeline(
  transcript: TranscriptSegment[],
  projectFormat: string,
  projectDurationFrames: number,
  store: any
): Promise<BRollSuggestion[]> {
  const settings = brollState.settings;

  if (settings.intensity === "none") {
    updateState({ error: "B-roll desativado. Altere a intensidade." });
    return [];
  }

  const level: "light" | "medium" | "intense" = settings.intensity as "light" | "medium" | "intense";

  updateState({
    isAnalyzing: true,
    isSearching: false,
    isInserting: false,
    progress: 10,
    progressMessage: "Analisando transcrição...",
    suggestions: [],
    error: null,
  });

  // ── Step 1: Analyze transcript ──
  await delay(200); // UX pause
  const topics = analyzeTranscript(transcript);
  const visualTopics = topics.filter((t) => shouldInsertBRoll(t, level));

  updateState({
    progress: 25,
    progressMessage: `Encontrados ${visualTopics.length} trechos para B-roll`,
  });

  if (visualTopics.length === 0) {
    updateState({
      isAnalyzing: false,
      progress: 100,
      progressMessage: "Nenhum trecho adequado para B-roll encontrado.",
    });
    return [];
  }

  // ── Step 2: Generate queries and search ──
  updateState({
    isAnalyzing: false,
    isSearching: true,
    progress: 35,
    progressMessage: "Buscando assets visuais...",
  });

  const usedAssetIds = new Set<string>();
  const suggestions: BRollSuggestion[] = [];

  for (let i = 0; i < visualTopics.length; i++) {
    const topic = visualTopics[i];
    const progressPct = 35 + Math.round((i / visualTopics.length) * 45);
    updateState({
      progress: progressPct,
      progressMessage: `Buscando: "${topic.concepts[0] || topic.text.slice(0, 30)}..."`,
    });

    let allAssets: AssetMetadata[] = [];

    for (const query of topic.queries) {
      // Check cache first
      const cached = getCachedResults(query);
      if (cached) {
        allAssets.push(...cached.images, ...cached.videos);
        continue;
      }

      // Search
      const orientation = projectFormat.includes("1920") ? "landscape" :
                          projectFormat.includes("920") ? "portrait" : "square";

      const [images, videos] = await Promise.all([
        searchImages(query, settings.providers, { limit: 5, orientation }),
        searchVideos(query, settings.providers, { limit: 3, orientation }),
      ]);

      setCachedResults(query, images, videos);
      allAssets.push(...images, ...videos);
    }

    // Rank and select
    const ranked = selectTopN(
      deduplicateAssets(allAssets),
      5,
      projectFormat,
      settings.preferOrientation,
      usedAssetIds
    );

    // Calculate placement
    const brollDuration = calculateBRollDuration(
      topic.start,
      topic.end,
      level,
      settings.minBrollDuration,
      settings.maxBrollDuration
    );

    const startFrame = Math.round(topic.start * DEFAULT_FPS);
    const durationInFrames = Math.round(brollDuration * DEFAULT_FPS);

    // Choose animation
    const animations: BRollPlacement["animation"][] = ["fade", "zoom", "pan", "kenBurns"];
    const animation = settings.defaultAnimation || animations[i % animations.length];

    const placement: BRollPlacement = {
      id: `broll-${i}`,
      topicId: topic.id,
      asset: ranked[0] || null,
      startFrame,
      durationInFrames,
      animation,
      status: (ranked[0] ? "suggested" : "rejected") as BRollPlacement["status"],
    };

    if (ranked[0]) {
      usedAssetIds.add(ranked[0].id);
    }

    suggestions.push({
      id: `sug-${i}`,
      topicId: topic.id,
      topicText: topic.text,
      startTime: topic.start,
      endTime: topic.start + brollDuration,
      assets: ranked,
      selectedAssetId: ranked[0]?.id || null,
      placement,
    });
  }

  updateState({
    isSearching: false,
    progress: 90,
    progressMessage: `${suggestions.length} sugestões prontas`,
    suggestions,
  });

  return suggestions;
}

// ─── Insert Approved B-Roll into Timeline ────────────────────────────
export function insertBRollToTimeline(
  suggestions: BRollSuggestion[],
  store: any
): number {
  const project = store.project;
  if (!project) return 0;

  let inserted = 0;
  const [w, h] = project.format.split("x").map(Number);
  const isVertical = h > w;

  for (const sug of suggestions) {
    const placement = sug.placement;
    if (!placement || !placement.asset || placement.status !== "approved") continue;

    const asset = placement.asset;
    const layerIndex = project.elements.filter((e: any) => e.type === asset.type).length;

    if (asset.type === "image" && asset.url) {
      const el = createImageElement(
        `track-image`,
        layerIndex,      placement.startFrame,
      asset.url,
      `${asset.source}-${asset.id}`
      );
      el.durationInFrames = placement.durationInFrames;
      el.x = w / 2;
      el.y = h / 2;
      el.scaleX = isVertical && asset.width > asset.height ? (h / w) * (asset.width / asset.height) : 1;
      el.scaleY = el.scaleX;

      // Apply default animation
      el.animation = {
        ...defaultAnimationConfig(),
        entrance: {
          ...defaultAnimationConfig().entrance,
          preset: "fadeIn",
          durationFrames: 8,
        },
        exit: {
          ...defaultAnimationConfig().exit,
          preset: "fadeOut",
          durationFrames: 8,
        },
        camera: {
          ...defaultAnimationConfig().camera,
          preset: placement.animation === "kenBurns" ? "kenBurnsIn" :
                  placement.animation === "zoom" ? "slowZoomIn" :
                  placement.animation === "pan" ? "pan" : "none",
          durationFrames: placement.durationInFrames,
        },
      };

      store.addElement(el);
      inserted++;
    } else if (asset.type === "video" && asset.url) {
      const el = createVideoElement(
        `track-video`,
        layerIndex,
        placement.startFrame,
        asset.url,
        `${asset.source}-${asset.id}`,
        placement.durationInFrames
      );
      el.x = w / 2;
      el.y = h / 2;
      el.scaleX = isVertical && asset.width > asset.height ? (h / w) * (asset.width / asset.height) : 1;
      el.scaleY = el.scaleX;

      el.animation = {
        ...defaultAnimationConfig(),
        entrance: {
          ...defaultAnimationConfig().entrance,
          preset: "fadeIn",
          durationFrames: 8,
        },
        exit: {
          ...defaultAnimationConfig().exit,
          preset: "fadeOut",
          durationFrames: 8,
        },
      };

      store.addElement(el);
      inserted++;
    }
  }

  updateState({
    isInserting: false,
    progress: 100,
    progressMessage: `${inserted} elementos B-roll inseridos na timeline`,
    placements: suggestions.map((s) => s.placement!).filter(Boolean),
  });

  return inserted;
}

// ─── Approve/Reject Suggestions ──────────────────────────────────────
export function approveSuggestion(suggestionId: string) {
  const suggestions = brollState.suggestions.map((s) =>
    s.id === suggestionId
      ? {
          ...s,
          selectedAssetId: s.assets[0]?.id || null,
          placement: s.placement
            ? { ...s.placement, status: "approved" as const, asset: s.assets[0] || null }
            : null,
        }
      : s
  );
  updateState({ suggestions });
}

export function rejectSuggestion(suggestionId: string) {
  const suggestions = brollState.suggestions.map((s) =>
    s.id === suggestionId
      ? {
          ...s,
          selectedAssetId: null,
          placement: s.placement
            ? { ...s.placement, status: "rejected" as const }
            : null,
        }
      : s
  );
  updateState({ suggestions });
}

export function approveAll() {
  const suggestions = brollState.suggestions.map((s) => ({
    ...s,
    selectedAssetId: s.assets[0]?.id || s.selectedAssetId,
    placement: s.placement
      ? {
          ...s.placement,
          status: (s.assets[0] ? "approved" : "rejected") as "approved" | "rejected",
          asset: s.assets[0] || s.placement.asset,
        }
      : null,
  }));
  updateState({ suggestions });
}

export function selectAssetForSuggestion(suggestionId: string, assetId: string) {
  const suggestions = brollState.suggestions.map((s) => {
    if (s.id !== suggestionId) return s;
    const asset = s.assets.find((a) => a.id === assetId) || null;
    return {
      ...s,
      selectedAssetId: assetId,
      placement: s.placement
        ? { ...s.placement, asset, status: (asset ? "suggested" : "rejected") as BRollPlacement["status"] }
        : null,
    };
  });
  updateState({ suggestions });
}

// ─── Replace a specific B-roll asset ─────────────────────────────────
export function replaceBRollAsset(
  placementId: string,
  newAsset: AssetMetadata
) {
  const suggestions = brollState.suggestions.map((s) => {
    if (s.placement?.id !== placementId) return s;
    return {
      ...s,
      selectedAssetId: newAsset.id,
      placement: s.placement
        ? { ...s.placement, asset: newAsset, status: "approved" as const }
        : null,
    };
  });
  updateState({ suggestions });
}

// ─── Reset State ─────────────────────────────────────────────────────
export function resetBRollState() {
  brollState = defaultBRollState();
  for (const listener of stateListeners) {
    listener(brollState);
  }
}

// ─── Utility ─────────────────────────────────────────────────────────
function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
