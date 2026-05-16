"use client";

import ControlsPanel from "@/components/ControlsPanel";
import DiceScene from "@/components/DiceScene";
import HistoryPanel from "@/components/HistoryPanel";
import ResultPanel from "@/components/ResultPanel";
import RollButton from "@/components/RollButton";
import { rollTwoDice } from "@/lib/rng";
import { addRoll, clearHistory, getHistory } from "@/lib/rollHistory";
import { calculateStats } from "@/lib/stats";
import type { DiceValue, RollRecord, RollResult } from "@/types/dice";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function randomAnimationDuration(): number {
  return 1_650 + Math.floor(Math.random() * 700);
}

function createRollRecord(result: RollResult): RollRecord {
  const randomId =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

  return {
    ...result,
    id: randomId,
    createdAt: new Date().toISOString()
  };
}

function playGeneratedRollSound(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const AudioContextConstructor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextConstructor) {
      return;
    }

    const audioContext = new AudioContextConstructor();
    const startTime = audioContext.currentTime;
    const hitOffsets = [0, 0.055, 0.12, 0.19, 0.29];

    if (audioContext.state === "suspended") {
      void audioContext.resume();
    }

    for (const [index, offset] of hitOffsets.entries()) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const hitTime = startTime + offset;

      oscillator.type = index % 2 === 0 ? "triangle" : "square";
      oscillator.frequency.setValueAtTime(170 + Math.random() * 260, hitTime);
      gain.gain.setValueAtTime(0.0001, hitTime);
      gain.gain.exponentialRampToValueAtTime(0.08, hitTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, hitTime + 0.095);

      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(hitTime);
      oscillator.stop(hitTime + 0.1);
    }

    window.setTimeout(() => {
      void audioContext.close();
    }, 550);
  } catch {
    // Sound is optional; audio failures should never interrupt rolling.
  }
}

function playRollSound(): void {
  playGeneratedRollSound();
}

export default function Home() {
  const [result, setResult] = useState<RollResult | null>(null);
  const [pendingResult, setPendingResult] = useState<RollResult | null>(null);
  const [history, setHistory] = useState<RollRecord[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [rollId, setRollId] = useState(0);
  const [durationMs, setDurationMs] = useState(1_900);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setHistory(getHistory());

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const stats = useMemo(() => calculateStats(history), [history]);
  const sceneValues = useMemo<readonly [DiceValue, DiceValue]>(() => {
    const visibleRoll = pendingResult ?? result;
    return [visibleRoll?.die1 ?? 1, visibleRoll?.die2 ?? 1];
  }, [pendingResult, result]);

  const handleRoll = useCallback(() => {
    if (isRolling) {
      return;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const nextResult = rollTwoDice();
    const nextDuration = randomAnimationDuration();

    setPendingResult(nextResult);
    setIsRolling(true);
    setDurationMs(nextDuration);
    setRollId((current) => current + 1);

    if (soundEnabled) {
      playRollSound();
    }

    timeoutRef.current = setTimeout(() => {
      const record = createRollRecord(nextResult);
      setResult(nextResult);
      setPendingResult(null);
      setHistory(addRoll(record));
      setIsRolling(false);
    }, nextDuration + 180);
  }, [isRolling, soundEnabled]);

  const handleResetHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
        <header className="flex flex-col gap-2 py-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase text-[#207f76]">
              Fair rolls, playful motion
            </p>
            <h1 className="mt-2 text-4xl font-black leading-tight text-slate-950">
              3D Dice Roller
            </h1>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600 sm:text-right">
            Two fair six-sided dice roll first in code, then the scene lands on the matching
            visual result.
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.55fr)]">
          <section aria-label="3D dice table">
            <DiceScene
              values={sceneValues}
              rollId={rollId}
              isRolling={isRolling}
              durationMs={durationMs}
            />
          </section>

          <aside className="flex flex-col gap-4">
            <div className="rounded-lg border border-slate-200 bg-white/78 p-5 shadow-sm backdrop-blur">
              <RollButton isRolling={isRolling} onRoll={handleRoll} />
            </div>

            <ResultPanel result={result} />
            <ControlsPanel
              soundEnabled={soundEnabled}
              onSoundEnabledChange={setSoundEnabled}
              stats={stats}
            />
            <HistoryPanel history={history} onReset={handleResetHistory} />
          </aside>
        </div>
      </div>
    </main>
  );
}
