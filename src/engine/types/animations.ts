// ─── Easing ──────────────────────────────────────────────────────────
export type EasingName =
  | "linear"
  | "easeIn"
  | "easeOut"
  | "easeInOut"
  | "spring"
  | "bounceIn"
  | "bounceOut"
  | "elastic";

// ─── Keyframe ────────────────────────────────────────────────────────
export interface Keyframe {
  frame: number; // absolute frame within the element's local timeline
  value: number;
  easing?: EasingName;
}

export interface KeyframeTrack {
  property: "x" | "y" | "scaleX" | "scaleY" | "rotation" | "opacity";
  keyframes: Keyframe[];
}

// ─── Entrance Animation Presets ──────────────────────────────────────
export type EntrancePreset =
  | "none"
  | "fadeIn"
  | "slideInLeft"
  | "slideInRight"
  | "slideInTop"
  | "slideInBottom"
  | "scaleIn"
  | "popIn"
  | "bounceIn"
  | "blurIn"
  | "rotateIn"
  | "zoomIn"
  | "zoomOut"
  | "elasticIn";

// ─── Exit Animation Presets ──────────────────────────────────────────
export type ExitPreset =
  | "none"
  | "fadeOut"
  | "slideOutLeft"
  | "slideOutRight"
  | "slideOutTop"
  | "slideOutBottom"
  | "scaleOut"
  | "zoomOut"
  | "rotateOut"
  | "blurOut";

// ─── Motion (Loop) Presets ───────────────────────────────────────────
export type MotionPreset =
  | "none"
  | "floating"
  | "breathing"
  | "slowZoom"
  | "slowPan"
  | "horizontalDrift"
  | "verticalDrift"
  | "subtleRotation"
  | "shake"
  | "pulse";

// ─── Camera Presets ──────────────────────────────────────────────────
export type CameraPreset =
  | "none"
  | "kenBurnsIn"
  | "kenBurnsOut"
  | "slowZoomIn"
  | "slowZoomOut"
  | "panLeft"
  | "panRight"
  | "panUp"
  | "panDown"
  | "zoomPan"
  | "zoomIn"
  | "zoomOut"
  | "pan"
  | "shake"
  | "push";

// ─── Text Animation Presets ──────────────────────────────────────────
export type TextAnimPreset =
  | "none"
  | "fade"
  | "slide"
  | "scale"
  | "pop"
  | "typewriter"
  | "wordByWord"
  | "charByChar"
  | "lineByLine"
  | "highlight"
  | "reveal"
  | "maskReveal";

// ─── Transition Presets ──────────────────────────────────────────────
export type TransitionPreset =
  | "none"
  | "fade"
  | "crossfade"
  | "slide"
  | "push"
  | "zoom"
  | "blur"
  | "wipe"
  | "circleReveal"
  | "lightFlash"
  | "cameraZoom";

// ─── Visual Effect Presets ───────────────────────────────────────────
export type EffectPreset =
  | "none"
  | "blur"
  | "brightness"
  | "contrast"
  | "saturation"
  | "grayscale"
  | "dropShadow"
  | "glow"
  | "vignette"
  | "filmGrain";

// ─── Character Motion Presets ────────────────────────────────────────
export type CharacterPreset =
  | "none"
  | "walkIn"
  | "walkOut"
  | "floating"
  | "bounce";

// ─── Phase Configs ───────────────────────────────────────────────────
export interface PhaseConfig {
  preset: string;
  durationFrames: number;
  delayFrames: number;
  easing: EasingName;
}

export interface EntranceConfig extends PhaseConfig {
  preset: EntrancePreset;
  startX: number;
  startY: number;
  startScale: number;
  startRotation: number;
  startOpacity: number;
  startBlur: number;
}

export interface ExitConfig extends PhaseConfig {
  preset: ExitPreset;
  endX: number;
  endY: number;
  endScale: number;
  endRotation: number;
  endOpacity: number;
  endBlur: number;
}

export interface MotionConfig extends PhaseConfig {
  preset: MotionPreset;
  intensity: number;
  amplitude: number;
  frequency: number;
}

export interface CameraConfig {
  preset: CameraPreset;
  durationFrames: number;
  delayFrames: number;
  startScale: number;
  endScale: number;
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  intensity: number;
}

export interface TextAnimConfig {
  preset: TextAnimPreset;
  durationFrames: number;
  delayFrames: number;
  staggerFrames: number; // delay between words/chars
}

