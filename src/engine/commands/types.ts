import { TimelineElement } from "../types/project";
import { EntrancePreset, ExitPreset, MotionPreset, CameraPreset, TextAnimPreset } from "../types/animations";

// ─── Action Types ────────────────────────────────────────────────────
export type ActionType =
  | "ADD_ELEMENT"
  | "REMOVE_ELEMENT"
  | "MOVE_ELEMENT"
  | "RESIZE_ELEMENT"
  | "CHANGE_DURATION"
  | "CHANGE_POSITION"
  | "CHANGE_SCALE"
  | "CHANGE_ROTATION"
  | "CHANGE_OPACITY"
  | "ADD_TEXT"
  | "CHANGE_TEXT"
  | "ADD_ANIMATION"
  | "REMOVE_ANIMATION"
  | "ADD_TRANSITION"
  | "MOVE_TO_TIME"
  | "DUPLICATE_ELEMENT"
  | "DELETE_ELEMENT"
  | "CHANGE_NAME"
  | "UNDO"
  | "REDO"
  | "EXPLAIN_PROJECT"
  | "BROLL_AUTO"
  | "BROLL_APPROVE"
  | "BROLL_REJECT"
  | "BROLL_REPLACE"
  | "BROLL_INTENSITY"
  | "SET_EDIT_STYLE"
  | "SET_SUBTITLE_STYLE"
  | "SET_MUSIC"
  | "SET_MOTION"
  | "SET_FORMAT"
  | "CREATE_VIDEO";

// ─── Action ──────────────────────────────────────────────────────────
export interface CommandAction {
  type: ActionType;
  target?: "selected" | "last" | "all" | string; // element id, or selector
  payload: Record<string, any>;
  description?: string; // human-readable description of what this does
}

// ─── Parsed Command ──────────────────────────────────────────────────
export interface ParsedCommand {
  rawText: string;
  intent: CommandIntent;
  actions: CommandAction[];
  needsConfirmation: boolean;
  confirmationMessage?: string;
}

export type CommandIntent =
  | "add"
  | "remove"
  | "move"
  | "resize"
  | "animate"
  | "change_property"
  | "undo"
  | "redo"
  | "explain"
  | "broll"
  | "editStyle"
  | "create"
  | "unknown";

// ─── Conversation Context ────────────────────────────────────────────
export interface CommandContext {
  lastMentionedElementId: string | null;
  lastCreatedElementId: string | null;
  selectedElementId: string | null;
  recentActions: { text: string; timestamp: number }[];
  projectElementCount: number;
}

// ─── Command History Entry ───────────────────────────────────────────
export interface CommandHistoryEntry {
  id: string;
  input: string; // what the user typed/said
  actions: CommandAction[];
  response: string; // assistant response
  timestamp: number;
  projectSnapshot: string; // JSON snapshot for undo
}

// ─── Command Result ──────────────────────────────────────────────────
export interface CommandResult {
  success: boolean;
  message: string;
  actions: CommandAction[];
  needsConfirmation: boolean;
  previewMessage?: string;
}

// ─── Voice State ─────────────────────────────────────────────────────
export interface VoiceState {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  error: string | null;
}
