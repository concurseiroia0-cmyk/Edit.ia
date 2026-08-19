"use client";

import React, { useMemo, useState } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  TimelineElement,
  TextElement,
  VideoElement,
  ImageElement,
  AudioElement,
  ShapeElement,
  DEFAULT_FPS,
} from "@/engine/types/project";
import {
  AnimationConfig,
  EntranceConfig,
  ExitConfig,
  MotionConfig,
  CameraConfig,
  TextAnimConfig,
  VisualEffectsConfig,
  ENTRANCE_PRESETS,
  EXIT_PRESETS,
  MOTION_PRESETS,
  CAMERA_PRESETS,
  TEXT_ANIM_PRESETS,
  EASING_OPTIONS,
  defaultAnimationConfig,
} from "@/engine/types/animations";
import { formatTime } from "@/engine/utils/time";

type AnimTab = "transform" | "entrance" | "exit" | "motion" | "camera" | "text" | "effects" | "v1";

export const RightSidebar: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const selectedElementId = useProjectStore((s) => s.selectedElementId);
  const updateElement = useProjectStore((s) => s.updateElement);
  const removeElement = useProjectStore((s) => s.removeElement);
  const duplicateElement = useProjectStore((s) => s.duplicateElement);
  const updateElementAnimation = useProjectStore((s) => s.updateElementAnimation);
  const [animTab, setAnimTab] = useState<AnimTab>("transform");

  const element = useMemo(() => {
    if (!project || !selectedElementId) return null;
    return project.elements.find((el) => el.id === selectedElementId) || null;
  }, [project, selectedElementId]);

  if (!element) {
    return (
      <div className="w-72 bg-editor-surface border-l border-editor-border flex flex-col items-center justify-center p-4 flex-shrink-0">
        <div className="text-center text-zinc-600">
          <div className="text-2xl mb-2">🎯</div>
          <div className="text-xs">Selecione um elemento para ver suas propriedades</div>
        </div>
      </div>
    );
  }

  const anim = element.animation || defaultAnimationConfig();
  const update = (updates: Partial<TimelineElement>) => updateElement(element.id, updates);
  const updateAnim = (animUpdates: Partial<AnimationConfig>) => updateElementAnimation(element.id, animUpdates);
  const isText = element.type === "text";
  const isShape = element.type === "shape";
  const isMedia = element.type === "video" || element.type === "audio" || element.type === "image";

  // Animation tab config
  const animTabs: { id: AnimTab; label: string }[] = [
    { id: "transform", label: "📐" },
    { id: "entrance", label: "▶️" },
    { id: "exit", label: "⏹️" },
    { id: "motion", label: "〰️" },
    ...(isMedia ? [{ id: "camera" as AnimTab, label: "📷" }] : []),
    ...(isText ? [{ id: "text" as AnimTab, label: "⌨️" }] : []),
    { id: "effects", label: "✨" },
  ];

  return (
    <div className="w-72 bg-editor-surface border-l border-editor-border flex flex-col flex-shrink-0 overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-editor-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">
            {element.type === "video" && "🎥"}
            {element.type === "image" && "🖼️"}
            {element.type === "text" && "T"}
            {element.type === "audio" && "🎵"}
            {element.type === "shape" && "◆"}
          </span>
          <span className="text-xs font-semibold text-white truncate">{element.name}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => duplicateElement(element.id)} className="btn-icon text-xs" title="Duplicar">📋</button>
          <button onClick={() => removeElement(element.id)} className="btn-icon text-xs hover:text-red-400" title="Excluir">🗑️</button>
        </div>
      </div>

      {/* Animation Tabs */}
      <div className="flex border-b border-editor-border overflow-x-auto">
        {animTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setAnimTab(tab.id)}
            className={`px-3 py-2 text-sm flex-shrink-0 ${
              animTab === tab.id
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Properties */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* ── Transform Tab ─────────────────────── */}
        {animTab === "transform" && (
          <>
            <Section title="Posição e Transformação">
              <div className="grid grid-cols-2 gap-2">
                <NumberField label="X" value={element.x} onChange={(v) => update({ x: v })} />
                <NumberField label="Y" value={element.y} onChange={(v) => update({ y: v })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <NumberField label="Escala X" value={element.scaleX} onChange={(v) => update({ scaleX: v })} step={0.1} min={0.01} max={10} />
                <NumberField label="Escala Y" value={element.scaleY} onChange={(v) => update({ scaleY: v })} step={0.1} min={0.01} max={10} />
              </div>
              <NumberField label="Rotação (°)" value={element.rotation} onChange={(v) => update({ rotation: v })} step={1} />
              <SliderField label="Opacidade" value={element.opacity} onChange={(v) => update({ opacity: v })} min={0} max={1} step={0.01} displayValue={`${Math.round(element.opacity * 100)}%`} />
            </Section>
            <Section title="Timeline">
              <div className="grid grid-cols-2 gap-2">
                <NumberField label="Início (frames)" value={element.startFrame} onChange={(v) => update({ startFrame: Math.max(0, v) })} min={0} />
                <NumberField label="Duração (frames)" value={element.durationInFrames} onChange={(v) => update({ durationInFrames: Math.max(1, v) })} min={1} />
              </div>
              <div className="text-[10px] text-zinc-500">
                {formatTime(element.startFrame)} → {formatTime(element.startFrame + element.durationInFrames)}
              </div>
            </Section>
            {isText && <TextProperties element={element as TextElement} update={update} />}
            {(element.type === "video" || element.type === "audio") && (
              <AudioVideoProperties element={element as VideoElement | AudioElement} update={update} />
            )}
            {isShape && <ShapeProperties element={element as ShapeElement} update={update} />}
          </>
        )}

        {/* ── Entrance Tab ──────────────────────── */}
        {animTab === "entrance" && (
          <EntrancePanel config={anim.entrance} onChange={(c) => updateAnim({ entrance: c })} />
        )}

        {/* ── Exit Tab ──────────────────────────── */}
        {animTab === "exit" && (
          <ExitPanel config={anim.exit} onChange={(c) => updateAnim({ exit: c })} />
        )}

        {/* ── Motion Tab ────────────────────────── */}
        {animTab === "motion" && (
          <MotionPanel config={anim.motion} onChange={(c) => updateAnim({ motion: c })} />
        )}

        {/* ── Camera Tab ────────────────────────── */}
        {animTab === "camera" && (
          <CameraPanel config={anim.camera} onChange={(c) => updateAnim({ camera: c })} totalDuration={element.durationInFrames} />
        )}

        {/* ── Text Animation Tab ────────────────── */}
        {animTab === "text" && isText && (
          <TextAnimPanel config={anim.textAnim} onChange={(c) => updateAnim({ textAnim: c })} element={element as TextElement} update={update} />
        )}

        {/* ── Effects Tab ───────────────────────── */}
        {animTab === "effects" && (
          <EffectsPanel config={anim.effects} onChange={(c) => updateAnim({ effects: c })} element={element} update={update} />
        )}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SECTION PANELS
// ═════════════════════════════════════════════════════════════════════

function EntrancePanel({ config, onChange }: { config: EntranceConfig; onChange: (c: EntranceConfig) => void }) {
  return (
    <Section title="Animação de Entrada">
      <SelectField label="Preset" value={config.preset} options={ENTRANCE_PRESETS} onChange={(v) => onChange({ ...config, preset: v as any })} />
      <NumberField label="Duração (frames)" value={config.durationFrames} onChange={(v) => onChange({ ...config, durationFrames: Math.max(1, v) })} min={1} />
      <NumberField label="Delay (frames)" value={config.delayFrames} onChange={(v) => onChange({ ...config, delayFrames: Math.max(0, v) })} min={0} />
      <SelectField label="Easing" value={config.easing} options={EASING_OPTIONS} onChange={(v) => onChange({ ...config, easing: v as any })} />
      {config.preset !== "none" && config.preset !== "fadeIn" && (
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Start X" value={config.startX} onChange={(v) => onChange({ ...config, startX: v })} step={10} />
          <NumberField label="Start Y" value={config.startY} onChange={(v) => onChange({ ...config, startY: v })} step={10} />
        </div>
      )}
      {(config.preset === "scaleIn" || config.preset === "popIn" || config.preset === "bounceIn" || config.preset === "elasticIn") && (
        <NumberField label="Start Scale" value={config.startScale} onChange={(v) => onChange({ ...config, startScale: v })} step={0.1} min={0.01} max={5} />
      )}
      {(config.preset === "blurIn") && (
        <NumberField label="Start Blur" value={config.startBlur} onChange={(v) => onChange({ ...config, startBlur: v })} step={1} min={0} max={50} />
      )}
      {(config.preset === "rotateIn") && (
        <NumberField label="Start Rotation" value={config.startRotation} onChange={(v) => onChange({ ...config, startRotation: v })} step={10} />
      )}
    </Section>
  );
}

function ExitPanel({ config, onChange }: { config: ExitConfig; onChange: (c: ExitConfig) => void }) {
  return (
    <Section title="Animação de Saída">
      <SelectField label="Preset" value={config.preset} options={EXIT_PRESETS} onChange={(v) => onChange({ ...config, preset: v as any })} />
      <NumberField label="Duração (frames)" value={config.durationFrames} onChange={(v) => onChange({ ...config, durationFrames: Math.max(1, v) })} min={1} />
      <NumberField label="Delay (frames)" value={config.delayFrames} onChange={(v) => onChange({ ...config, delayFrames: Math.max(0, v) })} min={0} />
      <SelectField label="Easing" value={config.easing} options={EASING_OPTIONS} onChange={(v) => onChange({ ...config, easing: v as any })} />
      {config.preset !== "none" && config.preset !== "fadeOut" && (
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="End X" value={config.endX} onChange={(v) => onChange({ ...config, endX: v })} step={10} />
          <NumberField label="End Y" value={config.endY} onChange={(v) => onChange({ ...config, endY: v })} step={10} />
        </div>
      )}
    </Section>
  );
}

function MotionPanel({ config, onChange }: { config: MotionConfig; onChange: (c: MotionConfig) => void }) {
  return (
    <Section title="Movimento Contínuo">
      <SelectField label="Preset" value={config.preset} options={MOTION_PRESETS} onChange={(v) => onChange({ ...config, preset: v as any })} />
      {config.preset !== "none" && (
        <>
          <SliderField label="Intensidade" value={config.intensity} onChange={(v) => onChange({ ...config, intensity: v })} min={0} max={3} step={0.1} displayValue={`${config.intensity.toFixed(1)}x`} />
          <SliderField label="Amplitude" value={config.amplitude} onChange={(v) => onChange({ ...config, amplitude: v })} min={1} max={100} step={1} displayValue={`${config.amplitude}px`} />
          <SliderField label="Frequência" value={config.frequency} onChange={(v) => onChange({ ...config, frequency: v })} min={0.01} max={0.3} step={0.01} displayValue={config.frequency.toFixed(2)} />
        </>
      )}
    </Section>
  );
}

function CameraPanel({ config, onChange, totalDuration }: { config: CameraConfig; onChange: (c: CameraConfig) => void; totalDuration: number }) {
  return (
    <Section title="Câmera Virtual">
      <SelectField label="Preset" value={config.preset} options={CAMERA_PRESETS} onChange={(v) => onChange({ ...config, preset: v as any })} />
      {config.preset !== "none" && (
        <>
          <NumberField label="Duração (frames)" value={config.durationFrames} onChange={(v) => onChange({ ...config, durationFrames: Math.max(1, Math.min(totalDuration, v)) })} min={1} max={totalDuration} />
          <NumberField label="Delay (frames)" value={config.delayFrames} onChange={(v) => onChange({ ...config, delayFrames: Math.max(0, v) })} min={0} />
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Start Scale" value={config.startScale} onChange={(v) => onChange({ ...config, startScale: v })} step={0.05} min={0.5} max={3} />
            <NumberField label="End Scale" value={config.endScale} onChange={(v) => onChange({ ...config, endScale: v })} step={0.05} min={0.5} max={3} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Start X" value={config.startX} onChange={(v) => onChange({ ...config, startX: v })} step={5} />
            <NumberField label="Start Y" value={config.startY} onChange={(v) => onChange({ ...config, startY: v })} step={5} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="End X" value={config.endX} onChange={(v) => onChange({ ...config, endX: v })} step={5} />
            <NumberField label="End Y" value={config.endY} onChange={(v) => onChange({ ...config, endY: v })} step={5} />
          </div>
          <SliderField label="Intensidade" value={config.intensity} onChange={(v) => onChange({ ...config, intensity: v })} min={0} max={5} step={0.1} displayValue={`${config.intensity.toFixed(1)}x`} />
        </>
      )}
    </Section>
  );
}

function TextAnimPanel({ config, onChange, element, update }: { config: TextAnimConfig; onChange: (c: TextAnimConfig) => void; element: TextElement; update: (u: Partial<TimelineElement>) => void }) {
  return (
    <Section title="Animação de Texto">
      <SelectField label="Preset" value={config.preset} options={TEXT_ANIM_PRESETS} onChange={(v) => onChange({ ...config, preset: v as any })} />
      {config.preset !== "none" && (
        <>
          <NumberField label="Duração (frames)" value={config.durationFrames} onChange={(v) => onChange({ ...config, durationFrames: Math.max(1, v) })} min={1} />
          <NumberField label="Delay (frames)" value={config.delayFrames} onChange={(v) => onChange({ ...config, delayFrames: Math.max(0, v) })} min={0} />
          {["wordByWord", "charByChar", "lineByLine", "highlight"].includes(config.preset) && (
            <NumberField label="Stagger (frames)" value={config.staggerFrames} onChange={(v) => onChange({ ...config, staggerFrames: Math.max(1, v) })} min={1} />
          )}
        </>
      )}
      {/* Highlights */}
      <div className="mt-3">
        <label className="input-label">Destaques</label>
        <div className="text-[10px] text-zinc-500 mb-2">Adicione palavras com estilo diferenciado</div>
        {(element.highlights || []).map((h, i) => (
          <div key={i} className="flex gap-1 mb-1 items-center">
            <input
              value={h.word}
              onChange={(e) => {
                const newHL = [...(element.highlights || [])];
                newHL[i] = { ...h, word: e.target.value };
                update({ highlights: newHL } as any);
              }}
              className="input-field flex-1 text-[10px] py-1"
              placeholder="Palavra"
            />
            <input
              type="color"
              value={h.color || "#fbbf24"}
              onChange={(e) => {
                const newHL = [...(element.highlights || [])];
                newHL[i] = { ...h, color: e.target.value };
                update({ highlights: newHL } as any);
              }}
              className="w-6 h-6 rounded cursor-pointer"
            />
            <button
              onClick={() => {
                const newHL = (element.highlights || []).filter((_, idx) => idx !== i);
                update({ highlights: newHL } as any);
              }}
              className="text-zinc-500 hover:text-red-400 text-xs"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          onClick={() => {
            const newHL = [...(element.highlights || []), { word: "", color: "#fbbf24" }];
            update({ highlights: newHL } as any);
          }}
          className="text-[10px] text-blue-400 hover:text-blue-300"
        >
          + Adicionar destaque
        </button>
      </div>
    </Section>
  );
}

function EffectsPanel({ config, onChange, element, update }: { config: VisualEffectsConfig; onChange: (c: VisualEffectsConfig) => void; element: TimelineElement; update: (u: Partial<TimelineElement>) => void }) {
  return (
    <>
      <Section title="Filtros Básicos">
        <SliderField label="Blur" value={element.blur || 0} onChange={(v) => update({ blur: v })} min={0} max={20} step={0.5} displayValue={`${element.blur || 0}px`} />
        <SliderField label="Brightness" value={element.brightness || 1} onChange={(v) => update({ brightness: v })} min={0} max={3} step={0.1} displayValue={`${((element.brightness || 1) * 100).toFixed(0)}%`} />
        <SliderField label="Contrast" value={element.contrast || 1} onChange={(v) => update({ contrast: v })} min={0} max={3} step={0.1} displayValue={`${((element.contrast || 1) * 100).toFixed(0)}%`} />
        <SliderField label="Saturation" value={element.saturation || 1} onChange={(v) => update({ saturation: v })} min={0} max={3} step={0.1} displayValue={`${((element.saturation || 1) * 100).toFixed(0)}%`} />
        <SliderField label="Grayscale" value={element.grayscale || 0} onChange={(v) => update({ grayscale: v })} min={0} max={1} step={0.05} displayValue={`${((element.grayscale || 0) * 100).toFixed(0)}%`} />
      </Section>
      <Section title="Efeitos Visuais">
        <SliderField label="Vignette" value={config.vignette.intensity} onChange={(v) => onChange({ ...config, vignette: { ...config.vignette, intensity: v } })} min={0} max={1} step={0.05} displayValue={`${(config.vignette.intensity * 100).toFixed(0)}%`} />
        <SliderField label="Film Grain" value={config.filmGrain.intensity} onChange={(v) => onChange({ ...config, filmGrain: { ...config.filmGrain, intensity: v } })} min={0} max={1} step={0.05} displayValue={`${(config.filmGrain.intensity * 100).toFixed(0)}%`} />
      </Section>
      <Section title="Drop Shadow">
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="X" value={config.dropShadow.x} onChange={(v) => onChange({ ...config, dropShadow: { ...config.dropShadow, x: v } })} />
          <NumberField label="Y" value={config.dropShadow.y} onChange={(v) => onChange({ ...config, dropShadow: { ...config.dropShadow, y: v } })} />
        </div>
        <NumberField label="Blur" value={config.dropShadow.blur} onChange={(v) => onChange({ ...config, dropShadow: { ...config.dropShadow, blur: Math.max(0, v) } })} min={0} />
        <div>
          <label className="input-label">Cor</label>
          <input type="color" value={config.dropShadow.color} onChange={(e) => onChange({ ...config, dropShadow: { ...config.dropShadow, color: e.target.value } })} className="w-8 h-8 rounded border border-zinc-600 cursor-pointer" />
        </div>
      </Section>
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════
// SHARED UI COMPONENTS
// ═════════════════════════════════════════════════════════════════════

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <h4 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">{title}</h4>
    <div className="space-y-2">{children}</div>
  </div>
);

const NumberField: React.FC<{
  label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number;
}> = ({ label, value, onChange, step = 1, min, max }) => (
  <div>
    <label className="input-label">{label}</label>
    <input
      type="number"
      value={Math.round(value * 100) / 100}
      onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) onChange(v); }}
      step={step} min={min} max={max}
      className="input-field w-full text-xs py-1"
    />
  </div>
);

const SliderField: React.FC<{
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; displayValue?: string;
}> = ({ label, value, onChange, min, max, step = 0.01, displayValue }) => (
  <div>
    <div className="flex justify-between items-center mb-1">
      <label className="input-label mb-0">{label}</label>
      <span className="text-[10px] text-zinc-500">{displayValue || value}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full h-1 appearance-none bg-zinc-700 rounded-full cursor-pointer accent-blue-500" />
  </div>
);

const SelectField: React.FC<{
  label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void;
}> = ({ label, value, options, onChange }) => (
  <div>
    <label className="input-label">{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input-field w-full text-xs py-1 bg-zinc-800">
      {options.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
    </select>
  </div>
);

// ═════════════════════════════════════════════════════════════════════
// TYPE-SPECIFIC PANELS
// ═════════════════════════════════════════════════════════════════════

const TextProperties: React.FC<{ element: TextElement; update: (u: Partial<TimelineElement>) => void }> = ({ element, update }) => (
  <Section title="Texto">
    <div>
      <label className="input-label">Conteúdo</label>
      <textarea value={element.content} onChange={(e) => update({ content: e.target.value } as any)} className="input-field w-full text-xs resize-none" rows={3} />
    </div>
    <div className="grid grid-cols-2 gap-2">
      <NumberField label="Tamanho" value={element.fontSize} onChange={(v) => update({ fontSize: v } as any)} min={8} max={200} />
      <NumberField label="Peso" value={element.fontWeight} onChange={(v) => update({ fontWeight: v } as any)} min={100} max={900} step={100} />
    </div>
    <div>
      <label className="input-label">Cor</label>
      <div className="flex gap-2">
        <input type="color" value={element.color} onChange={(e) => update({ color: e.target.value } as any)} className="w-8 h-8 rounded border border-zinc-600 cursor-pointer" />
        <input type="text" value={element.color} onChange={(e) => update({ color: e.target.value } as any)} className="input-field flex-1 text-xs py-1" />
      </div>
    </div>
    <div>
      <label className="input-label">Alinhamento</label>
      <div className="flex gap-1">
        {(["left", "center", "right"] as const).map((align) => (
          <button key={align} onClick={() => update({ textAlign: align } as any)} className={`flex-1 py-1 text-xs rounded ${element.textAlign === align ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"}`}>
            {align === "left" ? "←" : align === "center" ? "↔" : "→"}
          </button>
        ))}
      </div>
    </div>
    <div>
      <label className="input-label">Fundo</label>
      <div className="flex gap-2">
        <input type="color" value={element.backgroundColor === "transparent" ? "#000000" : element.backgroundColor} onChange={(e) => update({ backgroundColor: e.target.value } as any)} className="w-8 h-8 rounded border border-zinc-600 cursor-pointer" />
        <button onClick={() => update({ backgroundColor: "transparent" } as any)} className="text-[10px] text-zinc-400 hover:text-white">Transparente</button>
      </div>
    </div>
  </Section>
);

