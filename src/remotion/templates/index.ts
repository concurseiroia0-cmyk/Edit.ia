import {
  Project,
  ProjectFormat,
  DEFAULT_FPS,
  createDefaultProject,
  TimelineElement,
  ShapeElement,
  TextElement,
} from "../../engine/types/project";
import {
  defaultAnimationConfig,
  EntranceConfig,
  ExitConfig,
  MotionConfig,
  CameraConfig,
  TextAnimConfig,
} from "../../engine/types/animations";

// ─── Helper to create template elements with all required BaseElement fields ──
function makeElement(overrides: Record<string, any>): TimelineElement {
  const base: Record<string, any> = {
    id: crypto.randomUUID ? crypto.randomUUID() : `tpl-${Date.now()}-${Math.random().toString(36).slice(2)}`,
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
    highlights: [],
  };
  return { ...base, ...overrides } as TimelineElement;
}

function entrance(overrides: Partial<EntranceConfig> = {}): EntranceConfig {
  return { ...defaultAnimationConfig().entrance, ...overrides };
}
function exit(overrides: Partial<ExitConfig> = {}): ExitConfig {
  return { ...defaultAnimationConfig().exit, ...overrides };
}
function motion(overrides: Partial<MotionConfig> = {}): MotionConfig {
  return { ...defaultAnimationConfig().motion, ...overrides };
}
function camera(overrides: Partial<CameraConfig> = {}): CameraConfig {
  return { ...defaultAnimationConfig().camera, ...overrides };
}
function textAnimPreset(overrides: Partial<TextAnimConfig> = {}): TextAnimConfig {
  return { ...defaultAnimationConfig().textAnim, ...overrides };
}

// ═════════════════════════════════════════════════════════════════════
// TEMPLATE 1: YouTube Intro
// ═════════════════════════════════════════════════════════════════════
export function templateYouTubeIntro(format: ProjectFormat): Project {
  const project = createDefaultProject("YouTube Intro", format);
  const [w, h] = format.split("x").map(Number);
  const fps = DEFAULT_FPS;

  const bg = makeElement({
    type: "shape", name: "Background", shapeType: "rectangle",
    fillColor: "#1a1a2e", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h / 2, width: w, height: h,
    startFrame: 0, durationInFrames: fps * 5, layerIndex: 0,
  });

  const accentBar = makeElement({
    type: "shape", name: "Accent Bar", shapeType: "rectangle",
    fillColor: "#e94560", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h * 0.35, width: w * 0.6, height: 6,
    startFrame: fps * 0.5, durationInFrames: fps * 4, layerIndex: 1,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "scaleIn", durationFrames: fps * 0.8, easing: "spring" }),
      exit: exit({ preset: "scaleOut", durationFrames: fps * 0.5 }),
    },
  });

  const title = makeElement({
    type: "text", name: "Title", content: "MEU CANAL",
    fontSize: 80, fontWeight: 900, fontFamily: "Inter", color: "#ffffff",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.8, height: 120,
    x: w / 2, y: h * 0.45,
    startFrame: fps * 0.8, durationInFrames: fps * 3.5, layerIndex: 2,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "scaleIn", durationFrames: fps, easing: "spring" }),
      exit: exit({ preset: "fadeOut", durationFrames: fps * 0.5 }),
    },
    highlights: [],
  });

  const subtitle = makeElement({
    type: "text", name: "Subtitle", content: "Conteúdo incrível toda semana",
    fontSize: 36, fontWeight: 400, fontFamily: "Inter", color: "#cccccc",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.7, height: 60,
    x: w / 2, y: h * 0.55,
    startFrame: fps * 1.5, durationInFrames: fps * 2.8, layerIndex: 3,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "fadeIn", durationFrames: fps * 0.8 }),
      exit: exit({ preset: "fadeOut", durationFrames: fps * 0.5 }),
      textAnim: textAnimPreset({ preset: "wordByWord", durationFrames: fps, staggerFrames: 3 }),
    },
    highlights: [],
  });

  project.elements = [bg, accentBar, title, subtitle];
  project.totalDurationInFrames = fps * 5;
  return project;
}

