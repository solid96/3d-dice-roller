import type { DiceValue, RollResult, DiceSum } from "@/types/dice";

export type RandomUint32Source = () => number;

const UINT32_RANGE = 0x1_0000_0000;
const DIE_SIDES = 6;
const FAIR_LIMIT = UINT32_RANGE - (UINT32_RANGE % DIE_SIDES);

function defaultRandomUint32(): number {
  const cryptoSource = globalThis.crypto;

  if (cryptoSource?.getRandomValues) {
    const values = new Uint32Array(1);
    cryptoSource.getRandomValues(values);
    return values[0];
  }

  return Math.floor(Math.random() * UINT32_RANGE);
}

export function rollDie(source: RandomUint32Source = defaultRandomUint32): DiceValue {
  let candidate = 0;

  do {
    candidate = source() >>> 0;
  } while (candidate >= FAIR_LIMIT);

  return ((candidate % DIE_SIDES) + 1) as DiceValue;
}

export function rollTwoDice(source: RandomUint32Source = defaultRandomUint32): RollResult {
  const die1 = rollDie(source);
  const die2 = rollDie(source);
  const sum = (die1 + die2) as DiceSum;

  return { die1, die2, sum };
}
