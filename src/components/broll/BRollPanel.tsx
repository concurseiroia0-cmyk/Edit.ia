"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  getBRollState,
  subscribeBRoll,
  runBRollPipeline,
  insertBRollToTimeline,
  approveSuggestion,
  rejectSuggestion,
  approveAll,
  setBRollSettings,
  resetBRollState,
  selectAssetForSuggestion,
} from "@/engine/broll/engine";
import { BRollState, BRollSuggestion, BRollIntensity, defaultBRollState } from "@/engine/broll/types";

export const BRollPanel: React.FC = () => {
  const [state, setState] = useState<BRollState>(defaultBRollState());
  const project = useProjectStore((s) => s.project);

  useEffect(() => {
    return subscribeBRoll(setState);
  }, []);

  const handleAutoBRoll = useCallback(async () => {
    if (!project) return;

    // Use demo transcript for testing
    // In real usage, this would come from actual video transcription
    const demoTranscript = [
      { text: "Hoje vamos falar sobre produtividade e como dormir pouco prejudica seus resultados.", start: 0, end: 4 },
      { text: "Quando você não dorme bem, seu cérebro não consegue processar informações corretamente.", start: 4, end: 8 },
      { text: "Isso afeta diretamente sua capacidade de trabalhar e focar nas tarefas importantes.", start: 8, end: 12 },
      { text: "Além disso, a falta de sono causa cansaço constante e falta de motivação.", start: 12, end: 16 },
      { text: "A solução é criar uma rotina de sono consistente e respeitar o descanso do corpo.", start: 16, end: 20 },
    ];

    await runBRollPipeline(
      demoTranscript,
      project.format,
      project.totalDurationInFrames,
      useProjectStore.getState()
    );
  }, [project]);

  const handleInsert = useCallback(() => {
    const approved = state.suggestions.filter(
      (s) => s.placement?.status === "approved"
    );
    if (approved.length === 0) {
      approveAll();
    }
    const store = useProjectStore.getState();
    insertBRollToTimeline(state.suggestions, store);
  }, [state.suggestions]);

  return (
    <div className="flex flex-col h-full bg-editor-surface border-l border-editor-border">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <div className="flex items-center gap-2">
          <span className="text-sm">✨</span>
          <span className="text-xs font-semibold text-zinc-300">B-Roll</span>
        </div>
      </div>

      {/* Settings */}
      <div className="p-3 border-b border-editor-border space-y-2">
        <label className="input-label">Intensidade</label>
        <div className="flex gap-1">
          {(["none", "light", "medium", "intense"] as BRollIntensity[]).map((level) => (
            <button
              key={level}
              onClick={() => setBRollSettings({ intensity: level })}
              className={`flex-1 py-1.5 text-[10px] rounded transition-colors ${
                state.settings.intensity === level
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {level === "none" ? "Off" : level === "light" ? "Leve" : level === "medium" ? "Médio" : "Intenso"}
            </button>
          ))}
        </div>

        <label className="input-label">Fonte</label>
        <div className="flex gap-1">
          {(["internet", "local", "ai"] as const).map((src) => (
            <button
              key={src}
              onClick={() => src !== "ai" && setBRollSettings({ source: src })}
              className={`flex-1 py-1.5 text-[10px] rounded transition-colors ${
                state.settings.source === src
                  ? "bg-blue-600 text-white"
                  : src === "ai"
                  ? "bg-zinc-900 text-zinc-600 cursor-not-allowed"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
              disabled={src === "ai"}
            >
              {src === "internet" ? "🌐 Web" : src === "local" ? "📁 Local" : "🤖 IA"}
            </button>
          ))}
        </div>

        <label className="input-label">Animação padrão</label>
        <select
          value={state.settings.defaultAnimation}
          onChange={(e) => setBRollSettings({ defaultAnimation: e.target.value as any })}
          className="input-field w-full text-xs py-1"
        >
          <option value="fade">Fade</option>
          <option value="zoom">Zoom Lento</option>
          <option value="pan">Pan</option>
          <option value="kenBurns">Ken Burns</option>
        </select>
      </div>

      {/* Progress */}
      {(state.isAnalyzing || state.isSearching || state.isInserting) && (
        <div className="p-3 border-b border-editor-border">
          <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
            <span>{state.progressMessage}</span>
            <span>{state.progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${state.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {state.error && (
        <div className="p-3 border-b border-editor-border">
          <div className="text-[10px] text-red-400">{state.error}</div>
        </div>
      )}

      {/* Suggestions */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {state.suggestions.length === 0 && !state.isAnalyzing && (
          <div className="text-center text-zinc-600 text-xs py-8">
            <div className="text-2xl mb-2">🎬</div>
            <p className="mb-2">B-roll automático</p>
            <p className="text-[10px] mb-4">
              Analisa o conteúdo e insere imagens/vídeos relacionados.
            </p>
            <p className="text-[10px] text-zinc-700">
              Adicione um vídeo na timeline e clique em "Analisar".
            </p>
          </div>
        )}

        {state.suggestions.map((sug) => (
          <SuggestionCard
            key={sug.id}
            suggestion={sug}
            onApprove={() => approveSuggestion(sug.id)}
            onReject={() => rejectSuggestion(sug.id)}
            onSelectAsset={(assetId) => selectAssetForSuggestion(sug.id, assetId)}
          />
        ))}
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-editor-border space-y-2">
        <button
          onClick={handleAutoBRoll}
          disabled={state.isAnalyzing || state.isSearching || !project}
          className="btn-primary w-full text-xs disabled:opacity-50"
        >
          {state.isAnalyzing || state.isSearching
            ? "Analisando..."
            : "✨ Analisar e buscar B-roll"}
        </button>

        {state.suggestions.length > 0 && (
          <>
            <button
              onClick={() => { approveAll(); }}
              className="btn-secondary w-full text-xs"
            >
              Aprovar todas ({state.suggestions.length})
            </button>
            <button
              onClick={handleInsert}
              className="btn-primary w-full text-xs"
            >
              Inserir na Timeline
            </button>
          </>
        )}

        {state.suggestions.length > 0 && (
          <button
            onClick={resetBRollState}
            className="w-full text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Limpar sugestões
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Suggestion Card ─────────────────────────────────────────────────
const SuggestionCard: React.FC<{
  suggestion: BRollSuggestion;
  onApprove: () => void;
  onReject: () => void;
  onSelectAsset: (assetId: string) => void;
}> = ({ suggestion, onApprove, onReject, onSelectAsset }) => {
  const status = suggestion.placement?.status || "suggested";
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-lg border p-2 transition-colors ${
        status === "approved"
          ? "border-green-600/50 bg-green-900/10"
          : status === "rejected"
          ? "border-red-600/30 bg-red-900/5 opacity-60"
          : "border-zinc-700 bg-zinc-800/50"
      }`}
    >
      {/* Topic info */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-zinc-500">
            {suggestion.startTime.toFixed(1)}s – {suggestion.endTime.toFixed(1)}s
          </div>
          <div className="text-[10px] text-zinc-300 truncate">
            "{suggestion.topicText.slice(0, 60)}..."
          </div>
        </div>
        <div className="flex gap-1 ml-2">
          <button
            onClick={onApprove}
            className={`text-xs px-2 py-0.5 rounded ${
              status === "approved"
                ? "bg-green-600 text-white"
                : "bg-zinc-700 text-zinc-300 hover:bg-green-600/50"
            }`}
            title="Usar"
          >
            ✓
          </button>
          <button
            onClick={onReject}
            className={`text-xs px-2 py-0.5 rounded ${
              status === "rejected"
                ? "bg-red-600 text-white"
                : "bg-zinc-700 text-zinc-300 hover:bg-red-600/50"
            }`}
            title="Ignorar"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Asset preview */}
      {suggestion.assets.length > 0 && (
        <>
          <div className="flex gap-1 overflow-x-auto">
            {suggestion.assets.slice(0, 4).map((asset) => (
              <button
                key={asset.id}
                onClick={() => onSelectAsset(asset.id)}
                className={`flex-shrink-0 w-14 h-10 rounded border overflow-hidden ${
                  suggestion.selectedAssetId === asset.id
                    ? "border-blue-500 ring-1 ring-blue-500"
                    : "border-zinc-700"
                }`}
              >
                {asset.previewUrl ? (
                  <img
                    src={asset.previewUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-700 flex items-center justify-center text-[8px] text-zinc-500">
                    {asset.type === "video" ? "🎥" : "🖼️"}
                  </div>
                )}
              </button>
            ))}
          </div>
          <div className="text-[9px] text-zinc-600 mt-1">
            {suggestion.assets.length} opções · {suggestion.assets[0]?.source}
          </div>
        </>
      )}

      {suggestion.assets.length === 0 && (
        <div className="text-[10px] text-zinc-600">Nenhum asset encontrado</div>
      )}
    </div>
  );
};