// ═════════════════════════════════════════════════════════════════════
// TEMPLATE 2: TikTok/Reels Dynamic
// ═════════════════════════════════════════════════════════════════════
export function templateTikTokDynamic(format: ProjectFormat): Project {
  const project = createDefaultProject("TikTok Dynamic", format);
  const [w, h] = format.split("x").map(Number);
  const fps = DEFAULT_FPS;

  const bg = makeElement({
    type: "shape", name: "BG", shapeType: "rectangle",
    fillColor: "#0f0f23", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h / 2, width: w, height: h,
    startFrame: 0, durationInFrames: fps * 8, layerIndex: 0,
  });

  const line1 = makeElement({
    type: "text", name: "Line 1", content: "VOCÊ SABIA?",
    fontSize: 72, fontWeight: 900, fontFamily: "Inter", color: "#fbbf24",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.8, height: 100,
    x: w / 2, y: h * 0.25,
    startFrame: fps * 0.3, durationInFrames: fps * 2.5, layerIndex: 1,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "popIn", durationFrames: fps * 0.5, easing: "spring" }),
      exit: exit({ preset: "slideOutTop", durationFrames: fps * 0.4 }),
      motion: motion({ preset: "pulse", intensity: 0.5, amplitude: 5, frequency: 0.08 }),
    },
    highlights: [],
  });

  const line2 = makeElement({
    type: "text", name: "Line 2", content: "90% DAS PESSOAS\nNÃO SABEM DISSO",
    fontSize: 56, fontWeight: 800, fontFamily: "Inter", color: "#ffffff",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.8, height: 200,
    x: w / 2, y: h * 0.45,
    startFrame: fps * 3, durationInFrames: fps * 3, layerIndex: 2,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInBottom", durationFrames: fps * 0.6 }),
      exit: exit({ preset: "slideOutBottom", durationFrames: fps * 0.4 }),
      textAnim: textAnimPreset({ preset: "wordByWord", durationFrames: fps * 1.5, staggerFrames: 4 }),
    },
    highlights: [{ word: "90%", color: "#ef4444", fontWeight: 900, fontSize: 72 }],
  });

  const cta = makeElement({
    type: "text", name: "CTA", content: "🔥 SEGUE PARA MAIS",
    fontSize: 48, fontWeight: 700, fontFamily: "Inter", color: "#3b82f6",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.7, height: 80,
    x: w / 2, y: h * 0.7,
    startFrame: fps * 6.5, durationInFrames: fps * 1.5, layerIndex: 3,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "scaleIn", durationFrames: fps * 0.5, easing: "spring" }),
    },
    highlights: [],
  });

  project.elements = [bg, line1, line2, cta];
  project.totalDurationInFrames = fps * 8;
  return project;
}

