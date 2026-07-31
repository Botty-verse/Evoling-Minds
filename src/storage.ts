import type { SaveGame } from "./types";

const KEY = "evolving-minds-save-v1";

export const freshSave = (): SaveGame => ({
  version: 1,
  tutorialComplete: false,
  creature: {
    name: "Milo",
    energy: 72,
    curiosity: 18,
    discoveries: ["curiosity"],
    position: { x: 390, y: 290 },
  },
  experiences: [],
});

export function loadSave(): SaveGame {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SaveGame) : freshSave();
  } catch {
    return freshSave();
  }
}

export function persistSave(save: SaveGame): void {
  localStorage.setItem(KEY, JSON.stringify(save));
}

export function resetSave(): SaveGame {
  localStorage.removeItem(KEY);
  return freshSave();
}
