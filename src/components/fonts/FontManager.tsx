"use client";

import React, { useRef, useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  SYSTEM_FONTS,
  CustomFont,
  ALLOWED_FONT_EXTENSIONS,
  detectFontWeight,
  detectFontStyle,
  generateFontFamily,
  readFileAsDataURL,
  isValidFontFile,
  registerFontInDOM,
} from "@/engine/types/fonts";

export const FontManager: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const addCustomFont = useProjectStore((s) => s.addCustomFont);
  const removeCustomFont = useProjectStore((s) => s.removeCustomFont);
  const selectFont = useProjectStore((s) => s.selectFont);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!project) return null;

  const profile = project.editProfile;
  const customFonts = project.fontLibrary.customFonts;

  // Register all custom fonts on mount
  React.useEffect(() => {
    customFonts.forEach((f) => registerFontInDOM(f));
  }, [customFonts.length]);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!isValidFontFile(file.name)) {
        alert(`Formato não suportado. Use: ${ALLOWED_FONT_EXTENSIONS.join(", ")}`);
        return;
      }

      const dataUrl = await readFileAsDataURL(file);
      const weight = detectFontWeight(file.name);
      const style = detectFontStyle(file.name);
      const name = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      const family = generateFontFamily(name, weight, style);

      const font: CustomFont = {
        id: `font-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        family,
        weight,
        style,
        fileName: file.name,
        fileData: dataUrl,
        addedAt: new Date().toISOString(),
      };

      registerFontInDOM(font);
      addCustomFont(font);
      e.target.value = "";
    },
    [addCustomFont]
  );

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-zinc-200">Fontes</h3>

      {/* Upload button */}
      <button
        onClick={() => fileInputRef.current?.click()}
        className="btn-primary w-full text-xs py-2"
      >
        + Adicionar fonte
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_FONT_EXTENSIONS.join(",")}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* System fonts */}
      <div>
        <label className="input-label">Fontes do Sistema</label>
        <div className="space-y-1 max-h-[200px] overflow-y-auto">
          {SYSTEM_FONTS.map((f) => (
            <button
              key={f.family}
              onClick={() => selectFont(null, f.family)}
              className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
                profile.fontId === null && profile.fontFamily === f.family
                  ? "bg-blue-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
              style={{ fontFamily: f.family }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom fonts */}
      {customFonts.length > 0 && (
        <div>
          <label className="input-label">Minhas Fontes</label>
          <div className="space-y-1">
            {customFonts.map((f) => (
              <div
                key={f.id}
                className={`flex items-center justify-between px-2 py-1.5 rounded text-xs ${
                  profile.fontId === f.id
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400 hover:bg-zinc-800"
                }`}
              >
                <button
                  onClick={() => selectFont(f.id, f.family)}
                  className="flex-1 text-left"
                  style={{ fontFamily: f.family }}
                >
                  {f.name}
                  <span className="text-[9px] opacity-60 ml-1">FW{f.weight}</span>
                </button>
                <button
                  onClick={() => removeCustomFont(f.id)}
                  className="text-zinc-600 hover:text-red-400 text-[10px] ml-2"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current selection */}
      <div className="text-[10px] text-zinc-600">
        Fonte atual: <span className="text-zinc-400">{profile.fontFamily}</span>
      </div>
    </div>
  );
};
