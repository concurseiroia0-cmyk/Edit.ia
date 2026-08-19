"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { TimelineElement, DEFAULT_FPS } from "@/engine/types/project";
import { formatTime } from "@/engine/utils/time";

const PIXELS_PER_FRAME_BASE = 4;
const TRACK_HEIGHT = 48;
const RULER_HEIGHT = 32;
const MIN_ELEMENT_FRAMES = 5;

const TRACK_COLORS: Record<string, string> = {
  video: "bg-blue-600",
  image: "bg-emerald-600",
  text: "bg-purple-600",
  audio: "bg-amber-600",
  shape: "bg-rose-600",
};

const TRACK_COLORS_SELECTED: Record<string, string> = {
  video: "bg-blue-500",
  image: "bg-emerald-500",
  text: "bg-purple-500",
  audio: "bg-amber-500",
  shape: "bg-rose-500",
};

export const Timeline: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const currentFrame = useProjectStore((s) => s.currentFrame);
  const selectedElementId = useProjectStore((s) => s.selectedElementId);
  const zoomLevel = useProjectStore((s) => s.zoomLevel);
  const setCurrentFrame = useProjectStore((s) => s.setCurrentFrame);
  const selectElement = useProjectStore((s) => s.selectElement);
  const moveElement = useProjectStore((s) => s.moveElement);
  const updateElement = useProjectStore((s) => s.updateElement);
  const setZoomLevel = useProjectStore((s) => s.setZoomLevel);

  const timelineRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{ elementId: string; startX: number; startFrame: number } | null>(null);
  const [resizing, setResizing] = useState<{ elementId: string; side: "left" | "right"; startX: number; startFrame: number; startDuration: number } | null>(null);

  const pxf = PIXELS_PER_FRAME_BASE * zoomLevel;
  const totalWidth = project ? project.totalDurationInFrames * pxf : 0;

  const handleRulerClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const scrollLeft = e.currentTarget.scrollLeft;
    const frame = Math.max(0, Math.round((x + scrollLeft) / pxf));
    setCurrentFrame(frame);
  }, [pxf, setCurrentFrame]);

  const handleElementMouseDown = useCallback((e: React.MouseEvent, element: TimelineElement) => {
    e.stopPropagation();
    selectElement(element.id);
    setDragging({ elementId: element.id, startX: e.clientX, startFrame: element.startFrame });
  }, [selectElement]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent, element: TimelineElement, side: "left" | "right") => {
    e.stopPropagation();
    selectElement(element.id);
    setResizing({ elementId: element.id, side, startX: e.clientX, startFrame: element.startFrame, startDuration: element.durationInFrames });
  }, [selectElement]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragging) {
        const dx = e.clientX - dragging.startX;
        const frameDelta = Math.round(dx / pxf);
        moveElement(dragging.elementId, dragging.startFrame + frameDelta);
      }
      if (resizing) {
        const dx = e.clientX - resizing.startX;
        const frameDelta = Math.round(dx / pxf);
        if (resizing.side === "right") {
          updateElement(resizing.elementId, { durationInFrames: Math.max(MIN_ELEMENT_FRAMES, resizing.startDuration + frameDelta) } as Partial<TimelineElement>);
        } else {
          updateElement(resizing.elementId, { startFrame: Math.max(0, resizing.startFrame + frameDelta), durationInFrames: Math.max(MIN_ELEMENT_FRAMES, resizing.startDuration - frameDelta) } as Partial<TimelineElement>);
        }
      }
    };
    const handleMouseUp = () => { setDragging(null); setResizing(null); };
    if (dragging || resizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }
    return () => { document.removeEventListener("mousemove", handleMouseMove); document.removeEventListener("mouseup", handleMouseUp); };
  }, [dragging, resizing, pxf, moveElement, updateElement]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoomLevel(zoomLevel + (e.deltaY > 0 ? -0.1 : 0.1)); }
  }, [zoomLevel, setZoomLevel]);

  if (!project) return null;

  const tracks = project.tracks;

  const rulerMarks = [];
  const markInterval = Math.max(1, Math.round(30 / pxf));
  for (let f = 0; f <= project.totalDurationInFrames; f += markInterval * project.fps) rulerMarks.push(f);

  const subMarkInterval = Math.max(1, Math.round(project.fps / 2));
  const subMarks = [];
  for (let f = 0; f <= project.totalDurationInFrames; f += subMarkInterval) {
    if (f % (markInterval * project.fps) !== 0) subMarks.push(f);
  }

  return (
    <div className="flex flex-col h-full" onWheel={handleWheel}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1 border-b border-editor-border">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-300">Timeline</span>
          <span className="text-[10px] text-zinc-500">{project.fps}fps · {formatTime(project.totalDurationInFrames, project.fps)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500">Zoom:</span>
          <input type="range" min={0.25} max={4} step={0.1} value={zoomLevel} onChange={(e) => setZoomLevel(parseFloat(e.target.value))} className="w-20 h-1 appearance-none bg-zinc-700 rounded-full cursor-pointer accent-blue-500" />
          <span className="text-[10px] text-zinc-500 w-8">{Math.round(zoomLevel * 100)}%</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Track labels */}
        <div className="w-28 flex-shrink-0 border-r border-editor-border" style={{ marginTop: RULER_HEIGHT }}>
          {tracks.map((track) => (
            <div key={track.id} className="flex items-center px-2 border-b border-editor-border" style={{ height: TRACK_HEIGHT }}>
              <span className="text-[10px] text-zinc-400 truncate">{track.name}</span>
            </div>
          ))}
        </div>

        {/* Scrollable area */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden" ref={timelineRef}>
          <div style={{ width: totalWidth, position: "relative" }}>
            {/* Ruler */}
            <div className="sticky top-0 bg-editor-timeline-ruler border-b border-editor-border cursor-pointer" style={{ height: RULER_HEIGHT, width: totalWidth }} onClick={handleRulerClick}>
              {rulerMarks.map((f) => (
                <div key={`mark-${f}`} className="absolute top-0 h-full flex flex-col items-center" style={{ left: f * pxf }}>
                  <div className="w-px h-4 bg-zinc-600" />
                  <span className="text-[9px] text-zinc-500 mt-0.5">{formatTime(f, project.fps).slice(0, 5)}</span>
                </div>
              ))}
              {subMarks.map((f) => (
                <div key={`sub-${f}`} className="absolute top-0 h-full" style={{ left: f * pxf }}>
                  <div className="w-px h-2 bg-zinc-700" />
                </div>
              ))}
            </div>

            {/* Tracks */}
            <div>
              {tracks.map((track) => {
                const elements = project.elements.filter((el) => el.type === track.type);
                return (
                  <div key={track.id} className="relative border-b border-editor-border hover:bg-editor-timeline-track-hover" style={{ height: TRACK_HEIGHT, width: totalWidth }}>
                    {elements.map((element) => {
                      const left = element.startFrame * pxf;
                      const width = element.durationInFrames * pxf;
                      const isSelected = selectedElementId === element.id;
                      const colorClass = isSelected ? TRACK_COLORS_SELECTED[element.type] : TRACK_COLORS[element.type];
                      const anim = element.animation;
                      const hasEntrance = anim?.entrance?.preset !== "none";
                      const hasExit = anim?.exit?.preset !== "none";

                      return (
                        <div
                          key={element.id}
                          className={`timeline-element ${colorClass} ${isSelected ? "selected" : ""} ${dragging?.elementId === element.id ? "dragging" : ""}`}
                          style={{ left, width: Math.max(24, width) }}
                          onMouseDown={(e) => handleElementMouseDown(e, element)}
                          onDoubleClick={(e) => { e.stopPropagation(); selectElement(element.id); }}
                        >
                          <div className="resize-handle resize-handle-left" onMouseDown={(e) => handleResizeMouseDown(e, element, "left")} />

                          {/* Entrance marker */}
                          {hasEntrance && (
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-yellow-400/60 rounded-l" />
                          )}

                          <span className="text-[11px] px-2 truncate pointer-events-none">
                            {element.type === "text" ? (element as any).content?.slice(0, 30) : element.name}
                          </span>

                          {/* Exit marker */}
                          {hasExit && (
                            <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-orange-400/60 rounded-r" />
                          )}

                          <div className="resize-handle resize-handle-right" onMouseDown={(e) => handleResizeMouseDown(e, element, "right")} />
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Playhead */}
            <div className="absolute top-0 z-20 pointer-events-none" style={{ left: currentFrame * pxf, height: "100%" }}>
              <div className="w-3 h-3 -ml-1.5 bg-red-500 rounded-full" style={{ marginTop: 4 }} />
              <div className="w-px bg-red-500 ml-[5px]" style={{ height: "calc(100% - 16px)" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
