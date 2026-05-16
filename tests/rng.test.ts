import { describe, expect, it } from "vitest";
import { rollDie, rollTwoDice, type RandomUint32Source } from "@/lib/rng";

function sourceFrom(values: number[]): RandomUint32Source {
  let index = 0;
  return () => values[index++ % values.length];
}

describe("rng", () => {
  it("rollDie returns only values from 1 through 6", () => {
    const source = sourceFrom([0, 1, 2, 3, 4, 5, 6, 9, 17, 41, 99]);

    for (let index = 0; index < 100; index += 1) {
      const value = rollDie(source);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(6);
    }
  });

  it("rollTwoDice reports the correct sum", () => {
    const source = sourceFrom([1, 4]);
    const result = rollTwoDice(source);

    expect(result).toEqual({ die1: 2, die2: 5, sum: 7 });
  });
});
