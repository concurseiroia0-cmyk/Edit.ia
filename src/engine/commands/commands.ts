import { parseCommand } from "./parser";
import { executeActions, explainProject } from "./executor";
import { setStoreRef } from "./executor";
import { getContext, setContext } from "./context";
import { CommandResult, CommandHistoryEntry } from "./types";

// ─── History ─────────────────────────────────────────────────────────
const MAX_HISTORY = 100;
let history: CommandHistoryEntry[] = [];
let historyIndex = -1;

export function getHistory(): CommandHistoryEntry[] {
  return [...history];
}

// ─── Process Command ─────────────────────────────────────────────────
export function processCommand(
  input: string,
  store: any
): CommandResult {
  setStoreRef(store);
  setContext({ selectedElementId: store.selectedElementId });

  const parsed = parseCommand(input);

  // Handle unknown
  if (parsed.intent === "unknown" || parsed.actions.length === 0) {
    const entry: CommandHistoryEntry = {
      id: `cmd-${Date.now()}`,
      input,
      actions: [],
      response: "Não consegui entender. Tente algo como:\n• \"Adicione um texto\"\n• \"Faça ele entrar pela esquerda\"\n• \"Coloque no segundo 3\"\n• \"Desfazer\"",
      timestamp: Date.now(),
      projectSnapshot: JSON.stringify(store.project),
    };
    history.push(entry);
    if (history.length > MAX_HISTORY) history.shift();
    historyIndex = history.length - 1;

    return {
      success: false,
      message: entry.response,
      actions: [],
      needsConfirmation: false,
    };
  }

  // Handle explain
  if (parsed.actions[0]?.type === "EXPLAIN_PROJECT") {
    const explanation = explainProject();
    const entry: CommandHistoryEntry = {
      id: `cmd-${Date.now()}`,
      input,
      actions: parsed.actions,
      response: explanation,
      timestamp: Date.now(),
      projectSnapshot: JSON.stringify(store.project),
    };
    history.push(entry);
    if (history.length > MAX_HISTORY) history.shift();
    historyIndex = history.length - 1;

    return {
      success: true,
      message: explanation,
      actions: parsed.actions,
      needsConfirmation: false,
    };
  }

  // Handle undo
  if (parsed.actions[0]?.type === "UNDO") {
    if (historyIndex > 0) {
      historyIndex--;
      const snapshot = history[historyIndex]?.projectSnapshot;
      if (snapshot) {
        store.loadProject(JSON.parse(snapshot));
      }
      return {
        success: true,
        message: "Desfeito.",
        actions: parsed.actions,
        needsConfirmation: false,
      };
    }
    return {
      success: false,
      message: "Nada para desfazer.",
      actions: [],
      needsConfirmation: false,
    };
  }

  // Handle redo
  if (parsed.actions[0]?.type === "REDO") {
    if (historyIndex < history.length - 1) {
      historyIndex++;
      const snapshot = history[historyIndex]?.projectSnapshot;
      if (snapshot) {
        store.loadProject(JSON.parse(snapshot));
      }
      return {
        success: true,
        message: "Refito.",
        actions: parsed.actions,
        needsConfirmation: false,
      };
    }
    return {
      success: false,
      message: "Nada para refazer.",
      actions: [],
      needsConfirmation: false,
    };
  }

  // Handle B-ROLL commands
  if (parsed.actions[0]?.type === "BROLL_AUTO") {
    const { runBRollPipeline } = require("../broll/engine");
    const { getBRollState } = require("../broll/engine");
    // Use demo transcript — in real usage this would be from video transcription
    const demoTranscript = [
      { text: "Hoje vamos falar sobre produtividade e como dormir pouco prejudica seus resultados.", start: 0, end: 4 },
      { text: "Quando você não dorme bem, seu cérebro não consegue processar informações corretamente.", start: 4, end: 8 },
      { text: "Isso afeta diretamente sua capacidade de trabalhar e focar nas tarefas importantes.", start: 8, end: 12 },
      { text: "Além disso, a falta de sono causa cansaço constante e falta de motivação.", start: 12, end: 16 },
      { text: "A solução é criar uma rotina de sono consistente e respeitar o descanso do corpo.", start: 16, end: 20 },
    ];
    runBRollPipeline(demoTranscript, store.project.format, store.project.totalDurationInFrames, store);
    const entry: CommandHistoryEntry = {
      id: `cmd-${Date.now()}`,
      input,
      actions: parsed.actions,
      response: "Analisando conteúdo e buscando B-roll...",
      timestamp: Date.now(),
      projectSnapshot: JSON.stringify(store.project),
    };
    history.push(entry);
    if (history.length > MAX_HISTORY) history.shift();
    historyIndex = history.length - 1;
    return { success: true, message: "Pipeline de B-roll iniciado. Verifique o painel B-Roll.", actions: parsed.actions, needsConfirmation: false };
  }

  if (parsed.actions[0]?.type === "BROLL_INTENSITY") {
    const { setBRollSettings } = require("../broll/engine");
    const intensity = parsed.actions[0].payload.intensity;
    setBRollSettings({ intensity });
    const entry: CommandHistoryEntry = {
      id: `cmd-${Date.now()}`,
      input,
      actions: parsed.actions,
      response: `Intensidade do B-roll alterada para: ${intensity}`,
      timestamp: Date.now(),
      projectSnapshot: JSON.stringify(store.project),
    };
    history.push(entry);
    if (history.length > MAX_HISTORY) history.shift();
    historyIndex = history.length - 1;
    return { success: true, message: `B-roll intensity set to ${intensity}`, actions: parsed.actions, needsConfirmation: false };
  }

  // Save snapshot before executing
  const snapshotBefore = JSON.stringify(store.project);

  // Execute
  const result = executeActions(parsed.actions, input);

  // Save snapshot after executing
  const snapshotAfter = JSON.stringify(store.project);

  const entry: CommandHistoryEntry = {
    id: `cmd-${Date.now()}`,
    input,
    actions: parsed.actions,
    response: result.message,
    timestamp: Date.now(),
    projectSnapshot: snapshotBefore, // Save state BEFORE for undo
  };
  history.push(entry);
  if (history.length > MAX_HISTORY) history.shift();
  historyIndex = history.length - 1;

  return result;
}

// ─── Initialize with store ───────────────────────────────────────────
export function initCommandEngine(store: any) {
  setStoreRef(store);
}
