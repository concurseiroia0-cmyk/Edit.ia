import { create } from "zustand";
import {
  Project,
  ProjectFormat,
  TimelineElement,
  MediaFile,
  DEFAULT_FPS,
  createDefaultProject,
  createTextElement,
  createVideoElement,
  createImageElement,
  createAudioElement,
  createShapeElement,
  ShapeType,
  AnimationType,
} from "../types/project";
import { AnimationConfig, defaultAnimationConfig } from "../types/animations";
import { EditProfile, defaultEditProfile } from "../types/editProfile";
import { SubtitleTrack, defaultSubtitleTrack, SubtitleLine } from "../types/subtitles";
import { CustomFont, registerFontInDOM } from "../types/fonts";
import { MusicConfig, defaultMusicConfig, MusicTrack } from "../types/music";

// ─── Store State ─────────────────────────────────────────────────────
export interface ProjectStore {
  // Project
  project: Project | null;
  initialized: boolean;

  // Selection
  selectedElementId: string | null;
  hoveredElementId: string | null;

  // Timeline state
  currentFrame: number;
  isPlaying: boolean;
  zoomLevel: number;
  scrollOffset: number;

  // UI state
  sidebarTab: "media" | "text" | "audio" | "elements" | "animations" | "templates" | "shapes" | "style" | "subtitles" | "fonts" | "music";
  rightPanelOpen: boolean;
  rendering: boolean;
  renderProgress: number;
  showProjectSetup: boolean;

  // ─── Actions ────────────────────────────────────────────────────────
  createProject: (name: string, format: ProjectFormat) => void;
  setProjectName: (name: string) => void;
  setTotalDuration: (frames: number) => void;
  loadProject: (project: Project) => void;

  // Elements
  addElement: (element: TimelineElement) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  updateElement: (id: string, updates: Partial<TimelineElement>) => void;
  moveElement: (id: string, newStartFrame: number) => void;
  changeLayerOrder: (id: string, newLayerIndex: number) => void;

  // V2 Animation
  updateElementAnimation: (id: string, animUpdates: Partial<AnimationConfig>) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  // Selection
  selectElement: (id: string | null) => void;
  setHoveredElement: (id: string | null) => void;

  // Media
  addMediaFile: (file: MediaFile) => void;
  removeMediaFile: (id: string) => void;

  // Playback
  setCurrentFrame: (frame: number) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;

  // Timeline
  setZoomLevel: (zoom: number) => void;
  setScrollOffset: (offset: number) => void;

  // UI
  setSidebarTab: (tab: ProjectStore["sidebarTab"]) => void;
  setRendering: (rendering: boolean) => void;
  setRenderProgress: (progress: number) => void;
  setShowProjectSetup: (show: boolean) => void;

  // V5 Edit Profile
  updateEditProfile: (updates: Partial<EditProfile>) => void;

  // V5 Subtitles
  updateSubtitleTrack: (updates: Partial<SubtitleTrack>) => void;
  addSubtitleLines: (lines: SubtitleLine[]) => void;
  clearSubtitleLines: () => void;

  // V5 Fonts
  addCustomFont: (font: CustomFont) => void;
  removeCustomFont: (id: string) => void;
  selectFont: (fontId: string | null, fontFamily: string) => void;

  // V5 Music
  updateMusicConfig: (updates: Partial<MusicConfig>) => void;
  addMusicTrack: (track: MusicTrack) => void;
  removeMusicTrack: (id: string) => void;
  selectMusicTrack: (trackId: string | null) => void;

  // Quick add helpers
  addTextToTimeline: () => void;
  addVideoToTimeline: (src: string, name: string, durationInFrames: number) => void;
  addImageToTimeline: (src: string, name: string) => void;
  addAudioToTimeline: (src: string, name: string, durationInFrames: number) => void;
  addShapeToTimeline: (shapeType: ShapeType) => void;
}

