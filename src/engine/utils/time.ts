import { DEFAULT_FPS, ProjectFormat, PROJECT_FORMATS } from "../types/project";

/** Convert seconds to frames */
export function secondsToFrames(seconds: number, fps: number = DEFAULT_FPS): number {
  return Math.round(seconds * fps);
}

/** Convert frames to seconds */
export function framesToSeconds(frames: number, fps: number = DEFAULT_FPS): number {
  return frames / fps;
}

/** Format time as MM:SS.ms */
export function formatTime(frames: number, fps: number = DEFAULT_FPS): string {
  const totalSeconds = frames / fps;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const ms = Math.floor((totalSeconds % 1) * 100);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(ms).padStart(2, "0")}`;
}

/** Get the dimensions of a format */
export function getFormatDimensions(format: ProjectFormat) {
  return PROJECT_FORMATS[format];
}

/** Format file size */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Generate a simple unique ID */
export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Get media duration from a file (for audio/video) */
export function getMediaDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    if (file.type.startsWith("audio") || file.type.startsWith("video")) {
      const media = document.createElement(file.type.startsWith("video") ? "video" : "audio");
      media.preload = "metadata";
      media.onloadedmetadata = () => {
        resolve(media.duration);
        URL.revokeObjectURL(media.src);
      };
      media.onerror = () => {
        resolve(0);
        URL.revokeObjectURL(media.src);
      };
      media.src = URL.createObjectURL(file);
    } else {
      resolve(0);
    }
  });
}

/** Get image dimensions */
export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    if (file.type.startsWith("image")) {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => {
        resolve({ width: 0, height: 0 });
        URL.revokeObjectURL(img.src);
      };
      img.src = URL.createObjectURL(file);
    } else {
      resolve({ width: 0, height: 0 });
    }
  });
}
