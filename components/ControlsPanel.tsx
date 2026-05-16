"use client";

import type { RollStats } from "@/lib/stats";

interface ControlsPanelProps {
  soundEnabled: boolean;
  onSoundEnabledChange: (enabled: boolean) => void;
  stats: RollStats;
}

export default function ControlsPanel({
  soundEnabled,
  onSoundEnabledChange,
  stats
}: ControlsPanelProps) {
  return (
    <section className="grid gap-3 rounded-lg border border-slate-200 bg-white/88 p-5 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center">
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
    </section>
  );
}
