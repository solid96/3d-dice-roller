export type DiceValue = 1 | 2 | 3 | 4 | 5 | 6;

export type DiceSum = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type DiceTheme = "white" | "red" | "blue" | "black";

export interface RollResult {
  die1: DiceValue;
  die2: DiceValue;
  sum: DiceSum;
}

export interface RollRecord extends RollResult {
  id: string;
  createdAt: string;
}
