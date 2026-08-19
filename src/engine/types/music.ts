// ─── Music System ────────────────────────────────────────────────────
export type MusicCategory =
  | "corporate"
  | "cinematic"
  | "upbeat"
  | "chill"
  | "dramatic"
  | "ambient"
  | "acoustic"
  | "electronic";

export interface MusicTrack {
  id: string;
  name: string;
  fileName: string;
  fileData: string; // base64 data URL
  duration: number; // seconds
  category: MusicCategory;
  bpm: number | null;
  tags: string[];
  volume: number; // default volume 0-1
  addedAt: string;
}

// ─── Music Config (per project) ─────────────────────────────────────
export interface MusicConfig {
  mode: "none" | "manual" | "automatic";
  trackId: string | null;
  volume: number;
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  loop: boolean;
  autoDucking: boolean; // reduce volume when voice is present
  duckingAmount: number; // 0-1, how much to reduce
}

export function defaultMusicConfig(): MusicConfig {
  return {
    mode: "none",
    trackId: null,
    volume: 0.2,
    fadeIn: 2,
    fadeOut: 3,
    loop: true,
    autoDucking: true,
    duckingAmount: 0.7,
  };
}

// ─── Music Library ───────────────────────────────────────────────────
export interface MusicLibrary {
  tracks: MusicTrack[];
}

export function defaultMusicLibrary(): MusicLibrary {
  return { tracks: [] };
}

// ─── Allowed formats ─────────────────────────────────────────────────
export const ALLOWED_MUSIC_EXTENSIONS = [".mp3", ".wav", ".m4a", ".ogg"];

export function isValidMusicFile(fileName: string): boolean {
  const ext = "." + fileName.split(".").pop()?.toLowerCase();
  return ALLOWED_MUSIC_EXTENSIONS.includes(ext);
}

// ─── Read file as data URL ───────────────────────────────────────────
export function readMusicFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Get audio duration from file ────────────────────────────────────
export function getAudioDuration(fileData: string): Promise<number> {
  return new Promise((resolve) => {
    if (typeof Audio === "undefined") { resolve(0); return; }
    const audio = new Audio(fileData);
    audio.addEventListener("loadedmetadata", () => {
      resolve(audio.duration || 0);
    });
    audio.addEventListener("error", () => resolve(0));
    setTimeout(() => resolve(0), 5000); // timeout
  });
}

// ─── Category labels ─────────────────────────────────────────────────
export const MUSIC_CATEGORY_LABELS: Record<MusicCategory, string> = {
  corporate: "Corporativo",
  cinematic: "Cinemático",
  upbeat: "Animado",
  chill: "Relaxante",
  dramatic: "Dramático",
  ambient: "Ambiental",
  acoustic: "Acústico",
  electronic: "Eletrônico",
};
