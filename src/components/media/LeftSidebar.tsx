"use client";

import React, { useCallback, useRef, useState } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { MediaFile, DEFAULT_FPS, ShapeType } from "@/engine/types/project";
import { formatFileSize, getMediaDuration, getImageDimensions } from "@/engine/utils/time";
import { formatTime } from "@/engine/utils/time";
import { TEMPLATES } from "@/remotion/templates";
import { EditStylePanel } from "@/components/editStyle/EditStylePanel";
import { SubtitlePanel } from "@/components/subtitles/SubtitlePanel";
import { FontManager } from "@/components/fonts/FontManager";
import { MusicPanel } from "@/components/music/MusicPanel";

type Tab = "media" | "text" | "audio" | "elements" | "templates" | "shapes" | "style" | "subtitles" | "fonts" | "music";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "media", label: "Mídia", icon: "🎬" },
  { id: "text", label: "Texto", icon: "T" },
  { id: "audio", label: "Áudio", icon: "🎵" },
  { id: "shapes", label: "Formas", icon: "◆" },
  { id: "style", label: "Estilo", icon: "🎨" },
  { id: "subtitles", label: "Legendas", icon: "💬" },
  { id: "fonts", label: "Fontes", icon: "🔤" },
  { id: "music", label: "Música", icon: "🎵" },
  { id: "elements", label: "Elementos", icon: "📦" },
  { id: "templates", label: "Templates", icon: "📋" },
];

const ACCEPTED_MEDIA = ".mp4,.webm,.mov,.png,.jpg,.jpeg,.webp,.mp3,.wav";
const ACCEPTED_AUDIO = ".mp3,.wav";

function getMediaType(file: File): "video" | "image" | "audio" | null {
  if (file.type.startsWith("video") || /\.(mp4|webm|mov)$/i.test(file.name)) return "video";
  if (file.type.startsWith("image") || /\.(png|jpg|jpeg|webp)$/i.test(file.name)) return "image";
  if (file.type.startsWith("audio") || /\.(mp3|wav)$/i.test(file.name)) return "audio";
  return null;
}

const SHAPES: { type: ShapeType; label: string; icon: string }[] = [
  { type: "rectangle", label: "Retângulo", icon: "▬" },
  { type: "roundedRectangle", label: "Retângulo Arredondado", icon: "▢" },
  { type: "circle", label: "Círculo", icon: "●" },
  { type: "line", label: "Linha", icon: "━" },
  { type: "divider", label: "Divisor", icon: "─" },
  { type: "arrow", label: "Seta", icon: "→" },
];

