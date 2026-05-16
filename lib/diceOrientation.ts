import type { DiceValue } from "@/types/dice";

export type EulerTuple = readonly [number, number, number];

const HALF_TURN = Math.PI;
const QUARTER_TURN = Math.PI / 2;

export const DICE_ORIENTATIONS: Record<DiceValue, EulerTuple> = {
  1: [0, 0, 0],
  2: [-QUARTER_TURN, 0, 0],
  3: [0, 0, QUARTER_TURN],
  4: [0, 0, -QUARTER_TURN],
  5: [QUARTER_TURN, 0, 0],
  6: [HALF_TURN, 0, 0]
};

export function getOrientationForValue(value: DiceValue): EulerTuple {
  const orientation = DICE_ORIENTATIONS[value];

  if (!orientation) {
    throw new RangeError(`Unsupported dice value: ${value}`);
  }

  return orientation;
}
