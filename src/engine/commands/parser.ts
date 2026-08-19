import {
  ParsedCommand,
  CommandAction,
  CommandIntent,
} from "./types";
import {
  EntrancePreset,
  ExitPreset,
  MotionPreset,
  CameraPreset,
} from "../types/animations";

// ─── Portuguese Number Parser ────────────────────────────────────────
const PT_NUMBERS: Record<string, number> = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, três: 3, tres: 3,
  quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9,
  dez: 11, onze: 11, doze: 12, treze: 13, catorze: 14, quinze: 15,
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, cem: 100,
};

function parsePTNumber(text: string): number | null {
  // Try direct number
  const direct = parseInt(text, 10);
  if (!isNaN(direct)) return direct;
  // Try Portuguese word
  const lower = text.toLowerCase().trim();
  if (PT_NUMBERS[lower] !== undefined) return PT_NUMBERS[lower];
  // Try "número X"
  const match = lower.match(/(\d+)/);
  if (match) return parseInt(match[1], 10);
  return null;
}

// ─── Extract Time ────────────────────────────────────────────────────
function extractTime(text: string): number | null {
  // "no segundo 5" / "no segundo cinco"
  let m = text.match(/(?:no?\s+)?segundo\s+(\w+)/i);
  if (m) return parsePTNumber(m[1]);
  // "aos 5 segundos"
  m = text.match(/aos?\s+(\w+)\s+segundos?/i);
  if (m) return parsePTNumber(m[1]);
  // "em 3s" / "em 3 segundos"
  m = text.match(/(?:em|à)\s+(\w+)\s*(?:s|segundos?)/i);
  if (m) return parsePTNumber(m[1]);
  // "à 5s"
  m = text.match(/(?:à|a)\s+(\w+)\s*s\b/i);
  if (m) return parsePTNumber(m[1]);
  // Just a number followed by "segundo"
  m = text.match(/(\w+)\s+segundos?/i);
  if (m) return parsePTNumber(m[1]);
  return null;
}

// ─── Extract Duration ────────────────────────────────────────────────
function extractDuration(text: string): number | null {
  let m = text.match(/(?:dura|dure|duração|por|fica(?:r)?)\s+(?:de\s+)?(\w+)\s*(?:s|segundos?)/i);
  if (m) return parsePTNumber(m[1]);
  m = text.match(/por\s+(\w+)\s+segundos?/i);
  if (m) return parsePTNumber(m[1]);
  m = text.match(/(\w+)\s+segundos?/i);
  if (m && /dura|dure|por/.test(text)) return parsePTNumber(m[1]);
  return null;
}

