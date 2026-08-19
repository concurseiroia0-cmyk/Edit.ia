"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  startTranscription,
  stopTranscription,
  isSpeechRecognitionSupported,
  TranscriptionResult,
} from "./transcription";

export function useSpeechRecognition(onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported] = useState(() => isSpeechRecognitionSupported());
  const [error, setError] = useState<string | null>(null);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const start = useCallback(() => {
    setError(null);
    startTranscription(
      (result: TranscriptionResult) => {
        onTranscriptRef.current(result.text);
      },
      (listening: boolean) => {
        setIsListening(listening);
      },
      (error: string) => {
        setError(error);
        setIsListening(false);
      },
      { language: "pt-BR", continuous: false }
    );
  }, []);

  const stop = useCallback(() => {
    stopTranscription();
    setIsListening(false);
  }, []);

  const toggle = useCallback(() => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  }, [isListening, start, stop]);

  return {
    isListening,
    isSupported,
    error,
    start,
    stop,
    toggle,
  };
}
