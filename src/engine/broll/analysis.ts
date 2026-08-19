import { Transcript, TranscriptSegment, TopicSegment } from "./types";

// ─── Portuguese/English Visual Keyword Map ───────────────────────────
// Maps abstract concepts to visual search terms
const VISUAL_KEYWORD_MAP: Record<string, string[]> = {
  // Sleep / Health
  sono: ["sleep", "person sleeping", "bedroom night"],
  dormir: ["sleeping", "person sleeping bed"],
  cansaço: ["tired person", "fatigue", "exhaustion"],
  produtividade: ["productivity", "workspace", "planning"],
  saúde: ["health", "wellness", "healthy person"],
  exercício: ["exercise", "workout", "fitness"],
  treino: ["gym workout", "training", "fitness"],
  musculação: ["weightlifting", "gym", "muscles"],
  academia: ["gym", "fitness center", "workout"],
  dieta: ["healthy food", "nutrition", "diet"],

  // Money / Finance
  dinheiro: ["money", "cash", "finance"],
  investir: ["investment", "stock market", "finance"],
  investimento: ["investment growth", "financial planning"],
  poupança: ["saving money", "piggy bank", "savings"],
  trabalho: ["office work", "person working", "workspace"],
  empresa: ["business", "office", "corporate"],
  salário: ["salary", "income", "paycheck"],
  lucro: ["profit", "growth chart", "business success"],

  // Technology
  tecnologia: ["technology", "computer", "innovation"],
  celular: ["smartphone", "mobile phone", "device"],
  computador: ["computer", "laptop", "screen"],
  internet: ["internet", "web", "online"],
  código: ["programming", "code", "developer"],
  inteligência: ["AI", "brain", "technology"],
  futuro: ["futuristic", "innovation", "future tech"],

  // Emotions / People
  feliz: ["happy person", "smile", "joy"],
  triste: ["sad person", "melancholy", "lonely"],
  motivação: ["motivation", "success", "inspiration"],
  sucesso: ["success", "achievement", "celebration"],
  fracasso: ["failure", "frustration", "trying again"],
  medo: ["fear", "scared", "anxiety"],
  amor: ["love", "heart", "couple"],
  família: ["family", "parents children", "together"],

  // General concepts
  tempo: ["clock", "time passing", "hourglass"],
  crescimento: ["growth", "progress", "development"],
  mudança: ["change", "transformation", "new beginning"],
  aprendizado: ["learning", "education", "study"],
  conhecimento: ["knowledge", "books", "studying"],
  mercado: ["market", "shopping", "store"],
  comida: ["food", "cooking", "meal"],
  casa: ["house", "home", "living room"],
  cidade: ["city", "urban", "skyline"],
  natureza: ["nature", "forest", "mountains"],
  praia: ["beach", "ocean", "waves"],
  carro: ["car", "driving", "road"],
  avião: ["airplane", "travel", "flight"],
  viagem: ["travel", "journey", "adventure"],
};

// ─── Common Portuguese Stop Words ────────────────────────────────────
const STOP_WORDS = new Set([
  "o", "a", "os", "as", "um", "uma", "uns", "umas",
  "de", "do", "da", "dos", "das", "em", "no", "na",
  "nos", "nas", "por", "para", "com", "sem", "sob",
  "que", "quem", "qual", "quando", "onde", "como",
  "eu", "tu", "ele", "ela", "nós", "vocês", "eles", "elas",
  "meu", "minha", "teu", "tua", "seu", "sua",
  "isso", "isto", "aquilo", "esse", "essa", "este", "esta",
  "muito", "mais", "menos", "bem", "mal", "já",
  "e", "ou", "mas", "porém", "então", "porque",
  "vai", "vamos", "falar", "hoje", "sobre",
  "todo", "toda", "cada", "outro", "outra",
  "aqui", "ali", "lá", "cá", "agora",
  "também", "ainda", "sempre", "nunca",
]);

// ─── Extract Keywords from Text ──────────────────────────────────────
function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\sàáâãéêíóôõúüç]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  return Array.from(new Set(words));
}