// ─── Extract Text Content ────────────────────────────────────────────
function extractTextContent(text: string): string | null {
  // "texto escrito X" / "texto com texto X"
  let m = text.match(/texto\s+(?:escrito|com\s+texto|diz(?:endo)?)\s+['"]?(.+?)['"]?\s*(?:$|no\b|no segundo|que)/i);
  if (m) return m[1].trim();
  // "texto X"
  m = text.match(/texto\s+['"]?(.+?)['"]?\s*(?:$|no\b|no segundo|que)/i);
  if (m) return m[1].trim();
  // "escreva X" / "coloque o texto X"
  m = text.match(/(?:escreva|coloca(?:r)?|adicione(?:r)?)\s+(?:o\s+)?texto\s+['"]?(.+?)['"]?\s*(?:$|no\b|no segundo|que)/i);
  if (m) return m[1].trim();
  // quoted text
  m = text.match(/['"](.+?)['"]/);
  if (m) return m[1].trim();
  // "X" at the end of "adicione um texto X"
  m = text.match(/(?:adicione|coloca|joga|insira)\s+(?:um(?:a)?\s+)?(?:texto|título)\s+(?:escrito\s+)?['"]?(.+?)['"]?\s*$/i);
  if (m) return m[1].trim();
  return null;
}

// ─── Extract Element Type Reference ──────────────────────────────────
function extractElementType(text: string): "text" | "image" | "video" | "audio" | "shape" | null {
  if (/\b(texto|título|titulos?|label)\b/i.test(text)) return "text";
  if (/\b(imagem|foto|ilustração|ilustracao|png|jpg|jpeg|webp)\b/i.test(text)) return "image";
  if (/\b(vídeo|video|clipe|cena)\b/i.test(text)) return "video";
  if (/\b(áudio|audio|música|som)\b/i.test(text)) return "audio";
  if (/\b(forma|retângulo|circulo|círculo|seta|linha)\b/i.test(text)) return "shape";
  return null;
}

// ─── Map Natural Language to Animation Presets ───────────────────────
function mapEntrancePreset(text: string): EntrancePreset | null {
  const t = text.toLowerCase();
  if (/entrar\s+pela\s+esquerda|slide.*esquerda|desliz.*esquerda|da\s+esquerda/.test(t)) return "slideInLeft";
  if (/entrar\s+pela\s+direita|slide.*direita|desliz.*direita|da\s+direita/.test(t)) return "slideInRight";
  if (/entrar\s+pela\s+cima|slide.*cima|de\s+cima|desde\s+cima/.test(t)) return "slideInTop";
  if (/entrar\s+pela\s+baixo|slide.*baixo|de\s+baixo|desde\s+baixo/.test(t)) return "slideInBottom";
  if (/aparecer\s+suave|aparecer\s+devagar|suavemente|fade\s*(?:in|entrar)/.test(t)) return "fadeIn";
  if (/aparecer|surge|apareça|aparece/.test(t)) return "fadeIn";
  if (/pop|impacto|surgir|aparecer\s+rápido/.test(t)) return "popIn";
  if (/bounce|quicar|quique|salto/.test(t)) return "bounceIn";
  if (/elastic|elástic|borboleta/.test(t)) return "elasticIn";
  if (/scale\s*in|escalar|crescer|aumentar\s+entrar/.test(t)) return "scaleIn";
  if (/blur|desfocar|borrar/.test(t)) return "blurIn";
  if (/rotacionar|giro|girar/.test(t)) return "rotateIn";
  if (/zoom\s*in|aproximar/.test(t)) return "zoomIn";
  if (/zoom\s*out|afastar/.test(t)) return "zoomOut";
  return null;
}

function mapExitPreset(text: string): ExitPreset | null {
  const t = text.toLowerCase();
  if (/desaparecer|sumir|sumo|desapareça/.test(t)) return "fadeOut";
  if (/sair\s+pela\s+esquerda/.test(t)) return "slideOutLeft";
  if (/sair\s+pela\s+direita/.test(t)) return "slideOutRight";
  if (/sair\s+pela\s+cima/.test(t)) return "slideOutTop";
  if (/sair\s+pela\s+baixo/.test(t)) return "slideOutBottom";
  if (/fade\s*out/.test(t)) return "fadeOut";
  if (/scale\s*out/.test(t)) return "scaleOut";
  if (/blur\s*out/.test(t)) return "blurOut";
  return null;
}

function mapMotionPreset(text: string): MotionPreset | null {
  const t = text.toLowerCase();
  if (/float|flutuar|flutuando|boiando/.test(t)) return "floating";
  if (/breathing|respirar|respiração/.test(t)) return "breathing";
  if (/zoom\s*lento|slow\s*zoom|aproximar\s+devagar/.test(t)) return "slowZoom";
  if (/pan|deslizar\s+suave|slow\s*pan/.test(t)) return "slowPan";
  if (/drift|deriva/.test(t)) return "horizontalDrift";
  if (/rotação\s+sutil|sutil/.test(t)) return "subtleRotation";
  if (/shake|tremor|chacoalhar/.test(t)) return "shake";
  if (/pulse|pulsar|pulsar/.test(t)) return "pulse";
  return null;
}

function mapCameraPreset(text: string): CameraPreset | null {
  const t = text.toLowerCase();
  if (/ken\s*burns/.test(t)) return "kenBurnsIn";
  if (/zoom\s*lento|slow\s*zoom|zoom\s*suave/.test(t)) return "slowZoomIn";
  if (/zoom/.test(t)) return "zoomIn";
  if (/pan\s*esquerda/.test(t)) return "panLeft";
  if (/pan\s*direita/.test(t)) return "panRight";
  if (/pan\s*cima/.test(t)) return "panUp";
  if (/pan\s*baixo/.test(t)) return "panDown";
  return null;
}

// ─── Detect Intent ───────────────────────────────────────────────────
function detectIntent(text: string): CommandIntent {
  const t = text.toLowerCase();
  if (/desfaz|desfazer|undo|voltar/.test(t)) return "undo";
  if (/refaz|refazer|redo/.test(t)) return "redo";
  if (/explique|descreva|resumo|o que tem|projeto/.test(t)) return "explain";
  if (/remova|exclua|delete|apague|tira(r)?/.test(t)) return "remove";
  if (/adicione|adicionar|coloque|colocar|crie|criar|insira|inserir|jogue|jogar|ponha|pôr/.test(t)) return "add";
  if (/mov[a eo]|mova|move|mover|desloc|arrast|posi[cç][aã]o/.test(t)) return "move";
  if (/redimensione|tamanho|maior|menor|escala|ocup|tela\s+inteira/.test(t)) return "resize";
  if (/dura[cç][aã]o|dura|dure|por\s+\d/.test(t)) return "resize";
  if (/anim|entrar|sa[íi]r|desaparecer|aparecer|slide|fade|zoom|bounce|ken\s*burns/.test(t)) return "animate";
  if (/opaci|transparente|vis[ií]vel/.test(t)) return "change_property";
  if (/rota[cç][aã]o|giro|girar/.test(t)) return "change_property";
  if (/centro|esquerda|direita|cima|baixo|mais\s+para/.test(t)) return "change_property";
  if (/b\s*roll|broll|imagem.*relacionad|video.*relacionad|assets?.*relacionad|buscar.*imagem|procure.*imagem/.test(t)) return "broll";
  if (/crie\s+(um|uma|o)|criar\s+(um|uma|o)|an[uú]ncio|vídeo\s+de|video\s+de|gere.*vídeo|monte.*vídeo|fa[cç]a.*an[uú]ncio|crie.*an[uú]ncio|quero.*vídeo|quero.*an[uú]ncio/.test(t)) return "create";
  if (/estilo|edi[çc]|profission|natur[ao]|din[âa]mico|cinemat|ugc|minimal|legenda|fonte|m[uú]sica|motion|formato/.test(t)) return "editStyle";
  return "unknown";
}

// ─── Main Parse Function ─────────────────────────────────────────────
export function parseCommand(rawText: string): ParsedCommand {
  const text = rawText.trim();
  const intent = detectIntent(text);
  const actions: CommandAction[] = [];

  // ─── UNDO ─────────────────────────────────────────────────────
  if (intent === "undo") {
    actions.push({ type: "UNDO", target: undefined, payload: {} });
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── REDO ─────────────────────────────────────────────────────
  if (intent === "redo") {
    actions.push({ type: "REDO", target: undefined, payload: {} });
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── EXPLAIN ──────────────────────────────────────────────────
  if (intent === "explain") {
    actions.push({ type: "EXPLAIN_PROJECT", target: undefined, payload: {} });
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── CREATE VIDEO ─────────────────────────────────────
  if (intent === "create") {
    // Extract duration
    let duration = 20;
    const durMatch = text.match(/(\d+)\s*(?:segundos?|s\b)/i);
    if (durMatch) duration = parseInt(durMatch[1], 10);
    // Extract style
    let style = "professional";
    if (/din[âa]mic/.test(text)) style = "dynamic";
    else if (/natural/.test(text)) style = "natural";
    else if (/cinemat/.test(text)) style = "cinematic";
    else if (/ugc/.test(text)) style = "ugc";
    else if (/minimal/.test(text)) style = "minimalist";
    // Extract format
    let format = "9:16";
    if (/youtube|horizontal|16[/:].*9/.test(text)) format = "16:9";
    else if (/quadrado|1[/:].*1/.test(text)) format = "1:1";
    // Extract video type
    let videoType = "product_ad";
    if (/tiktok|reels|short/i.test(text)) videoType = "tiktok_ad";
    else if (/instagram/i.test(text)) videoType = "instagram_ad";
    else if (/youtube/i.test(text)) videoType = "youtube_short";
    else if (/explicativ|dica/i.test(text)) videoType = "explainer";
    else if (/motiv/i.test(text)) videoType = "motivational";
    else if (/quote|hist[oó]ria/i.test(text)) videoType = "quote_storytelling";
    else if (/promo/i.test(text)) videoType = "promotion";

    actions.push({
      type: "CREATE_VIDEO",
      target: undefined,
      payload: {
        description: text,
        duration,
        style,
        format,
        videoType,
      },
      description: `Criar vídeo: ${duration}s, estilo ${style}`,
    });
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── EDIT STYLE ──────────────────────────────────────────
  if (intent === "editStyle") {
    // Style
    if (/profission/.test(text)) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "professional" }, description: "Estilo profissional" });
    } else if (/natural/.test(text)) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "natural" }, description: "Estilo natural" });
    } else if (/din[âa]mic/.test(text)) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "dynamic" }, description: "Estilo dinâmico" });
    } else if (/cinemat/.test(text)) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "cinematic" }, description: "Estilo cinemático" });
    } else if (/ugc/.test(text)) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "ugc" }, description: "Estilo UGC" });
    } else if (/minimal/.test(text)) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "minimalist" }, description: "Estilo minimalista" });
    }
    // Subtitle style
    const subMatch = text.match(/legenda\s+estilo\s+(\d+)/i);
    if (subMatch) {
      const presetMap: Record<string, string> = { "1": "minimalist", "2": "bold", "3": "kinetic", "4": "word-by-word", "5": "highlight", "6": "box", "7": "tiktok", "8": "youtube", "9": "cinematic", "10": "dynamic" };
      const styleId = presetMap[subMatch[1]] || "minimalist";
      actions.push({ type: "SET_SUBTITLE_STYLE", target: undefined, payload: { styleId }, description: `Legenda estilo ${subMatch[1]}` });
    }
    if (/legenda\s+(kinetic|tiktok|cinematic|bold|box|minimalista|dynamic|highlight|youtube)/i.test(text)) {
      const m = text.match(/legenda\s+(kinetic|tiktok|cinematic|bold|box|minimalista|dynamic|highlight|youtube)/i);
      if (m) actions.push({ type: "SET_SUBTITLE_STYLE", target: undefined, payload: { styleId: m[1].toLowerCase() }, description: `Legenda ${m[1]}` });
    }
    // Font
    if (/minha\s*fonte|minha\s*font/.test(text)) {
      // Will use last custom font in executor
      actions.push({ type: "SET_SUBTITLE_STYLE", target: undefined, payload: { useCustomFont: true }, description: "Usar minha fonte" });
    }
    // Music
    if (/sem\s+m[uú]sica|não.*m[uú]sica|nao.*m[uú]sica|sem.*m[uú]sica/.test(text)) {
      actions.push({ type: "SET_MUSIC", target: undefined, payload: { mode: "none" }, description: "Sem música" });
    } else if (/m[uú]sica\s*(auto|autom[aá]tic)/i.test(text) || /escolha.*m[uú]sica.*auto/.test(text)) {
      actions.push({ type: "SET_MUSIC", target: undefined, payload: { mode: "automatic" }, description: "Música automática" });
    } else if (/m[uú]sica/.test(text)) {
      if (/leve|suave|leve/.test(text)) {
        actions.push({ type: "SET_MUSIC", target: undefined, payload: { mode: "automatic", intensity: "low" }, description: "Música leve" });
      } else if (/forte|intensa|forte/.test(text)) {
        actions.push({ type: "SET_MUSIC", target: undefined, payload: { mode: "automatic", intensity: "high" }, description: "Música forte" });
      }
    }
    // B-roll
    if (/b\s*roll/.test(text)) {
      if (/pouco|leve|suave/.test(text)) {
        actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "light" }, description: "B-roll leve" });
      } else if (/bastante|intenso|muito/.test(text)) {
        actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "intense" }, description: "B-roll intenso" });
      } else if (/m[eé]dio/.test(text)) {
        actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "medium" }, description: "B-roll médio" });
      }
    }
    // Motion
    if (/motion/.test(text)) {
      if (/sutil|suave|leve/.test(text)) {
        actions.push({ type: "SET_MOTION", target: undefined, payload: { motion: "subtle" }, description: "Motion sutil" });
      } else if (/intenso|muito|forte/.test(text)) {
        actions.push({ type: "SET_MOTION", target: undefined, payload: { motion: "intense" }, description: "Motion intenso" });
      } else if (/normal/.test(text)) {
        actions.push({ type: "SET_MOTION", target: undefined, payload: { motion: "normal" }, description: "Motion normal" });
      }
    }
    if (actions.length === 0) {
      actions.push({ type: "SET_EDIT_STYLE", target: undefined, payload: { style: "natural" }, description: "Estilo padrão" });
    }
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── B-ROLL ──────────────────────────────────────────────────
  if (intent === "broll") {
    if (/troque|trocar|substitu|outra|procur.*outra/.test(text)) {
      actions.push({ type: "BROLL_REPLACE", target: "selected", payload: {}, description: "Trocar asset B-roll" });
    } else if (/aprov|usar|aceitar|colocar/.test(text)) {
      actions.push({ type: "BROLL_APPROVE", target: undefined, payload: {}, description: "Aprovar B-roll" });
    } else if (/ignorar|rejeitar|remover.*broll|tirar.*broll/.test(text)) {
      actions.push({ type: "BROLL_REJECT", target: undefined, payload: {}, description: "Rejeitar B-roll" });
    } else if (/pouco|leve|suave/.test(text)) {
      actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "light" }, description: "B-roll leve" });
    } else if (/bastante|intenso|muito/.test(text)) {
      actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "intense" }, description: "B-roll intenso" });
    } else if (/medio|equilibrad/.test(text)) {
      actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "medium" }, description: "B-roll médio" });
    } else if (/desativ|não|nao|sem/.test(text)) {
      actions.push({ type: "BROLL_INTENSITY", target: undefined, payload: { intensity: "none" }, description: "Desativar B-roll" });
    } else {
      // Default: auto B-roll
      actions.push({ type: "BROLL_AUTO", target: undefined, payload: {}, description: "B-roll automático" });
    }
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── REMOVE / DELETE ──────────────────────────────────────────
  if (intent === "remove") {
    const target = /esse|essa|ele|ela|selecionado|selecionada|atual/.test(text) ? "selected" : "last";
    actions.push({ type: "DELETE_ELEMENT", target, payload: {}, description: "Remover elemento" });
    return { rawText, intent, actions, needsConfirmation: false };
  }

  // ─── ADD TEXT ─────────────────────────────────────────────────
  const isAddingText = /texto|título|titulos?|escreva|label/.test(text.toLowerCase());
  if (isAddingText) {
    const content = extractTextContent(text);
    const time = extractTime(text);
    const duration = extractDuration(text);

    if (content) {
      const payload: Record<string, any> = { content };
      if (time !== null) payload.startTime = time;
      if (duration !== null) payload.duration = duration;

      actions.push({
        type: "ADD_TEXT",
        target: undefined,
        payload,
        description: `Adicionar texto "${content}"${time !== null ? ` no segundo ${time}` : ""}`,
      });

      // Check for animation in same command
      const entrance = mapEntrancePreset(text);
      if (entrance) {
        actions.push({
          type: "ADD_ANIMATION",
          target: "last",
          payload: { phase: "entrance", preset: entrance },
          description: `Animação de entrada: ${entrance}`,
        });
      }

      return { rawText, intent: "add", actions, needsConfirmation: false };
    }
  }

  // ─── ADD IMAGE (placeholder) ──────────────────────────────────
  const isAddingImage = /imagem|foto|ilustração/.test(text.toLowerCase());
  if (isAddingImage && intent === "add") {
    actions.push({
      type: "ADD_ELEMENT",
      target: undefined,
      payload: { elementType: "image" },
      description: "Adicionar imagem (importe primeiro na aba Mídia)",
    });
    return { rawText, intent: "add", actions, needsConfirmation: false };
  }

  // ─── ADD SHAPE ────────────────────────────────────────────────
  const isAddingShape = /forma|retângulo|circulo|círculo|seta|linha/.test(text.toLowerCase());
  if (isAddingShape && intent === "add") {
    let shapeType = "rectangle";
    if (/circulo|círculo/.test(text)) shapeType = "circle";
    if (/seta/.test(text)) shapeType = "arrow";
    if (/linha|divisor/.test(text)) shapeType = "line";

    actions.push({
      type: "ADD_ELEMENT",
      target: undefined,
      payload: { elementType: "shape", shapeType },
      description: `Adicionar forma: ${shapeType}`,
    });
    return { rawText, intent: "add", actions, needsConfirmation: false };
  }

  // ─── CHANGE POSITION ──────────────────────────────────────────
  if (/centro|meio/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_POSITION",
      target,
      payload: { x: "center", y: "center" },
      description: "Mover para o centro",
    });
  }

  if (/esquerda/.test(text) && /move|mova|coloca|joga|posi[cç]/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_POSITION",
      target,
      payload: { x: "left" },
      description: "Mover para a esquerda",
    });
  }

  if (/direita/.test(text) && /move|mova|coloca|joga|posi[cç]/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_POSITION",
      target,
      payload: { x: "right" },
      description: "Mover para a direita",
    });
  }

  if (/\b(baixo|inferior)\b/.test(text) && /move|mova|coloca|joga/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_POSITION",
      target,
      payload: { y: "bottom" },
      description: "Mover para baixo",
    });
  }

  if (/\b(cima|superior)\b/.test(text) && /move|mova|coloca|joga/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_POSITION",
      target,
      payload: { y: "top" },
      description: "Mover para cima",
    });
  }

  // ─── MOVE TO TIME ─────────────────────────────────────────────
  const time = extractTime(text);
  if (time !== null && /move|mova|coloca|joga|posi|come[cç]/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "MOVE_TO_TIME",
      target,
      payload: { time },
      description: `Mover para o segundo ${time}`,
    });
  } else if (time !== null) {
    // Implicit move: "Coloque isso no segundo 5"
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "MOVE_TO_TIME",
      target,
      payload: { time },
      description: `Posicionar no segundo ${time}`,
    });
  }

  // ─── CHANGE DURATION ──────────────────────────────────────────
  const duration = extractDuration(text);
  if (duration !== null) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_DURATION",
      target,
      payload: { duration },
      description: `Duração: ${duration} segundos`,
    });
  }

  // ─── RESIZE (tela inteira) ───────────────────────────────────
  if (/tela\s+inteira|ocup[a]?.*tela|full\s*screen|100\s*%/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "RESIZE_ELEMENT",
      target,
      payload: { scaleX: 1, scaleY: 1 },
      description: "Ocupar tela inteira",
    });
  }

  // ─── CHANGE SIZE (maior/menor) ────────────────────────────────
  if (/maior|ampliar|aumentar|escalar\s+maior/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_SCALE",
      target,
      payload: { scaleDelta: 0.2 },
      description: "Aumentar tamanho",
    });
  }
  if (/menor|reduzir|diminuir|escalar\s+menor/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    actions.push({
      type: "CHANGE_SCALE",
      target,
      payload: { scaleDelta: -0.2 },
      description: "Diminuir tamanho",
    });
  }

  // ─── TRANSPARENCY ─────────────────────────────────────────────
  if (/transparente|opacidade|vis[ií]vel/.test(text)) {
    const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";
    const makeTransparent = /transparente|invis[ií]vel/.test(text);
    actions.push({
      type: "CHANGE_OPACITY",
      target,
      payload: { opacity: makeTransparent ? 0.3 : 1 },
      description: makeTransparent ? "Tornar transparente" : "Tornar opaco",
    });
  }

  // ─── ANIMATION ────────────────────────────────────────────────
  const target = /essa|esse|ele|ela|selecionad|atual/.test(text) ? "selected" : "last";

  // Entrance animation
  const entrancePreset = mapEntrancePreset(text);
  if (entrancePreset) {
    actions.push({
      type: "ADD_ANIMATION",
      target,
      payload: { phase: "entrance", preset: entrancePreset },
      description: `Entrada: ${entrancePreset}`,
    });
  }

  // Exit animation
  const exitPreset = mapExitPreset(text);
  if (exitPreset) {
    actions.push({
      type: "ADD_ANIMATION",
      target,
      payload: { phase: "exit", preset: exitPreset },
      description: `Saída: ${exitPreset}`,
    });
  }

  // Motion animation
  const motionPreset = mapMotionPreset(text);
  if (motionPreset) {
    actions.push({
      type: "ADD_ANIMATION",
      target,
      payload: { phase: "motion", preset: motionPreset },
      description: `Movimento: ${motionPreset}`,
    });
  }

  // Camera animation (for images/videos)
  const cameraPreset = mapCameraPreset(text);
  if (cameraPreset) {
    actions.push({
      type: "ADD_ANIMATION",
      target,
      payload: { phase: "camera", preset: cameraPreset },
      description: `Câmera: ${cameraPreset}`,
    });
  }

  // ─── REMOVE ANIMATION ─────────────────────────────────────────
  if (/remova.*anim|tira.*anim|sem.*anim|limpar.*anim|remove.*anima/.test(text)) {
    actions.push({
      type: "REMOVE_ANIMATION",
      target,
      payload: {},
      description: "Remover animação",
    });
  }

  // ─── If no actions were generated, it's unknown ───────────────
  if (actions.length === 0) {
    return {
      rawText,
      intent: "unknown",
      actions: [],
      needsConfirmation: false,
    };
  }

  // ─── Build confirmation message if complex ────────────────────
  const needsConfirmation = actions.length >= 3 || /personagem|character/.test(text);
  let confirmationMessage: string | undefined;
  if (needsConfirmation) {
    confirmationMessage = actions.map((a) => `• ${a.description}`).join("\n");
  }

  return {
    rawText,
    intent,
    actions,
    needsConfirmation,
    confirmationMessage,
  };
}
