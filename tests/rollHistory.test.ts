import { afterEach, describe, expect, it } from "vitest";
import { addRoll, clearHistory, getHistory } from "@/lib/rollHistory";
import type { RollRecord } from "@/types/dice";

function makeRecord(index: number): RollRecord {
  return {
    id: `roll-${index}`,
    createdAt: new Date(2026, 0, index + 1).toISOString(),
    die1: ((index % 6) + 1) as RollRecord["die1"],
    die2: (((index + 2) % 6) + 1) as RollRecord["die2"],
    sum: ((((index % 6) + 1) + (((index + 2) % 6) + 1)) as RollRecord["sum"])
  };
}

describe("rollHistory", () => {
  afterEach(() => {
    clearHistory();
  });

  it("keeps only the most recent 20 records", () => {
    for (let index = 0; index < 25; index += 1) {
      addRoll(makeRecord(index));
    }

    const history = getHistory();

    expect(history).toHaveLength(20);
    expect(history[0].id).toBe("roll-24");
    expect(history.at(-1)?.id).toBe("roll-5");
  });
});
