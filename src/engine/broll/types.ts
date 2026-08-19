// ─── Transcription ───────────────────────────────────────────────────
export interface TranscriptSegment {
  text: string;
  start: number; // seconds
  end: number; // seconds
  words?: { word: string; start: number; end: number }[];
}

export interface Transcript {
  segments: TranscriptSegment[];
  fullText: string;
  language: string;
}

// ─── Topic Analysis ──────────────────────────────────────────────────
export interface TopicSegment {
  id: string;
  text: string;
  start: number;
  end: number;
  concepts: string[];
  queries: string[];
  confidence: number;
}

// ─── Asset Metadata ──────────────────────────────────────────────────
export type AssetType = "image" | "video";

export interface AssetMetadata {
  id: string;
  type: AssetType;
  url: string;
  previewUrl: string; // thumbnail or small version
  width: number;
  height: number;
  duration?: number; // for videos, in seconds
  source: string; // provider name
  author: string;
  license: string;
  tags: string[];
  query: string; // which query found this
}

// ─── Search Provider ─────────────────────────────────────────────────
export interface SearchProvider {
  name: string;
  id: string;
  searchImages(query: string, options?: SearchOptions): Promise<AssetMetadata[]>;
  searchVideos(query: string, options?: SearchOptions): Promise<AssetMetadata[]>;
  isConfigured(): boolean;
}

export interface SearchOptions {
  limit?: number;
  orientation?: "landscape" | "portrait" | "square";
  minWidth?: number;
  minHeight?: number;
  page?: number;
}

// ─── B-Roll Placement ────────────────────────────────────────────────
export type BRollIntensity = "none" | "light" | "medium" | "intense";
export type BRollLevel = "light" | "medium" | "intense";

export interface BRollPlacement {
  id: string;
  topicId: string; // reference to TopicSegment
  asset: AssetMetadata | null;
  startFrame: number;
  durationInFrames: number; // renamed from durationFrames
  animation: "fade" | "zoom" | "pan" | "kenBurns" | "none";
  status: "suggested" | "approved" | "rejected" | "placed";
}

export interface BRollSuggestion {
  id: string;
  topicId: string;
  topicText: string;
  startTime: number;
  endTime: number;
  assets: AssetMetadata[];
  selectedAssetId: string | null;
  placement: BRollPlacement | null;
}

// ─── B-Roll Settings ─────────────────────────────────────────────────
export interface BRollSettings {
  intensity: BRollIntensity;
  source: "internet" | "local" | "ai";
  providers: string[]; // enabled provider IDs
  defaultAnimation: "fade" | "zoom" | "pan" | "kenBurns";
  minBrollDuration: number; // seconds
  maxBrollDuration: number; // seconds
  preferOrientation: boolean; // match project format
}

// ─── B-Roll State ────────────────────────────────────────────────────
export interface BRollState {
  isAnalyzing: boolean;
  isSearching: boolean;
  isInserting: boolean;
  progress: number;
  progressMessage: string;
  suggestions: BRollSuggestion[];
  placements: BRollPlacement[];
  settings: BRollSettings;
  error: string | null;
}

// ─── Defaults ────────────────────────────────────────────────────────
export function defaultBRollSettings(): BRollSettings {
  return {
    intensity: "medium",
    source: "internet",
    providers: ["pexels"],
    defaultAnimation: "kenBurns",
    minBrollDuration: 2,
    maxBrollDuration: 5,
    preferOrientation: true,
  };
}

export function defaultBRollState(): BRollState {
  return {
    isAnalyzing: false,
    isSearching: false,
    isInserting: false,
    progress: 0,
    progressMessage: "",
    suggestions: [],
    placements: [],
    settings: defaultBRollSettings(),
    error: null,
  };
}
