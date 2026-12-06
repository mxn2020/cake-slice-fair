import { begin, nudge, restart, toggleMute } from "../sim/rules";
import type { GameState } from "../sim/types";
import { commit } from "./commit";

export function onKey(event: KeyboardEvent, state: GameState, onChange: () => void): void {
  if (event.key === "m" || event.key === "M") {
    toggleMute(state, performance.now());
    onChange();
    return;
  }
  if (state.phase === "gate") {
    if (event.key === "Enter" || event.key === " ") {
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      event.preventDefault();
      begin(state, performance.now());
      onChange();
    }
    return;
  }
  if (state.phase === "play" && event.target instanceof HTMLButtonElement) {
    if (event.key === " " || event.key === "Enter") {
      return;
    }
  }
  if (state.phase === "over") {
    if (event.key === "Enter" || event.key === "r" || event.key === "R") {
      event.preventDefault();
      restart(state);
      onChange();
    }
    return;
  }
  if (event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "d" || event.key === "D") {
    event.preventDefault();
    nudge(state, 1);
    onChange();
    return;
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowDown" || event.key === "a" || event.key === "A") {
    event.preventDefault();
    nudge(state, -1);
    onChange();
    return;
  }
  if (event.repeat) {
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    commit(state, state.cutSteps, onChange);
    return;
  }
  if (!/^[0-9]$/.test(event.key)) {
    return;
  }
  const btn = document.querySelector(`button[data-key="${event.key}"]`);
  if (!(btn instanceof HTMLButtonElement)) {
    return;
  }
  const raw = btn.dataset.steps;
  if (!raw) {
    return;
  }
  event.preventDefault();
  commit(state, Number(raw), onChange);
}