export const LeftSidebar: React.FC = () => {
  const sidebarTab = useProjectStore((s) => s.sidebarTab);
  const setSidebarTab = useProjectStore((s) => s.setSidebarTab);
  const project = useProjectStore((s) => s.project);
  const addMediaFile = useProjectStore((s) => s.addMediaFile);
  const addTextToTimeline = useProjectStore((s) => s.addTextToTimeline);
  const addVideoToTimeline = useProjectStore((s) => s.addVideoToTimeline);
  const addImageToTimeline = useProjectStore((s) => s.addImageToTimeline);
  const addAudioToTimeline = useProjectStore((s) => s.addAudioToTimeline);
  const addShapeToTimeline = useProjectStore((s) => s.addShapeToTimeline);
  const loadProject = useProjectStore((s) => s.loadProject);
  const removeMediaFile = useProjectStore((s) => s.removeMediaFile);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [importing, setImporting] = useState(false);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    setImporting(true);
    try {
      for (const file of Array.from(files)) {
        const mediaType = getMediaType(file);
        if (!mediaType) continue;
        const src = URL.createObjectURL(file);
        const mediaFile: MediaFile = {
          id: crypto.randomUUID ? crypto.randomUUID() : `media-${Date.now()}`,
          name: file.name, type: mediaType, src, size: file.size,
        };
        if (mediaType === "video" || mediaType === "audio") mediaFile.duration = await getMediaDuration(file);
        if (mediaType === "image") { const dims = await getImageDimensions(file); mediaFile.width = dims.width; mediaFile.height = dims.height; }
        addMediaFile(mediaFile);
      }
    } finally { setImporting(false); }
  }, [addMediaFile]);

  const handleDrop = useCallback((e: React.DragEvent) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files); }, [handleFiles]);

  const handleAddMediaToTimeline = (media: MediaFile) => {
    if (media.type === "video") {
      addVideoToTimeline(media.src, media.name, media.duration ? Math.round(media.duration * DEFAULT_FPS) : DEFAULT_FPS * 5);
    } else if (media.type === "image") {
      addImageToTimeline(media.src, media.name);
    } else if (media.type === "audio") {
      addAudioToTimeline(media.src, media.name, media.duration ? Math.round(media.duration * DEFAULT_FPS) : DEFAULT_FPS * 5);
    }
  };

  const mediaFiles = project?.mediaFiles || [];

  return (
    <div className="flex h-full flex-shrink-0">
      {/* Tab buttons */}
      <div className="w-12 bg-editor-surface border-r border-editor-border flex flex-col items-center py-2 gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSidebarTab(tab.id as any)}
            className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center text-[10px] gap-0.5 transition-colors ${
              sidebarTab === tab.id ? "bg-blue-600/20 text-blue-400" : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
            }`}
            title={tab.label}
          >
            <span className="text-sm">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="w-56 bg-editor-surface border-r border-editor-border flex flex-col overflow-hidden">
        {/* Media Tab */}
        {sidebarTab === "media" && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-editor-border">
              <button onClick={() => fileInputRef.current?.click()} className="btn-primary w-full text-xs" disabled={importing}>
                {importing ? "Importando..." : "+ Importar Mídia"}
              </button>
              <input ref={fileInputRef} type="file" accept={ACCEPTED_MEDIA} multiple className="hidden" onChange={(e) => { if (e.target.files) handleFiles(e.target.files); e.target.value = ""; }} />
            </div>
            <div className="flex-1 overflow-y-auto p-2" onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}>
              {dragOver && <div className="border-2 border-dashed border-blue-500 rounded-lg p-4 text-center text-blue-400 text-xs mb-2">Solte os arquivos aqui</div>}
              {mediaFiles.length === 0 && !dragOver && (
                <div className="text-center text-zinc-600 text-xs py-8"><div className="text-2xl mb-2">📂</div>Arraste arquivos ou clique em Importar</div>
              )}
              {mediaFiles.map((media) => (
                <div key={media.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-zinc-800 cursor-pointer group mb-1" onClick={() => handleAddMediaToTimeline(media)}>
                  <div className="w-12 h-8 rounded bg-zinc-700 flex items-center justify-center text-xs overflow-hidden flex-shrink-0">
                    {media.type === "video" && <span>🎥</span>}
                    {media.type === "image" && <img src={media.src} alt="" className="w-full h-full object-cover" />}
                    {media.type === "audio" && <span>🎵</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white truncate">{media.name}</div>
                    <div className="text-[10px] text-zinc-500">{formatFileSize(media.size)}{media.duration ? ` · ${media.duration.toFixed(1)}s` : ""}</div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); removeMediaFile(media.id); }} className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 text-xs transition-opacity">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Text Tab */}
        {sidebarTab === "text" && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-editor-border">
              <h3 className="text-xs font-semibold text-zinc-300 mb-2">Adicionar Texto</h3>
              <button onClick={addTextToTimeline} className="btn-primary w-full text-xs">+ Adicionar Texto</button>
            </div>
            <div className="p-3 text-xs text-zinc-500">
              <p className="mb-2">Um texto será adicionado na posição atual do cursor.</p>
              <p>Selecione na timeline para editar no painel à direita.</p>
            </div>
          </div>
        )}

        {/* Audio Tab */}
        {sidebarTab === "audio" && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-editor-border">
              <button onClick={() => audioInputRef.current?.click()} className="btn-primary w-full text-xs">+ Importar Áudio</button>
              <input ref={audioInputRef} type="file" accept={ACCEPTED_AUDIO} multiple className="hidden" onChange={(e) => { if (e.target.files) handleFiles(e.target.files); e.target.value = ""; }} />
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {mediaFiles.filter((m) => m.type === "audio").map((media) => (
                <div key={media.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-zinc-800 cursor-pointer group mb-1" onClick={() => handleAddMediaToTimeline(media)}>
                  <span className="text-lg">🎵</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white truncate">{media.name}</div>
                    <div className="text-[10px] text-zinc-500">{media.duration ? `${media.duration.toFixed(1)}s` : formatFileSize(media.size)}</div>
                  </div>
                </div>
              ))}
              {mediaFiles.filter((m) => m.type === "audio").length === 0 && (
                <div className="text-center text-zinc-600 text-xs py-8"><div className="text-2xl mb-2">🎵</div>Nenhum áudio importado</div>
              )}
            </div>
          </div>
        )}

        {/* Shapes Tab (NEW) */}
        {sidebarTab === "shapes" && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-editor-border">
              <h3 className="text-xs font-semibold text-zinc-300 mb-2">Formas Gráficas</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {SHAPES.map((shape) => (
                <button
                  key={shape.type}
                  onClick={() => addShapeToTimeline(shape.type)}
                  className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-zinc-800 transition-colors mb-1 text-left"
                >
                  <span className="text-xl w-8 text-center">{shape.icon}</span>
                  <span className="text-xs text-zinc-300">{shape.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Elements Tab */}
        {sidebarTab === "elements" && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-editor-border">
              <h3 className="text-xs font-semibold text-zinc-300 mb-2">Elementos na Timeline</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {(project?.elements || []).map((el) => (
                <div key={el.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-zinc-800 cursor-pointer mb-1" onClick={() => useProjectStore.getState().selectElement(el.id)}>
                  <span className="text-sm">{el.type === "video" && "🎥"}{el.type === "image" && "🖼️"}{el.type === "text" && "T"}{el.type === "audio" && "🎵"}{el.type === "shape" && "◆"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white truncate">{el.name}</div>
                    <div className="text-[10px] text-zinc-500">{formatTime(el.startFrame)} → {formatTime(el.startFrame + el.durationInFrames)}</div>
                  </div>
                </div>
              ))}
              {(!project?.elements || project.elements.length === 0) && (
                <div className="text-center text-zinc-600 text-xs py-8"><div className="text-2xl mb-2">📦</div>Nenhum elemento na timeline</div>
              )}
            </div>
          </div>
        )}

        {/* Style Tab */}
        {sidebarTab === "style" && (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-3">
              <EditStylePanel />
            </div>
          </div>
        )}

        {/* Subtitles Tab */}
        {sidebarTab === "subtitles" && (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-3">
              <SubtitlePanel />
            </div>
          </div>
        )}

        {/* Fonts Tab */}
        {sidebarTab === "fonts" && (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-3">
              <FontManager />
            </div>
          </div>
        )}

        {/* Music Tab */}
        {sidebarTab === "music" && (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-3">
              <MusicPanel />
            </div>
          </div>
        )}

        {/* Templates Tab (NEW) */}
        {sidebarTab === "templates" && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-editor-border">
              <h3 className="text-xs font-semibold text-zinc-300 mb-2">Templates de Motion</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => {
                    if (!project) return;
                    const template = tpl.generator(project.format);
                    loadProject(template);
                  }}
                  className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-zinc-800 transition-colors mb-1 text-left"
                >
                  <span className="text-xl">{tpl.icon}</span>
                  <div>
                    <div className="text-xs text-white font-medium">{tpl.name}</div>
                    <div className="text-[10px] text-zinc-500">{tpl.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
