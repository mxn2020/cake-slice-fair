import { config } from "./config";
import type { EndReason, Flash, GameState, Order } from "./types";
import { SAVE_VERSION } from "./types";

export function targetSteps(order: Order): number {
  return Math.round((order.num / order.den) * config.fair.steps);
}

export function labelForSteps(steps: number): string {
  if (steps <= 0) {
    return config.texts.empty;
  }
  const den = config.fair.steps;
  const g = gcd(steps, den);
  const num = steps / g;
  const out = den / g;
  return `${num}/${out}`;
}

export function freshOrder(prev: Order | null, rng: () => number, served = 99): Order {
  const all = config.orders.list;
  const list = served < config.fair.easyFirst ? all.filter((o) => o.easy) : all;
  const first = list[0];
  if (!first) {
    throw new Error("No orders");
  }
  let pick: Order = first;
  let guard = 0;
  while (guard < 8) {
    const idx = Math.floor(rng() * list.length);
    const next = list[idx];
    guard += 1;
    if (!next) {
      continue;
    }
    pick = next;
    if (!prev || next.label !== prev.label) {
      return pick;
    }
  }
  return pick;
}

export function createGame(best: number, plays: number): GameState {
  return {
    version: SAVE_VERSION,
    phase: "ready",
    score: 0,
    best,
    lives: config.fair.lives,
    streak: 0,
    leftMs: config.fair.seconds * 1000,
    order: freshOrder(null, Math.random, 0),
    cutSteps: 0,
    flash: "none",
    flashUntil: 0,
    plays,
    served: 0,
    mute: false,
    endedBy: "time",
    note: "",
    hintUntil: 0,
    servedSteps: 0,
    servedAt: -1e9,
  };
}

/** Leave the start card: the clock only runs from here. */
export function begin(state: GameState, now: number): void {
  if (state.phase === "ready") {
    state.phase = "play";
  }
  state.hintUntil = now + config.fair.hintMs;
}

export function restart(state: GameState): void {
  const next = createGame(state.best, state.plays);
  state.phase = "play";
  state.hintUntil = performance.now() + config.fair.hintMs;
  state.servedSteps = 0;
  state.servedAt = -1e9;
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
}

export function nudge(state: GameState, dir: number): void {
  if (state.phase !== "play") {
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
  if (state.phase !== "play") {
    return "none";
  }
  if (steps <= 0) {
    state.note = config.texts.needCut;
    state.flash = "none";
    state.flashUntil = now + 700;
    return "none";
  }
  state.cutSteps = steps;
  const want = targetSteps(state.order);
  if (steps === want) {
    state.streak += 1;
    const extra = state.streak - 1;
    state.score += config.fair.points + extra * config.fair.streakBonus;
    state.served += 1;
    state.flash = "ok";
    state.note = config.texts.yum;
    state.order = freshOrder(state.order, Math.random, state.served);
    state.servedSteps = steps;
    state.servedAt = now;
    if (state.score > state.best) {
      state.best = state.score;
    }
  } else {
    state.streak = 0;
    state.lives -= 1;
    state.flash = "bad";
    state.servedSteps = steps;
    state.servedAt = now;
    state.note = steps > want ? config.texts.tooBig : config.texts.tooSmall;
    if (state.lives <= 0) {
      endGame(state, "lives");
    }
  }
  state.flashUntil = now + 500;
  return state.flash;
}

export function tick(state: GameState, dtMs: number): void {
  if (state.phase !== "play") {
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

function endGame(state: GameState, why: EndReason): void {
  if (state.phase === "over") {
    return;
  }
  state.phase = "over";
  state.endedBy = why;
  state.plays += 1;
  if (state.score > state.best) {
    state.best = state.score;
  }
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}
