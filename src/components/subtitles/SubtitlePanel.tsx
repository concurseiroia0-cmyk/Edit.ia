"use client";

import React from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { SUBTITLE_PRESETS, SubtitleStyle } from "@/engine/types/subtitles";

export const SubtitlePanel: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const updateEditProfile = useProjectStore((s) => s.updateEditProfile);
  if (!project) return null;

  const profile = project.editProfile;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-zinc-200">Estilo de Legendas</h3>
      <p className="text-[10px] text-zinc-500">Selecione um estilo. Veja o preview abaixo.</p>

      <div className="space-y-2">
        {SUBTITLE_PRESETS.map((preset) => (
          <SubtitlePreviewCard
            key={preset.id}
            preset={preset}
            selected={profile.subtitleStyle === preset.id}
            onSelect={() => updateEditProfile({ subtitleStyle: preset.id })}
          />
        ))}
      </div>
    </div>
  );
};

const SubtitlePreviewCard: React.FC<{
  preset: SubtitleStyle;
  selected: boolean;
  onSelect: () => void;
}> = ({ preset, selected, onSelect }) => {
  const style: React.CSSProperties = {
    fontFamily: preset.fontFamily,
    fontSize: Math.min(preset.fontSize * 0.35, 18),
    fontWeight: preset.fontWeight,
    color: preset.color,
    textShadow: preset.textShadow !== "none" ? preset.textShadow : undefined,
    textTransform: preset.uppercase ? "uppercase" : undefined,
    letterSpacing: preset.letterSpacing,
    lineHeight: preset.lineHeight,
    WebkitTextStroke: preset.textStroke.enabled
      ? `${preset.textStroke.width}px ${preset.textStroke.color}`
      : undefined,
    opacity: preset.opacity,
  };

  const boxStyle: React.CSSProperties = {
    backgroundColor: preset.boxStyle !== "none" ? preset.boxColor : preset.backgroundColor,
    borderRadius:
      preset.boxStyle === "pill"
        ? 999
        : preset.boxStyle === "rounded"
        ? preset.backgroundBorderRadius
        : 0,
    padding:
      preset.boxStyle !== "none"
        ? `${preset.backgroundPadding}px ${preset.backgroundPadding * 2}px`
        : `${preset.backgroundPadding}px`,
  };

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-lg border transition-all ${
        selected
          ? "border-blue-500 bg-blue-500/10"
          : "border-zinc-700 bg-zinc-800/50 hover:border-zinc-600"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-semibold text-zinc-200">{preset.name}</div>
        {selected && <span className="text-[10px] text-blue-400">✓ Ativo</span>}
      </div>
      <div className="text-[9px] text-zinc-500 mb-2">{preset.description}</div>
      <div
        className="rounded p-2 bg-[#0a0a0a] flex items-center justify-center min-h-[40px]"
        style={{ position: "relative", overflow: "hidden" }}
      >
        <div style={boxStyle} className="inline-block">
          <span style={style}>{preset.preview}</span>
        </div>
      </div>
      <div className="text-[9px] text-zinc-600 mt-1">
        {preset.fontFamily} · {preset.fontSize}px · FW{preset.fontWeight}
      </div>
    </button>
  );
};