// ═════════════════════════════════════════════════════════════════════
// TEMPLATE 3: Product Showcase
// ═════════════════════════════════════════════════════════════════════
export function templateProductShowcase(format: ProjectFormat): Project {
  const project = createDefaultProject("Product Showcase", format);
  const [w, h] = format.split("x").map(Number);
  const fps = DEFAULT_FPS;

  const bg = makeElement({
    type: "shape", name: "BG", shapeType: "rectangle",
    fillColor: "#f8fafc", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h / 2, width: w, height: h,
    startFrame: 0, durationInFrames: fps * 10, layerIndex: 0,
  });

  const accentCircle = makeElement({
    type: "shape", name: "Accent Circle", shapeType: "circle",
    fillColor: "#dbeafe", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h * 0.35, width: 300, height: 300,
    startFrame: fps * 0.5, durationInFrames: fps * 9, layerIndex: 1,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "scaleIn", durationFrames: fps, easing: "spring" }),
    },
  });

  const productName = makeElement({
    type: "text", name: "Product Name", content: "PRODUTO INCRÍVEL",
    fontSize: 64, fontWeight: 900, fontFamily: "Inter", color: "#1e293b",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.8, height: 100,
    x: w / 2, y: h * 0.62,
    startFrame: fps * 1, durationInFrames: fps * 8.5, layerIndex: 2,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInBottom", durationFrames: fps * 0.8 }),
      textAnim: textAnimPreset({ preset: "typewriter", durationFrames: fps * 1.5 }),
    },
    highlights: [],
  });

  const benefit1 = makeElement({
    type: "text", name: "Benefit 1", content: "✅ Rápido e eficiente",
    fontSize: 32, fontWeight: 500, fontFamily: "Inter", color: "#475569",
    textAlign: "left", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.6, height: 50,
    x: w * 0.5, y: h * 0.72,
    startFrame: fps * 3, durationInFrames: fps * 6.5, layerIndex: 3,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInLeft", durationFrames: fps * 0.5 }),
      exit: exit({ preset: "slideOutLeft", durationFrames: fps * 0.3 }),
    },
    highlights: [],
  });

  const benefit2 = makeElement({
    type: "text", name: "Benefit 2", content: "✅ Design moderno",
    fontSize: 32, fontWeight: 500, fontFamily: "Inter", color: "#475569",
    textAlign: "left", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.6, height: 50,
    x: w * 0.5, y: h * 0.78,
    startFrame: fps * 4, durationInFrames: fps * 5.5, layerIndex: 4,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInLeft", durationFrames: fps * 0.5, delayFrames: 5 }),
      exit: exit({ preset: "slideOutLeft", durationFrames: fps * 0.3 }),
    },
    highlights: [],
  });

  const cta = makeElement({
    type: "text", name: "CTA", content: "COMPRE AGORA →",
    fontSize: 40, fontWeight: 800, fontFamily: "Inter", color: "#ffffff",
    textAlign: "center", backgroundColor: "#3b82f6", padding: 16,
    borderRadius: 12, width: 400, height: 80,
    x: w / 2, y: h * 0.88,
    startFrame: fps * 6.5, durationInFrames: fps * 3, layerIndex: 5,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "popIn", durationFrames: fps * 0.5, easing: "spring" }),
      motion: motion({ preset: "pulse", intensity: 0.3, amplitude: 3, frequency: 0.1 }),
    },
    highlights: [],
  });

  project.elements = [bg, accentCircle, productName, benefit1, benefit2, cta];
  project.totalDurationInFrames = fps * 10;
  return project;
}

// ═════════════════════════════════════════════════════════════════════
// TEMPLATE 4: Quote/Motivation
// ═════════════════════════════════════════════════════════════════════
export function templateQuoteMotivation(format: ProjectFormat): Project {
  const project = createDefaultProject("Quote Motivation", format);
  const [w, h] = format.split("x").map(Number);
  const fps = DEFAULT_FPS;

  const bg = makeElement({
    type: "shape", name: "BG", shapeType: "rectangle",
    fillColor: "#18181b", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h / 2, width: w, height: h,
    startFrame: 0, durationInFrames: fps * 8, layerIndex: 0,
  });

  const quoteLine = makeElement({
    type: "shape", name: "Quote Line", shapeType: "rectangle",
    fillColor: "#eab308", strokeColor: "transparent", strokeWidth: 0,
    x: w * 0.3, y: h * 0.3, width: 6, height: 200,
    startFrame: fps * 0.3, durationInFrames: fps * 7, layerIndex: 1,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInTop", durationFrames: fps * 0.6 }),
    },
  });

  const quote = makeElement({
    type: "text", name: "Quote", content: "A SUA ROTINA\nDEFINE O SEU\nRESULTADO.",
    fontSize: 56, fontWeight: 800, fontFamily: "Inter", color: "#ffffff",
    textAlign: "left", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.6, height: 300,
    x: w * 0.5, y: h * 0.38,
    startFrame: fps * 1, durationInFrames: fps * 6.5, layerIndex: 2,
    animation: {
      ...defaultAnimationConfig(),
      textAnim: textAnimPreset({ preset: "wordByWord", durationFrames: fps * 2, staggerFrames: 5 }),
    },
    highlights: [{ word: "ROTINA", color: "#eab308", fontWeight: 900, fontSize: 64 }],
  });

  const author = makeElement({
    type: "text", name: "Author", content: "— Autor Desconhecido",
    fontSize: 24, fontWeight: 400, fontFamily: "Inter", color: "#71717a",
    textAlign: "left", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.5, height: 40,
    x: w * 0.5, y: h * 0.65,
    startFrame: fps * 4, durationInFrames: fps * 3.5, layerIndex: 3,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "fadeIn", durationFrames: fps }),
      exit: exit({ preset: "fadeOut", durationFrames: fps * 0.5 }),
    },
    highlights: [],
  });

  project.elements = [bg, quoteLine, quote, author];
  project.totalDurationInFrames = fps * 8;
  return project;
}

