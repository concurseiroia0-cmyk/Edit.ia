"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import { processCommand, getHistory } from "@/engine/commands/commands";
import { useSpeechRecognition } from "@/voice/useSpeechRecognition";
import { CommandHistoryEntry } from "@/engine/commands/types";

export const CommandPanel: React.FC<{ embedded?: boolean }> = ({ embedded }) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string; timestamp: number }[]
  >([]);
  const [processing, setProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleTranscript = useCallback((text: string) => {
    setInput(text);
    // Auto-submit after voice transcription
    setTimeout(() => {
      handleSubmit(text);
    }, 300);
  }, []);

  const { isListening, isSupported, error: voiceError, toggle } = useSpeechRecognition(handleTranscript);

  const store = useProjectStore;

  // Listen for quick-command events from QuickActions
  useEffect(() => {
    const handler = (e: CustomEvent) => {
      if (e.detail?.command) {
        handleSubmit(e.detail.command);
      }
    };
    window.addEventListener("quick-command", handler as any);
    return () => window.removeEventListener("quick-command", handler as any);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const addMessage = (role: "user" | "assistant", text: string) => {
    setMessages((prev) => [...prev.slice(-50), { role, text, timestamp: Date.now() }]);
  };

  const handleSubmit = async (text?: string) => {
    const commandText = (text || input).trim();
    if (!commandText) return;

    addMessage("user", commandText);
    setInput("");
    setProcessing(true);

    // Small delay for UX
    await new Promise((r) => setTimeout(r, 100));

    const currentState = store.getState();
    const result = processCommand(commandText, currentState);

    addMessage("assistant", result.message);
    setProcessing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleUndo = () => {
    const currentState = store.getState();
    const result = processCommand("desfazer", currentState);
    addMessage("assistant", result.message);
  };

  return (
    <div className="flex flex-col h-full bg-editor-surface border-l border-editor-border">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <div className="flex items-center gap-2">
          <span className="text-sm">💬</span>
          <span className="text-xs font-semibold text-zinc-300">Assistente</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleUndo}
            className="btn-icon text-xs"
            title="Desfazer último comando"
          >
            ↩️
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-zinc-600 text-xs py-8">
            <div className="text-2xl mb-2">🎙️</div>
            <p className="mb-2">Digite ou fale um comando.</p>
            <div className="text-left space-y-1 text-[10px] text-zinc-700 mt-4">
              <p>Exemplos:</p>
              <p>"Adicione um texto escrito OLÁ"</p>
              <p>"Faça ele entrar pela esquerda"</p>
              <p>"Coloque no segundo 3"</p>
              <p>"Deixa maior"</p>
              <p>"Explique o projeto"</p>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 text-xs ${
                msg.role === "user"
                  ? "bg-blue-600/20 text-blue-200 border border-blue-600/30"
                  : "bg-zinc-800 text-zinc-300 border border-zinc-700"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}

        {processing && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-500 border border-zinc-700">
              <span className="animate-pulse">Processando...</span>
            </div>
          </div>
        )}

        {voiceError && (
          <div className="text-[10px] text-red-400 text-center">{voiceError}</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-editor-border">
        <div className="flex gap-2">
          {/* Voice button */}
          <button
            onClick={toggle}
            disabled={!isSupported}
            className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
              isListening
                ? "bg-red-500 text-white animate-pulse"
                : isSupported
                ? "bg-zinc-700 hover:bg-zinc-600 text-zinc-300"
                : "bg-zinc-800 text-zinc-600 cursor-not-allowed"
            }`}
            title={isSupported ? (isListening ? "Parar de ouvir" : "Falar comando") : "Speech não suportado"}
          >
            {isListening ? "🔴" : "🎤"}
          </button>

          {/* Text input */}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Ouvindo..." : "Digite um comando..."}
            className="flex-1 bg-zinc-800 border border-zinc-600 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition-colors"
            disabled={processing}
          />

          {/* Send button */}
          <button
            onClick={() => handleSubmit()}
            disabled={!input.trim() || processing}
            className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-600 text-white flex items-center justify-center transition-colors text-sm"
          >
            ➤
          </button>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between mt-2">
          <span className="text-[10px] text-zinc-600">
            {isListening ? (
              <span className="text-red-400">🔴 Gravando...</span>
            ) : (
              <span>{messages.length} mensagens</span>
            )}
          </span>
          <span className="text-[10px] text-zinc-600">
            Enter para enviar
          </span>
        </div>
      </div>
    </div>
  );
};
