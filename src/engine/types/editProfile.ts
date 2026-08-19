// ─── Edit Styles ─────────────────────────────────────────────────────
export type EditStyleName =
  | "professional"
  | "natural"
  | "dynamic"
  | "cinematic"
  | "ugc"
  | "minimalist";

export type EditIntensity = "light" | "medium" | "intense";

export type MotionLevel = "subtle" | "normal" | "intense";

export type MusicMode = "none" | "manual" | "automatic";
export type MusicIntensity = "none" | "low" | "medium" | "high";

export type VideoFormat = "9:16" | "16:9" | "1:1";

export type SubtitlePosition = "top" | "center" | "bottom";

export type SubtitleDisplayMode = "phrase" | "word" | "group";

// ─── Style Preset Definition ─────────────────────────────────────────
export interface StylePreset {
  name: EditStyleName;
  label: string;
  description: string;
  icon: string;
  // What this style implies
  defaults: {
    motion: MotionLevel;
    broll: "none" | "light" | "medium" | "intense";
    musicMode: MusicMode;
    musicIntensity: MusicIntensity;
    subtitleStyle: string; // subtitle preset id
    transitionIntensity: "light" | "medium" | "intense";
    cutSpeed: "slow" | "moderate" | "fast";
    cameraMovement: "minimal" | "moderate" | "frequent";
  };
}

// ─── Edit Profile ────────────────────────────────────────────────────
export interface EditProfile {
  style: EditStyleName;
  intensity: EditIntensity;
  subtitleStyle: string; // preset id from SUBTITLE_PRESETS
  fontId: string | null; // custom font id, null = system default
  fontFamily: string; // resolved font family name
  music: {
    mode: MusicMode;
    intensity: MusicIntensity;
    trackId: string | null; // library track id
    volume: number; // 0-1
  };
  broll: "none" | "light" | "medium" | "intense";
  motion: MotionLevel;
  format: VideoFormat;
  subtitleDisplay: SubtitleDisplayMode;
  subtitlePosition: SubtitlePosition;
}

export function defaultEditProfile(): EditProfile {
  return {
    style: "natural",
    intensity: "medium",
    subtitleStyle: "minimalist",
    fontId: null,
    fontFamily: "Inter",
    music: {
      mode: "none",
      intensity: "medium",
      trackId: null,
      volume: 0.2,
    },
    broll: "medium",
    motion: "normal",
    format: "9:16",
    subtitleDisplay: "phrase",
    subtitlePosition: "bottom",
  };
}

// ─── Apply Intensity Modifier to Style Defaults ──────────────────────
export function getEffectiveProfile(profile: EditProfile): EditProfile {
  const preset = STYLE_PRESETS.find((s) => s.name === profile.style);
  if (!preset) return profile;

  // Intensity modifies the base style
  const intensityMod = profile.intensity === "light" ? 0.6 :
                       profile.intensity === "intense" ? 1.5 : 1.0;

  return {
    ...profile,
    motion: profile.motion,
    broll: profile.broll,
    // The style defaults provide baseline, intensity can override
  };
}

// ─── All Style Presets ───────────────────────────────────────────────
export const STYLE_PRESETS: StylePreset[] = [
  {
    name: "professional",
    label: "Profissional",
    description: "Cortes moderados, motion sutil, transições elegantes. Ideal para empresas e conteúdo corporativo.",
    icon: "💼",
    defaults: {
      motion: "subtle",
      broll: "medium",
      musicMode: "automatic",
      musicIntensity: "medium",
      subtitleStyle: "minimalist",
      transitionIntensity: "light",
      cutSpeed: "moderate",
      cameraMovement: "moderate",
    },
  },
  {
    name: "natural",
    label: "Natural",
    description: "Edição leve e orgânica. Poucos efeitos, transições simples. Perfeito para conteúdo pessoal.",
    icon: "🌿",
    defaults: {
      motion: "subtle",
      broll: "light",
      musicMode: "automatic",
      musicIntensity: "low",
      subtitleStyle: "minimalist",
      transitionIntensity: "light",
      cutSpeed: "slow",
      cameraMovement: "minimal",
    },
  },
  {
    name: "dynamic",
    label: "Dinâmico",
    description: "Cortes rápidos, motion intenso, zooms frequentes. Para conteúdo energético e chamativo.",
    icon: "⚡",
    defaults: {
      motion: "intense",
      broll: "intense",
      musicMode: "automatic",
      musicIntensity: "high",
      subtitleStyle: "kinetic",
      transitionIntensity: "intense",
      cutSpeed: "fast",
      cameraMovement: "frequent",
    },
  },
  {
    name: "cinematic",
    label: "Cinemático",
    description: "Cortes longos, câmera suave, transições cinematográficas. Para narrativas visuais.",
    icon: "🎬",
    defaults: {
      motion: "normal",
      broll: "medium",
      musicMode: "automatic",
      musicIntensity: "medium",
      subtitleStyle: "cinematic",
      transitionIntensity: "medium",
      cutSpeed: "slow",
      cameraMovement: "moderate",
    },
  },
  {
    name: "ugc",
    label: "UGC",
    description: "Aparência de conteúdo orgânico, zooms leves, legendas destacadas. Para TikTok e Reels.",
    icon: "📱",
    defaults: {
      motion: "normal",
      broll: "medium",
      musicMode: "automatic",
      musicIntensity: "medium",
      subtitleStyle: "tiktok",
      transitionIntensity: "light",
      cutSpeed: "moderate",
      cameraMovement: "moderate",
    },
  },
  {
    name: "minimalist",
    label: "Minimalista",
    description: "Poucos efeitos, poucos cortes, legenda simples. Elegância na simplicidade.",
    icon: "◻️",
    defaults: {
      motion: "subtle",
      broll: "light",
      musicMode: "automatic",
      musicIntensity: "low",
      subtitleStyle: "minimalist",
      transitionIntensity: "light",
      cutSpeed: "slow",
      cameraMovement: "minimal",
    },
  },
];

// ─── Format Presets ──────────────────────────────────────────────────
export const FORMAT_PRESETS: { value: VideoFormat; label: string; icon: string; width: number; height: number }[] = [
  { value: "9:16", label: "TikTok / Reels / Shorts", icon: "📱", width: 1080, height: 1920 },
  { value: "16:9", label: "YouTube", icon: "🖥️", width: 1920, height: 1080 },
  { value: "1:1", label: "Quadrado", icon: "⬜", width: 1080, height: 1080 },
];

// ─── Saved Presets ───────────────────────────────────────────────────
export interface SavedEditPreset {
  id: string;
  name: string;
  profile: EditProfile;
  createdAt: string;
}
