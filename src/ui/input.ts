import { unlock } from "../audio/tones";
import { begin, restart, stepsFromPointer, toggleMute } from "../sim/rules";
import type { GameState } from "../sim/types";
import { CX, CY } from "../view/geom";
import { commit } from "./commit";
import { onKey } from "./keys";

export function bindInput(state: GameState, onChange: () => void): void {
  const stage = document.querySelector("#stage");
  const slices = document.querySelector("#slices");
  const again = document.querySelector("#again");
  const start = document.querySelector("#start");
  const mute = document.querySelector("#mute");
  if (!(stage instanceof HTMLElement) || !(slices instanceof HTMLElement)) {
    throw new Error("Missing stage");
  }
  if (!(again instanceof HTMLButtonElement) || !(start instanceof HTMLButtonElement)) {
    throw new Error("Missing cards");
  }
  if (!(mute instanceof HTMLButtonElement)) {
    throw new Error("Missing mute");
  }
  bindPointer(stage, state, onChange);
  slices.addEventListener("click", (event) => {
    onSlice(event, state, onChange);
  });
  start.addEventListener("click", () => {
    begin(state, performance.now());
    onChange();
  });
  again.addEventListener("click", () => {
    restart(state);
    onChange();
  });
  mute.addEventListener("click", () => {
    toggleMute(state, performance.now());
    onChange();
  });
  window.addEventListener("keydown", (event) => {
    onKey(event, state, onChange);
  });
  window.addEventListener("pointerdown", () => {
    unlock();
  });
}

function onSlice(event: Event, state: GameState, onChange: () => void): void {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }
  if (state.phase !== "play" || state.paused || state.sliceLeftMs > 0) {
    return;
  }
  const raw = target.dataset.steps;
  if (!raw) {
    return;
  }
  commit(state, Number(raw), onChange);
}

function bindPointer(stage: HTMLElement, state: GameState, onChange: () => void): void {
  const svg = document.querySelector("#cake");
  if (!(svg instanceof SVGSVGElement)) {
    throw new Error("Missing cake");
  }
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  stage.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  stage.addEventListener("pointerdown", (event) => {
    if (state.phase !== "play" || state.paused || state.sliceLeftMs > 0) {
      return;
    }
    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  stage.addEventListener("pointermove", (event) => {
    if (!dragging) {
      return;
    }
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (dx * dx + dy * dy > 36) {
      moved = true;
    }
    state.cutSteps = readSteps(svg, event.clientX, event.clientY);
  });
  stage.addEventListener("pointerup", (event) => {
    if (!dragging) {
      return;
    }
    dragging = false;
    const steps = readSteps(svg, event.clientX, event.clientY);
    state.cutSteps = steps;
    if (!moved) {
      onChange();
      return;
    }
    commit(state, steps, onChange);
  });
  stage.addEventListener("pointercancel", () => {
    dragging = false;
  });
}

function readSteps(svg: SVGSVGElement, clientX: number, clientY: number): number {
  const rect = svg.getBoundingClientRect();
  const width = rect.width || 1;
  const height = rect.height || 1;
  const box = svg.viewBox.baseVal;
  const x = box.x + ((clientX - rect.left) / width) * box.width - CX;
  const y = box.y + ((clientY - rect.top) / height) * box.height - CY;
  return stepsFromPointer(x, y);
}
