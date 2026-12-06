import { nullAds } from "./ads/nullAds";
import { blip } from "./audio/tones";
import { initAnalytics, track } from "./platform/analytics";
import { localPlatform } from "./platform/localPlatform";
import { config } from "./sim/config";
import { starCount } from "./sim/score";
import { createGame, tick } from "./sim/rules";
import { loadSave, saveBest } from "./sim/save";
import type { Phase } from "./sim/types";
import { mountCards, paintCards } from "./ui/cards";
import { mountHud, paintHud } from "./ui/hud";
import { bindInput } from "./ui/input";
import { mountCake, paintCake } from "./view/cake";

const found = document.querySelector("#cake");
if (!(found instanceof SVGSVGElement)) {
  throw new Error("Missing cake");
}
const svg: SVGSVGElement = found;

const ads = nullAds();
const platform = localPlatform();
const save = loadSave();
const state = createGame(save.best, save.plays);

mountHud();
mountCards();
mountCake(svg);
bindInput(state, () => {
  saveBest(state);
});
initAnalytics("0.1.0");

let last = performance.now();
let prev: Phase = state.phase;
let blurred = false;

window.addEventListener("blur", () => {
  blurred = true;
});
window.addEventListener("focus", () => {
  blurred = false;
});

function fitCake(): void {
  const stage = svg.parentElement;
  if (!stage) {
    return;
  }
  const rect = stage.getBoundingClientRect();
  const size = Math.floor(Math.min(rect.width, rect.height) * 0.98);
  const edge = Math.max(160, size);
  svg.style.width = `${edge}px`;
  svg.style.height = `${edge}px`;
}

function syncPause(): void {
  state.paused = state.phase === "play" && (document.hidden || blurred);
}

function notePhase(): void {
  if (prev === state.phase) {
    return;
  }
  const from = prev;
  prev = state.phase;
  const level = config.fair.level;
  if (from === "gate" && state.phase === "play") {
    track("level_start", { level });
    return;
  }
  if (from !== "play" || state.phase !== "over") {
    return;
  }
  saveBest(state);
  if (state.endedBy === "clear") {
    track("level_complete", { level, score: state.score, stars: starCount(state) });
    return;
  }
  track("level_fail", { level, score: state.score, served: state.served });
  if (state.endedBy === "time") {
    blip(false, state.mute);
  }
}

function frame(now: number): void {
  const dt = Math.min(100, now - last);
  last = now;
  syncPause();
  tick(state, dt);
  notePhase();
  fitCake();
  paintCake(state, now);
  paintHud(state, now);
  paintCards(state);
  requestAnimationFrame(frame);
}

window.addEventListener("pagehide", () => {
  saveBest(state);
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    return;
  }
});

fitCake();
paintCake(state, last);
paintHud(state, last);
paintCards(state);
requestAnimationFrame(frame);
