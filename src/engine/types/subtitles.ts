// ─── Subtitle Style System ───────────────────────────────────────────
export interface SubtitleStyle {
  id: string;
  name: string;
  description: string;
  preview: string; // text to show in preview
  // Typography
  fontFamily: string;
  fontSize: number; // px
  fontWeight: number;
  color: string;
  // Layout
  position: "top" | "center" | "bottom";
  textAlign: "left" | "center" | "right";
  padding: number;
  maxWidth: number; // % of video width
  lineHeight: number;
  letterSpacing: number;
  // Background
  backgroundColor: string;
  backgroundPadding: number;
  backgroundBorderRadius: number;
  // Shadow / Outline
  textShadow: string;
  textStroke: { enabled: boolean; color: string; width: number };
  // Highlight
  highlightColor: string;
  highlightBackground: string;
  highlightScale: number;
  // Animation
  animationPreset: "none" | "fade" | "slide" | "pop" | "typewriter" | "wordByWord" | "charByChar" | "scale" | "highlight" | "maskReveal";
  staggerFrames: number;
  // Extra
  uppercase: boolean;
  opacity: number;
  boxStyle: "none" | "rounded" | "pill" | "sharp";
  boxColor: string;
}

// ─── 10 Subtitle Presets ────────────────────────────────────────────
export const SUBTITLE_PRESETS: SubtitleStyle[] = [
  {
    id: "minimalist",
    name: "Minimalista",
    description: "Limpo e discreto. Sem fundo, sem borda.",
    preview: "ESTE É UM EXEMPLO",
    fontFamily: "Inter",
    fontSize: 48,
    fontWeight: 700,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 16,
    maxWidth: 80,
    lineHeight: 1.3,
    letterSpacing: 0,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 2px 8px rgba(0,0,0,0.7)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#facc15",
    highlightBackground: "transparent",
    highlightScale: 1,
    animationPreset: "fade",
    staggerFrames: 3,
    uppercase: false,
    opacity: 1,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "bold",
    name: "Bold",
    description: "Texto grande e impactante com sombra forte.",
    preview: "TEXTO IMPACTANTE",
    fontFamily: "Inter",
    fontSize: 64,
    fontWeight: 900,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 16,
    maxWidth: 85,
    lineHeight: 1.2,
    letterSpacing: 1,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 3px 12px rgba(0,0,0,0.9), 0 1px 4px rgba(0,0,0,0.8)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#ef4444",
    highlightBackground: "transparent",
    highlightScale: 1.1,
    animationPreset: "pop",
    staggerFrames: 2,
    uppercase: true,
    opacity: 1,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "kinetic",
    name: "Kinetic",
    description: "Palavra por palavra com cores vibrantes.",
    preview: "CADA PALAVRA CONTA",
    fontFamily: "Inter",
    fontSize: 56,
    fontWeight: 800,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 20,
    maxWidth: 90,
    lineHeight: 1.3,
    letterSpacing: 0,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 2px 8px rgba(0,0,0,0.6)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#22d3ee",
    highlightBackground: "transparent",
    highlightScale: 1.15,
    animationPreset: "wordByWord",
    staggerFrames: 4,
    uppercase: true,
    opacity: 1,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "word-by-word",
    name: "Palavra por Palavra",
    description: "Uma palavra aparece de cada vez, sincronizada com a fala.",
    preview: "UMA PALAVRA DE CADA VEZ",
    fontFamily: "Inter",
    fontSize: 52,
    fontWeight: 700,
    color: "#ffffff",
    position: "center",
    textAlign: "center",
    padding: 16,
    maxWidth: 80,
    lineHeight: 1.3,
    letterSpacing: 0,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 2px 10px rgba(0,0,0,0.8)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#facc15",
    highlightBackground: "rgba(250,204,21,0.2)",
    highlightScale: 1,
    animationPreset: "wordByWord",
    staggerFrames: 6,
    uppercase: false,
    opacity: 1,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "highlight",
    name: "Highlight",
    description: "Palavras-chave destacadas com cor e fundo.",
    preview: "VOCÊ PRECISA VER ISSO",
    fontFamily: "Inter",
    fontSize: 48,
    fontWeight: 700,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 16,
    maxWidth: 85,
    lineHeight: 1.4,
    letterSpacing: 0,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 2px 8px rgba(0,0,0,0.7)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#facc15",
    highlightBackground: "rgba(250,204,21,0.25)",
    highlightScale: 1.05,
    animationPreset: "fade",
    staggerFrames: 3,
    uppercase: false,
    opacity: 1,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "box",
    name: "Box",
    description: "Texto dentro de caixa com fundo colorido.",
    preview: "LEGENDA EM CAIXA",
    fontFamily: "Inter",
    fontSize: 42,
    fontWeight: 700,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 12,
    maxWidth: 70,
    lineHeight: 1.3,
    letterSpacing: 0,
    backgroundColor: "rgba(0,0,0,0.75)",
    backgroundPadding: 12,
    backgroundBorderRadius: 8,
    textShadow: "none",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#3b82f6",
    highlightBackground: "transparent",
    highlightScale: 1,
    animationPreset: "slide",
    staggerFrames: 3,
    uppercase: false,
    opacity: 1,
    boxStyle: "rounded",
    boxColor: "rgba(0,0,0,0.75)",
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "Estilo clássico do TikTok com borda e sombra.",
    preview: "ESTILO TIKTOK 🔥",
    fontFamily: "Inter",
    fontSize: 52,
    fontWeight: 800,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 16,
    maxWidth: 90,
    lineHeight: 1.2,
    letterSpacing: 0.5,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 2px 4px rgba(0,0,0,0.9)",
    textStroke: { enabled: true, color: "#000000", width: 2 },
    highlightColor: "#ef4444",
    highlightBackground: "transparent",
    highlightScale: 1.1,
    animationPreset: "pop",
    staggerFrames: 2,
    uppercase: true,
    opacity: 1,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Legendas limpas e legíveis, estilo padrão YouTube.",
    preview: "YOUTUBE SUBTITLE",
    fontFamily: "Inter",
    fontSize: 40,
    fontWeight: 600,
    color: "#ffffff",
    position: "bottom",
    textAlign: "center",
    padding: 8,
    maxWidth: 75,
    lineHeight: 1.4,
    letterSpacing: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    backgroundPadding: 8,
    backgroundBorderRadius: 4,
    textShadow: "none",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#facc15",
    highlightBackground: "transparent",
    highlightScale: 1,
    animationPreset: "fade",
    staggerFrames: 2,
    uppercase: false,
    opacity: 1,
    boxStyle: "sharp",
    boxColor: "rgba(0,0,0,0.65)",
  },
  {
    id: "cinematic",
    name: "Cinematic",
    description: "Elegante e sutil, estilo documentário.",
    preview: "UMA HISTÓRIA VISUAL",
    fontFamily: "Inter",
    fontSize: 36,
    fontWeight: 400,
    color: "#e2e8f0",
    position: "bottom",
    textAlign: "center",
    padding: 20,
    maxWidth: 70,
    lineHeight: 1.5,
    letterSpacing: 3,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 1px 6px rgba(0,0,0,0.8)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#e2e8f0",
    highlightBackground: "transparent",
    highlightScale: 1,
    animationPreset: "fade",
    staggerFrames: 4,
    uppercase: false,
    opacity: 0.9,
    boxStyle: "none",
    boxColor: "transparent",
  },
  {
    id: "dynamic",
    name: "Dynamic",
    description: "Colorido e chamativo, com caixas e destaques.",
    preview: "CONTEÚDO DINÂMICO!",
    fontFamily: "Inter",
    fontSize: 56,
    fontWeight: 900,
    color: "#ffffff",
    position: "center",
    textAlign: "center",
    padding: 16,
    maxWidth: 85,
    lineHeight: 1.2,
    letterSpacing: 0,
    backgroundColor: "transparent",
    backgroundPadding: 0,
    backgroundBorderRadius: 0,
    textShadow: "0 3px 12px rgba(0,0,0,0.9)",
    textStroke: { enabled: false, color: "#000000", width: 0 },
    highlightColor: "#22d3ee",
    highlightBackground: "rgba(34,211,238,0.25)",
    highlightScale: 1.2,
    animationPreset: "pop",
    staggerFrames: 2,
    uppercase: true,
    opacity: 1,
    boxStyle: "pill",
    boxColor: "rgba(0,0,0,0.6)",
  },
];

// ─── Get Subtitle Preset by ID ──────────────────────────────────────
export function getSubtitlePreset(id: string): SubtitleStyle {
  return SUBTITLE_PRESETS.find((s) => s.id === id) || SUBTITLE_PRESETS[0];
}

// ─── Subtitle Line (synced to transcription) ────────────────────────
export interface SubtitleLine {
  id: string;
  text: string;
  startFrame: number;
  endFrame: number;
  words?: { word: string; startFrame: number; endFrame: number }[];
  highlights: string[]; // words to highlight
}

// ─── Subtitle Track ─────────────────────────────────────────────────
export interface SubtitleTrack {
  id: string;
  styleId: string;
  displayMode: "phrase" | "word" | "group";
  lines: SubtitleLine[];
  enabled: boolean;
}

export function defaultSubtitleTrack(): SubtitleTrack {
  return {
    id: `sub-${Date.now()}`,
    styleId: "minimalist",
    displayMode: "phrase",
    lines: [],
    enabled: true,
  };
}
