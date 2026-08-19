// ─── AI Director Auto-Review Engine ──────────────────────────────────
// Analyzes the project state and identifies issues + suggestions.
import { Project, TimelineElement, DEFAULT_FPS } from "../../types/project";
import { EditStyleName } from "../../types/editProfile";

// ─── Review Issue ────────────────────────────────────────────────────
export type IssueSeverity = "warning" | "suggestion" | "info";
export type IssueCategory = "rhythm" | "visual" | "audio" | "text" | "broll" | "cta" | "style" | "duration";

export interface ReviewIssue {
  id: string;
  severity: IssueSeverity;
  category: IssueCategory;
  sceneIndex: number | null; // null = global
  title: string;
  description: string;
  suggestion: string;
  autoFix?: AutoFixAction;
}

export interface AutoFixAction {
  type: string;
  payload: Record<string, any>;
  description: string;
}

export interface ReviewResult {
  issues: ReviewIssue[];
  score: number; // 0-100
  summary: string;
}

// ─── Analyze Project ─────────────────────────────────────────────────
export function reviewProject(project: Project): ReviewResult {
  const issues: ReviewIssue[] = [];
  const fps = project.fps || DEFAULT_FPS;
  const totalSeconds = project.totalDurationInFrames / fps;
  const elements = project.elements;

  // ─── Duration Checks ─────────────────────────────────────
  if (totalSeconds < 5) {
    issues.push({
      id: "dur-short",
      severity: "warning",
      category: "duration",
      sceneIndex: null,
      title: "Vídeo muito curto",
      description: `Duração de ${totalSeconds.toFixed(1)}s pode ser insuficiente.`,
      suggestion: "Considere pelo menos 10 segundos para um vídeo eficaz.",
    });
  }

  if (totalSeconds > 120) {
    issues.push({
      id: "dur-long",
      severity: "suggestion",
      category: "duration",
      sceneIndex: null,
      title: "Vídeo longo",
      description: `${totalSeconds.toFixed(1)}s pode perder a atenção do público.`,
      suggestion: "Para redes sociais, 15-30 segundos é o ideal.",
    });
  }

  // ─── Element Count ───────────────────────────────────────
  const textEls = elements.filter((e) => e.type === "text");
  const imageEls = elements.filter((e) => e.type === "image");
  const audioEls = elements.filter((e) => e.type === "audio");

  if (textEls.length === 0) {
    issues.push({
      id: "no-text",
      severity: "warning",
      category: "text",
      sceneIndex: null,
      title: "Sem texto no vídeo",
      description: "Não há nenhum elemento de texto.",
      suggestion: "Adicione textos para comunicar sua mensagem.",
    });
  }

  // ─── Text Duration Check ──────────────────────────────────
  for (const text of textEls) {
    const textDuration = text.durationInFrames / fps;
    if (textDuration < 1) {
      issues.push({
        id: `text-short-${text.id}`,
        severity: "warning",
        category: "text",
        sceneIndex: null,
        title: `"${(text as any).content?.slice(0, 20) || "Texto"}" aparece muito rápido`,
        description: `${textDuration.toFixed(1)}s não é suficiente para ler.`,
        suggestion: "Aumente a duração para pelo menos 2 segundos.",
        autoFix: {
          type: "UPDATE_ELEMENT",
          payload: { id: text.id, updates: { durationInFrames: Math.round(fps * 2.5) } },
          description: "Aumentar duração do texto",
        },
      });
    }
  }

  // ─── Audio Checks ────────────────────────────────────────
  if (audioEls.length === 0 && totalSeconds > 10) {
    issues.push({
      id: "no-audio",
      severity: "suggestion",
      category: "audio",
      sceneIndex: null,
      title: "Sem áudio",
      description: "O vídeo não possui música ou narração.",
      suggestion: "Adicione música de fundo para tornar o vídeo mais envolvente.",
    });
  }

  // ─── Visual Variety ──────────────────────────────────────
  if (imageEls.length === 0 && textEls.length > 3 && totalSeconds > 15) {
    issues.push({
      id: "text-heavy",
      severity: "suggestion",
      category: "visual",
      sceneIndex: null,
      title: "Poucos elementos visuais",
      description: "O vídeo é composto apenas por texto.",
      suggestion: "Adicione imagens, B-roll ou elementos gráficos para variar.",
    });
  }

  // ─── CTA Check ───────────────────────────────────────────
  const hasCTA = textEls.some((t) => {
    const content = ((t as any).content || "").toLowerCase();
    return /compre|experimente|acesse|clique|saiba|garanta|confira|assine/.test(content);
  });

  if (!hasCTA && totalSeconds >= 15) {
    issues.push({
      id: "no-cta",
      severity: "suggestion",
      category: "cta",
      sceneIndex: null,
      title: "Sem chamada para ação (CTA)",
      description: "O vídeo não possui um CTA claro.",
      suggestion: "Adicione um CTA como 'Compre agora' ou 'Saiba mais'.",
    });
  }

  // ─── Animation Check ─────────────────────────────────────
  const animatedEls = elements.filter(
    (e) => e.animation?.entrance?.preset !== "none" || e.animation?.exit?.preset !== "none"
  );
  if (elements.length > 3 && animatedEls.length === 0) {
    issues.push({
      id: "no-animation",
      severity: "suggestion",
      category: "style",
      sceneIndex: null,
      title: "Sem animações",
      description: "Nenhum elemento possui animação de entrada/saída.",
      suggestion: "Adicione animações para tornar o vídeo mais dinâmico.",
    });
  }

  // ─── Opacity Check ───────────────────────────────────────
  const lowOpacity = elements.filter((e) => e.opacity < 0.5 && e.opacity > 0);
  for (const el of lowOpacity) {
    issues.push({
      id: `low-opacity-${el.id}`,
      severity: "info",
      category: "visual",
      sceneIndex: null,
      title: `"${el.name}" com opacidade baixa`,
      description: `Opacidade de ${Math.round(el.opacity * 100)}% pode ficar difícil de ver.`,
      suggestion: "Considere aumentar a opacidade.",
    });
  }

  // ─── Music Volume (from editProfile) ─────────────────────
  if (project.musicConfig?.mode !== "none" && project.musicConfig?.volume > 0.5) {
    issues.push({
      id: "music-loud",
      severity: "warning",
      category: "audio",
      sceneIndex: null,
      title: "Música muito alta",
      description: `Volume em ${Math.round(project.musicConfig.volume * 100)}% pode competir com a narração.`,
      suggestion: "Reduza para 15-25% quando houver voz.",
      autoFix: {
        type: "UPDATE_MUSIC_VOLUME",
        payload: { volume: 0.2 },
        description: "Reduzir volume da música",
      },
    });
  }

  // ─── Score Calculation ────────────────────────────────────
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const suggestionCount = issues.filter((i) => i.severity === "suggestion").length;
  const score = Math.max(0, 100 - warningCount * 15 - suggestionCount * 8);

  const summary =
    issues.length === 0
      ? "Seu vídeo está ótimo! 🎉"
      : `Encontrei ${issues.length} ponto${issues.length > 1 ? "s" : ""} que pode${issues.length > 1 ? "m" : ""} melhorar.`;

  return { issues, score, summary };
}

// ─── Apply Auto-Fixes ────────────────────────────────────────────────
export function applyAutoFixes(
  project: Project,
  issues: ReviewIssue[],
  applyAll: boolean = true
): { project: Project; applied: string[] } {
  let updated = { ...project };
  const applied: string[] = [];

  for (const issue of issues) {
    if (!issue.autoFix) continue;
    if (!applyAll && issue.severity !== "warning") continue;

    const fix = issue.autoFix;

    if (fix.type === "UPDATE_ELEMENT") {
      const { id, updates } = fix.payload;
      updated = {
        ...updated,
        elements: updated.elements.map((el) =>
          el.id === id ? { ...el, ...updates } as any : el
        ),
      };
      applied.push(fix.description);
    }

    if (fix.type === "UPDATE_MUSIC_VOLUME") {
      updated = {
        ...updated,
        musicConfig: { ...updated.musicConfig, volume: fix.payload.volume },
      };
      applied.push(fix.description);
    }
  }

  return { project: updated, applied };
}
