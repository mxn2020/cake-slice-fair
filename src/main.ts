import shell from "@geenius/shell";
import { nullAds } from "./ads/nullAds";
import { blip } from "./audio/tones";
import { initAnalytics, track } from "./platform/analytics";
import { localPlatform } from "./platform/localPlatform";
import { createGame, tick } from "./sim/rules";
import { loadSave, saveBest } from "./sim/save";
import { mountHud, paintHud, starsFor } from "./ui/hud";
import { bindInput } from "./ui/input";
import { bindMute } from "./ui/mute";
import { mountCake, paintCake } from "./view/cake";

const VERSION = "0.2.0";
shell.init({ gameId: "cake-slice-fair", version: VERSION });
initAnalytics(VERSION);

const found = document.querySelector("#cake");
if (!(found instanceof SVGSVGElement)) {
  throw new Error("Missing cake");
}
const svg: SVGSVGElement = found;

const ads = nullAds();
const platform = localPlatform();
const save = loadSave();
const state = createGame(save.best, save.plays);
bindMute(state);

mountHud();
mountCake(svg);
bindInput(state, () => {
  saveBest(state);
});

let last = performance.now();
let blurred = false;
let held = false;
shell.onPause(() => { held = true; });
shell.onResume(() => { held = false; });
addEventListener("blur", () => { blurred = true; });
addEventListener("focus", () => { blurred = false; });
addEventListener("pointerdown", () => { blurred = false; });

function fitCake(): void {
  const stage = svg.parentElement;
  if (!stage) {
    return;
  }
  const rect = stage.getBoundingClientRect();
  const size = Math.floor(Math.min(rect.width, rect.height));
  const edge = Math.max(96, size);
  svg.style.width = `${edge}px`;
  svg.style.height = `${edge}px`;
}

function frame(now: number): void {
  const dt = Math.min(100, now - last);
  last = now;
  const was = state.phase;
  if (!document.hidden && !blurred && !held) {
    tick(state, dt);
  }
  if (was !== "play" && state.phase === "play") {
    shell.gameplay.start();
    track("level_start", { level: 1, again: was === "over" });
  }
  if (was === "play" && state.phase === "over") {
    saveBest(state);
    shell.gameplay.stop();
    const stars = starsFor(state.score);
    track(stars > 0 ? "level_complete" : "level_fail", { level: 1, score: state.score, stars, served: state.served, by: state.endedBy });
    shell.milestone("best_score", state.best);
    track("best_score", { value: state.best });
    if (state.endedBy === "time") {
      blip(false, state.mute);
    }
  }
  fitCake();
  paintCake(state, now);
  paintHud(state, now);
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
requestAnimationFrame(frame);
track("game_loaded");
shell.loading.done();
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { cakeState: state });
