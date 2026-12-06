import { config } from "./config";
import { freshOrder, openingOrder } from "./orders";
import type { EndReason, Flash, GameState } from "./types";
import { SAVE_VERSION } from "./types";

export { labelForSteps, starCount, targetSteps } from "./score";

export function createGame(best: number, plays: number): GameState {
  return {
    version: SAVE_VERSION,
    phase: "gate",
    score: 0,
    best,
    lives: config.fair.lives,
    streak: 0,
    leftMs: config.fair.seconds * 1000,
    order: openingOrder(),
    cutSteps: 0,
    flash: "none",
    flashUntil: 0,
    plays,
    served: 0,
    mute: false,
    endedBy: "time",
    note: "",
    paused: false,
    hintUntil: 0,
    sliceLeftMs: 0,
    sliceSteps: 0,
  };
}

export function restart(state: GameState): void {
  const next = createGame(state.best, state.plays);
  state.phase = next.phase;
  state.score = next.score;
  state.lives = next.lives;
  state.streak = next.streak;
  state.leftMs = next.leftMs;
  state.order = next.order;
  state.cutSteps = next.cutSteps;
  state.flash = next.flash;
  state.flashUntil = next.flashUntil;
  state.served = next.served;
  state.endedBy = next.endedBy;
  state.note = next.note;
  state.paused = false;
  state.hintUntil = 0;
  state.sliceLeftMs = 0;
  state.sliceSteps = 0;
}

export function begin(state: GameState, now: number): void {
  if (state.phase !== "gate") {
    return;
  }
  state.phase = "play";
  state.paused = false;
  state.leftMs = config.fair.seconds * 1000;
  state.lives = config.fair.lives;
  state.hintUntil = now + config.fair.hintMs;
  state.note = "";
  state.flash = "none";
}

export function toggleMute(state: GameState, now: number): void {
  state.mute = !state.mute;
  state.note = state.mute ? config.texts.muted : config.texts.soundOn;
  state.flash = "none";
  state.flashUntil = now + config.fair.flashMs;
}

export function nudge(state: GameState, dir: number): void {
  if (!canCut(state)) {
    return;
  }
  const next = state.cutSteps + dir;
  if (next < 0) {
    state.cutSteps = 0;
    return;
  }
  if (next > config.fair.steps) {
    state.cutSteps = config.fair.steps;
    return;
  }
  state.cutSteps = next;
}

export function serve(state: GameState, steps: number, now: number): Flash {
  if (!canCut(state)) {
    return "none";
  }
  if (steps <= 0) {
    state.note = config.texts.needCut;
    state.flash = "none";
    state.flashUntil = now + config.fair.flashMs;
    return "none";
  }
  state.cutSteps = steps;
  const want = Math.round((state.order.num / state.order.den) * config.fair.steps);
  if (steps === want) {
    return onHit(state, steps, now);
  }
  return onMiss(state, steps, want, now);
}

export function tick(state: GameState, dtMs: number): void {
  if (state.phase !== "play" || state.paused) {
    return;
  }
  if (state.sliceLeftMs > 0) {
    state.sliceLeftMs = Math.max(0, state.sliceLeftMs - dtMs);
    if (state.sliceLeftMs === 0) {
      finishSlice(state);
    }
    return;
  }
  state.leftMs -= dtMs;
  if (state.leftMs <= 0) {
    state.leftMs = 0;
    endGame(state, "time");
  }
}

export function stepsFromPointer(x: number, y: number): number {
  const theta = Math.atan2(x, -y);
  const turn = theta < 0 ? theta + Math.PI * 2 : theta;
  const steps = Math.round((turn / (Math.PI * 2)) * config.fair.steps);
  if (steps >= config.fair.steps) {
    return config.fair.steps;
  }
  if (steps <= 0) {
    return 0;
  }
  return steps;
}

function canCut(state: GameState): boolean {
  return state.phase === "play" && !state.paused && state.sliceLeftMs <= 0;
}

function onHit(state: GameState, steps: number, now: number): Flash {
  state.streak += 1;
  const extra = state.streak - 1;
  state.score += config.fair.points + extra * config.fair.streakBonus;
  state.served += 1;
  state.flash = "ok";
  state.note = config.texts.yum;
  state.flashUntil = now + config.fair.flashMs;
  state.sliceSteps = steps;
  state.sliceLeftMs = config.fair.sliceMs;
  if (state.score > state.best) {
    state.best = state.score;
  }
  return "ok";
}

function onMiss(state: GameState, steps: number, want: number, now: number): Flash {
  state.streak = 0;
  state.lives -= 1;
  state.flash = "bad";
  state.note = steps > want ? config.texts.tooBig : config.texts.tooSmall;
  state.flashUntil = now + config.fair.flashMs;
  if (state.lives <= 0) {
    endGame(state, "lives");
  }
  return "bad";
}

function finishSlice(state: GameState): void {
  if (state.served >= config.fair.goal) {
    state.cutSteps = state.sliceSteps;
    state.sliceLeftMs = 0;
    endGame(state, "clear");
    return;
  }
  state.sliceSteps = 0;
  state.sliceLeftMs = 0;
  state.cutSteps = 0;
  state.order = freshOrder(state.order, Math.random);
}

function endGame(state: GameState, why: EndReason): void {
  if (state.phase === "over") {
    return;
  }
  state.phase = "over";
  state.endedBy = why;
  state.paused = false;
  state.plays += 1;
  if (state.score > state.best) {
    state.best = state.score;
  }
}