const AudioVideoProperties: React.FC<{ element: VideoElement | AudioElement; update: (u: Partial<TimelineElement>) => void }> = ({ element, update }) => (
  <Section title="Áudio">
    <SliderField label="Volume" value={element.volume} onChange={(v) => update({ volume: v } as any)} min={0} max={2} step={0.05} displayValue={`${Math.round(element.volume * 100)}%`} />
    <div className="flex items-center gap-2">
      <input type="checkbox" checked={element.muted} onChange={(e) => update({ muted: e.target.checked } as any)} className="rounded" id="mute-check" />
      <label htmlFor="mute-check" className="text-xs text-zinc-400">Mudo</label>
    </div>
  </Section>
);

const ShapeProperties: React.FC<{ element: ShapeElement; update: (u: Partial<TimelineElement>) => void }> = ({ element, update }) => (
  <Section title="Forma">
    <div className="grid grid-cols-2 gap-2">
      <NumberField label="Largura" value={element.width} onChange={(v) => update({ width: Math.max(1, v) } as any)} min={1} />
      <NumberField label="Altura" value={element.height} onChange={(v) => update({ height: Math.max(1, v) } as any)} min={1} />
    </div>
    <div>
      <label className="input-label">Cor de Preenchimento</label>
      <div className="flex gap-2">
        <input type="color" value={element.fillColor} onChange={(e) => update({ fillColor: e.target.value } as any)} className="w-8 h-8 rounded border border-zinc-600 cursor-pointer" />
        <input type="text" value={element.fillColor} onChange={(e) => update({ fillColor: e.target.value } as any)} className="input-field flex-1 text-xs py-1" />
      </div>
    </div>
    <NumberField label="Borda (px)" value={element.strokeWidth} onChange={(v) => update({ strokeWidth: Math.max(0, v) } as any)} min={0} max={20} />
    {element.strokeWidth > 0 && (
      <div>
        <label className="input-label">Cor da Borda</label>
        <input type="color" value={element.strokeColor} onChange={(e) => update({ strokeColor: e.target.value } as any)} className="w-8 h-8 rounded border border-zinc-600 cursor-pointer" />
      </div>
    )}
  </Section>
);
