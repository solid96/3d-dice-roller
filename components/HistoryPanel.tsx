"use client";

import type { RollRecord } from "@/types/dice";

interface HistoryPanelProps {
  history: RollRecord[];
  onReset: () => void;
}

function formatTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

export default function HistoryPanel({ history, onReset }: HistoryPanelProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white/88 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-950">Recent History</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={history.length === 0}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#ea5b42] hover:text-[#b83d2d] focus:outline-none focus:ring-4 focus:ring-[#f2b158]/35 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Reset History
        </button>
      </div>

      {history.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No rolls yet.</p>
      ) : (
        <ol className="mt-4 max-h-72 space-y-2 overflow-auto pr-1">
          {history.map((record) => (
            <li
              key={record.id}
              className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <span className="font-semibold text-slate-800">
                {record.die1} + {record.die2} = {record.sum}
              </span>
              <span className="text-slate-500">{formatTime(record.createdAt)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
