import { CommandAction, CommandResult } from "./types";
import { resolveTarget, updateContextAfterAction, getContext } from "./context";
import {
  createTextElement,
  createShapeElement,
  createImageElement,
  DEFAULT_FPS,
  ShapeType,
} from "../types/project";
import { defaultAnimationConfig } from "../types/animations";

// ─── Store reference (will be injected) ──────────────────────────────
let storeRef: any = null;

export function setStoreRef(store: any) {
  storeRef = store;
}

function getStore() {
  if (!storeRef) {
    // Dynamic import fallback
    const { useProjectStore } = require("../store/projectStore");
    return useProjectStore.getState();
  }
  return storeRef;
}

// ─── Execute Actions ─────────────────────────────────────────────────
export function executeActions(
  actions: CommandAction[],
  inputText: string
): CommandResult {
  const store = getStore();
  const { project, selectedElementId } = store;
  const ctx = getContext();

  if (!project) {
    return {
      success: false,
      message: "Nenhum projeto aberto. Crie um projeto primeiro.",
      actions: [],
      needsConfirmation: false,
    };
  }

  const executedDescriptions: string[] = [];

  for (const action of actions) {
    try {
      executeAction(action, store, ctx, selectedElementId);
      if (action.description) executedDescriptions.push(action.description);
    } catch (err: any) {
      return {
        success: false,
        message: `Erro ao executar: ${err.message}`,
        actions: [],
        needsConfirmation: false,
      };
    }
  }

  if (executedDescriptions.length === 0 && (actions.length === 0 || actions[0].type !== "EXPLAIN_PROJECT")) {
    return {
      success: false,
      message: "Não consegui interpretar o comando. Tente reformular.",
      actions: [],
      needsConfirmation: false,
    };
  }

  updateContextAfterAction(
    actions[0]?.type || "unknown",
    store.selectedElementId,
    inputText
  );

  return {
    success: true,
    message: executedDescriptions.length > 0
      ? `Pronto. ${executedDescriptions.join("; ")}.`
      : "Feito.",
    actions,
    needsConfirmation: false,
  };
}

