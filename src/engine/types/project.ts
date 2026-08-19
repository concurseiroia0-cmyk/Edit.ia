import { AnimationConfig, defaultAnimationConfig } from "./animations";

// ─── Project Configuration ───────────────────────────────────────────
export type ProjectFormat = "1080x1920" | "1920x1080" | "1080x1080";

export interface ProjectFormatConfig {
  width: number;
  height: number;
  label: string;
}

export const PROJECT_FORMATS: Record<ProjectFormat, ProjectFormatConfig> = {
  "1080x1920": { width: 1080, height: 1920, label: "Vertical (9:16)" },
  "1920x1080": { width: 1920, height: 1080, label: "Horizontal (16:9)" },
  "1080x1080": { width: 1080, height: 1080, label: "Square (1:1)" },
};

// ─── Element Types ───────────────────────────────────────────────────
export type ElementType = "video" | "image" | "text" | "audio" | "shape";

// V1 backward-compatible animation type (kept for migration)
export type AnimationType =
  | "none"
  | "fadeIn"
  | "fadeOut"
  | "slideFromLeft"
  | "slideFromRight"
  | "slideFromTop"
  | "slideFromBottom"
  | "scaleIn"
  | "scaleOut"
  | "zoomIn"
  | "zoomOut";

// ─── Base Element ────────────────────────────────────────────────────
export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  startFrame: number;
  durationInFrames: number;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
  layerIndex: number;
  // V1 animation fields (kept for backward compatibility)
  animationIn: AnimationType;
  animationOut: AnimationType;
  animationDuration: number;
  // V2 animation system
  animation: AnimationConfig;
  // V2 effects
  blur: number;
  brightness: number;
  contrast: number;
  saturation: number;
  grayscale: number;
}

// ─── Media Elements ──────────────────────────────────────────────────
export interface VideoElement extends BaseElement {
  type: "video";
  src: string;
  originalFileName: string;
  volume: number;
  muted: boolean;
  trimStartFrame: number;
  trimEndFrame: number;
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  originalFileName: string;
}

export interface TextElement extends BaseElement {
  type: "text";
  content: string;
  fontSize: number;
  fontWeight: number;
  fontFamily: string;
  color: string;
  textAlign: "left" | "center" | "right";
  backgroundColor: string;
  padding: number;
  borderRadius: number;
  width: number;
  height: number;
  // V2 text highlights
  highlights: TextHighlight[];
}

export interface AudioElement extends BaseElement {
  type: "audio";
  src: string;
  originalFileName: string;
  volume: number;
  muted: boolean;
}

// ─── Shape Element (NEW in V2) ──────────────────────────────────────
export type ShapeType = "rectangle" | "circle" | "line" | "roundedRectangle" | "divider" | "arrow";

export interface ShapeElement extends BaseElement {
  type: "shape";
  shapeType: ShapeType;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  width: number;
  height: number;
}

// ─── Text Highlight (NEW in V2) ─────────────────────────────────────
export interface TextHighlight {
  word: string;
  color?: string;
  backgroundColor?: string;
  fontWeight?: number;
  fontSize?: number;
  underline?: boolean;
}

// ─── Union Type ──────────────────────────────────────────────────────
export type TimelineElement =
  | VideoElement
  | ImageElement
  | TextElement
  | AudioElement
  | ShapeElement;

// ─── Track (layer) ──────────────────────────────────────────────────
export interface Track {
  id: string;
  name: string;
  type: "video" | "image" | "text" | "audio" | "shape";
  muted: boolean;
  locked: boolean;
}

// ─── Project ─────────────────────────────────────────────────────────
import { EditProfile, defaultEditProfile } from "./editProfile";
import { SubtitleTrack, defaultSubtitleTrack } from "./subtitles";
import { FontLibrary, defaultFontLibrary } from "./fonts";
import { MusicConfig, defaultMusicConfig, MusicLibrary, defaultMusicLibrary } from "./music";

export interface Project {
  id: string;
  name: string;
  format: ProjectFormat;
  fps: number;
  totalDurationInFrames: number;
  tracks: Track[];
  elements: TimelineElement[];
  mediaFiles: MediaFile[];
  createdAt: string;
  updatedAt: string;
  // V5
  editProfile: EditProfile;
  subtitleTrack: SubtitleTrack;
  fontLibrary: FontLibrary;
  musicConfig: MusicConfig;
  musicLibrary: MusicLibrary;
}

