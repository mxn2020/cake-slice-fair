import type { GameState } from "./types";
import { SAVE_VERSION } from "./types";

const KEY = "cake-slice-fair";

export interface SaveData {
  version: number;
  best: number;
  plays: number;
}

export function loadSave(): SaveData {
  const empty = { version: SAVE_VERSION, best: 0, plays: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return empty;
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    if (data.version !== SAVE_VERSION) {
      return empty;
    }
    if (typeof data.best !== "number" || typeof data.plays !== "number") {
      return empty;
    }
    return { version: SAVE_VERSION, best: data.best, plays: data.plays };
  } catch {
    return empty;
  }
}

export function saveBest(state: GameState): void {
  const data: SaveData = {
    version: SAVE_VERSION,
    best: state.best,
    plays: state.plays,
  };
  localStorage.setItem(KEY, JSON.stringify(data));
}
