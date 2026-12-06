import { config } from "../sim/config";
import { starCount, starText } from "../sim/score";
import type { GameState } from "../sim/types";

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  return node;
}

export function mountCards(): void {
  must("#gate-title").textContent = config.texts.startTitle;
  must("#step-1").textContent = config.texts.step1;
  must("#step-2").textContent = config.texts.step2;
  must("#step-3").textContent = config.texts.step3;
  must("#start").textContent = config.texts.startBtn;
  must("#again").textContent = config.texts.again;
}

export function paintCards(state: GameState): void {
  must("#gate-card").hidden = state.phase !== "gate";
  must("#slices").hidden = state.phase !== "play";
  const result = must("#result");
  result.hidden = state.phase !== "over";
  if (state.phase !== "over") {
    return;
  }
  must("#end-title").textContent = config.texts.title;
  must("#end-why").textContent = whyText(state);
  const stars = starCount(state);
  const row = must("#stars");
  row.textContent = starText(stars);
  row.setAttribute("aria-label", `${stars} of 3 stars`);
  const served = `${config.texts.served} ${state.served}`;
  must("#end-score").textContent = `${config.texts.score} ${state.score} · ${served}`;
  must("#end-best").textContent = `${config.texts.best} ${state.best}`;
}

function whyText(state: GameState): string {
  if (state.endedBy === "clear") {
    return config.texts.cleared;
  }
  if (state.endedBy === "lives") {
    return config.texts.overLives;
  }
  return config.texts.overTime;
}