// ─── Media Library ───────────────────────────────────────────────────
export interface MediaFile {
  id: string;
  name: string;
  type: "video" | "image" | "audio";
  src: string;
  size: number;
  duration?: number;
  width?: number;
  height?: number;
}

// ─── Default values ──────────────────────────────────────────────────
export const DEFAULT_FPS = 30;

function baseElementDefaults(overrides: Partial<BaseElement> = {}): BaseElement {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `el-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: "text",
    name: "Element",
    startFrame: 0,
    durationInFrames: DEFAULT_FPS * 3,
    x: 0,
    y: 0,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    layerIndex: 0,
    animationIn: "none",
    animationOut: "none",
    animationDuration: DEFAULT_FPS,
    animation: defaultAnimationConfig(),
    blur: 0,
    brightness: 1,
    contrast: 1,
    saturation: 1,
    grayscale: 0,
    ...overrides,
  };
}

export function createDefaultProject(
  name: string,
  format: ProjectFormat
): Project {
  const totalDuration = DEFAULT_FPS * 10;
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `proj-${Date.now()}`,
    name,
    format,
    fps: DEFAULT_FPS,
    totalDurationInFrames: totalDuration,
    tracks: [
      { id: "track-video", name: "Vídeo", type: "video", muted: false, locked: false },
      { id: "track-image", name: "Imagem", type: "image", muted: false, locked: false },
      { id: "track-text", name: "Texto", type: "text", muted: false, locked: false },
      { id: "track-audio", name: "Áudio", type: "audio", muted: false, locked: false },
      { id: "track-shape", name: "Formas", type: "shape", muted: false, locked: false },
    ],
    elements: [],
    mediaFiles: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    editProfile: defaultEditProfile(),
    subtitleTrack: defaultSubtitleTrack(),
    fontLibrary: defaultFontLibrary(),
    musicConfig: defaultMusicConfig(),
    musicLibrary: defaultMusicLibrary(),
  };
}

export function createTextElement(
  trackId: string,
  layerIndex: number,
  startFrame: number
): TextElement {
  const base = baseElementDefaults({ type: "text", name: "Novo Texto", startFrame, x: 540, y: 960 });
  const result: TextElement = {
    ...base,
    type: "text",
    content: "Seu texto aqui",
    fontSize: 64,
    fontWeight: 700,
    fontFamily: "Inter",
    color: "#ffffff",
    textAlign: "center",
    backgroundColor: "transparent",
    padding: 16,
    borderRadius: 0,
    width: 800,
    height: 100,
    highlights: [],
  };
  return result;
}

export function createVideoElement(
  trackId: string,
  layerIndex: number,
  startFrame: number,
  src: string,
  originalFileName: string,
  durationInFrames: number
): VideoElement {
  const base = baseElementDefaults({ type: "video", name: originalFileName, startFrame, durationInFrames });
  const result: VideoElement = {
    ...base,
    type: "video",
    src,
    originalFileName,
    volume: 1,
    muted: false,
    trimStartFrame: 0,
    trimEndFrame: 0,
  };
  return result;
}

export function createImageElement(
  trackId: string,
  layerIndex: number,
  startFrame: number,
  src: string,
  originalFileName: string
): ImageElement {
  const base = baseElementDefaults({ type: "image", name: originalFileName, startFrame, durationInFrames: DEFAULT_FPS * 5 });
  const result: ImageElement = {
    ...base,
    type: "image",
    src,
    originalFileName,
  };
  return result;
}

export function createAudioElement(
  trackId: string,
  layerIndex: number,
  startFrame: number,
  src: string,
  originalFileName: string,
  durationInFrames: number
): AudioElement {
  const base = baseElementDefaults({ type: "audio", name: originalFileName, startFrame, durationInFrames });
  const result: AudioElement = {
    ...base,
    type: "audio",
    src,
    originalFileName,
    volume: 1,
    muted: false,
  };
  return result;
}

export function createShapeElement(
  trackId: string,
  layerIndex: number,
  startFrame: number,
  shapeType: ShapeType
): ShapeElement {
  const base = baseElementDefaults({ type: "shape", name: `Shape: ${shapeType}`, startFrame, durationInFrames: DEFAULT_FPS * 3, x: 540, y: 960 });
  const result: ShapeElement = {
    ...base,
    type: "shape",
    shapeType,
    fillColor: "#3b82f6",
    strokeColor: "transparent",
    strokeWidth: 0,
    width: 400,
    height: 200,
  };
  return result;
}
