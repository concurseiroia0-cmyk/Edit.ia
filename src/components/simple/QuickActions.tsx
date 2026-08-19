"use client";

import React, { useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";

const ACTIONS = [
  { id: "improve", icon: "✨", label: "Melhorar", command: "Melhore o vídeo" },
  { id: "dynamic", icon: "⚡", label: "Dinâmico", command: "Deixe mais dinâmico" },
  { id: "professional", icon: "🎬", label: "Profissional", command: "Deixe mais profissional" },
  { id: "natural", icon: "🌿", label: "Natural", command: "Deixe mais natural" },
  { id: "subtitles", icon: "📝", label: "Legendas", command: "Adicione legendas" },
  { id: "broll", icon: "🎞️", label: "B-roll", command: "Adicione B-roll" },
  { id: "music", icon: "🎵", label: "Música", command: "Adicione música de fundo" },
  { id: "undo", icon: "↶", label: "Desfazer", command: "__undo__" },
];

export const QuickActions: React.FC = () => {
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);

  const handleAction = useCallback(
    (action: typeof ACTIONS[0]) => {
      if (action.command === "__undo__") {
        undo();
        return;
      }
      // Dispatch to CommandPanel - we'll use a global event
      window.dispatchEvent(
        new CustomEvent("quick-command", { detail: { command: action.command } })
      );
    },
    [undo]
  );

  return (
    <div className="px-2 py-2 flex gap-1 overflow-x-auto">
      {ACTIONS.map((action) => (
        <button
          key={action.id}
          onClick={() => handleAction(action)}
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-400 hover:text-zinc-200 transition-colors whitespace-nowrap flex-shrink-0"
          title={action.command}
        >
          <span className="text-sm">{action.icon}</span>
          <span>{action.label}</span>
        </button>
      ))}
      <button
        onClick={redo}
        className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-400 hover:text-zinc-200 transition-colors whitespace-nowrap flex-shrink-0"
        title="Refazer"
      >
        <span className="text-sm">↷</span>
        <span>Refazer</span>
      </button>
    </div>
  );
};