// ═════════════════════════════════════════════════════════════════════
// TEMPLATE 5: Cinematic Image
// ═════════════════════════════════════════════════════════════════════
export function templateCinematicImage(format: ProjectFormat): Project {
  const project = createDefaultProject("Cinematic Image", format);
  const [w, h] = format.split("x").map(Number);
  const fps = DEFAULT_FPS;

  const placeholder = makeElement({
    type: "shape", name: "Image Placeholder", shapeType: "rectangle",
    fillColor: "#1e3a5f", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h / 2, width: w, height: h,
    startFrame: 0, durationInFrames: fps * 8, layerIndex: 0,
    animation: {
      ...defaultAnimationConfig(),
      camera: camera({ preset: "kenBurnsIn", durationFrames: fps * 8, startScale: 1.2, endScale: 1 }),
    },
  });

  const titleBar = makeElement({
    type: "shape", name: "Title Bar", shapeType: "rectangle",
    fillColor: "rgba(0,0,0,0.6)", strokeColor: "transparent", strokeWidth: 0,
    x: w / 2, y: h * 0.75, width: w, height: 160,
    startFrame: fps * 1, durationInFrames: fps * 6.5, layerIndex: 1,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInBottom", durationFrames: fps * 0.8 }),
      exit: exit({ preset: "slideOutBottom", durationFrames: fps * 0.5 }),
    },
  });

  const title = makeElement({
    type: "text", name: "Title", content: "CINEMATIC",
    fontSize: 64, fontWeight: 900, fontFamily: "Inter", color: "#ffffff",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.8, height: 80,
    x: w / 2, y: h * 0.72,
    startFrame: fps * 1.5, durationInFrames: fps * 6, layerIndex: 2,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "slideInRight", durationFrames: fps * 0.8 }),
      textAnim: textAnimPreset({ preset: "charByChar", durationFrames: fps * 1.5, staggerFrames: 2 }),
    },
    highlights: [],
  });

  const subtitle = makeElement({
    type: "text", name: "Subtitle", content: "Transforme suas imagens em histórias",
    fontSize: 28, fontWeight: 400, fontFamily: "Inter", color: "#d4d4d8",
    textAlign: "center", backgroundColor: "transparent", padding: 0,
    borderRadius: 0, width: w * 0.7, height: 50,
    x: w / 2, y: h * 0.8,
    startFrame: fps * 3, durationInFrames: fps * 4.5, layerIndex: 3,
    animation: {
      ...defaultAnimationConfig(),
      entrance: entrance({ preset: "fadeIn", durationFrames: fps }),
      exit: exit({ preset: "fadeOut", durationFrames: fps * 0.5 }),
    },
    highlights: [],
  });

  project.elements = [placeholder, titleBar, title, subtitle];
  project.totalDurationInFrames = fps * 8;
  return project;
}

// ─── Template Registry ───────────────────────────────────────────────
export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  generator: (format: ProjectFormat) => Project;
}

export const TEMPLATES: TemplateInfo[] = [
  { id: "youtube-intro", name: "YouTube Intro", description: "Intro animada para canal", icon: "📺", generator: templateYouTubeIntro },
  { id: "tiktok-dynamic", name: "TikTok/Reels", description: "Conteúdo dinâmico vertical", icon: "📱", generator: templateTikTokDynamic },
  { id: "product-showcase", name: "Product Showcase", description: "Apresentação de produto", icon: "🛒", generator: templateProductShowcase },
  { id: "quote-motivation", name: "Quote/Motivation", description: "Citação motivacional", icon: "💬", generator: templateQuoteMotivation },
  { id: "cinematic-image", name: "Cinematic Image", description: "Ken Burns cinematográfico", icon: "🎬", generator: templateCinematicImage },
];
