"use client";

import React, { useCallback, useEffect, useRef, useMemo } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { useProjectStore } from "@/engine/store/projectStore";
import { ProjectComposition } from "../../remotion/compositions/ProjectComposition";
import { formatTime } from "@/engine/utils/time";
import { PROJECT_FORMATS } from "@/engine/types/project";

export const Preview: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const currentFrame = useProjectStore((s) => s.currentFrame);
  const isPlaying = useProjectStore((s) => s.isPlaying);
  const setCurrentFrame = useProjectStore((s) => s.setCurrentFrame);
  const play = useProjectStore((s) => s.play);
  const pause = useProjectStore((s) => s.pause);
  const playerRef = useRef<PlayerRef>(null);

  // Sync store → player
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    if (isPlaying) {
      player.play();
    } else {
      player.pause();
    }
  }, [isPlaying]);

  // Sync store frame → player
  useEffect(() => {
    const player = playerRef.current;
    if (!player || isPlaying) return;
    // Only seek when paused to avoid feedback loop
    player.seekTo(currentFrame);
  }, [currentFrame, isPlaying]);

  // Sync player → store
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const handleFrame = (e: { detail: { frame: number } }) => {
      setCurrentFrame(e.detail.frame);
    };
    const handlePlay = () => play();
    const handlePause = () => pause();
    const handleEnded = () => {
      pause();
      setCurrentFrame(0);
    };

    player.addEventListener("frameupdate", handleFrame as any);
    player.addEventListener("play", handlePlay as any);
    player.addEventListener("pause", handlePause as any);
    player.addEventListener("ended", handleEnded as any);

    return () => {
      player.removeEventListener("frameupdate", handleFrame as any);
      player.removeEventListener("play", handlePlay as any);
      player.removeEventListener("pause", handlePause as any);
      player.removeEventListener("ended", handleEnded as any);
    };
  }, [setCurrentFrame, play, pause]);

  const handlePlayPause = useCallback(() => {
    useProjectStore.getState().togglePlay();
  }, []);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const frame = parseInt(e.target.value, 10);
      setCurrentFrame(frame);
      const player = playerRef.current;
      if (player) {
        player.seekTo(frame);
      }
    },
    [setCurrentFrame]
  );

  if (!project) return null;

  const formatConfig = PROJECT_FORMATS[project.format];
  const [w, h] = project.format.split("x").map(Number);

  // Calculate preview display size to fit in the container
  // We'll use a max width/height that fits in the preview area
  const maxPreviewWidth = 600;
  const maxPreviewHeight = 400;
  const aspectRatio = w / h;
  let previewWidth: number;
  let previewHeight: number;

  if (aspectRatio > maxPreviewWidth / maxPreviewHeight) {
    previewWidth = maxPreviewWidth;
    previewHeight = maxPreviewWidth / aspectRatio;
  } else {
    previewHeight = maxPreviewHeight;
    previewWidth = maxPreviewHeight * aspectRatio;
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      {/* Player container */}
      <div
        className="rounded-lg overflow-hidden shadow-2xl border border-zinc-800"
        style={{ width: previewWidth, height: previewHeight }}
      >
        <Player
          ref={playerRef}
          component={ProjectComposition}
          compositionWidth={w}
          compositionHeight={h}
          durationInFrames={project.totalDurationInFrames}
          fps={project.fps}
          style={{
            width: "100%",
            height: "100%",
          }}
          controls={false}
          autoPlay={false}
          loop={false}
          clickToPlay={false}
          inputProps={{ project }}
        />
      </div>

      {/* Controls */}
      <div
        className="flex items-center gap-3 bg-editor-surface rounded-xl px-4 py-2 border border-editor-border"
        style={{ width: Math.min(previewWidth + 100, 600) }}
      >
        {/* Play/Pause */}
        <button
          onClick={handlePlayPause}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-colors text-sm"
        >
          {isPlaying ? "⏸" : "▶"}
        </button>

        {/* Time display */}
        <span className="text-xs font-mono text-zinc-400 w-20 text-center">
          {formatTime(currentFrame, project.fps)} /{" "}
          {formatTime(project.totalDurationInFrames, project.fps)}
        </span>

        {/* Seek bar */}
        <input
          type="range"
          min={0}
          max={project.totalDurationInFrames}
          value={currentFrame}
          onChange={handleSeek}
          className="flex-1 h-1 appearance-none bg-zinc-700 rounded-full cursor-pointer accent-blue-500"
        />

        {/* Go to start */}
        <button
          onClick={() => {
            setCurrentFrame(0);
            playerRef.current?.seekTo(0);
          }}
          className="btn-icon text-xs"
          title="Voltar ao início"
        >
          ⏮
        </button>
      </div>
    </div>
  );
};
