import { nullAds } from "./ads/nullAds";
import { blip } from "./audio/tones";
import { localPlatform } from "./platform/localPlatform";
import { createGame, tick } from "./sim/rules";
import { loadSave, saveBest } from "./sim/save";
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
mountCake(svg);
bindInput(state, () => {
  saveBest(state);
});

let last = performance.now();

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
  if (!document.hidden) {
    tick(state, dt);
  }
  if (was === "play" && state.phase === "over") {
    saveBest(state);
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