export interface VisualEffectsConfig {
  blur: number;
  brightness: number;
  contrast: number;
  saturation: number;
  grayscale: number;
  dropShadow: { x: number; y: number; blur: number; color: string };
  glow: { spread: number; color: string; opacity: number };
  vignette: { intensity: number; color: string };
  filmGrain: { intensity: number };
}

// ─── Complete V2 Animation Config ────────────────────────────────────
export interface AnimationConfig {
  entrance: EntranceConfig;
  exit: ExitConfig;
  motion: MotionConfig;
  camera: CameraConfig;
  textAnim: TextAnimConfig;
  effects: VisualEffectsConfig;
  keyframes: KeyframeTrack[];
}

// ─── Defaults ────────────────────────────────────────────────────────
export function defaultEntranceConfig(): EntranceConfig {
  return {
    preset: "none",
    durationFrames: 15,
    delayFrames: 0,
    easing: "easeOut",
    startX: -100,
    startY: 0,
    startScale: 1,
    startRotation: 0,
    startOpacity: 0,
    startBlur: 0,
  };
}

export function defaultExitConfig(): ExitConfig {
  return {
    preset: "none",
    durationFrames: 15,
    delayFrames: 0,
    easing: "easeIn",
    endX: 100,
    endY: 0,
    endScale: 1,
    endRotation: 0,
    endOpacity: 0,
    endBlur: 0,
  };
}

export function defaultMotionConfig(): MotionConfig {
  return {
    preset: "none",
    durationFrames: 60,
    delayFrames: 0,
    easing: "easeInOut",
    intensity: 1,
    amplitude: 20,
    frequency: 0.05,
  };
}

export function defaultCameraConfig(): CameraConfig {
  return {
    preset: "none",
    durationFrames: 150,
    delayFrames: 0,
    startScale: 1,
    endScale: 1.15,
    startX: 0,
    endX: 0,
    startY: 0,
    endY: 0,
    intensity: 1,
  };
}

export function defaultTextAnimConfig(): TextAnimConfig {
  return {
    preset: "none",
    durationFrames: 30,
    delayFrames: 0,
    staggerFrames: 3,
  };
}

export function defaultVisualEffectsConfig(): VisualEffectsConfig {
  return {
    blur: 0,
    brightness: 1,
    contrast: 1,
    saturation: 1,
    grayscale: 0,
    dropShadow: { x: 0, y: 0, blur: 0, color: "rgba(0,0,0,0.5)" },
    glow: { spread: 0, color: "#ffffff", opacity: 0 },
    vignette: { intensity: 0, color: "rgba(0,0,0,0.7)" },
    filmGrain: { intensity: 0 },
  };
}

export function defaultAnimationConfig(): AnimationConfig {
  return {
    entrance: defaultEntranceConfig(),
    exit: defaultExitConfig(),
    motion: defaultMotionConfig(),
    camera: defaultCameraConfig(),
    textAnim: defaultTextAnimConfig(),
    effects: defaultVisualEffectsConfig(),
    keyframes: [],
  };
}

// ─── Preset Labels (for UI) ─────────────────────────────────────────
export const ENTRANCE_PRESETS: { value: EntrancePreset; label: string }[] = [
  { value: "none", label: "Nenhuma" },
  { value: "fadeIn", label: "Fade In" },
  { value: "slideInLeft", label: "Slide Esquerda" },
  { value: "slideInRight", label: "Slide Direita" },
  { value: "slideInTop", label: "Slide Cima" },
  { value: "slideInBottom", label: "Slide Baixo" },
  { value: "scaleIn", label: "Scale In" },
  { value: "popIn", label: "Pop In" },
  { value: "bounceIn", label: "Bounce In" },
  { value: "blurIn", label: "Blur In" },
  { value: "rotateIn", label: "Rotate In" },
  { value: "zoomIn", label: "Zoom In" },
  { value: "zoomOut", label: "Zoom Out (reverso)" },
  { value: "elasticIn", label: "Elastic In" },
];

export const EXIT_PRESETS: { value: ExitPreset; label: string }[] = [
  { value: "none", label: "Nenhuma" },
  { value: "fadeOut", label: "Fade Out" },
  { value: "slideOutLeft", label: "Slide Esquerda" },
  { value: "slideOutRight", label: "Slide Direita" },
  { value: "slideOutTop", label: "Slide Cima" },
  { value: "slideOutBottom", label: "Slide Baixo" },
  { value: "scaleOut", label: "Scale Out" },
  { value: "zoomOut", label: "Zoom Out" },
  { value: "rotateOut", label: "Rotate Out" },
  { value: "blurOut", label: "Blur Out" },
];

