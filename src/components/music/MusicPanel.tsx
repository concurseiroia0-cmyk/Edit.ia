"use client";

import React, { useRef, useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  ALLOWED_MUSIC_EXTENSIONS,
  isValidMusicFile,
  readMusicFile,
  getAudioDuration,
  MusicTrack,
  MUSIC_CATEGORY_LABELS,
  MusicCategory,
} from "@/engine/types/music";

export const MusicPanel: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const updateMusicConfig = useProjectStore((s) => s.updateMusicConfig);
  const addMusicTrack = useProjectStore((s) => s.addMusicTrack);
  const removeMusicTrack = useProjectStore((s) => s.removeMusicTrack);
  const selectMusicTrack = useProjectStore((s) => s.selectMusicTrack);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!project) return null;

  const config = project.musicConfig;
  const tracks = project.musicLibrary.tracks;

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!isValidMusicFile(file.name)) {
        alert(`Formato não suportado. Use: ${ALLOWED_MUSIC_EXTENSIONS.join(", ")}`);
        return;
      }

      const dataUrl = await readMusicFile(file);
      const duration = await getAudioDuration(dataUrl);
      const name = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");

      const track: MusicTrack = {
        id: `music-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        fileName: file.name,
        fileData: dataUrl,
        duration,
        category: "ambient",
        bpm: null,
        tags: [],
        volume: 0.2,
        addedAt: new Date().toISOString(),
      };

      addMusicTrack(track);
      e.target.value = "";
    },
    [addMusicTrack]
  );

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-zinc-200">Música de Fundo</h3>

      {/* Mode */}
      <div>
        <label className="input-label">Modo</label>
        <div className="flex gap-1">
          {(["none", "manual", "automatic"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => updateMusicConfig({ mode })}
              className={`flex-1 py-1.5 text-[10px] rounded transition-colors ${
                config.mode === mode
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {mode === "none" ? "Sem música" : mode === "manual" ? "Manual" : "Auto"}
            </button>
          ))}
        </div>
      </div>

      {config.mode !== "none" && (
        <>
          {/* Volume */}
          <div>
            <label className="input-label">Volume: {Math.round(config.volume * 100)}%</label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={config.volume}
              onChange={(e) => updateMusicConfig({ volume: parseFloat(e.target.value) })}
              className="w-full accent-blue-500"
            />
          </div>

          {/* Fade */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="input-label">Fade In (s)</label>
              <input
                type="number"
                value={config.fadeIn}
                onChange={(e) => updateMusicConfig({ fadeIn: parseFloat(e.target.value) || 0 })}
                className="input-field w-full text-xs py-1"
                min={0}
                max={10}
                step={0.5}
              />
            </div>
            <div>
              <label className="input-label">Fade Out (s)</label>
              <input
                type="number"
                value={config.fadeOut}
                onChange={(e) => updateMusicConfig({ fadeOut: parseFloat(e.target.value) || 0 })}
                className="input-field w-full text-xs py-1"
                min={0}
                max={10}
                step={0.5}
              />
            </div>
          </div>

          {/* Ducking */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.autoDucking}
                onChange={(e) => updateMusicConfig({ autoDucking: e.target.checked })}
                className="accent-blue-500"
              />
              <span className="text-xs text-zinc-400">Auto Ducking (reduzir com voz)</span>
            </label>
            {config.autoDucking && (
              <div className="mt-2">
                <label className="input-label">
                  Redução: {Math.round(config.duckingAmount * 100)}%
                </label>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={config.duckingAmount}
                  onChange={(e) =>
                    updateMusicConfig({ duckingAmount: parseFloat(e.target.value) })
                  }
                  className="w-full accent-blue-500"
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Upload */}
      <div>
        <label className="input-label">Biblioteca</label>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary w-full text-xs py-2 mb-2"
        >
          + Adicionar música
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_MUSIC_EXTENSIONS.join(",")}
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="space-y-1 max-h-[200px] overflow-y-auto">
          {tracks.map((track) => (
            <div
              key={track.id}
              className={`flex items-center justify-between px-2 py-1.5 rounded text-xs ${
                config.trackId === track.id
                  ? "bg-blue-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-800"
              }`}
            >
              <button
                onClick={() => selectMusicTrack(track.id)}
                className="flex-1 text-left truncate"
              >
                🎵 {track.name}
                <span className="text-[9px] opacity-60 ml-1">
                  {Math.round(track.duration)}s
                </span>
              </button>
              <button
                onClick={() => removeMusicTrack(track.id)}
                className="text-zinc-600 hover:text-red-400 text-[10px] ml-2"
              >
                ✕
              </button>
            </div>
          ))}
          {tracks.length === 0 && (
            <div className="text-[10px] text-zinc-600 text-center py-4">
              Nenhuma música na biblioteca
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
