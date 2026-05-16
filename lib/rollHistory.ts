import type { RollRecord } from "@/types/dice";

export const MAX_HISTORY_LENGTH = 20;
const STORAGE_KEY = "3d-dice-roller:roll-history";

let memoryHistory: RollRecord[] = [];

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeHistory(value: unknown): RollRecord[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((record): record is RollRecord => {
      if (!record || typeof record !== "object") {
        return false;
      }

      const candidate = record as RollRecord;
      return (
        Number.isInteger(candidate.die1) &&
        candidate.die1 >= 1 &&
        candidate.die1 <= 6 &&
        Number.isInteger(candidate.die2) &&
        candidate.die2 >= 1 &&
        candidate.die2 <= 6 &&
        candidate.sum === candidate.die1 + candidate.die2 &&
        typeof candidate.id === "string" &&
        typeof candidate.createdAt === "string"
      );
    })
    .slice(0, MAX_HISTORY_LENGTH);
}

export function getHistory(): RollRecord[] {
  const storage = getStorage();

  if (!storage) {
    return [...memoryHistory];
  }

  try {
    const rawValue = storage.getItem(STORAGE_KEY);
    if (!rawValue) {
      return [];
    }

    return sanitizeHistory(JSON.parse(rawValue));
  } catch {
    return [...memoryHistory];
  }
}

export function addRoll(record: RollRecord): RollRecord[] {
  const nextHistory = [record, ...getHistory()].slice(0, MAX_HISTORY_LENGTH);
  const storage = getStorage();

  if (!storage) {
    memoryHistory = nextHistory;
    return nextHistory;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
  } catch {
    memoryHistory = nextHistory;
  }

  return nextHistory;
}

export function clearHistory(): void {
  memoryHistory = [];
  const storage = getStorage();

  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    memoryHistory = [];
  }
}
