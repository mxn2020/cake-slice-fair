import { config } from "../sim/config";
import { labelForSteps } from "../sim/rules";
import type { GameState } from "../sim/types";

const NS = "http://www.w3.org/2000/svg";
const CX = 200;
const CY = 200;
const FROST = 110;

export function mountCake(svg: SVGSVGElement): void {
  svg.replaceChildren();
  addCircle(svg, CX, CY, 168, config.palette.plate);
  addCircle(svg, CX, CY, 146, config.palette.sponge);
  addCircle(svg, CX, CY, 128, config.palette.jam);
  addCircle(svg, CX, CY, FROST, config.palette.frost);
  const wedge = addPath(svg, "wedge");
  wedge.setAttribute("fill", config.palette.wedge);
  wedge.setAttribute("opacity", "0.55");
  sprinkles(svg);
  addCircle(svg, CX, CY, 9, config.palette.cherry);
  ticks(svg);
  const rim = addCircle(svg, CX, CY, 146, "none");
  rim.setAttribute("stroke", config.palette.cut);
  rim.setAttribute("stroke-width", "3");
  styleLine(addLine(svg, "start-line"), config.palette.start, "6");
  styleLine(addLine(svg, "cut-line"), config.palette.cut, "4");
  tag(svg, 6, "1/4");
  tag(svg, 12, "1/2");
  tag(svg, 18, "3/4");
}

export function paintCake(state: GameState, now: number): void {
  const wedge = document.querySelector("#wedge");
  const cut = document.querySelector("#cut-line");
  const start = document.querySelector("#start-line");
  const svg = document.querySelector("#cake");
  if (!(wedge instanceof SVGPathElement) || !(cut instanceof SVGLineElement)) {
    return;
  }
  if (!(start instanceof SVGLineElement) || !(svg instanceof SVGSVGElement)) {
    return;
  }
  placeLine(start, 0);
  placeLine(cut, state.cutSteps);
  const hot = now < state.flashUntil;
  const fly = hot && state.flash !== "none" && now - state.servedAt < 600;
  wedge.setAttribute("d", wedgePath(fly ? state.servedSteps : state.cutSteps));
  if (fly) {
    const p = Math.min(1, (now - state.servedAt) / 500);
    const mid = ((state.servedSteps / config.fair.steps) * Math.PI);
    const dist = state.flash === "ok" ? p * 70 : 0;
    wedge.setAttribute("transform", `translate(${Math.sin(mid) * dist} ${-Math.cos(mid) * dist})`);
    wedge.setAttribute("opacity", String(state.flash === "ok" ? 0.7 * (1 - p * 0.7) : 0.7));
  } else {
    wedge.removeAttribute("transform");
    wedge.setAttribute("opacity", "0.55");
  }
  if (hot && state.flash === "bad") {
    wedge.setAttribute("fill", config.palette.bad);
  } else if (hot && state.flash === "ok") {
    wedge.setAttribute("fill", config.palette.ok);
  } else {
    wedge.setAttribute("fill", config.palette.wedge);
  }
  const label = labelForSteps(state.cutSteps);
  svg.setAttribute("aria-label", `Cake cut ${label}. Order ${state.order.label}`);
}

function wedgePath(steps: number): string {
  if (steps <= 0) {
    return "";
  }
  if (steps >= config.fair.steps) {
    const r = FROST;
    const top = CY - r;
    const bot = CY + r;
    return `M ${CX} ${top} A ${r} ${r} 0 1 1 ${CX} ${bot} A ${r} ${r} 0 1 1 ${CX} ${top} Z`;
  }
  const start = point(0, FROST);
  const end = point(steps, FROST);
  const large = steps > config.fair.steps / 2 ? 1 : 0;
  return `M ${CX} ${CY} L ${start.x} ${start.y} A ${FROST} ${FROST} 0 ${large} 1 ${end.x} ${end.y} Z`;
}

function placeLine(el: SVGLineElement, steps: number): void {
  const hub = point(steps, 14);
  const tip = point(steps, 146);
  el.setAttribute("x1", String(hub.x));
  el.setAttribute("y1", String(hub.y));
  el.setAttribute("x2", String(tip.x));
  el.setAttribute("y2", String(tip.y));
}

function point(steps: number, radius: number): { x: number; y: number } {
  const theta = (steps / config.fair.steps) * Math.PI * 2;
  const x = CX + radius * Math.sin(theta);
  const y = CY - radius * Math.cos(theta);
  return { x, y };
}

function ticks(svg: SVGSVGElement): void {
  const n = config.fair.steps;
  for (let i = 0; i < n; i += 1) {
    const major = i % 2 === 0;
    const a = point(i, major ? 150 : 156);
    const b = point(i, 164);
    const el = addLine(svg, "");
    el.setAttribute("x1", String(a.x));
    el.setAttribute("y1", String(a.y));
    el.setAttribute("x2", String(b.x));
    el.setAttribute("y2", String(b.y));
    el.setAttribute("stroke", config.palette.cut);
    el.setAttribute("stroke-width", major ? "3" : "1.5");
  }
}

function sprinkles(svg: SVGSVGElement): void {
  const spots = [
    [-36, -28, "sprinkleA"],
    [28, -48, "sprinkleB"],
    [52, 8, "sprinkleC"],
    [-18, 36, "sprinkleA"],
    [8, 18, "sprinkleB"],
    [-58, 12, "sprinkleC"],
    [36, 42, "sprinkleA"],
    [-28, -58, "sprinkleB"],
  ] as const;
  for (let i = 0; i < spots.length; i += 1) {
    const spot = spots[i];
    if (!spot) {
      continue;
    }
    const fill = config.palette[spot[2]];
    addCircle(svg, CX + spot[0], CY + spot[1], 5, fill);
  }
}

function tag(svg: SVGSVGElement, steps: number, text: string): void {
  const p = point(steps, 82);
  const el = document.createElementNS(NS, "text");
  el.setAttribute("x", String(p.x));
  el.setAttribute("y", String(p.y));
  el.setAttribute("text-anchor", "middle");
  el.setAttribute("dominant-baseline", "middle");
  el.setAttribute("font-size", "22");
  el.setAttribute("font-weight", "700");
  el.setAttribute("font-family", "Inter, Helvetica Neue, Arial, sans-serif");
  el.setAttribute("fill", config.palette.cut);
  el.setAttribute("opacity", "0.55");
  el.textContent = text;
  svg.appendChild(el);
}

function addCircle(svg: SVGSVGElement, cx: number, cy: number, r: number, fill: string): SVGCircleElement {
  const el = document.createElementNS(NS, "circle");
  el.setAttribute("cx", String(cx));
  el.setAttribute("cy", String(cy));
  el.setAttribute("r", String(r));
  el.setAttribute("fill", fill);
  svg.appendChild(el);
  return el;
}

function addPath(svg: SVGSVGElement, id: string): SVGPathElement {
  const el = document.createElementNS(NS, "path");
  el.id = id;
  svg.appendChild(el);
  return el;
}

function addLine(svg: SVGSVGElement, id: string): SVGLineElement {
  const el = document.createElementNS(NS, "line");
  if (id) {
    el.id = id;
  }
  svg.appendChild(el);
  return el;
}

function styleLine(el: SVGLineElement, stroke: string, width: string): void {
  el.setAttribute("stroke", stroke);
  el.setAttribute("stroke-width", width);
  el.setAttribute("stroke-linecap", "round");
}
