// ─── AI Video Director ───────────────────────────────────────────────
// Rule-based director that generates scripts and scenes from briefings.
// No LLM needed — uses templates and pattern matching.
import {
  Briefing, Script, ScriptLine, Scene, SceneElement, VideoPlan,
  VideoType, ScenePurpose, VIDEO_TYPE_PRESETS, defaultVideoPlan,
} from "../types";
import { DEFAULT_FPS } from "../../types/project";

// ─── Generate Script from Briefing ───────────────────────────────────
export function generateScript(briefing: Briefing): Script {
  const preset = VIDEO_TYPE_PRESETS.find((p) => p.value === briefing.videoType);
  const structure = preset?.structure || ["hook", "content", "cta"];
  const totalSeconds = briefing.duration;
  const sceneCount = structure.length;
  const secondsPerScene = totalSeconds / sceneCount;

  const lines: ScriptLine[] = structure.map((purpose, i) => {
    const start = i * secondsPerScene;
    const text = generateSceneText(purpose, briefing);
    return {
      id: `line-${i}`,
      sceneIndex: i,
      text,
      narration: text,
      duration: secondsPerScene,
      purpose,
    };
  });

  return {
    title: generateTitle(briefing),
    lines,
    totalDuration: totalSeconds,
  };
}

// ─── Generate Text per Scene Purpose ─────────────────────────────────
function generateSceneText(purpose: string, briefing: Briefing): string {
  const desc = briefing.description || "isto";
  const ctaText = briefing.cta || "Saiba mais";

  const templates: Record<string, string[]> = {
    hook: [
      "Você sabia disso?",
      "Olha só isso!",
      "Isso vai mudar tudo.",
      "Preste atenção nisso.",
      "Você precisa ver isso.",
    ],
    problem: [
      "O problema é que ninguém fala sobre isso.",
      "Mas existe um problema.",
      "A maioria das pessoas não sabe disso.",
    ],
    solution: [
      "A solução está aqui.",
      "É mais simples do que parece.",
      "A resposta é essa.",
    ],
    benefit: [
      "E o melhor: funciona de verdade.",
      "Os resultados falam por si.",
      "Veja os benefícios.",
    ],
    proof: [
      "Não acredita? Veja os resultados.",
      "Milhares de pessoas já comprovaram.",
      "Os números não mentem.",
    ],
    cta: [ctaText, "Não perca tempo.", "Garanta já o seu."],
    intro: [`Vamos falar sobre ${desc}.`, `Hoje vou te mostrar algo incrível.`],
    content: [`Veja como funciona: ${desc}.`, `Isso é ${desc}.`],
    summary: [`Resumindo: ${desc}.`, `Em resumo, é isso.`],
    showcase: [`Conheça ${desc}.`, `Apresentamos: ${desc}.`],
    feature: ["Mais leve.", "Mais rápido.", "Mais eficiente.", "Mais inteligente."],
    personal: [`Minha experiência com ${desc}.`, `Isso mudou minha rotina.`],
    recommendation: ["Eu recomendo.", "Vale muito a pena.", "Testem vocês mesmos."],
    attention: ["Atenção!", "Não perca!", "Oferta especial!"],
    offer: [`Oferta exclusiva: ${desc}.`, `Só por tempo limitado.`],
    urgency: ["Últimas unidades!", "Só hoje!", "Não espere mais!"],
    quote: [`"${desc}"`, `"Essa frase mudou minha vida."`],
    context: ["Deixa eu explicar o contexto.", "Para entender isso..."],
    lesson: ["A lição é clara.", "Isso nos ensina algo importante."],
    inspiration: ["Você consegue.", "Acredite no processo.", "Vá em frente!"],
    story: [`Conta a história de ${desc}.`, `Tem uma história por trás disso.`],
    explanation: [`Vou explicar como funciona: ${desc}.`, `É simples de entender.`],
    transition: ["Agora veja isso...", "Próximo passo..."],
  };

  const options = templates[purpose] || templates["content"];
  return options[Math.floor(Math.random() * options.length)];
}

function generateTitle(briefing: Briefing): string {
  const desc = briefing.description || "Vídeo";
  return `${desc.slice(0, 50)} — ${briefing.videoType.replace(/_/g, " ")}`;
}

// ─── Generate Scenes from Script ─────────────────────────────────────
export function generateScenes(script: Script, briefing: Briefing): Scene[] {
  const fps = DEFAULT_FPS;
  let currentTime = 0;

  return script.lines.map((line, i) => {
    const durFrames = Math.round(line.duration * fps);
    const startFrames = Math.round(currentTime * fps);

    const elements = generateSceneElements(line, briefing, fps, durFrames);

    const scene: Scene = {
      id: `scene-${i}`,
      index: i,
      start: currentTime,
      duration: line.duration,
      purpose: line.purpose as ScenePurpose,
      narration: line.narration,
      elements,
      transition: i === 0 ? "none" : "fade",
      background: "#000000",
      notes: "",
    };

    currentTime += line.duration;
    return scene;
  });
}