function executeAction(
  action: CommandAction,
  store: any,
  ctx: any,
  selectedElementId: string | null
) {
  const elementId = resolveTarget(
    action.target,
    selectedElementId,
    ctx.lastCreatedElementId,
    ctx.lastMentionedElementId
  );

  switch (action.type) {
    // ─── ADD TEXT ──────────────────────────────────────────
    case "ADD_TEXT": {
      const { content, startTime, duration } = action.payload;
      const frame = startTime !== undefined ? Math.round(startTime * DEFAULT_FPS) : store.currentFrame;
      const durFrames = duration !== undefined ? Math.round(duration * DEFAULT_FPS) : DEFAULT_FPS * 3;
      const [w, h] = projectFormat(store.project);
      const layerIndex = store.project.elements.filter((e: any) => e.type === "text").length;
      const el = createTextElement("track-text", layerIndex, frame);
      el.content = content;
      el.durationInFrames = durFrames;
      el.x = w / 2;
      el.y = h / 2;
      store.addElement(el);
      break;
    }

    // ─── ADD ELEMENT ───────────────────────────────────────
    case "ADD_ELEMENT": {
      const { elementType, shapeType } = action.payload;
      const frame = store.currentFrame;
      if (elementType === "shape") {
        const [w, h] = projectFormat(store.project);
        const layerIndex = store.project.elements.filter((e: any) => e.type === "shape").length;
        const el = createShapeElement("track-shape", layerIndex, frame, shapeType as ShapeType);
        el.x = w / 2;
        el.y = h / 2;
        store.addElement(el);
      }
      break;
    }

    // ─── DELETE ELEMENT ────────────────────────────────────
    case "DELETE_ELEMENT":
    case "REMOVE_ELEMENT": {
      if (elementId) store.removeElement(elementId);
      break;
    }

    // ─── MOVE TO TIME ──────────────────────────────────────
    case "MOVE_TO_TIME": {
      if (!elementId) break;
      const frame = Math.round(action.payload.time * DEFAULT_FPS);
      store.moveElement(elementId, frame);
      break;
    }

    // ─── CHANGE DURATION ───────────────────────────────────
    case "CHANGE_DURATION": {
      if (!elementId) break;
      const dur = Math.round(action.payload.duration * DEFAULT_FPS);
      store.updateElement(elementId, { durationInFrames: dur } as any);
      break;
    }

    // ─── CHANGE POSITION ───────────────────────────────────
    case "CHANGE_POSITION": {
      if (!elementId) break;
      const [w, h] = projectFormat(store.project);
      const el = store.project.elements.find((e: any) => e.id === elementId);
      if (!el) break;
      const updates: any = {};
      const px = action.payload.x;
      const py = action.payload.y;
      if (px === "center") updates.x = w / 2;
      else if (px === "left") updates.x = el.width ? el.width / 2 + 50 : w * 0.25;
      else if (px === "right") updates.x = el.width ? w - el.width / 2 - 50 : w * 0.75;
      if (py === "center") updates.y = h / 2;
      else if (py === "top") updates.y = el.height ? el.height / 2 + 50 : h * 0.25;
      else if (py === "bottom") updates.y = el.height ? h - el.height / 2 - 50 : h * 0.75;
      store.updateElement(elementId, updates);
      break;
    }

    // ─── CHANGE SCALE ──────────────────────────────────────
    case "CHANGE_SCALE": {
      if (!elementId) break;
      const el = store.project.elements.find((e: any) => e.id === elementId);
      if (!el) break;
      const delta = action.payload.scaleDelta || 0;
      const sx = action.payload.scaleX || (el.scaleX + delta);
      const sy = action.payload.scaleY || (el.scaleY + delta);
      store.updateElement(elementId, { scaleX: Math.max(0.1, sx), scaleY: Math.max(0.1, sy) });
      break;
    }

    // ─── RESIZE ELEMENT ────────────────────────────────────
    case "RESIZE_ELEMENT": {
      if (!elementId) break;
      store.updateElement(elementId, {
        scaleX: action.payload.scaleX || 1,
        scaleY: action.payload.scaleY || 1,
      });
      break;
    }

    // ─── CHANGE ROTATION ───────────────────────────────────
    case "CHANGE_ROTATION": {
      if (!elementId) break;
      store.updateElement(elementId, { rotation: action.payload.rotation });
      break;
    }

    // ─── CHANGE OPACITY ────────────────────────────────────
    case "CHANGE_OPACITY": {
      if (!elementId) break;
      store.updateElement(elementId, { opacity: action.payload.opacity });
      break;
    }

    // ─── ADD ANIMATION ─────────────────────────────────────
    case "ADD_ANIMATION": {
      if (!elementId) break;
      const { phase, preset } = action.payload;
      const currentEl = store.project.elements.find((e: any) => e.id === elementId);
      if (!currentEl) break;
      const anim = currentEl.animation || defaultAnimationConfig();

      const newAnim = { ...anim };
      if (phase === "entrance") {
        newAnim.entrance = {
          ...anim.entrance,
          preset,
          durationFrames: DEFAULT_FPS,
        };
      } else if (phase === "exit") {
        newAnim.exit = {
          ...anim.exit,
          preset,
          durationFrames: DEFAULT_FPS,
        };
      } else if (phase === "motion") {
        newAnim.motion = {
          ...anim.motion,
          preset,
          intensity: 1,
          amplitude: 20,
          frequency: 0.05,
        };
      } else if (phase === "camera") {
        newAnim.camera = {
          ...anim.camera,
          preset,
          durationFrames: currentEl.durationInFrames,
          startScale: 1,
          endScale: 1.15,
        };
      }

      store.updateElementAnimation(elementId, newAnim);
      break;
    }

    // ─── REMOVE ANIMATION ──────────────────────────────────
    case "REMOVE_ANIMATION": {
      if (!elementId) break;
      const defaultAnim = defaultAnimationConfig();
      store.updateElementAnimation(elementId, {
        entrance: defaultAnim.entrance,
        exit: defaultAnim.exit,
        motion: defaultAnim.motion,
        camera: defaultAnim.camera,
        textAnim: defaultAnim.textAnim,
      });
      break;
    }

    // ─── ADD TRANSITION ────────────────────────────────────
    case "ADD_TRANSITION": {
      // Future: add transition between scenes
      break;
    }

    // ─── DUPLICATE ─────────────────────────────────────────
    case "DUPLICATE_ELEMENT": {
      if (elementId) store.duplicateElement(elementId);
      break;
    }

    // ─── UNDO ──────────────────────────────────────────────
    case "UNDO": {
      store.undo();
      break;
    }

    // ─── REDO ──────────────────────────────────────────────
    case "REDO": {
      store.redo();
      break;
    }

    // ─── CREATE VIDEO ───────────────────────────────────
    case "CREATE_VIDEO": {
      // This is handled by commands.ts — triggers the Creator mode
      break;
    }

    // ─── EXPLAIN PROJECT ───────────────────────────────────
    case "EXPLAIN_PROJECT": {
      // This returns info — handled by the caller
      break;
    }

    // ─── B-ROLL AUTO ──────────────────────────────────────
    case "BROLL_AUTO": {
      // Handled by commands.ts — triggers the pipeline
      break;
    }

    // ─── B-ROLL APPROVE ──────────────────────────────────
    case "BROLL_APPROVE": {
      const { approveAll } = require("../broll/engine");
      approveAll();
      break;
    }

    // ─── B-ROLL REJECT ───────────────────────────────────
    case "BROLL_REJECT": {
      const { rejectSuggestion } = require("../broll/engine");
      const state = require("../broll/engine").getBRollState();
      if (state.suggestions.length > 0) {
        rejectSuggestion(state.suggestions[state.suggestions.length - 1].id);
      }
      break;
    }

    // ─── B-ROLL REPLACE ──────────────────────────────────
    case "BROLL_REPLACE": {
      // Placeholder — would need to search again and replace
      break;
    }

    // ─── B-ROLL INTENSITY ────────────────────────────────
    case "BROLL_INTENSITY": {
      const { setBRollSettings } = require("../broll/engine");
      setBRollSettings({ intensity: action.payload.intensity });
      break;
    }

    // ─── SET EDIT STYLE ──────────────────────────────────
    case "SET_EDIT_STYLE": {
      const { style } = action.payload;
      const { STYLE_PRESETS } = require("../types/editProfile");
      const preset = STYLE_PRESETS.find((s: any) => s.name === style);
      if (preset) {
        store.updateEditProfile({
          style,
          broll: preset.defaults.broll,
          motion: preset.defaults.motion,
        });
      }
      break;
    }

    // ─── SET SUBTITLE STYLE ──────────────────────────────
    case "SET_SUBTITLE_STYLE": {
      const { styleId, useCustomFont } = action.payload;
      if (useCustomFont) {
        const fontLib = store.project?.fontLibrary;
        const lastFont = fontLib?.customFonts?.[fontLib.customFonts.length - 1];
        if (lastFont) {
          store.updateEditProfile({ fontId: lastFont.id, fontFamily: lastFont.family });
        }
      } else if (styleId) {
        store.updateEditProfile({ subtitleStyle: styleId });
      }
      break;
    }

    // ─── SET MUSIC ───────────────────────────────────────
    case "SET_MUSIC": {
      const { mode, intensity } = action.payload;
      const updates: any = {};
      if (mode) updates.mode = mode;
      if (intensity) updates.intensity = intensity;
      store.updateEditProfile({ music: { ...store.project?.editProfile.music, ...updates } });
      break;
    }

    // ─── SET MOTION ──────────────────────────────────────
    case "SET_MOTION": {
      store.updateEditProfile({ motion: action.payload.motion });
      break;
    }

    // ─── SET FORMAT ──────────────────────────────────────
    case "SET_FORMAT": {
      store.updateEditProfile({ format: action.payload.format });
      break;
    }
  }
}

