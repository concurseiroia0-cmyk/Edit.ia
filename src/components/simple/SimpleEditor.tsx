"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { Preview } from "../preview/Preview";
import { CommandPanel } from "../chat/CommandPanel";
import { BRollPanel } from "../broll/BRollPanel";
import { EditStylePanel } from "../editStyle/EditStylePanel";
import { SubtitlePanel } from "../subtitles/SubtitlePanel";
import { FontManager } from "../fonts/FontManager";
import { MusicPanel } from "../music/MusicPanel";
import { RightSidebar } from "../properties/RightSidebar";
import { Timeline } from "../timeline/Timeline";
import { RenderButton } from "../ui/RenderButton";
import { SceneCards } from "./SceneCards";
import { QuickActions } from "./QuickActions";
import { ReviewPanel } from "./ReviewPanel";
import { DEFAULT_FPS } from "@/engine/types/project";

type SidePanel = "none" | "assistant" | "broll" | "style" | "subtitles" | "fonts" | "music" | "properties" | "review" | "advanced";

export const SimpleEditor: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const selectedElementId = useProjectStore((s) => s.selectedElementId);
  const [sidePanel, setSidePanel] = useState<SidePanel>("assistant");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === " " && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        useProjectStore.getState().togglePlay();
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedElementId && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        useProjectStore.getState().removeElement(selectedElementId);
      }
      if (e.key === "d" && (e.ctrlKey || e.metaKey) && selectedElementId) {
        e.preventDefault();
        useProjectStore.getState().duplicateElement(selectedElementId);
      }
      if (e.key === "z" && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        useProjectStore.getState().undo();
      }
      if (e.key === "z" && (e.ctrlKey || e.metaKey) && e.shiftKey) {
        e.preventDefault();
        useProjectStore.getState().redo();
      }
      if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        // Save is automatic via Zustand persist
      }
    },
    [selectedElementId]
  );

  if (!project) return null;

  return (
    <div
      className="h-screen w-screen flex flex-col bg-editor-bg overflow-hidden"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* ─── Top Bar (minimal) ──────────────────────────── */}
      <div className="h-12 flex items-center justify-between px-4 bg-editor-surface border-b border-editor-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-lg">🎬</span>
          <span className="text-sm font-medium text-white truncate max-w-[200px]">
            {project.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <RenderButton />
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-2 py-1 text-[10px] rounded transition-colors ${
              showAdvanced
                ? "bg-zinc-600 text-white"
                : "bg-zinc-800 text-zinc-500 hover:text-zinc-300"
            }`}
            title="Configurações avançadas"
          >
            ⚙️
          </button>
        </div>
      </div>

      {/* ─── Main Area ──────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Preview + Timeline */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Preview (main element) */}
          <div className="flex-1 min-h-0 flex items-center justify-center bg-[#0a0a0a] relative">
            <Preview />
          </div>

          {/* Scene Cards (when no advanced view) */}
          {!showAdvanced && (
            <div className="border-t border-editor-border">
              <SceneCards />
            </div>
          )}

          {/* Simplified Timeline */}
          <div className="h-[180px] min-h-[140px] border-t border-editor-border bg-editor-timeline-bg">
            <Timeline />
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="w-[320px] flex-shrink-0 border-l border-editor-border bg-editor-surface flex flex-col overflow-hidden">
          {/* Panel Tabs */}
          <div className="flex border-b border-editor-border overflow-x-auto flex-shrink-0">
            {[
              { id: "assistant" as SidePanel, icon: "💬", label: "Assistente" },
              { id: "review" as SidePanel, icon: "✨", label: "Revisar" },
              { id: "style" as SidePanel, icon: "🎨", label: "Estilo" },
              { id: "broll" as SidePanel, icon: "🎞️", label: "B-Roll" },
              { id: "subtitles" as SidePanel, icon: "💬", label: "Legendas" },
              { id: "music" as SidePanel, icon: "🎵", label: "Música" },
              { id: "fonts" as SidePanel, icon: "🔤", label: "Fontes" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSidePanel(sidePanel === tab.id ? "none" : tab.id)}
                className={`flex items-center gap-1 px-3 py-2 text-[10px] whitespace-nowrap transition-colors border-b-2 ${
                  sidePanel === tab.id
                    ? "text-blue-400 border-blue-500"
                    : "text-zinc-500 border-transparent hover:text-zinc-300"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto">
            {sidePanel === "assistant" && <CommandPanel embedded />}
            {sidePanel === "review" && <ReviewPanel />}
            {sidePanel === "style" && (
              <div className="p-3"><EditStylePanel /></div>
            )}
            {sidePanel === "broll" && <BRollPanel />}
            {sidePanel === "subtitles" && (
              <div className="p-3"><SubtitlePanel /></div>
            )}
            {sidePanel === "music" && (
              <div className="p-3"><MusicPanel /></div>
            )}
            {sidePanel === "fonts" && (
              <div className="p-3"><FontManager /></div>
            )}
          </div>

          {/* Quick Actions (always visible at bottom) */}
          <div className="border-t border-editor-border flex-shrink-0">
            <QuickActions />
          </div>
        </div>

        {/* Advanced Panel (hidden by default) */}
        {showAdvanced && (
          <div className="w-[300px] flex-shrink-0 border-l border-editor-border">
            <RightSidebar />
          </div>
        )}
      </div>
    </div>
  );
};
