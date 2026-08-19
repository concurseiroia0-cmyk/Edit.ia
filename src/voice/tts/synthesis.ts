// ─── TTS (Text-to-Speech) Layer ──────────────────────────────────────
// Uses Web Speech Synthesis API (browser-native, no external deps).
// Architecture allows swapping to a different TTS engine in the future.

export interface TTSConfig {
  text: string;
  voiceName: string;
  rate: number; // 0.5 - 2.0
  pitch: number; // 0 - 2
  volume: number; // 0 - 1
}

export interface TTSVoice {
  name: string;
  lang: string;
  gender: "male" | "female" | "unknown";
  label: string;
}

// ─── Available Voices ────────────────────────────────────────────────
let cachedVoices: TTSVoice[] = [];

export function isTTSSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getAvailableVoices(): TTSVoice[] {
  if (!isTTSSupported()) return [];

  const synth = window.speechSynthesis;
  const raw = synth.getVoices();

  if (raw.length === 0) return cachedVoices;

  cachedVoices = raw
    .filter((v) => v.lang.startsWith("pt") || v.lang.startsWith("en"))
    .map((v) => ({
      name: v.name,
      lang: v.lang,
      gender: detectGender(v.name),
      label: formatVoiceLabel(v.name, v.lang),
    }));

  return cachedVoices;
}

function detectGender(name: string): "male" | "female" | "unknown" {
  const lower = name.toLowerCase();
  if (/female|femin|woman|maria|paula|lucia|helena|brasil.*fem|pt.*br.*f/.test(lower)) return "female";
  if (/male|masculin|man|joao|pedro|antonio|brasil.*m|pt.*br.*m/.test(lower)) return "male";
  return "unknown";
}

function formatVoiceLabel(name: string, lang: string): string {
  const shortLang = lang.split("-")[0].toUpperCase();
  return `${name.split(" ").slice(0, 2).join(" ")} (${shortLang})`;
}

// ─── Synthesize Speech ──────────────────────────────────────────────
export function synthesizeSpeech(config: TTSConfig): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!isTTSSupported()) {
      reject(new Error("Speech synthesis not supported in this browser"));
      return;
    }

    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(config.text);
    utterance.rate = config.rate;
    utterance.pitch = config.pitch;
    utterance.volume = config.volume;

    // Find voice
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.name === config.voiceName);
    if (voice) utterance.voice = voice;

    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(new Error(String(e.error)));

    synth.cancel();
    synth.speak(utterance);
  });
}

// ─── Stop Speech ─────────────────────────────────────────────────────
export function stopSpeech(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

// ─── Get Pre-configured Voice Profiles ──────────────────────────────
export interface VoiceProfile {
  id: string;
  label: string;
  description: string;
  config: Partial<TTSConfig>;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  { id: "natural", label: "Natural", description: "Voz neutra e clara", config: { rate: 1, pitch: 1 } },
  { id: "energetic", label: "Energética", description: "Voz animada e rápida", config: { rate: 1.15, pitch: 1.1 } },
  { id: "calm", label: "Calma", description: "Voz suave e pausada", config: { rate: 0.9, pitch: 0.95 } },
  { id: "commercial", label: "Comercial", description: "Voz profissional de anúncio", config: { rate: 1.05, pitch: 1 } },
  { id: "dramatic", label: "Dramática", description: "Voz com impacto", config: { rate: 0.95, pitch: 0.9 } },
];

// ─── Narrate Script (generate audio for each scene) ─────────────────
export interface NarrationSegment {
  sceneId: string;
  text: string;
  duration: number; // estimated seconds
}

export function estimateNarrationDuration(text: string, rate: number = 1): number {
  // Portuguese: ~150 words per minute at rate 1
  const words = text.split(/\s+/).length;
  const wordsPerMinute = 150 * rate;
  return (words / wordsPerMinute) * 60;
}
