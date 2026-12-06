import { config } from "../sim/config";
import { CX, CY, placeLine, point } from "./geom";

const NS = "http://www.w3.org/2000/svg";

export function mountArt(svg: SVGSVGElement): void {
  svg.replaceChildren();
  addCircle(svg, CX, CY, 168, config.palette.plate);
  addCircle(svg, CX, CY, 146, config.palette.sponge);
  addCircle(svg, CX, CY, 128, config.palette.jam);
  addCircle(svg, CX, CY, 110, config.palette.frost);
  const gap = addPath(svg, "gap");
  gap.setAttribute("fill", config.palette.plate);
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
  styleLine(addLine(svg, "cut"), config.palette.cut, "4");
  const total = config.fair.steps;
  tag(svg, total / 4, "1/4");
  tag(svg, total / 2, "1/2");
  tag(svg, (3 * total) / 4, "3/4");
  const start = svg.querySelector("#start-line");
  if (start instanceof SVGLineElement) {
    placeLine(start, 0, total);
  }
}

function ticks(svg: SVGSVGElement): void {
  const n = config.fair.steps;
  for (let i = 0; i < n; i += 1) {
    const major = i % 6 === 0;
    const a = point(i, major ? 150 : 156, n);
    const b = point(i, 164, n);
    const el = addLine(svg, "");
    el.setAttribute("x1", String(a.x));
    el.setAttribute("y1", String(a.y));
    el.setAttribute("x2", String(b.x));
    el.setAttribute("y2", String(b.y));
    el.setAttribute("stroke", config.palette.cut);
    el.setAttribute("stroke-width", major ? "3" : "1.5");
    el.setAttribute("stroke-linecap", "round");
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
    addCircle(svg, CX + spot[0], CY + spot[1], 5, config.palette[spot[2]]);
  }
}

function tag(svg: SVGSVGElement, steps: number, text: string): void {
  const p = point(steps, 198, config.fair.steps);
  const el = document.createElementNS(NS, "text");
  el.setAttribute("x", String(p.x));
  el.setAttribute("y", String(p.y));
  el.setAttribute("text-anchor", "middle");
  el.setAttribute("dominant-baseline", "middle");
  el.setAttribute("font-size", "16");
  el.setAttribute("font-family", "Inter, Helvetica Neue, Arial, sans-serif");
  el.setAttribute("fill", config.palette.cut);
  el.setAttribute("stroke", "#fff8ee");
  el.setAttribute("stroke-width", "4");
  el.setAttribute("paint-order", "stroke");
  el.textContent = text;
  svg.appendChild(el);
}

function addCircle(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  r: number,
  fill: string,
): SVGCircleElement {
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
