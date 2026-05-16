import { describe, expect, it } from "vitest";
import { calculateStats } from "@/lib/stats";
import type { RollRecord } from "@/types/dice";

const history: RollRecord[] = [
  { id: "a", createdAt: "2026-01-01T00:00:00.000Z", die1: 1, die2: 6, sum: 7 },
  { id: "b", createdAt: "2026-01-01T00:01:00.000Z", die1: 3, die2: 4, sum: 7 },
  { id: "c", createdAt: "2026-01-01T00:02:00.000Z", die1: 2, die2: 2, sum: 4 }
];

describe("calculateStats", () => {
  it("calculates totals, average sum, and frequencies", () => {
    const stats = calculateStats(history);

    expect(stats.totalRolls).toBe(3);
    expect(stats.averageSum).toBe(6);
    expect(stats.dieValueFrequency).toMatchObject({
      1: 1,
      2: 2,
      3: 1,
      4: 1,
      5: 0,
      6: 1
    });
    expect(stats.sumFrequency[4]).toBe(1);
    expect(stats.sumFrequency[7]).toBe(2);
  });

  it("returns zero average for empty history", () => {
    const stats = calculateStats([]);

    expect(stats.totalRolls).toBe(0);
    expect(stats.averageSum).toBe(0);
  });
});
