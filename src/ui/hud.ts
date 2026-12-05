import { config } from "../sim/config";
import { labelForSteps, targetSteps } from "../sim/rules";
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
  const top = must("#top");
  addStat(top, "score");
  addStat(top, "best");
  addStat(top, "lives");
  addStat(top, "streak");
  addStat(top, "cut");
  addStat(top, "clock");
  const fill = document.createElement("span");
  fill.id = "time-fill";
  must("#time").appendChild(fill);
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
    btn.textContent = item.label;
    const key = i < 9 ? String(i + 1) : "";
    const pad = i === 9 ? "0" : key;
    if (pad) {
      btn.dataset.key = pad;
    }
    slices.appendChild(btn);
  }
  const serve = document.createElement("button");
  serve.type = "button";
  serve.id = "serve";
  serve.className = "alt";
  serve.textContent = config.texts.serveBtn;
  slices.appendChild(serve);
  must("#again").textContent = config.texts.again;
}

export function paintHud(state: GameState, now: number): void {
  must("#score").textContent = `${config.texts.score} ${state.score}`;
  must("#best").textContent = `${config.texts.best} ${state.best}`;
  const lives = must("#lives");
  lives.textContent = `${config.texts.lives} ${hearts(state.lives)}`;
  lives.setAttribute("aria-label", `${config.texts.lives} ${state.lives}`);
  must("#streak").textContent = `${config.texts.streak} ${state.streak}`;
  must("#cut").textContent = `${config.texts.cut} ${labelForSteps(state.cutSteps)}`;
  const secs = Math.ceil(state.leftMs / 1000);
  const clock = must("#clock");
  clock.textContent = `${secs}s`;
  clock.classList.toggle("hot", secs <= 10 && state.phase === "play");
  const fill = must("#time-fill");
  const total = config.fair.seconds * 1000;
  const pct = Math.max(0, Math.min(100, (state.leftMs / total) * 100));
  fill.style.width = `${pct}%`;
  fill.style.background = secs <= 10 ? "var(--brand-danger)" : "var(--brand-accent)";
  const order = must("#order");
  order.textContent = `${config.texts.serveWord} ${state.order.label}`;
  const hot = now < state.flashUntil;
  order.classList.toggle("ok", hot && state.flash === "ok");
  order.classList.toggle("bad", hot && state.flash === "bad");
  must("#order-name").textContent = state.order.name;
  const hint = must("#hint");
  hint.textContent = hot && state.note ? state.note : config.texts.hint;
  paintButtons(state);
  paintResult(state);
}

function paintButtons(state: GameState): void {
  const buttons = must("#slices").querySelectorAll("button");
  buttons.forEach((btn) => {
    if (!(btn instanceof HTMLButtonElement)) {
      return;
    }
    const raw = btn.dataset.steps;
    const on = raw !== undefined && Number(raw) === state.cutSteps && state.cutSteps > 0;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.disabled = state.phase !== "play";
  });
}

function paintResult(state: GameState): void {
  const box = must("#result");
  const over = state.phase === "over";
  box.hidden = !over;
  if (!over) {
    return;
  }
  must("#end-title").textContent = config.texts.title;
  const why = state.endedBy === "lives" ? config.texts.overLives : config.texts.overTime;
  must("#end-why").textContent = why;
  const served = `${config.texts.served} ${state.served}`;
  must("#end-score").textContent = `${config.texts.score} ${state.score} · ${served}`;
  must("#end-best").textContent = `${config.texts.best} ${state.best}`;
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
