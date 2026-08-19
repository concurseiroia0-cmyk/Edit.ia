"use client";

import React, { useState, useEffect } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { WelcomeScreen } from "@/components/welcome/WelcomeScreen";
import { CreateMode } from "@/components/creator/CreateMode";
import { SimpleEditor } from "@/components/simple/SimpleEditor";
import { registerFontInDOM } from "@/engine/types/fonts";

type AppMode = "welcome" | "create" | "editor";

export default function Home() {
  const initialized = useProjectStore((s) => s.initialized);
  const project = useProjectStore((s) => s.project);
  const [mode, setMode] = useState<AppMode>("welcome");

  // If project exists, go to editor
  useEffect(() => {
    if (initialized && project) {
      setMode("editor");
    }
  }, [initialized, project]);

  // Register custom fonts on load
  useEffect(() => {
    if (project?.fontLibrary?.customFonts) {
      project.fontLibrary.customFonts.forEach((f) => registerFontInDOM(f));
    }
  }, [project?.fontLibrary?.customFonts?.length]);

  // Welcome screen (no project)
  if (mode === "welcome" && !initialized) {
    return (
      <WelcomeScreen
        onChooseCreate={() => setMode("create")}
        onChooseEdit={() => setMode("editor")}
      />
    );
  }

  // Create mode
  if (mode === "create") {
    return (
      <div className="relative">
        <div className="fixed top-2 right-2 z-50">
          <button
            onClick={() => setMode("welcome")}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-colors"
          >
            ← Voltar
          </button>
        </div>
        <CreateMode />
      </div>
    );
  }

  // Editor mode (simple or need setup)
  if (!initialized || !project) {
    // Redirect to create mode to set up
    return (
      <div className="relative">
        <div className="fixed top-2 right-2 z-50">
          <button
            onClick={() => { useProjectStore.getState().setShowProjectSetup(true); setMode("welcome"); }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-colors"
          >
            ← Voltar
          </button>
        </div>
        <CreateMode />
      </div>
    );
  }

  // Main editor
  return (
    <div className="relative">
      {/* Floating back button */}
      <div className="fixed top-2 right-14 z-50">
        <button
          onClick={() => setMode("welcome")}
          className="px-2 py-1 rounded-lg text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Menu
        </button>
      </div>
      <SimpleEditor />
    </div>
  );
}
