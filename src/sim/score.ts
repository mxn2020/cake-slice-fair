import { config } from "./config";
import type { GameState, Order } from "./types";

export function targetSteps(order: Order): number {
  return Math.round((order.num / order.den) * config.fair.steps);
}

export function labelForSteps(steps: number): string {
  if (steps <= 0) {
    return config.texts.empty;
  }
  const den = config.fair.steps;
  const g = gcd(steps, den);
  return `${steps / g}/${den / g}`;
}

export function starCount(state: GameState): number {
  if (state.phase !== "over") {
    return 0;
  }
  if (state.endedBy !== "clear") {
    return state.served > 0 ? 1 : 0;
  }
  if (state.lives >= config.fair.star3Lives) {
    return 3;
  }
  if (state.lives >= config.fair.star2Lives) {
    return 2;
  }
  return 1;
}

export function starText(count: number): string {
  const n = Math.max(0, Math.min(3, count));
  let text = "";
  for (let i = 0; i < 3; i += 1) {
    text = i < n ? `${text}★` : `${text}☆`;
  }
  return text;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}