// ─── Persistence helpers ────────────────────────────────────────────
const STORAGE_KEY = "video-editor-project-v2";

function saveProject(project: Project) {
  try {
    const serializable = {
      ...project,
      mediaFiles: project.mediaFiles.map((m) => ({ ...m, src: "" })),
      elements: project.elements.map((el) => {
        if ("src" in el && typeof (el as any).src === "string" && (el as any).src.startsWith("blob:")) {
          return { ...el, src: "" };
        }
        return el;
      }),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Silent fail
  }
}

function loadProjectFromStorage(): Project | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data);
  } catch {
    return null;
  }
}

// ─── Store ───────────────────────────────────────────────────────────
export const useProjectStore = create<ProjectStore>((set, get) => {
  const savedProject = loadProjectFromStorage();

  // Migrate V1 projects: add default animation config to elements
  if (savedProject) {
    savedProject.elements = savedProject.elements.map((el) => ({
      ...el,
      animation: el.animation || defaultAnimationConfig(),
      blur: (el as any).blur ?? 0,
      brightness: (el as any).brightness ?? 1,
      contrast: (el as any).contrast ?? 1,
      saturation: (el as any).saturation ?? 1,
      grayscale: (el as any).grayscale ?? 0,
      highlights: (el as any).highlights ?? [],
    }));
    // Add shape track if missing
    if (!savedProject.tracks.find((t) => t.type === "shape")) {
      savedProject.tracks.push({
        id: "track-shape",
        name: "Formas",
        type: "shape",
        muted: false,
        locked: false,
      });
    }
  }

  return {
    project: savedProject,
    initialized: !!savedProject,
    showProjectSetup: !savedProject,

    selectedElementId: null,
    hoveredElementId: null,
    currentFrame: 0,
    isPlaying: false,
    zoomLevel: 1,
    scrollOffset: 0,
    sidebarTab: "media",
    rightPanelOpen: true,
    rendering: false,
    renderProgress: 0,

    // ─── Project ────────────────────────────────────────────────
    createProject: (name, format) => {
      const project = createDefaultProject(name, format);
      set({
        project,
        initialized: true,
        showProjectSetup: false,
        currentFrame: 0,
        isPlaying: false,
        selectedElementId: null,
      });
      saveProject(project);
    },

    loadProject: (project) => {
      set({
        project,
        initialized: true,
        showProjectSetup: false,
        currentFrame: 0,
        isPlaying: false,
        selectedElementId: null,
      });
      saveProject(project);
    },

    setProjectName: (name) => {
      const { project } = get();
      if (!project) return;
      const updated = { ...project, name, updatedAt: new Date().toISOString() };
      set({ project: updated });
      saveProject(updated);
    },

    setTotalDuration: (frames) => {
      const { project } = get();
      if (!project) return;
      const updated = { ...project, totalDurationInFrames: frames, updatedAt: new Date().toISOString() };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── Elements ───────────────────────────────────────────────
    addElement: (element) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        elements: [...project.elements, element],
        updatedAt: new Date().toISOString(),
      };
      const elementEnd = element.startFrame + element.durationInFrames;
      if (elementEnd > updated.totalDurationInFrames) {
        updated.totalDurationInFrames = elementEnd + DEFAULT_FPS * 2;
      }
      set({ project: updated, selectedElementId: element.id });
      saveProject(updated);
    },

    removeElement: (id) => {
      const { project, selectedElementId } = get();
      if (!project) return;
      const updated = {
        ...project,
        elements: project.elements.filter((el) => el.id !== id),
        updatedAt: new Date().toISOString(),
      };
      set({
        project: updated,
        selectedElementId: selectedElementId === id ? null : selectedElementId,
      });
      saveProject(updated);
    },

    duplicateElement: (id) => {
      const { project } = get();
      if (!project) return;
      const element = project.elements.find((el) => el.id === id);
      if (!element) return;
      const duplicate = {
        ...JSON.parse(JSON.stringify(element)),
        id: crypto.randomUUID ? crypto.randomUUID() : `el-${Date.now()}`,
        name: `${element.name} (cópia)`,
        startFrame: element.startFrame + DEFAULT_FPS,
      };
      const updated = {
        ...project,
        elements: [...project.elements, duplicate],
        updatedAt: new Date().toISOString(),
      };
      const elementEnd = duplicate.startFrame + duplicate.durationInFrames;
      if (elementEnd > updated.totalDurationInFrames) {
        updated.totalDurationInFrames = elementEnd + DEFAULT_FPS * 2;
      }
      set({ project: updated, selectedElementId: duplicate.id });
      saveProject(updated);
    },

    updateElement: (id, updates) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        elements: project.elements.map((el) =>
          el.id === id ? ({ ...el, ...updates } as TimelineElement) : el
        ),
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    moveElement: (id, newStartFrame) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        elements: project.elements.map((el) =>
          el.id === id ? { ...el, startFrame: Math.max(0, newStartFrame) } : el
        ),
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    changeLayerOrder: (id, newLayerIndex) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        elements: project.elements.map((el) =>
          el.id === id ? { ...el, layerIndex: newLayerIndex } : el
        ),
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── V2 Animation ──────────────────────────────────────────
    updateElementAnimation: (id, animUpdates) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        elements: project.elements.map((el) => {
          if (el.id !== id) return el;
          const currentAnim = el.animation || defaultAnimationConfig();
          return {
            ...el,
            animation: {
              ...currentAnim,
              ...animUpdates,
              entrance: animUpdates.entrance
                ? { ...currentAnim.entrance, ...animUpdates.entrance }
                : currentAnim.entrance,
              exit: animUpdates.exit
                ? { ...currentAnim.exit, ...animUpdates.exit }
                : currentAnim.exit,
              motion: animUpdates.motion
                ? { ...currentAnim.motion, ...animUpdates.motion }
                : currentAnim.motion,
              camera: animUpdates.camera
                ? { ...currentAnim.camera, ...animUpdates.camera }
                : currentAnim.camera,
              textAnim: animUpdates.textAnim
                ? { ...currentAnim.textAnim, ...animUpdates.textAnim }
                : currentAnim.textAnim,
              effects: animUpdates.effects
                ? { ...currentAnim.effects, ...animUpdates.effects }
                : currentAnim.effects,
            },
          } as TimelineElement;
        }),
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── Selection ──────────────────────────────────────────────
    selectElement: (id) => set({ selectedElementId: id }),
    setHoveredElement: (id) => set({ hoveredElementId: id }),

    // ─── Media ──────────────────────────────────────────────────
    addMediaFile: (file) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        mediaFiles: [...project.mediaFiles, file],
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
    },

    removeMediaFile: (id) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        mediaFiles: project.mediaFiles.filter((m) => m.id !== id),
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
    },

    // ─── Playback ───────────────────────────────────────────────
    setCurrentFrame: (frame) => {
      const { project } = get();
      if (!project) return;
      const clamped = Math.max(0, Math.min(frame, project.totalDurationInFrames));
      set({ currentFrame: clamped });
    },

    play: () => set({ isPlaying: true }),
    pause: () => set({ isPlaying: false }),
    togglePlay: () => {
      const { isPlaying } = get();
      set({ isPlaying: !isPlaying });
    },

    // ─── Timeline ───────────────────────────────────────────────
    setZoomLevel: (zoom) => set({ zoomLevel: Math.max(0.25, Math.min(4, zoom)) }),
    setScrollOffset: (offset) => set({ scrollOffset: Math.max(0, offset) }),

    // ─── UI ─────────────────────────────────────────────────────
    setSidebarTab: (tab) => set({ sidebarTab: tab }),
    setRendering: (rendering) => set({ rendering }),
    setRenderProgress: (progress) => set({ renderProgress: progress }),
    setShowProjectSetup: (show) => set({ showProjectSetup: show }),

    // ─── Quick Add ──────────────────────────────────────────────
    addTextToTimeline: () => {
      const { project } = get();
      if (!project) return;
      const frame = get().currentFrame;
      const layerIndex = project.elements.filter((e) => e.type === "text").length;
      const element = createTextElement("track-text", layerIndex, frame);
      get().addElement(element);
    },

    addVideoToTimeline: (src, name, durationInFrames) => {
      const { project } = get();
      if (!project) return;
      const frame = get().currentFrame;
      const layerIndex = project.elements.filter((e) => e.type === "video").length;
      const element = createVideoElement("track-video", layerIndex, frame, src, name, durationInFrames);
      get().addElement(element);
    },

    addImageToTimeline: (src, name) => {
      const { project } = get();
      if (!project) return;
      const frame = get().currentFrame;
      const layerIndex = project.elements.filter((e) => e.type === "image").length;
      const element = createImageElement("track-image", layerIndex, frame, src, name);
      get().addElement(element);
    },

    addAudioToTimeline: (src, name, durationInFrames) => {
      const { project } = get();
      if (!project) return;
      const frame = get().currentFrame;
      const layerIndex = project.elements.filter((e) => e.type === "audio").length;
      const element = createAudioElement("track-audio", layerIndex, frame, src, name, durationInFrames);
      get().addElement(element);
    },

    addShapeToTimeline: (shapeType) => {
      const { project } = get();
      if (!project) return;
      const frame = get().currentFrame;
      const layerIndex = project.elements.filter((e) => e.type === "shape").length;
      const element = createShapeElement("track-shape", layerIndex, frame, shapeType);
      get().addElement(element);
    },

    // ─── V5 Edit Profile ──────────────────────────────────────
    updateEditProfile: (updates) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        editProfile: { ...project.editProfile, ...updates },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── V5 Subtitles ──────────────────────────────────────────
    updateSubtitleTrack: (updates) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        subtitleTrack: { ...project.subtitleTrack, ...updates },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    addSubtitleLines: (lines) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        subtitleTrack: {
          ...project.subtitleTrack,
          lines: [...project.subtitleTrack.lines, ...lines],
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    clearSubtitleLines: () => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        subtitleTrack: { ...project.subtitleTrack, lines: [] },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── V5 Fonts ──────────────────────────────────────────────
    addCustomFont: (font) => {
      const { project } = get();
      if (!project) return;
      registerFontInDOM(font);
      const updated = {
        ...project,
        fontLibrary: {
          customFonts: [...project.fontLibrary.customFonts, font],
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    removeCustomFont: (id) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        fontLibrary: {
          customFonts: project.fontLibrary.customFonts.filter((f) => f.id !== id),
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    selectFont: (fontId, fontFamily) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        editProfile: {
          ...project.editProfile,
          fontId,
          fontFamily,
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── V5 Music ──────────────────────────────────────────────
    updateMusicConfig: (updates) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        musicConfig: { ...project.musicConfig, ...updates },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    addMusicTrack: (track) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        musicLibrary: {
          tracks: [...project.musicLibrary.tracks, track],
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    removeMusicTrack: (id) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        musicLibrary: {
          tracks: project.musicLibrary.tracks.filter((t) => t.id !== id),
        },
        musicConfig: {
          ...project.musicConfig,
          trackId: project.musicConfig.trackId === id ? null : project.musicConfig.trackId,
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    selectMusicTrack: (trackId) => {
      const { project } = get();
      if (!project) return;
      const updated = {
        ...project,
        musicConfig: {
          ...project.musicConfig,
          trackId,
          mode: trackId ? "manual" : project.musicConfig.mode,
        },
        updatedAt: new Date().toISOString(),
      };
      set({ project: updated });
      saveProject(updated);
    },

    // ─── Undo/Redo ────────────────────────────────────────
    // Handled by Command Engine via snapshots. Store methods are no-ops.
    undo: () => {},
    redo: () => {},
  };
});
