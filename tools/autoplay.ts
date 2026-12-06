// Headless auto-play: npm run sim. Plays whole 45 s games with bots of different skill and reports the score and star spread. Not part of the build.
import { config } from "../src/sim/config";
import { begin, createGame, serve, tick } from "../src/sim/rules";

let seed = 7;
Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** secs: seconds per cut (reading + dragging); err: chance to land one step off; wide: chance of a large error. */
function play(secs: number, err: number, wide: number): { score: number; stars: number; why: string } {
  const st = createGame(0, 0); begin(st, 0); let now = 0, acc = 0;
  while (st.phase === "play") {
    tick(st, 50); now += 50; acc += 50;
    if (acc < secs * 1000) continue;
    acc = 0;
    const want = Math.round((st.order.num / st.order.den) * config.fair.steps), r = Math.random();
    serve(st, Math.max(1, Math.min(config.fair.steps, want + (r < wide ? (Math.random() < 0.5 ? -4 : 4) : r < wide + err ? (Math.random() < 0.5 ? -1 : 1) : 0))), now);
  }
  return { score: st.score, stars: config.fair.stars.filter((t) => st.score >= t).length, why: st.endedBy };
}

for (const [name, secs, err, wide] of [["quick", 2.2, 0.05, 0.02], ["average", 3.2, 0.12, 0.05], ["slow", 4.5, 0.2, 0.1]] as const) {
  const rs = Array.from({ length: 200 }, () => play(secs, err, wide));
  const avg = rs.reduce((a, r) => a + r.score, 0) / rs.length, pct = (n: number): string => `${Math.round((rs.filter((r) => r.stars >= n).length / rs.length) * 100)}%`;
  console.log(`${name.padEnd(8)} avg score ${avg.toFixed(0)}  1+ stars ${pct(1)}  2+ ${pct(2)}  3 ${pct(3)}  out of lives ${Math.round((rs.filter((r) => r.why === "lives").length / rs.length) * 100)}%`);
}
