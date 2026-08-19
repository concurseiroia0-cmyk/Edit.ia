import { CommandContext } from "./types";

// ─── Context Manager ─────────────────────────────────────────────────
// Tracks references like "essa imagem", "esse texto", "o último"
// so the parser can resolve them to actual element IDs.

let contextState: CommandContext = {
  lastMentionedElementId: null,
  lastCreatedElementId: null,
  selectedElementId: null,
  recentActions: [],
  projectElementCount: 0,
};

export function getContext(): CommandContext {
  return { ...contextState };
}

export function setContext(update: Partial<CommandContext>) {
  contextState = { ...contextState, ...update };
}

export function updateContextAfterAction(
  actionType: string,
  elementId: string | null,
  input: string
) {
  if (elementId) {
    contextState.lastMentionedElementId = elementId;
  }
  if (actionType === "ADD_TEXT" || actionType === "ADD_ELEMENT") {
    contextState.lastCreatedElementId = elementId;
  }
  contextState.recentActions.unshift({
    text: input,
    timestamp: Date.now(),
  });
  // Keep only last 20 actions
  if (contextState.recentActions.length > 20) {
    contextState.recentActions = contextState.recentActions.slice(0, 20);
  }
}

export function resolveTarget(
  target: string | undefined,
  selectedElementId: string | null,
  lastCreatedElementId: string | null,
  lastMentionedElementId: string | null
): string {
  switch (target) {
    case "selected":
      return selectedElementId || lastCreatedElementId || lastMentionedElementId || "";
    case "last":
      return lastCreatedElementId || selectedElementId || lastMentionedElementId || "";
    case "all":
      return "all";
    default:
      return target || selectedElementId || lastCreatedElementId || "";
  }
}

export function resetContext() {
  contextState = {
    lastMentionedElementId: null,
    lastCreatedElementId: null,
    selectedElementId: null,
    recentActions: [],
    projectElementCount: 0,
  };
}
