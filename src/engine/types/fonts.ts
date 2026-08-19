// ─── Font System ─────────────────────────────────────────────────────
export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
export type FontStyle = "normal" | "italic";

export interface CustomFont {
  id: string;
  name: string;
  family: string;
  weight: FontWeight;
  style: FontStyle;
  fileName: string;
  fileData: string; // base64 data URL for persistence
  addedAt: string;
}

// ─── System Fonts (always available) ────────────────────────────────
export const SYSTEM_FONTS: { family: string; label: string }[] = [
  { family: "Inter", label: "Inter" },
  { family: "Roboto", label: "Roboto" },
  { family: "Arial", label: "Arial" },
  { family: "Georgia", label: "Georgia" },
  { family: "Times New Roman", label: "Times New Roman" },
  { family: "Courier New", label: "Courier New" },
  { family: "Verdana", label: "Verdana" },
  { family: "Helvetica", label: "Helvetica" },
  { family: "Impact", label: "Impact" },
  { family: "Trebuchet MS", label: "Trebuchet MS" },
];

// ─── Allowed File Extensions ─────────────────────────────────────────
export const ALLOWED_FONT_EXTENSIONS = [".ttf", ".otf", ".woff", ".woff2"];

// ─── Font Detection ──────────────────────────────────────────────────
export function detectFontWeight(fileName: string): FontWeight {
  const lower = fileName.toLowerCase();
  if (/thin|hairline|100/.test(lower)) return 100;
  if (/extralight|ultralight|200/.test(lower)) return 200;
  if (/light|300/.test(lower)) return 300;
  if (/regular|normal|400/.test(lower)) return 400;
  if (/medium|500/.test(lower)) return 500;
  if (/semibold|demibold|600/.test(lower)) return 600;
  if (/bold|700/.test(lower)) return 700;
  if (/extrabold|ultrabold|800/.test(lower)) return 800;
  if (/black|heavy|900/.test(lower)) return 900;
  return 400;
}

export function detectFontStyle(fileName: string): FontStyle {
  return /italic|oblique/i.test(fileName) ? "italic" : "normal";
}

// ─── Generate CSS font-family name ───────────────────────────────────
export function generateFontFamily(name: string, weight: FontWeight, style: FontStyle): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, "");
  return `Custom_${clean}_${weight}_${style}`;
}

// ─── Register font in DOM ────────────────────────────────────────────
export function registerFontInDOM(font: CustomFont): void {
  if (typeof document === "undefined") return;
  const existing = document.getElementById(`font-face-${font.id}`);
  if (existing) return; // already registered

  const style = document.createElement("style");
  style.id = `font-face-${font.id}`;
  style.textContent = `
    @font-face {
      font-family: '${font.family}';
      font-weight: ${font.weight};
      font-style: ${font.style};
      src: url('${font.fileData}') format('${getFormatFromExt(font.fileName)}');
    }
  `;
  document.head.appendChild(style);
}

function getFormatFromExt(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    ttf: "truetype",
    otf: "opentype",
    woff: "woff",
    woff2: "woff2",
  };
  return map[ext] || "truetype";
}

// ─── Read file as base64 data URL ────────────────────────────────────
export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Validate font file ──────────────────────────────────────────────
export function isValidFontFile(fileName: string): boolean {
  const ext = "." + fileName.split(".").pop()?.toLowerCase();
  return ALLOWED_FONT_EXTENSIONS.includes(ext);
}

// ─── Font Library ────────────────────────────────────────────────────
export interface FontLibrary {
  customFonts: CustomFont[];
}

export function defaultFontLibrary(): FontLibrary {
  return { customFonts: [] };
}
