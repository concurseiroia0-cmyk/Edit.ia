// ─── Timeline Builder ────────────────────────────────────────────────
// Converts VideoPlan scenes into a full Project state for Remotion.
import { VideoPlan, Scene, SceneElement } from "../types";
import {
  Project, TimelineElement, ProjectFormat, DEFAULT_FPS,
  createTextElement, createImageElement, createVideoElement,
} from "../../types/project";
import { defaultAnimationConfig, EntrancePreset, ExitPreset, MotionPreset, CameraPreset } from "../../types/animations";

// ─── Build Project from VideoPlan ────────────────────────────────────
export function buildProjectFromPlan(plan: VideoPlan): Project {
  const fps = DEFAULT_FPS;
  const briefing = plan.briefing;

  // Map format
  const formatMap: Record<string, ProjectFormat> = {
    "9:16": "1080x1920",
    "16:9": "1920x1080",
    "1:1": "1080x1080",
  };
  const format = formatMap[briefing.format] || "1080x1920";
  const [w, h] = format.split("x").map(Number);

  const totalDurationFrames = Math.round(briefing.duration * fps);
  const elements: TimelineElement[] = [];

  // Process each scene
  for (const scene of plan.scenes) {
    const sceneStartFrame = Math.round(scene.start * fps);

    for (const el of scene.elements) {
      const element = convertSceneElement(el, sceneStartFrame, w, h, fps, plan);
      if (element) elements.push(element);
    }
  }

  // Add background track (solid color)
  elements.unshift({
    id: "bg-main",
    type: "shape",
    name: "Background",
    startFrame: 0,
    durationInFrames: totalDurationFrames,
    x: w / 2,
    y: h / 2,
    scaleX: w / 400,
    scaleY: h / 200,
    rotation: 0,
    opacity: 1,
    layerIndex: 0,
    animationIn: "none",
    animationOut: "none",
    animationDuration: fps,
    animation: defaultAnimationConfig(),
    blur: 0,
    brightness: 1,
    contrast: 1,
    saturation: 1,
    grayscale: 0,
    shapeType: "rectangle",
    fillColor: "#000000",
    strokeColor: "transparent",
    strokeWidth: 0,
    width: w,
    height: h,
  } as any);

  return {
    id: `proj-${plan.id}`,
    name: plan.script.title || "Vídeo Criado",
    format,
    fps,
    totalDurationInFrames: totalDurationFrames + fps * 2, // small buffer
    tracks: [
      { id: "track-video", name: "Vídeo", type: "video", muted: false, locked: false },
      { id: "track-image", name: "Imagem", type: "image", muted: false, locked: false },
      { id: "track-text", name: "Texto", type: "text", muted: false, locked: false },
      { id: "track-audio", name: "Áudio", type: "audio", muted: false, locked: false },
      { id: "track-shape", name: "Formas", type: "shape", muted: false, locked: false },
    ],
    elements,
    mediaFiles: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    editProfile: {
      style: plan.editProfile.style,
      intensity: plan.editProfile.intensity,
      subtitleStyle: plan.editProfile.subtitleStyle,
      fontId: null,
      fontFamily: plan.editProfile.fontFamily,
      music: {
        mode: plan.musicConfig.mode as any,
        intensity: "medium",
        trackId: null,
        volume: 0.2,
      },
      broll: plan.editProfile.broll,
      motion: plan.editProfile.motion,
      format: briefing.format,
      subtitleDisplay: "phrase",
      subtitlePosition: "bottom",
    },
    subtitleTrack: {
      id: `sub-${plan.id}`,
      styleId: plan.editProfile.subtitleStyle,
      displayMode: "phrase",
      lines: plan.scenes.map((s) => ({
        id: `sub-line-${s.index}`,
        text: s.narration,
        startFrame: Math.round(s.start * fps),
        endFrame: Math.round((s.start + s.duration) * fps),
        highlights: [],
      })),
      enabled: true,
    },
    fontLibrary: { customFonts: [] },
    musicConfig: {
      mode: plan.musicConfig.mode as any,
      trackId: null,
      volume: 0.2,
      fadeIn: 2,
      fadeOut: 3,
      loop: true,
      autoDucking: true,
      duckingAmount: 0.7,
    },
    musicLibrary: { tracks: [] },
  };
}

// ─── Convert Scene Element to Timeline Element ───────────────────────
function convertSceneElement(
  el: SceneElement,
  sceneStartFrame: number,
  w: number,
  h: number,
  fps: number,
  plan: VideoPlan
): TimelineElement | null {
  const startFrame = sceneStartFrame + el.startOffset;
  const layerIndex = el.type === "text" ? 2 : el.type === "image" ? 1 : 0;

  if (el.type === "text") {
    const textEl = createTextElement("track-text", layerIndex, startFrame);
    textEl.content = el.content || "";
    textEl.x = el.x;
    textEl.y = el.y;
    textEl.scaleX = el.scaleX;
    textEl.scaleY = el.scaleY;
    textEl.rotation = el.rotation;
    textEl.opacity = el.opacity;
    textEl.durationInFrames = el.durationInFrames;
    textEl.fontSize = el.fontSize || 48;
    textEl.fontWeight = el.fontWeight || 700;
    textEl.fontFamily = el.fontFamily || plan.editProfile.fontFamily || "Inter";
    textEl.color = el.color || "#ffffff";
    textEl.textAlign = "center";

    // Apply animation from scene element
    const anim = defaultAnimationConfig();
    if (el.entrance && el.entrance !== "none") {
      anim.entrance = { ...anim.entrance, preset: el.entrance as EntrancePreset, durationFrames: Math.round(fps * 0.5) };
    }
    if (el.exit && el.exit !== "none") {
      anim.exit = { ...anim.exit, preset: el.exit as ExitPreset, durationFrames: Math.round(fps * 0.5) };
    }
    if (el.motion && el.motion !== "none") {
      anim.motion = { ...anim.motion, preset: el.motion as MotionPreset, intensity: 0.5 };
    }
    textEl.animation = anim;

    return textEl;
  }

  if (el.type === "image" && el.src) {
    const imgEl = createImageElement("track-image", layerIndex, startFrame, el.src, "scene-asset");
    imgEl.x = el.x;
    imgEl.y = el.y;
    imgEl.scaleX = el.scaleX;
    imgEl.scaleY = el.scaleY;
    imgEl.rotation = el.rotation;
    imgEl.opacity = el.opacity;
    imgEl.durationInFrames = el.durationInFrames;

    const anim = defaultAnimationConfig();
    if (el.entrance && el.entrance !== "none") {
      anim.entrance = { ...anim.entrance, preset: el.entrance as EntrancePreset, durationFrames: Math.round(fps * 0.5) };
    }
    if (el.exit && el.exit !== "none") {
      anim.exit = { ...anim.exit, preset: el.exit as ExitPreset, durationFrames: Math.round(fps * 0.5) };
    }
    if (el.camera && el.camera !== "none") {
      anim.camera = { ...anim.camera, preset: el.camera as CameraPreset, durationFrames: el.durationInFrames };
    }
    imgEl.animation = anim;

    return imgEl;
  }

  return null;
}
