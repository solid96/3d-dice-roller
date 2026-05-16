"use client";

interface RollButtonProps {
  isRolling: boolean;
  onRoll: () => void;
}

export default function RollButton({ isRolling, onRoll }: RollButtonProps) {
  return (
    <button
      type="button"
      onClick={onRoll}
      disabled={isRolling}
      className="inline-flex min-h-14 w-full items-center justify-center rounded-lg bg-[#ea5b42] px-6 py-4 text-base font-bold text-white shadow-lg shadow-[#ea5b42]/25 transition hover:bg-[#d94f3b] focus:outline-none focus:ring-4 focus:ring-[#f2b158]/45 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none sm:w-auto sm:min-w-48"
    >
      {isRolling ? "Rolling..." : "Roll Dice"}
    </button>
  );
}
