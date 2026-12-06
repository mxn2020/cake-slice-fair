import { config } from "../sim/config";
import { targetSteps } from "../sim/score";
import type { GameState } from "../sim/types";

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  return node;
}

export function mountHud(): void {
  must("#title").textContent = config.texts.title;
  const stats = must("#stats");
  addStat(stats, "score");
  addStat(stats, "lives");
  addStat(stats, "clock");
  const slices = must("#slices");
  const list = config.orders.list;
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (!item) {
      continue;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.steps = String(targetSteps(item));
    btn.dataset.key = String(i + 1);
    btn.textContent = item.label;
    slices.appendChild(btn);
  }
}

export function paintHud(state: GameState, now: number): void {
  const score = must("#score");
  score.textContent = `${config.texts.score} ${state.score} · ${config.texts.best} ${state.best}`;
  const lives = must("#lives");
  const clock = must("#clock");
  const inRound = state.phase === "play" || state.phase === "over";
  lives.hidden = !inRound;
  clock.hidden = !inRound;
  lives.textContent = hearts(state.lives);
  lives.setAttribute("aria-label", `${config.texts.lives} ${state.lives}`);
  paintClock(clock, state);
  paintOrder(state, now);
  paintHint(state, now);
  paintMute(state);
  paintButtons(state);
}

function paintClock(clock: HTMLElement, state: GameState): void {
  if (state.paused && state.phase === "play") {
    clock.textContent = config.texts.paused;
    clock.classList.remove("hot");
    return;
  }
  const secs = Math.ceil(state.leftMs / 1000);
  clock.textContent = `${secs}s`;
  clock.classList.toggle("hot", state.phase === "play" && secs <= 10);
}

function paintOrder(state: GameState, now: number): void {
  const order = must("#order");
  order.textContent = `${config.texts.serveWord} ${state.order.label}`;
  const hot = now < state.flashUntil;
  order.classList.toggle("ok", hot && state.flash === "ok");
  order.classList.toggle("bad", hot && state.flash === "bad");
  let sub = state.order.name;
  if (state.streak > 1 && !(hot && state.note)) {
    sub = `${sub} · ${config.texts.streak} ${state.streak}`;
  }
  must("#order-name").textContent = hot && state.note ? state.note : sub;
}

function paintHint(state: GameState, now: number): void {
  const hint = must("#hint");
  const show = state.phase === "play" && now < state.hintUntil;
  hint.hidden = !show;
  hint.textContent = show ? config.texts.hint : "";
}

function paintMute(state: GameState): void {
  const mute = must("#mute");
  mute.textContent = state.mute ? config.texts.muted : config.texts.soundOn;
  mute.setAttribute("aria-pressed", state.mute ? "true" : "false");
}

function paintButtons(state: GameState): void {
  const buttons = must("#slices").querySelectorAll("button");
  const busy = state.phase !== "play" || state.paused || state.sliceLeftMs > 0;
  buttons.forEach((btn) => {
    if (!(btn instanceof HTMLButtonElement)) {
      return;
    }
    const raw = btn.dataset.steps;
    const on = raw !== undefined && Number(raw) === state.cutSteps && state.cutSteps > 0;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.disabled = busy;
  });
}

function hearts(lives: number): string {
  const max = config.fair.lives;
  const full = Math.max(0, Math.min(max, lives));
  let text = "";
  for (let i = 0; i < max; i += 1) {
    text = i < full ? `${text}♥` : `${text}♡`;
  }
  return text;
}

function addStat(parent: HTMLElement, id: string): void {
  const span = document.createElement("span");
  span.id = id;
  parent.appendChild(span);
}
