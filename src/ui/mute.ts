import type { GameState } from "../sim/types";

let current: GameState | null = null;
/** The visible sound button next to the clock (the M key does the same). */
export function bindMute(state: GameState): void { current = state; }
export function onMuteClick(btn: HTMLButtonElement): void {
  btn.addEventListener("click", () => { if (current) current.mute = !current.mute; });
}
