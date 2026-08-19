"use client";

import React, { useState } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { PROJECT_FORMATS } from "@/engine/types/project";
import { RenderButton } from "../ui/RenderButton";

export const TopBar: React.FC<{
  chatOpen: boolean;
  onToggleChat: () => void;
  brollOpen: boolean;
  onToggleBRoll: () => void;
}> = ({ chatOpen, onToggleChat, brollOpen, onToggleBRoll }) => {
  const project = useProjectStore((s) => s.project);
  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setShowProjectSetup = useProjectStore((s) => s.setShowProjectSetup);
  const rightPanelOpen = useProjectStore((s) => s.rightPanelOpen);
  const [editingName, setEditingName] = useState(false);

  if (!project) return null;

  const formatConfig = PROJECT_FORMATS[project.format];

  return (
    <div className="h-12 flex items-center justify-between px-4 bg-editor-surface border-b border-editor-border flex-shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-lg">🎬</span>
        {editingName ? (
          <input
            type="text"
            value={project.name}
            onChange={(e) => setProjectName(e.target.value)}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
            className="input-field text-sm py-1 px-2"
            autoFocus
          />
        ) : (
          <button onClick={() => setEditingName(true)} className="text-sm font-medium text-white hover:text-blue-400 transition-colors">
            {project.name}
          </button>
        )}
        <span className="text-xs text-zinc-500">{formatConfig.width}×{formatConfig.height} · {project.fps}fps</span>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => setShowProjectSetup(true)} className="btn-secondary text-xs py-1.5 px-3">
          Novo Projeto
        </button>
      </div>

      <div className="flex items-center gap-2">
        <RenderButton />

        <button
          onClick={onToggleBRoll}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            brollOpen
              ? "bg-purple-600/20 text-purple-400 border border-purple-600/30"
              : "bg-zinc-700 hover:bg-zinc-600 text-zinc-300"
          }`}
          title="B-roll automático"
        >
          <span>✨</span>
          <span className="hidden sm:inline">B-Roll</span>
        </button>

        <button
          onClick={onToggleChat}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            chatOpen
              ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
              : "bg-zinc-700 hover:bg-zinc-600 text-zinc-300"
          }`}
          title="Assistente de comandos"
        >
          <span>💬</span>
          <span className="hidden sm:inline">Assistente</span>
        </button>

        <button
          onClick={() => useProjectStore.setState({ rightPanelOpen: !rightPanelOpen })}
          className="btn-icon text-sm"
          title="Toggle propriedades"
        >
          {rightPanelOpen ? "◧" : "◨"}
        </button>
      </div>
    </div>
  );
};
