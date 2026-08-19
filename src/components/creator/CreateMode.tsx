"use client";

import React, { useState, useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  Briefing, VideoPlan, defaultBriefing, VIDEO_TYPE_PRESETS,
  UserAsset, Scene,
} from "@/engine/creator/types";
import { generateVideoPlan } from "@/engine/creator/director";
import { buildProjectFromPlan } from "@/engine/creator/timeline/builder";
import {
  isTTSSupported, getAvailableVoices, synthesizeSpeech, stopSpeech,
  VOICE_PROFILES, TTSConfig, estimateNarrationDuration,
} from "@/voice/tts/synthesis";

type Step = "briefing" | "script" | "storyboard" | "generating";

export const CreateMode: React.FC = () => {
  const loadProject = useProjectStore((s) => s.loadProject);
  const [step, setStep] = useState<Step>("briefing");
  const [briefing, setBriefing] = useState<Briefing>(defaultBriefing());
  const [plan, setPlan] = useState<VideoPlan | null>(null);
  const [selectedVoice, setSelectedVoice] = useState("natural");
  const [error, setError] = useState<string | null>(null);

  // ─── Handle asset upload ───────────────────────────────────
  const handleAssetUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>, role: UserAsset["role"]) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = URL.createObjectURL(file);
    const asset: UserAsset = {
      id: `asset-${Date.now()}`,
      name: file.name,
      file,
      src,
      type: file.type.startsWith("image") ? "image" : file.type.startsWith("video") ? "video" : "image",
      role,
    };
    setBriefing((prev) => ({
      ...prev,
      userAssets: [...prev.userAssets, asset],
    }));
    e.target.value = "";
  }, []);

  const removeAsset = useCallback((id: string) => {
    setBriefing((prev) => ({
      ...prev,
      userAssets: prev.userAssets.filter((a) => a.id !== id),
    }));
  }, []);

  // ─── Generate plan ─────────────────────────────────────────
  const handleGenerate = useCallback(() => {
    if (!briefing.description.trim()) {
      setError("Descreva o que você quer criar.");
      return;
    }
    setError(null);
    setStep("generating");

    // Use setTimeout to allow UI to update
    setTimeout(() => {
      try {
        const newPlan = generateVideoPlan(briefing);
        setPlan(newPlan);
        setStep("script");
      } catch (err: any) {
        setError(err.message);
        setStep("briefing");
      }
    }, 300);
  }, [briefing]);

  // ─── Build project from plan ───────────────────────────────
  const handleBuildProject = useCallback(() => {
    if (!plan) return;
    const project = buildProjectFromPlan(plan);
    loadProject(project);
  }, [plan, loadProject]);

  return (
    <div className="h-screen w-screen flex flex-col bg-editor-bg overflow-hidden">
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-4 bg-editor-surface border-b border-editor-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-lg">🎬</span>
          <span className="text-sm font-semibold text-white">Modo Criar</span>
          <span className="text-[10px] text-zinc-500">AI Video Director</span>
        </div>
        <div className="flex items-center gap-2">
          {step !== "briefing" && (
            <button onClick={() => setStep("briefing")} className="btn-secondary text-xs py-1.5 px-3">
              ← Briefing
            </button>
          )}
          {plan && (
            <button onClick={handleBuildProject} className="btn-primary text-xs py-1.5 px-3">
              Abrir no Editor
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {step === "briefing" && (
          <BriefingStep
            briefing={briefing}
            setBriefing={setBriefing}
            onAssetUpload={handleAssetUpload}
            onRemoveAsset={removeAsset}
            onGenerate={handleGenerate}
            error={error}
          />
        )}
        {step === "generating" && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl mb-4 animate-pulse">🎬</div>
              <div className="text-sm text-zinc-300 mb-2">Gerando roteiro...</div>
              <div className="text-xs text-zinc-500">AI Video Director trabalhando</div>
            </div>
          </div>
        )}
        {step === "script" && plan && (
          <ScriptStep plan={plan} setPlan={setPlan} onContinue={() => setStep("storyboard")} />
        )}
        {step === "storyboard" && plan && (
          <StoryboardStep plan={plan} onBuild={handleBuildProject} onBack={() => setStep("script")} />
        )}
      </div>
    </div>
  );
};

