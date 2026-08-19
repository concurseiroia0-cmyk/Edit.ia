"use client";

import React from "react";

export const WelcomeScreen: React.FC<{
  onChooseCreate: () => void;
  onChooseEdit: () => void;
}> = ({ onChooseCreate, onChooseEdit }) => {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-editor-bg">
      <div className="text-center max-w-md px-8">
        {/* Logo */}
        <div className="text-5xl mb-6">🎬</div>
        <h1 className="text-2xl font-bold text-white mb-2">VideoStudio</h1>
        <p className="text-sm text-zinc-500 mb-10">
          Crie ou edite vídeos usando texto ou voz.
        </p>

        {/* Two main options */}
        <div className="space-y-3">
          <button
            onClick={onChooseCreate}
            className="w-full p-5 rounded-2xl border border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:border-zinc-600 transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl group-hover:scale-110 transition-transform">✨</span>
              <div>
                <div className="text-base font-semibold text-white">Criar um vídeo</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Comece do zero com uma ideia ou briefing
                </div>
              </div>
            </div>
          </button>

          <button
            onClick={onChooseEdit}
            className="w-full p-5 rounded-2xl border border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:border-zinc-600 transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl group-hover:scale-110 transition-transform">🎬</span>
              <div>
                <div className="text-base font-semibold text-white">Editar um vídeo</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Importe um vídeo e edite com assistente
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Subtle hint */}
        <p className="text-[10px] text-zinc-700 mt-8">
          Funciona 100% local · Sem internet necessária
        </p>
      </div>
    </div>
  );
};