// ─── Generate Elements for a Scene ───────────────────────────────────
function generateSceneElements(
  line: ScriptLine,
  briefing: Briefing,
  fps: number,
  durFrames: number
): SceneElement[] {
  const elements: SceneElement[] = [];
  const w = briefing.format === "9:16" ? 1080 : briefing.format === "16:9" ? 1920 : 1080;
  const h = briefing.format === "9:16" ? 1920 : briefing.format === "16:9" ? 1080 : 1080;

  // User-provided product/logo assets
  const userAssets = briefing.userAssets;

  if (line.purpose === "hook" || line.purpose === "attention") {
    // Bold text
    elements.push(makeTextElement({
      content: line.text.toUpperCase(),
      x: w / 2, y: h * 0.4,
      fontSize: Math.round(w * 0.06),
      fontWeight: 900,
      color: "#ffffff",
      startOffset: 0,
      durationInFrames: durFrames,
      entrance: "popIn",
      exit: "fadeOut",
      fps,
    }));

    // Product if provided
    const product = userAssets.find((a) => a.role === "product");
    if (product) {
      elements.push(makeImageElement({
        src: product.src,
        x: w / 2, y: h * 0.7,
        scaleX: 1, scaleY: 1,
        startOffset: Math.round(fps * 0.3),
        durationInFrames: durFrames - Math.round(fps * 0.3),
        entrance: "scaleIn",
        exit: "fadeOut",
        motion: "slowZoom",
        fps,
      }));
    }
  } else if (line.purpose === "cta") {
    // CTA button style
    elements.push(makeTextElement({
      content: (briefing.cta || "SAIBA MAIS").toUpperCase(),
      x: w / 2, y: h * 0.55,
      fontSize: Math.round(w * 0.055),
      fontWeight: 900,
      color: "#ffffff",
      backgroundColor: "#2563eb",
      startOffset: 0,
      durationInFrames: durFrames,
      entrance: "scaleIn",
      exit: "scaleOut",
      fps,
    }));

    // Logo if provided
    const logo = userAssets.find((a) => a.role === "logo");
    if (logo) {
      elements.push(makeImageElement({
        src: logo.src,
        x: w / 2, y: h * 0.35,
        scaleX: 0.6, scaleY: 0.6,
        startOffset: Math.round(fps * 0.5),
        durationInFrames: durFrames - Math.round(fps * 0.5),
        entrance: "fadeIn",
        exit: "fadeOut",
        fps,
      }));
    }
  } else if (line.purpose === "showcase" || line.purpose === "solution") {
    // Product showcase
    const product = userAssets.find((a) => a.role === "product");
    if (product) {
      elements.push(makeImageElement({
        src: product.src,
        x: w / 2, y: h * 0.45,
        scaleX: 1.2, scaleY: 1.2,
        startOffset: 0,
        durationInFrames: durFrames,
        entrance: "scaleIn",
        exit: "scaleOut",
        motion: "slowZoom",
        camera: "slowZoomIn",
        fps,
      }));
    }
    // Text
    elements.push(makeTextElement({
      content: line.text,
      x: w / 2, y: h * 0.8,
      fontSize: Math.round(w * 0.04),
      fontWeight: 700,
      color: "#ffffff",
      startOffset: Math.round(fps * 0.3),
      durationInFrames: durFrames - Math.round(fps * 0.3),
      entrance: "slideInBottom",
      exit: "fadeOut",
      fps,
    }));
  } else if (line.purpose === "benefit" || line.purpose === "feature") {
    // Benefits text
    const words = line.text.split(".");
    words.filter(Boolean).forEach((word, j) => {
      elements.push(makeTextElement({
        content: word.trim(),
        x: w / 2, y: h * (0.3 + j * 0.2),
        fontSize: Math.round(w * 0.045),
        fontWeight: 700,
        color: "#facc15",
        startOffset: Math.round(j * fps * 0.8),
        durationInFrames: durFrames - Math.round(j * fps * 0.8),
        entrance: "slideInLeft",
        exit: "fadeOut",
        fps,
      }));
    });
  } else {
    // Generic scene: text + optional product
    elements.push(makeTextElement({
      content: line.text,
      x: w / 2, y: h * 0.5,
      fontSize: Math.round(w * 0.05),
      fontWeight: 700,
      color: "#ffffff",
      startOffset: 0,
      durationInFrames: durFrames,
      entrance: "fadeIn",
      exit: "fadeOut",
      fps,
    }));
  }

  return elements;
}

// ─── Element Factories ───────────────────────────────────────────────
interface TextElOpts {
  content: string; x: number; y: number; fontSize: number; fontWeight: number;
  color: string; backgroundColor?: string; startOffset: number; durationInFrames: number;
  entrance: string; exit: string; fps: number;
}

function makeTextElement(o: TextElOpts): SceneElement {
  return {
    id: `el-text-${Math.random().toString(36).slice(2, 8)}`,
    type: "text",
    content: o.content,
    x: o.x, y: o.y,
    scaleX: 1, scaleY: 1, rotation: 0, opacity: 1,
    startOffset: o.startOffset,
    durationInFrames: o.durationInFrames,
    entrance: o.entrance, exit: o.exit, motion: "none", camera: "none",
    fontSize: o.fontSize, fontWeight: o.fontWeight, fontFamily: "Inter",
    color: o.color, backgroundColor: o.backgroundColor || "transparent",
  };
}

interface ImgElOpts {
  src: string; x: number; y: number; scaleX: number; scaleY: number;
  startOffset: number; durationInFrames: number;
  entrance: string; exit: string; motion?: string; camera?: string; fps: number;
}

function makeImageElement(o: ImgElOpts): SceneElement {
  return {
    id: `el-img-${Math.random().toString(36).slice(2, 8)}`,
    type: "image",
    src: o.src,
    x: o.x, y: o.y,
    scaleX: o.scaleX, scaleY: o.scaleY, rotation: 0, opacity: 1,
    startOffset: o.startOffset,
    durationInFrames: o.durationInFrames,
    entrance: o.entrance, exit: o.exit,
    motion: o.motion || "none", camera: o.camera || "none",
  };
}

// ─── Generate Full Video Plan ────────────────────────────────────────
export function generateVideoPlan(briefing: Briefing): VideoPlan {
  const plan = defaultVideoPlan(briefing);
  plan.script = generateScript(briefing);
  plan.scenes = generateScenes(plan.script, briefing);
  plan.status = "storyboard_ready";
  return plan;
}