// ─── Step 1: Briefing ───────────────────────────────────────────────
const BriefingStep: React.FC<{
  briefing: Briefing;
  setBriefing: React.Dispatch<React.SetStateAction<Briefing>>;
  onAssetUpload: (e: React.ChangeEvent<HTMLInputElement>, role: UserAsset["role"]) => void;
  onRemoveAsset: (id: string) => void;
  onGenerate: () => void;
  error: string | null;
}> = ({ briefing, setBriefing, onAssetUpload, onRemoveAsset, onGenerate, error }) => {
  const fileRefs = {
    product: React.useRef<HTMLInputElement>(null),
    logo: React.useRef<HTMLInputElement>(null),
    character: React.useRef<HTMLInputElement>(null),
    background: React.useRef<HTMLInputElement>(null),
  };

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">🎬 Criar Vídeo</h1>
        <p className="text-sm text-zinc-400">
          Descreva o que você quer e o AI Video Director monta o vídeo para você.
        </p>
      </div>

      {/* Video Type */}
      <div>
        <label className="input-label">Tipo de Vídeo</label>
        <div className="grid grid-cols-5 gap-2">
          {VIDEO_TYPE_PRESETS.map((vt) => (
            <button
              key={vt.value}
              onClick={() => setBriefing((b) => ({ ...b, videoType: vt.value, duration: vt.defaultDuration }))}
              className={`p-2 rounded-lg border text-center transition-all ${
                briefing.videoType === vt.value
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-zinc-700 hover:border-zinc-600"
              }`}
            >
              <div className="text-lg">{vt.icon}</div>
              <div className="text-[9px] text-zinc-400 mt-1">{vt.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="input-label">Descrição / Ideia</label>
        <textarea
          value={briefing.description}
          onChange={(e) => setBriefing((b) => ({ ...b, description: e.target.value }))}
          placeholder="Ex: Crie um anúncio de 20 segundos para um tênis de corrida. Quero algo profissional e dinâmico."
          className="input-field w-full h-24 resize-none text-sm"
        />
      </div>

      {/* Duration + Format + Style */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="input-label">Duração</label>
          <div className="flex gap-1 flex-wrap">
            {[10, 15, 20, 30, 60].map((d) => (
              <button
                key={d}
                onClick={() => setBriefing((b) => ({ ...b, duration: d }))}
                className={`px-2 py-1 text-[10px] rounded ${
                  briefing.duration === d ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {d}s
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="input-label">Formato</label>
          <div className="flex gap-1">
            {(["9:16", "16:9", "1:1"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setBriefing((b) => ({ ...b, format: f }))}
                className={`flex-1 px-2 py-1 text-[10px] rounded ${
                  briefing.format === f ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="input-label">Estilo</label>
          <select
            value={briefing.style}
            onChange={(e) => setBriefing((b) => ({ ...b, style: e.target.value as any }))}
            className="input-field w-full text-xs py-1"
          >
            <option value="professional">Profissional</option>
            <option value="natural">Natural</option>
            <option value="dynamic">Dinâmico</option>
            <option value="cinematic">Cinemático</option>
            <option value="ugc">UGC</option>
            <option value="minimalist">Minimalista</option>
          </select>
        </div>
      </div>

      {/* Tone + CTA */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="input-label">Tom</label>
          <select
            value={briefing.tone}
            onChange={(e) => setBriefing((b) => ({ ...b, tone: e.target.value as any }))}
            className="input-field w-full text-xs py-1"
          >
            <option value="informative">Informativo</option>
            <option value="emotional">Emocional</option>
            <option value="energetic">Energético</option>
            <option value="commercial">Comercial</option>
            <option value="casual">Casual</option>
          </select>
        </div>
        <div>
          <label className="input-label">CTA (opcional)</label>
          <input
            type="text"
            value={briefing.cta}
            onChange={(e) => setBriefing((b) => ({ ...b, cta: e.target.value }))}
            placeholder="Ex: COMPRE AGORA"
            className="input-field w-full text-xs py-1"
          />
        </div>
      </div>

      {/* Assets */}
      <div>
        <label className="input-label">Assets do Usuário (opcional)</label>
        <div className="grid grid-cols-2 gap-2">
          {(["product", "logo", "character", "background"] as const).map((role) => {
            const labels: Record<string, string> = {
              product: "🛍️ Produto", logo: "🏷️ Logo", character: "🧑 Personagem", background: "🖼️ Fundo",
            };
            const existing = briefing.userAssets.filter((a) => a.role === role);
            return (
              <div key={role}>
                <button
                  onClick={() => fileRefs[role].current?.click()}
                  className="w-full p-2 rounded border border-dashed border-zinc-700 hover:border-blue-500 text-xs text-zinc-400 hover:text-blue-400 transition-colors"
                >
                  {labels[role]} {existing.length > 0 ? `(${existing.length})` : "+ Adicionar"}
                </button>
                <input
                  ref={fileRefs[role]}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => onAssetUpload(e, role)}
                />
                {existing.map((a) => (
                  <div key={a.id} className="flex items-center gap-1 mt-1 text-[10px] text-zinc-500">
                    <span className="truncate flex-1">{a.name}</span>
                    <button onClick={() => onRemoveAsset(a.id)} className="text-red-400 hover:text-red-300">✕</button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="text-xs text-red-400 bg-red-900/20 rounded p-2">{error}</div>
      )}

      {/* Generate */}
      <button onClick={onGenerate} className="btn-primary w-full py-3 text-sm font-semibold">
        🎬 Gerar Roteiro
      </button>
    </div>
  );
};

// ─── Step 2: Script ─────────────────────────────────────────────────
const ScriptStep: React.FC<{
  plan: VideoPlan;
  setPlan: React.Dispatch<React.SetStateAction<VideoPlan | null>>;
  onContinue: () => void;
}> = ({ plan, setPlan, onContinue }) => {
  return (
    <div className="max-w-2xl mx-auto p-8 space-y-6">
      <h2 className="text-lg font-bold text-white">📝 Roteiro</h2>
      <p className="text-xs text-zinc-500">Revise e edite o roteiro antes de continuar.</p>

      <div className="space-y-3">
        {plan.script.lines.map((line, i) => (
          <div key={line.id} className="p-3 rounded-lg border border-zinc-700 bg-zinc-800/50">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded">
                Cena {i + 1} — {line.purpose}
              </span>
              <span className="text-[10px] text-zinc-500">{line.duration.toFixed(1)}s</span>
            </div>
            <input
              type="text"
              value={line.text}
              onChange={(e) => {
                const newLines = [...plan.script.lines];
                newLines[i] = { ...newLines[i], text: e.target.value, narration: e.target.value };
                setPlan({ ...plan, script: { ...plan.script, lines: newLines } });
              }}
              className="w-full bg-transparent text-sm text-zinc-200 border-b border-zinc-700 focus:border-blue-500 outline-none py-1"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={onContinue} className="btn-primary flex-1 py-3 text-sm">
          Continuar → Storyboard
        </button>
      </div>
    </div>
  );
};

// ─── Step 3: Storyboard ─────────────────────────────────────────────
const StoryboardStep: React.FC<{
  plan: VideoPlan;
  onBuild: () => void;
  onBack: () => void;
}> = ({ plan, onBuild, onBack }) => {
  const w = plan.briefing.format === "9:16" ? 108 : plan.briefing.format === "16:9" ? 160 : 108;
  const h = plan.briefing.format === "9:16" ? 192 : plan.briefing.format === "16:9" ? 90 : 108;

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-6">
      <h2 className="text-lg font-bold text-white">🎬 Storyboard</h2>
      <p className="text-xs text-zinc-500">{plan.scenes.length} cenas · {plan.briefing.duration}s total</p>

      <div className="grid grid-cols-5 gap-3">
        {plan.scenes.map((scene) => (
          <div key={scene.id} className="rounded-lg border border-zinc-700 bg-zinc-800/50 overflow-hidden">
            {/* Preview thumbnail */}
            <div
              className="bg-black flex items-center justify-center overflow-hidden relative"
              style={{ width: "100%", aspectRatio: `${w}/${h}` }}
            >
              {scene.elements.map((el) => (
                <div
                  key={el.id}
                  className="absolute text-white text-center px-1"
                  style={{
                    left: `${(el.x / (plan.briefing.format === "9:16" ? 1080 : plan.briefing.format === "16:9" ? 1920 : 1080)) * 100}%`,
                    top: `${(el.y / (plan.briefing.format === "9:16" ? 1920 : plan.briefing.format === "16:9" ? 1080 : 1080)) * 100}%`,
                    transform: "translate(-50%, -50%)",
                    fontSize: el.fontSize ? `${el.fontSize * 0.08}px` : "6px",
                    fontWeight: el.fontWeight || 700,
                  }}
                >
                  {el.type === "text" ? el.content?.slice(0, 20) : el.type === "image" ? "🖼️" : ""}
                </div>
              ))}
            </div>
            {/* Info */}
            <div className="p-2">
              <div className="text-[10px] font-semibold text-zinc-300">Cena {scene.index + 1}</div>
              <div className="text-[9px] text-zinc-500">{scene.purpose} · {scene.duration.toFixed(1)}s</div>
              <div className="text-[9px] text-zinc-400 mt-1 truncate">{scene.narration.slice(0, 40)}...</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="btn-secondary py-3 px-6 text-sm">
          ← Voltar
        </button>
        <button onClick={onBuild} className="btn-primary flex-1 py-3 text-sm font-semibold">
          🎬 Abrir no Editor
        </button>
      </div>
    </div>
  );
};
