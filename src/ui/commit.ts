import { blip } from "../audio/tones";
import { track } from "../platform/analytics";
import { serve } from "../sim/rules";
import type { GameState } from "../sim/types";

export function commit(state: GameState, steps: number, onChange: () => void): void {
  const flash = serve(state, steps, performance.now());
  if (flash === "ok") {
    blip(true, state.mute);
    track("cakes_served", { count: state.served, score: state.score });
  }
  if (flash === "bad") {
    blip(false, state.mute);
  }
  onChange();
}
