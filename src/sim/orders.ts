import { config } from "./config";
import type { Order } from "./types";

export function openingOrder(): Order {
  const list = config.orders.list;
  const pick = list[config.fair.openingIndex] ?? list[0];
  if (!pick) {
    throw new Error("No orders");
  }
  return pick;
}

export function freshOrder(prev: Order | null, rng: () => number): Order {
  const list = config.orders.list;
  const first = list[0];
  if (!first) {
    throw new Error("No orders");
  }
  let pick: Order = first;
  let guard = 0;
  while (guard < 8) {
    const next = list[Math.floor(rng() * list.length)];
    guard += 1;
    if (!next) {
      continue;
    }
    pick = next;
    if (!prev || next.label !== prev.label) {
      return pick;
    }
  }
  return pick;
}