// ─── Map Keywords to Visual Concepts ─────────────────────────────────
function keywordsToConcepts(keywords: string[]): string[] {
  const concepts: string[] = [];

  for (const keyword of keywords) {
    // Direct match
    if (VISUAL_KEYWORD_MAP[keyword]) {
      concepts.push(...VISUAL_KEYWORD_MAP[keyword]);
    }
    // Partial match
    for (const [key, values] of Object.entries(VISUAL_KEYWORD_MAP)) {
      if (keyword.includes(key) || key.includes(keyword)) {
        concepts.push(...values);
      }
    }
  }

  return Array.from(new Set(concepts)).slice(0, 5); // max 5 concepts per segment
}

// ─── Generate Search Queries from Concepts ───────────────────────────
function conceptsToQueries(concepts: string[], text: string): string[] {
  const queries: string[] = [...concepts];

  // Also add the full text as a search query (often works surprisingly well)
  const shortText = text.slice(0, 80);
  if (shortText.length > 10) {
    queries.push(shortText);
  }

  return Array.from(new Set(queries)).slice(0, 4); // max 4 queries per segment
}

// ─── Split Transcript into Topic Segments ────────────────────────────
export function analyzeTranscript(segments: TranscriptSegment[]): TopicSegment[] {
  const topics: TopicSegment[] = [];

  // Group segments into topic chunks (2-3 sentences each)
  const chunks = groupIntoChunks(segments, 3);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const text = chunk.map((s) => s.text).join(" ");
    const start = chunk[0].start;
    const end = chunk[chunk.length - 1].end;

    // Skip very short segments (< 2 seconds)
    if (end - start < 2) continue;

    // Check if this segment is visual (has concrete concepts)
    const keywords = extractKeywords(text);
    const concepts = keywordsToConcepts(keywords);
    const queries = conceptsToQueries(concepts, text);

    // Calculate confidence (how likely this segment benefits from B-roll)
    const confidence = calculateVisualConfidence(text, keywords, concepts);

    topics.push({
      id: `topic-${i}`,
      text,
      start,
      end,
      concepts,
      queries,
      confidence,
    });
  }

  return topics;
}

// ─── Group Segments into Chunks ──────────────────────────────────────
function groupIntoChunks(
  segments: TranscriptSegment[],
  maxPerChunk: number
): TranscriptSegment[][] {
  const chunks: TranscriptSegment[][] = [];
  let current: TranscriptSegment[] = [];
  let chunkDuration = 0;

  for (const seg of segments) {
    current.push(seg);
    chunkDuration += seg.end - seg.start;

    if (current.length >= maxPerChunk || chunkDuration >= 8) {
      chunks.push(current);
      current = [];
      chunkDuration = 0;
    }
  }

  if (current.length > 0) chunks.push(current);
  return chunks;
}

// ─── Calculate Visual Confidence ─────────────────────────────────────
function calculateVisualConfidence(
  text: string,
  keywords: string[],
  concepts: string[]
): number {
  let score = 0;

  // More concepts = more visual potential
  score += Math.min(concepts.length * 0.2, 0.6);

  // Longer text = more interesting for B-roll
  if (text.length > 50) score += 0.1;
  if (text.length > 100) score += 0.1;

  // Concrete nouns suggest visual content
  const concreteWords = keywords.filter((k) =>
    VISUAL_KEYWORD_MAP[k] !== undefined
  );
  score += Math.min(concreteWords.length * 0.15, 0.3);

  // Abstract words reduce score slightly
  const abstractWords = ["ideia", "conceito", "pensar", "ideias", "saber"];
  const hasAbstract = keywords.some((k) => abstractWords.includes(k));
  if (hasAbstract) score -= 0.1;

  return Math.max(0, Math.min(1, score));
}

// ─── Determine When to Insert B-Roll ─────────────────────────────────
export function shouldInsertBRoll(
  topic: TopicSegment,
  intensity: "light" | "medium" | "intense"
): boolean {
  const thresholds = { light: 0.6, medium: 0.35, intense: 0.15 };
  const threshold = thresholds[intensity] || 0.35;
  return topic.confidence >= threshold;
}

// ─── Calculate B-Roll Duration ───────────────────────────────────────
export function calculateBRollDuration(
  topicStart: number,
  topicEnd: number,
  intensity: "light" | "medium" | "intense",
  minDuration: number,
  maxDuration: number
): number {
  const segmentDuration = topicEnd - topicStart;
  const fraction = intensity === "light" ? 0.3 : intensity === "intense" ? 0.7 : 0.5;
  const desired = segmentDuration * fraction;
  return Math.max(minDuration, Math.min(maxDuration, desired));
}