export const MOTION_PRESETS: { value: MotionPreset; label: string }[] = [
  { value: "none", label: "Nenhum" },
  { value: "floating", label: "Floating" },
  { value: "breathing", label: "Breathing" },
  { value: "slowZoom", label: "Slow Zoom" },
  { value: "slowPan", label: "Slow Pan" },
  { value: "horizontalDrift", label: "Drift Horizontal" },
  { value: "verticalDrift", label: "Drift Vertical" },
  { value: "subtleRotation", label: "Rotação Sutil" },
  { value: "shake", label: "Shake" },
  { value: "pulse", label: "Pulse" },
];

export const CAMERA_PRESETS: { value: CameraPreset; label: string }[] = [
  { value: "none", label: "Nenhuma" },
  { value: "kenBurnsIn", label: "Ken Burns In" },
  { value: "kenBurnsOut", label: "Ken Burns Out" },
  { value: "slowZoomIn", label: "Zoom Lento In" },
  { value: "slowZoomOut", label: "Zoom Lento Out" },
  { value: "panLeft", label: "Pan Esquerda" },
  { value: "panRight", label: "Pan Direita" },
  { value: "panUp", label: "Pan Cima" },
  { value: "panDown", label: "Pan Baixo" },
  { value: "zoomPan", label: "Zoom + Pan" },
  { value: "zoomIn", label: "Zoom In" },
  { value: "zoomOut", label: "Zoom Out" },
  { value: "pan", label: "Pan" },
  { value: "shake", label: "Shake" },
  { value: "push", label: "Push" },
];

export const TEXT_ANIM_PRESETS: { value: TextAnimPreset; label: string }[] = [
  { value: "none", label: "Nenhuma" },
  { value: "fade", label: "Fade" },
  { value: "slide", label: "Slide" },
  { value: "scale", label: "Scale" },
  { value: "pop", label: "Pop" },
  { value: "typewriter", label: "Typewriter" },
  { value: "wordByWord", label: "Palavra por Palavra" },
  { value: "charByChar", label: "Caractere por Caractere" },
  { value: "lineByLine", label: "Linha por Linha" },
  { value: "highlight", label: "Highlight" },
  { value: "reveal", label: "Reveal" },
  { value: "maskReveal", label: "Mask Reveal" },
];

export const TRANSITION_PRESETS: { value: TransitionPreset; label: string }[] = [
  { value: "none", label: "Nenhuma" },
  { value: "fade", label: "Fade" },
  { value: "crossfade", label: "Crossfade" },
  { value: "slide", label: "Slide" },
  { value: "push", label: "Push" },
  { value: "zoom", label: "Zoom" },
  { value: "blur", label: "Blur" },
  { value: "wipe", label: "Wipe" },
  { value: "circleReveal", label: "Circle Reveal" },
  { value: "lightFlash", label: "Light Flash" },
  { value: "cameraZoom", label: "Camera Zoom" },
];

export const EFFECT_PRESETS: { value: EffectPreset; label: string }[] = [
  { value: "none", label: "Nenhum" },
  { value: "blur", label: "Blur" },
  { value: "brightness", label: "Brightness" },
  { value: "contrast", label: "Contrast" },
  { value: "saturation", label: "Saturation" },
  { value: "grayscale", label: "Grayscale" },
  { value: "dropShadow", label: "Drop Shadow" },
  { value: "glow", label: "Glow" },
  { value: "vignette", label: "Vignette" },
  { value: "filmGrain", label: "Film Grain" },
];

export const CHARACTER_PRESETS: { value: CharacterPreset; label: string }[] = [
  { value: "none", label: "Nenhum" },
  { value: "walkIn", label: "Walk In" },
  { value: "walkOut", label: "Walk Out" },
  { value: "floating", label: "Floating" },
  { value: "bounce", label: "Bounce" },
];

export const EASING_OPTIONS: { value: EasingName; label: string }[] = [
  { value: "linear", label: "Linear" },
  { value: "easeIn", label: "Ease In" },
  { value: "easeOut", label: "Ease Out" },
  { value: "easeInOut", label: "Ease In/Out" },
  { value: "spring", label: "Spring" },
  { value: "bounceIn", label: "Bounce In" },
  { value: "bounceOut", label: "Bounce Out" },
  { value: "elastic", label: "Elastic" },
];
