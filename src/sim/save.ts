import { SAVE_VERSION, type SaveData } from "./types";

const KEY = "echo-bat";

export function loadSave(): SaveData {
  const fresh = { version: SAVE_VERSION, best: 0, runs: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return fresh;
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    if (data.version !== SAVE_VERSION) {
      return fresh;
    }
    if (typeof data.best !== "number" || typeof data.runs !== "number") {
      return fresh;
    }
    if (!Number.isFinite(data.best) || !Number.isFinite(data.runs)) {
      return fresh;
    }
    return { version: SAVE_VERSION, best: data.best, runs: data.runs };
  } catch {
    return fresh;
  }
}

export function writeSave(save: SaveData): void {
  localStorage.setItem(KEY, JSON.stringify(save));
}
