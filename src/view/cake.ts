import { config } from "../sim/config";
import { labelForSteps } from "../sim/score";
import type { GameState } from "../sim/types";
import { mountArt } from "./draw";
import { placeLine, wedgePath } from "./geom";

export function mountCake(svg: SVGSVGElement): void {
  mountArt(svg);
}

export function paintCake(state: GameState, now: number): void {
  const wedge = document.querySelector("#wedge");
  const gap = document.querySelector("#gap");
  const cut = document.querySelector("#cut");
  const start = document.querySelector("#start-line");
  const svg = document.querySelector("#cake");
  if (!(wedge instanceof SVGPathElement) || !(gap instanceof SVGPathElement)) {
    return;
  }
  if (!(cut instanceof SVGLineElement) || !(start instanceof SVGLineElement)) {
    return;
  }
  if (!(svg instanceof SVGSVGElement)) {
    return;
  }
  const total = config.fair.steps;
  const hold = state.phase === "over" && state.endedBy === "clear" && state.sliceSteps > 0;
  const sliding = state.sliceLeftMs > 0 && state.sliceSteps > 0;
  const steps = sliding || hold ? state.sliceSteps : state.cutSteps;
  const shift = sliceShift(state.sliceLeftMs, sliding, hold);
  placeLine(start, 0, total);
  placeLine(cut, steps, total, shift);
  gap.setAttribute("d", shift > 0 ? wedgePath(steps, total, 0) : "");
  wedge.setAttribute("d", wedgePath(steps, total, shift));
  wedge.setAttribute("opacity", shift > 0 ? "1" : "0.55");
  paintFlash(wedge, state, now);
  const label = labelForSteps(steps);
  svg.setAttribute("aria-label", `Cake cut ${label}. Order ${state.order.label}`);
  const shake = now < state.flashUntil && state.flash === "bad";
  svg.style.transform = shake ? `rotate(${Math.sin(now / 28) * 2.4}deg)` : "";
}

function sliceShift(left: number, sliding: boolean, hold: boolean): number {
  if (hold) {
    return 48;
  }
  if (!sliding) {
    return 0;
  }
  const span = config.fair.sliceMs || 1;
  const t = Math.max(0, Math.min(1, 1 - left / span));
  return t * 48;
}

function paintFlash(wedge: SVGPathElement, state: GameState, now: number): void {
  const hot = now < state.flashUntil;
  if (hot && state.flash === "bad") {
    wedge.setAttribute("fill", config.palette.bad);
    return;
  }
  if (hot && state.flash === "ok") {
    wedge.setAttribute("fill", config.palette.ok);
    return;
  }
  wedge.setAttribute("fill", config.palette.wedge);
}
