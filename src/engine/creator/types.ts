// ─── V6 AI Video Director Types ──────────────────────────────────────
import { EditStyleName, EditIntensity, MotionLevel, VideoFormat } from "../types/editProfile";

// ─── Video Types / Presets ───────────────────────────────────────────
export type VideoType =
  | "product_ad"
  | "tiktok_ad"
  | "instagram_ad"
  | "youtube_short"
  | "explainer"
  | "motivational"
  | "product_showcase"
  | "ugc"
  | "promotion"
  | "quote_storytelling";

export const VIDEO_TYPE_PRESETS: { value: VideoType; label: string; icon: string; defaultDuration: number; structure: string[] }[] = [
  { value: "product_ad", label: "Anúncio de Produto", icon: "🛍️", defaultDuration: 20, structure: ["hook", "problem", "solution", "benefit", "proof", "cta"] },
  { value: "tiktok_ad", label: "Anúncio TikTok", icon: "📱", defaultDuration: 15, structure: ["hook", "showcase", "benefit", "cta"] },
  { value: "instagram_ad", label: "Anúncio Instagram", icon: "📸", defaultDuration: 15, structure: ["hook", "product", "benefit", "cta"] },
  { value: "youtube_short", label: "YouTube Short", icon: "▶️", defaultDuration: 30, structure: ["hook", "content", "summary", "cta"] },
  { value: "explainer", label: "Vídeo Explicativo", icon: "💡", defaultDuration: 30, structure: ["intro", "problem", "explanation", "solution", "summary"] },
  { value: "motivational", label: "Vídeo Motivacional", icon: "🔥", defaultDuration: 30, structure: ["hook", "story", "lesson", "inspiration", "cta"] },
  { value: "product_showcase", label: "Apresentação de Produto", icon: "✨", defaultDuration: 20, structure: ["intro", "showcase", "features", "benefit", "cta"] },
  { value: "ugc", label: "UGC", icon: "🎬", defaultDuration: 15, structure: ["hook", "personal", "showcase", "recommendation"] },
  { value: "promotion", label: "Promoção", icon: "🏷️", defaultDuration: 20, structure: ["attention", "offer", "benefit", "urgency", "cta"] },
  { value: "quote_storytelling", label: "Quote / Storytelling", icon: "📖", defaultDuration: 30, structure: ["quote", "context", "lesson", "reflection"] },
];

// ─── Briefing ────────────────────────────────────────────────────────
export type Objective = "ad" | "content" | "presentation" | "social" | "other";
export type Tone = "informative" | "emotional" | "energetic" | "commercial" | "casual";

export interface Briefing {
  videoType: VideoType;
  objective: Objective;
  description: string;
  duration: number; // seconds
  format: VideoFormat;
  style: EditStyleName;
  tone: Tone;
  cta: string;
  userAssets: UserAsset[];
}

export interface UserAsset {
  id: string;
  name: string;
  file: File | null;
  src: string; // object URL
  type: "image" | "video" | "audio" | "svg";
  role: "product" | "logo" | "character" | "background" | "other";
}

export function defaultBriefing(): Briefing {
  return {
    videoType: "product_ad",
    objective: "ad",
    description: "",
    duration: 20,
    format: "9:16",
    style: "professional",
    tone: "commercial",
    cta: "",
    userAssets: [],
  };
}

// ─── Script / Roteiro ───────────────────────────────────────────────
export interface ScriptLine {
  id: string;
  sceneIndex: number;
  text: string;
  narration: string;
  duration: number; // seconds
  purpose: string; // hook, problem, solution, etc.
}

export interface Script {
  title: string;
  lines: ScriptLine[];
  totalDuration: number;
}

// ─── Scene ───────────────────────────────────────────────────────────
export type ScenePurpose = "hook" | "problem" | "solution" | "benefit" | "proof" | "cta" | "intro" | "content" | "summary" | "showcase" | "feature" | "personal" | "recommendation" | "attention" | "offer" | "urgency" | "quote" | "context" | "lesson" | "inspiration" | "story" | "explanation" | "transition";

export interface SceneElement {
  id: string;
  type: "image" | "video" | "text" | "shape" | "logo" | "character" | "broll";
  // Content
  content?: string; // text content
  src?: string; // media source
  assetId?: string; // reference to user asset
  // Transform
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
  // Timing
  startOffset: number; // offset from scene start (in frames)
  durationInFrames: number;
  // Animation
  entrance: string;
  exit: string;
  motion: string;
  camera: string;
  // Style
  fontSize?: number;
  fontWeight?: number;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
}

export interface Scene {
  id: string;
  index: number;
  start: number; // seconds
  duration: number; // seconds
  purpose: ScenePurpose;
  narration: string;
  elements: SceneElement[];
  transition: string;
  background: string;
  notes: string;
}

// ─── Video Plan (output of Director) ────────────────────────────────
export interface VideoPlan {
  id: string;
  briefing: Briefing;
  script: Script;
  scenes: Scene[];
  editProfile: {
    style: EditStyleName;
    intensity: EditIntensity;
    motion: MotionLevel;
    broll: "none" | "light" | "medium" | "intense";
    subtitleStyle: string;
    fontFamily: string;
  };
  musicConfig: {
    mode: "none" | "automatic" | "manual";
    category: string;
  };
  status: "draft" | "script_ready" | "storyboard_ready" | "timeline_ready" | "rendering" | "done";
  createdAt: string;
}

export function defaultVideoPlan(briefing: Briefing): VideoPlan {
  return {
    id: `plan-${Date.now()}`,
    briefing,
    script: { title: "", lines: [], totalDuration: briefing.duration },
    scenes: [],
    editProfile: {
      style: briefing.style,
      intensity: "medium",
      motion: "normal",
      broll: "medium",
      subtitleStyle: "kinetic",
      fontFamily: "Inter",
    },
    musicConfig: {
      mode: "automatic",
      category: briefing.tone === "energetic" ? "upbeat" : briefing.tone === "emotional" ? "cinematic" : "corporate",
    },
    status: "draft",
    createdAt: new Date().toISOString(),
  };
}
