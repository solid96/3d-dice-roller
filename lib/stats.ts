import type { DiceValue, RollRecord } from "@/types/dice";

export interface RollStats {
  totalRolls: number;
  averageSum: number;
  dieValueFrequency: Record<DiceValue, number>;
  sumFrequency: Record<number, number>;
}

function createDieValueFrequency(): Record<DiceValue, number> {
  return {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0
  };
}

function createSumFrequency(): Record<number, number> {
  return Array.from({ length: 11 }, (_, index) => index + 2).reduce<Record<number, number>>(
    (frequency, sum) => {
      frequency[sum] = 0;
      return frequency;
    },
    {}
  );
}

export function calculateStats(history: RollRecord[]): RollStats {
  const dieValueFrequency = createDieValueFrequency();
  const sumFrequency = createSumFrequency();

  let totalSum = 0;

  for (const record of history) {
    dieValueFrequency[record.die1] += 1;
    dieValueFrequency[record.die2] += 1;
    sumFrequency[record.sum] += 1;
    totalSum += record.sum;
  }

  return {
    totalRolls: history.length,
    averageSum: history.length === 0 ? 0 : totalSum / history.length,
    dieValueFrequency,
    sumFrequency
  };
}
