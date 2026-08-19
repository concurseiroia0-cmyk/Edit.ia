"use client";

import React, { useCallback, useState } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { LeftSidebar } from "../media/LeftSidebar";
import { Preview } from "../preview/Preview";
import { Timeline } from "../timeline/Timeline";
import { RightSidebar } from "../properties/RightSidebar";
import { TopBar } from "./TopBar";
import { CommandPanel } from "../chat/CommandPanel";
import { BRollPanel } from "../broll/BRollPanel";

export const Editor: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const rightPanelOpen = useProjectStore((s) => s.rightPanelOpen);
  const selectedElementId = useProjectStore((s) => s.selectedElementId);
  const [chatOpen, setChatOpen] = useState(false);
  const [brollOpen, setBrollOpen] = useState(false);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedElementId && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        useProjectStore.getState().removeElement(selectedElementId);
      }
      if (e.key === " " && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        useProjectStore.getState().togglePlay();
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
    },
    [selectedElementId]
  );

  if (!project) return null;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-editor-bg" tabIndex={0} onKeyDown={handleKeyDown}>
      <TopBar
        chatOpen={chatOpen}
        onToggleChat={() => { setChatOpen(!chatOpen); setBrollOpen(false); }}
        brollOpen={brollOpen}
        onToggleBRoll={() => { setBrollOpen(!brollOpen); setChatOpen(false); }}
      />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex-1 min-h-0 flex items-center justify-center bg-[#0a0a0a]">
            <Preview />
          </div>
          <div className="h-[240px] min-h-[200px] border-t border-editor-border bg-editor-timeline-bg">
            <Timeline />
          </div>
        </div>
        {rightPanelOpen && <RightSidebar />}
        {brollOpen && (
          <div className="w-72 flex-shrink-0">
            <BRollPanel />
          </div>
        )}
        {chatOpen && (
          <div className="w-72 flex-shrink-0">
            <CommandPanel />
          </div>
        )}
      </div>
    </div>
  );
};
