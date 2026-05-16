"use client";

import type { RollResult } from "@/types/dice";

interface ResultPanelProps {
  result: RollResult | null;
}

function ResultCard({
  label,
  value,
  testId
}: {
  label: string;
  value: number | null;
  testId: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/88 p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p
        className="mt-3 text-4xl font-black leading-none text-slate-950"
        data-testid={testId}
      >
        {value ?? "-"}
      </p>
    </div>
  );
}

export default function ResultPanel({ result }: ResultPanelProps) {
  return (
    <section
      aria-live="polite"
      aria-atomic="true"
      className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3"
    >
      <ResultCard label="Die 1" value={result?.die1 ?? null} testId="die1-value" />
      <ResultCard label="Die 2" value={result?.die2 ?? null} testId="die2-value" />
      <ResultCard label="Sum" value={result?.sum ?? null} testId="sum-value" />
    </section>
  );
}
