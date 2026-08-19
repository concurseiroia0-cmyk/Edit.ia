"use client";

import React, { useState } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  ProjectFormat,
  PROJECT_FORMATS,
} from "@/engine/types/project";

const FORMAT_OPTIONS: { format: ProjectFormat; icon: string }[] = [
  { format: "1080x1920", icon: "📱" },
  { format: "1920x1080", icon: "🖥️" },
  { format: "1080x1080", icon: "⬛" },
];

export const ProjectSetup: React.FC = () => {
  const createProject = useProjectStore((s) => s.createProject);
  const [name, setName] = useState("Meu Vídeo");
  const [selectedFormat, setSelectedFormat] = useState<ProjectFormat>("1080x1920");

  const handleCreate = () => {
    if (name.trim()) {
      createProject(name.trim(), selectedFormat);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-editor-bg p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🎬</div>
          <h1 className="text-2xl font-bold text-white mb-1">
            Freebuff Editor
          </h1>
          <p className="text-zinc-400 text-sm">
            Editor de vídeo local — crie seu projeto para começar
          </p>
        </div>

        {/* Setup card */}
        <div className="bg-editor-surface border border-editor-border rounded-xl p-6 shadow-2xl">
          {/* Project name */}
          <div className="mb-6">
            <label className="input-label">Nome do projeto</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field w-full"
              placeholder="Meu Vídeo"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
          </div>

          {/* Format selection */}
          <div className="mb-6">
            <label className="input-label">Formato</label>
            <div className="grid grid-cols-3 gap-3">
              {FORMAT_OPTIONS.map(({ format, icon }) => {
                const config = PROJECT_FORMATS[format];
                const isSelected = selectedFormat === format;
                return (
                  <button
                    key={format}
                    onClick={() => setSelectedFormat(format)}
                    className={`
                      flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
                      ${
                        isSelected
                          ? "border-blue-500 bg-blue-500/10 text-white"
                          : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-500"
                      }
                    `}
                  >
                    <span className="text-2xl">{icon}</span>
                    <div className="text-center">
                      <div className="text-xs font-semibold">
                        {config.width}x{config.height}
                      </div>
                      <div className="text-[10px] opacity-70">
                        {config.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Create button */}
          <button
            onClick={handleCreate}
            className="btn-primary w-full py-3 text-base"
            disabled={!name.trim()}
          >
            Criar Projeto
          </button>
        </div>
      </div>
    </div>
  );
};
