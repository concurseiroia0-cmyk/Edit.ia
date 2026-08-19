"use client";

import React from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  STYLE_PRESETS,
  EditStyleName,
  MotionLevel,
} from "@/engine/types/editProfile";

export const EditStylePanel: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const updateEditProfile = useProjectStore((s) => s.updateEditProfile);
  if (!project) return null;

  const profile = project.editProfile;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-zinc-200">Estilo da Edição</h3>

      <div className="grid grid-cols-2 gap-2">
        {STYLE_PRESETS.map((preset) => (
          <button
            key={preset.name}
            onClick={() =>
              updateEditProfile({
                style: preset.name,
                broll: preset.defaults.broll,
                motion: preset.defaults.motion,
              })
            }
            className={`text-left p-3 rounded-lg border transition-all ${
              profile.style === preset.name
                ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/30"
                : "border-zinc-700 bg-zinc-800/50 hover:border-zinc-600 hover:bg-zinc-800"
            }`}
          >
            <div className="text-lg mb-1">{preset.icon}</div>
            <div className="text-xs font-semibold text-zinc-200">
              {preset.label}
            </div>
            <div className="text-[10px] text-zinc-500 mt-1 leading-tight">
              {preset.description}
            </div>
          </button>
        ))}
      </div>

      {/* Intensity */}
      <div>
        <label className="input-label">Intensidade</label>
        <div className="flex gap-1">
          {(["light", "medium", "intense"] as const).map((level) => (
            <button
              key={level}
              onClick={() => updateEditProfile({ intensity: level })}
              className={`flex-1 py-1.5 text-[10px] rounded transition-colors ${
                profile.intensity === level
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {level === "light" ? "Leve" : level === "medium" ? "Média" : "Intensa"}
            </button>
          ))}
        </div>
      </div>

      {/* Motion */}
      <div>
        <label className="input-label">Motion</label>
        <div className="flex gap-1">
          {(["subtle", "normal", "intense"] as MotionLevel[]).map((level) => (
            <button
              key={level}
              onClick={() => updateEditProfile({ motion: level })}
              className={`flex-1 py-1.5 text-[10px] rounded transition-colors ${
                profile.motion === level
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {level === "subtle" ? "Sutil" : level === "normal" ? "Normal" : "Intenso"}
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div>
        <label className="input-label">Formato</label>
        <div className="flex gap-1">
          {(["9:16", "16:9", "1:1"] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => updateEditProfile({ format: fmt })}
              className={`flex-1 py-1.5 text-[10px] rounded transition-colors ${
                profile.format === fmt
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
