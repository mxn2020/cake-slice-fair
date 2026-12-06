export const SAVE_VERSION = 1;

export type Phase = "gate" | "play" | "over";

export type EndReason = "time" | "lives" | "clear";

export type Flash = "ok" | "bad" | "none";

export interface Order {
  num: number;
  den: number;
  label: string;
  name: string;
}

export interface GameState {
  version: number;
  phase: Phase;
  score: number;
  best: number;
  lives: number;
  streak: number;
  leftMs: number;
  order: Order;
  cutSteps: number;
  flash: Flash;
  flashUntil: number;
  plays: number;
  served: number;
  mute: boolean;
  endedBy: EndReason;
  note: string;
  paused: boolean;
  hintUntil: number;
  sliceLeftMs: number;
  sliceSteps: number;
}
