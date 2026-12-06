export const CX = 200;
export const CY = 200;
export const FROST = 110;

export function point(steps: number, radius: number, total: number): { x: number; y: number } {
  const theta = (steps / total) * Math.PI * 2;
  return {
    x: CX + radius * Math.sin(theta),
    y: CY - radius * Math.cos(theta),
  };
}

export function placeLine(el: SVGLineElement, steps: number, total: number, shift = 0): void {
  const mid = point(steps > 0 ? steps / 2 : 0, shift, total);
  const ox = mid.x - CX;
  const oy = mid.y - CY;
  const hub = point(steps, 14, total);
  const tip = point(steps, 146, total);
  el.setAttribute("x1", String(hub.x + ox));
  el.setAttribute("y1", String(hub.y + oy));
  el.setAttribute("x2", String(tip.x + ox));
  el.setAttribute("y2", String(tip.y + oy));
}

export function wedgePath(steps: number, total: number, shift: number): string {
  if (steps <= 0) {
    return "";
  }
  const mid = point(steps / 2, shift, total);
  const ox = mid.x - CX;
  const oy = mid.y - CY;
  if (steps >= total) {
    const top = CY - FROST + oy;
    const bot = CY + FROST + oy;
    const cx = CX + ox;
    return `M ${cx} ${top} A ${FROST} ${FROST} 0 1 1 ${cx} ${bot} A ${FROST} ${FROST} 0 1 1 ${cx} ${top} Z`;
  }
  const start = point(0, FROST, total);
  const end = point(steps, FROST, total);
  const large = steps > total / 2 ? 1 : 0;
  const sx = start.x + ox;
  const sy = start.y + oy;
  const ex = end.x + ox;
  const ey = end.y + oy;
  return `M ${CX + ox} ${CY + oy} L ${sx} ${sy} A ${FROST} ${FROST} 0 ${large} 1 ${ex} ${ey} Z`;
}
