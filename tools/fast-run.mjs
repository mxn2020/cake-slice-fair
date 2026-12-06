// Dev-only headless play. Not imported by the client build.
import { readFileSync } from "node:fs";

const fair = JSON.parse(readFileSync(new URL("../config/fair.json", import.meta.url), "utf8"));
const orders = JSON.parse(readFileSync(new URL("../config/orders.json", import.meta.url), "utf8"));
const THINK_MS = 8000;
const RUNS = 200;

function wholeNumbers(bag) {
  return Object.values(bag).every((value) => Number.isInteger(value));
}

function rngFor(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fresh(prev, rng) {
  const list = orders.list;
  let pick = list[0];
  for (let guard = 0; guard < 8; guard += 1) {
    const next = list[Math.floor(rng() * list.length)];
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

function targetSteps(order) {
  return Math.round((order.num / order.den) * fair.steps);
}

function create(seed) {
  const list = orders.list;
  return {
    phase: "gate",
    leftMs: fair.seconds * 1000,
    lives: fair.lives,
    served: 0,
    streak: 0,
    score: 0,
    order: list[fair.openingIndex] ?? list[0],
    sliceLeftMs: 0,
    endedBy: "time",
    rng: rngFor(seed),
  };
}

function begin(state) {
  if (state.phase !== "gate") {
    return;
  }
  state.phase = "play";
  state.leftMs = fair.seconds * 1000;
  state.lives = fair.lives;
}

function finish(state) {
  state.sliceLeftMs = 0;
  if (state.served >= fair.goal) {
    state.phase = "over";
    state.endedBy = "clear";
    return;
  }
  state.order = fresh(state.order, state.rng);
}

function tick(state, dt) {
  if (state.phase !== "play") {
    return;
  }
  if (state.sliceLeftMs > 0) {
    state.sliceLeftMs = Math.max(0, state.sliceLeftMs - dt);
    if (state.sliceLeftMs === 0) {
      finish(state);
    }
    return;
  }
  state.leftMs -= dt;
  if (state.leftMs <= 0) {
    state.leftMs = 0;
    state.phase = "over";
    state.endedBy = "time";
  }
}

function hit(state) {
  const want = targetSteps(state.order);
  state.streak += 1;
  const extra = state.streak - 1;
  state.score += fair.points + extra * fair.streakBonus;
  state.served += 1;
  state.sliceLeftMs = fair.sliceMs;
  return want;
}

function play(seed) {
  const state = create(seed);
  const clock = state.leftMs;
  tick(state, 60000);
  const gateHeld = state.phase === "gate" && state.leftMs === clock;
  begin(state);
  let elapsed = 0;
  let guard = 0;
  while (state.phase === "play" && guard < 40) {
    guard += 1;
    if (state.sliceLeftMs > 0) {
      tick(state, state.sliceLeftMs);
      continue;
    }
    tick(state, THINK_MS);
    elapsed += THINK_MS;
    if (state.phase !== "play") {
      break;
    }
    hit(state);
  }
  const stars = state.endedBy === "clear" && state.lives >= fair.star3Lives ? 3 : 0;
  const won = gateHeld && state.endedBy === "clear" && elapsed <= 60000;
  return { won, stars };
}

let wins = 0;
let threes = 0;
for (let seed = 1; seed <= RUNS; seed += 1) {
  const result = play(seed);
  if (result.won) {
    wins += 1;
  }
  if (result.stars === 3) {
    threes += 1;
  }
}

const buttons = orders.list.length;
const rate = wins / RUNS;
console.log(`buttons ${buttons}`);
console.log(`runs ${RUNS}`);
console.log(`wins ${wins}`);
console.log(`win rate ${rate.toFixed(3)}`);
console.log(`three star ${threes}`);

if (!wholeNumbers(fair) || buttons !== 6 || rate < 1) {
  process.exit(1);
}
