"use client";

import React, { useMemo } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { DEFAULT_FPS } from "@/engine/types/project";

export const SceneCards: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const currentFrame = useProjectStore((s) => s.currentFrame);
  const setCurrentFrame = useProjectStore((s) => s.setCurrentFrame);

  // Group elements into logical "scenes" based on time clusters
  const scenes = useMemo(() => {
    if (!project) return [];

    const fps = project.fps || DEFAULT_FPS;
    const totalDuration = project.totalDurationInFrames;
    const sceneDuration = fps * 4; // 4-second scenes
    const sceneCount = Math.ceil(totalDuration / sceneDuration);

    return Array.from({ length: Math.min(sceneCount, 15) }, (_, i) => {
      const startFrame = i * sceneDuration;
      const endFrame = Math.min(startFrame + sceneDuration, totalDuration);
      const elementsInScene = project.elements.filter(
        (el) => el.startFrame < endFrame && el.startFrame + el.durationInFrames > startFrame
      );

      const textElements = elementsInScene.filter((e) => e.type === "text");
      const imageElements = elementsInScene.filter((e) => e.type === "image");
      const hasVideo = elementsInScene.some((e) => e.type === "video");

      // Determine scene type
      let sceneType = "empty";
      let label = `Cena ${i + 1}`;
      let subtitle = "";

      if (textElements.length > 0) {
        const mainText = (textElements[0] as any).content || "Texto";
        label = mainText.slice(0, 20);
        sceneType = "text";
      }
      if (imageElements.length > 0) {
        sceneType = "image";
        subtitle = "Imagem";
      }
      if (hasVideo) {
        sceneType = "video";
        subtitle = "Vídeo";
      }
      if (elementsInScene.length === 0) {
        sceneType = "empty";
        label = `Cena ${i + 1}`;
        subtitle = "Vazia";
      }

      // Color based on type
      const colors: Record<string, string> = {
        text: "bg-blue-900/30 border-blue-800/50",
        image: "bg-green-900/30 border-green-800/50",
        video: "bg-purple-900/30 border-purple-800/50",
        empty: "bg-zinc-900/30 border-zinc-800/50",
      };

      const startSec = (startFrame / fps).toFixed(1);
      const endSec = (endFrame / fps).toFixed(1);
      const isActive = currentFrame >= startFrame && currentFrame < endFrame;

      return {
        id: `scene-${i}`,
        index: i,
        startFrame,
        endFrame,
        label,
        subtitle,
        sceneType,
        colorClass: colors[sceneType] || colors.empty,
        duration: `${startSec}s–${endSec}s`,
        isActive,
        elementCount: elementsInScene.length,
      };
    });
  }, [project, currentFrame]);

  if (!project || scenes.length === 0) return null;

  return (
    <div className="px-3 py-2 bg-editor-surface">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] font-semibold text-zinc-400">Cenas</span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            onClick={() => setCurrentFrame(scene.startFrame)}
            className={`flex-shrink-0 w-[100px] p-2 rounded-lg border transition-all text-left ${
              scene.isActive
                ? `${scene.colorClass} ring-1 ring-blue-500/50`
                : scene.colorClass
            }`}
          >
            <div className="text-[10px] font-medium text-zinc-200 truncate">
              {scene.label}
            </div>
            <div className="text-[9px] text-zinc-500 mt-0.5">
              {scene.duration}
            </div>
            <div className="text-[9px] text-zinc-600">
              {scene.elementCount > 0 ? `${scene.elementCount} el${scene.elementCount > 1 ? "s" : ""}` : "—"}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