// ─── Project Format Helper ───────────────────────────────────────────
function projectFormat(project: any): [number, number] {
  if (!project) return [1920, 1080];
  const [w, h] = project.format.split("x").map(Number);
  return [w, h];
}

// ─── Explain Project ─────────────────────────────────────────────────
export function explainProject(): string {
  const store = getStore();
  const project = store.project;
  if (!project) return "Nenhum projeto aberto.";

  const dur = (project.totalDurationInFrames / DEFAULT_FPS).toFixed(1);
  const els = project.elements;
  const byType = els.reduce((acc: any, el: any) => {
    acc[el.type] = (acc[el.type] || 0) + 1;
    return acc;
  }, {});

  const parts = [
    `Projeto: ${project.name}`,
    `Formato: ${project.format} @ ${project.fps}fps`,
    `Duração: ${dur}s (${project.totalDurationInFrames} frames)`,
    `Elementos: ${els.length}`,
  ];

  if (byType.text) parts.push(`  • Textos: ${byType.text}`);
  if (byType.image) parts.push(`  • Imagens: ${byType.image}`);
  if (byType.video) parts.push(`  • Vídeos: ${byType.video}`);
  if (byType.audio) parts.push(`  • Áudios: ${byType.audio}`);
  if (byType.shape) parts.push(`  • Formas: ${byType.shape}`);

  return parts.join("\n");
}
