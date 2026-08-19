/**
 * Voice Transcription Layer
 * Uses the Web Speech API (SpeechRecognition) for browser-native speech-to-text.
 * No external API needed. Works offline in most browsers.
 *
 * This abstraction allows swapping the backend later (e.g., Whisper, faster-whisper).
 */

export interface TranscriptionResult {
  text: string;
  language: string;
  confidence: number;
}

export interface TranscriptionOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
}

type TranscriptionCallback = (result: TranscriptionResult) => void;
type StateCallback = (listening: boolean) => void;
type ErrorCallback = (error: string) => void;

// ─── SpeechRecognition Setup ─────────────────────────────────────────
const SpeechRecognition =
  typeof window !== "undefined"
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null;

export function isSpeechRecognitionSupported(): boolean {
  return !!SpeechRecognition;
}

// ─── Transcription Session ───────────────────────────────────────────
let recognition: any = null;
let isCurrentlyListening = false;

export function startTranscription(
  onResult: TranscriptionCallback,
  onStateChange: StateCallback,
  onError: ErrorCallback,
  options: TranscriptionOptions = {}
): void {
  if (!SpeechRecognition) {
    onError("Speech Recognition não suportado neste navegador.");
    return;
  }

  if (recognition) {
    stopTranscription();
  }

  recognition = new SpeechRecognition();
  recognition.lang = options.language || "pt-BR";
  recognition.continuous = options.continuous ?? false;
  recognition.interimResults = options.interimResults ?? false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    const last = event.results[event.results.length - 1];
    if (last.isFinal) {
      const result: TranscriptionResult = {
        text: last[0].transcript.trim(),
        language: recognition.lang,
        confidence: last[0].confidence,
      };
      onResult(result);
    }
  };

  recognition.onstart = () => {
    isCurrentlyListening = true;
    onStateChange(true);
  };

  recognition.onend = () => {
    isCurrentlyListening = false;
    onStateChange(false);
  };

  recognition.onerror = (event: any) => {
    isCurrentlyListening = false;
    onStateChange(false);
    const errorMessages: Record<string, string> = {
      "no-speech": "Nenhuma voz detectada. Tente novamente.",
      "audio-capture": "Erro ao capturar áudio. Verifique o microfone.",
      "not-allowed": "Permissão de microfone negada. Habilite nas configurações.",
      "network": "Erro de rede. Verifique sua conexão.",
      "aborted": "Gravação interrompida.",
    };
    onError(errorMessages[event.error] || `Erro: ${event.error}`);
  };

  try {
    recognition.start();
  } catch (err: any) {
    onError(`Erro ao iniciar: ${err.message}`);
  }
}

export function stopTranscription(): void {
  if (recognition) {
    try {
      recognition.stop();
    } catch {}
    recognition = null;
  }
  isCurrentlyListening = false;
}

export function isListening(): boolean {
  return isCurrentlyListening;
}

// ─── Get available languages ─────────────────────────────────────────
export function getSupportedLanguages(): { code: string; name: string }[] {
  return [
    { code: "pt-BR", name: "Português (Brasil)" },
    { code: "en-US", name: "English (US)" },
    { code: "es-ES", name: "Español" },
  ];
}
