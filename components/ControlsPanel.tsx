"use client";

import type { RollStats } from "@/lib/stats";
import type { DiceTheme } from "@/types/dice";

interface ControlsPanelProps {
  diceTheme: DiceTheme;
  onDiceThemeChange: (theme: DiceTheme) => void;
  soundEnabled: boolean;
  onSoundEnabledChange: (enabled: boolean) => void;
  stats: RollStats;
}

const DICE_SUMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const DICE_THEMES: Array<{ value: DiceTheme; label: string; swatch: string }> = [
  { value: "white", label: "White", swatch: "#fffdf7" },
  { value: "red", label: "Red", swatch: "#dc3f34" },
  { value: "blue", label: "Blue", swatch: "#2563eb" },
  { value: "black", label: "Black", swatch: "#111827" }
];

export default function ControlsPanel({
  diceTheme,
  onDiceThemeChange,
  soundEnabled,
  onSoundEnabledChange,
  stats
}: ControlsPanelProps) {
  const maxSumFrequency = Math.max(...DICE_SUMS.map((sum) => stats.sumFrequency[sum]), 1);

  return (
    <section className="rounded-lg border border-slate-200 bg-white/88 p-5 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">
              Total Rolls
            </p>
            <p className="mt-2 text-2xl font-black text-slate-950" data-testid="total-rolls">
              {stats.totalRolls}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">
              Average Sum
            </p>
            <p className="mt-2 text-2xl font-black text-slate-950" data-testid="average-sum">
              {stats.averageSum.toFixed(1)}
            </p>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-md bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 sm:min-w-40">
          <span>Sound</span>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(event) => onSoundEnabledChange(event.target.checked)}
            className="h-5 w-5 accent-[#207f76]"
            aria-label="Toggle sound"
          />
        </label>
      </div>

      <fieldset className="mt-5 border-t border-slate-200 pt-4">
        <legend className="text-sm font-bold text-slate-950">Dice Color</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
          {DICE_THEMES.map((theme) => (
            <label
              key={theme.value}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition has-[:checked]:border-[#207f76] has-[:checked]:bg-[#e3f4f1] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#f2b158]/35"
            >
              <input
                type="radio"
                name="dice-theme"
                value={theme.value}
                checked={diceTheme === theme.value}
                onChange={() => onDiceThemeChange(theme.value)}
                className="sr-only"
              />
              <span
                className="h-5 w-5 rounded border border-slate-300 shadow-sm"
                style={{ backgroundColor: theme.swatch }}
                aria-hidden="true"
              />
              <span>{theme.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 border-t border-slate-200 pt-4">
        <h2 className="text-sm font-bold text-slate-950">Sum Frequency</h2>
        <div className="mt-3 grid gap-2">
          {DICE_SUMS.map((sum) => {
            const frequency = stats.sumFrequency[sum];
            const width = `${Math.max((frequency / maxSumFrequency) * 100, frequency > 0 ? 8 : 0)}%`;

            return (
              <div
                key={sum}
                className="grid grid-cols-[2rem_1fr_2rem] items-center gap-2 text-sm"
              >
                <span className="font-semibold text-slate-700">{sum}</span>
                <div
                  className="h-2 overflow-hidden rounded-full bg-slate-100"
                  aria-hidden="true"
                >
                  <div className="h-full rounded-full bg-[#207f76]" style={{ width }} />
                </div>
                <span
                  className="text-right font-semibold text-slate-700"
                  data-testid={`sum-frequency-${sum}`}
                >
                  {frequency}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
