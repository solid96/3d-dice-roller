import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Page from "@/app/page";

vi.mock("@/components/DiceScene", () => ({
  default: ({ theme }: { theme: string }) => (
    <div data-testid="dice-scene" data-theme={theme} />
  )
}));

vi.mock("@/lib/rng", () => ({
  rollTwoDice: vi.fn(() => ({ die1: 2, die2: 5, sum: 7 }))
}));

describe("main page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("renders the Roll Dice button", () => {
    render(<Page />);

    expect(screen.getByRole("button", { name: /roll dice/i })).toBeInTheDocument();
  });

  it("disables the button while rolling and eventually displays the result", async () => {
    render(<Page />);

    const button = screen.getByRole("button", { name: /roll dice/i });
    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Rolling...");

    act(() => {
      vi.advanceTimersByTime(3_000);
    });

    expect(screen.getByTestId("die1-value")).toHaveTextContent("2");
    expect(screen.getByTestId("die2-value")).toHaveTextContent("5");
    expect(screen.getByTestId("sum-value")).toHaveTextContent("7");
    expect(screen.getByTestId("total-rolls")).toHaveTextContent("1");
    expect(screen.getByTestId("average-sum")).toHaveTextContent("7.0");
    expect(screen.getByTestId("sum-frequency-7")).toHaveTextContent("1");
    expect(button).toBeEnabled();
  });

  it("keeps sound muted by default", () => {
    const AudioContextMock = vi.fn();

    vi.stubGlobal("AudioContext", AudioContextMock);
    render(<Page />);

    fireEvent.click(screen.getByRole("button", { name: /roll dice/i }));

    expect(AudioContextMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/toggle sound/i)).not.toBeChecked();
  });

  it("lets the user choose a dice color theme", () => {
    render(<Page />);

    expect(screen.getByTestId("dice-scene")).toHaveAttribute("data-theme", "white");

    fireEvent.click(screen.getByRole("radio", { name: "Black" }));

    expect(screen.getByTestId("dice-scene")).toHaveAttribute("data-theme", "black");
  });

  it("plays generated sound when sound is enabled", async () => {
    const oscillatorStart = vi.fn();
    const oscillatorStop = vi.fn();

    vi.stubGlobal(
      "AudioContext",
      vi.fn(function MockAudioContext() {
        return {
          close: vi.fn(),
          createGain: vi.fn(() => ({
            connect: vi.fn(),
            gain: {
              exponentialRampToValueAtTime: vi.fn(),
              setValueAtTime: vi.fn()
            }
          })),
          createOscillator: vi.fn(() => ({
            connect: vi.fn(),
            frequency: { setValueAtTime: vi.fn() },
            start: oscillatorStart,
            stop: oscillatorStop,
            type: "triangle"
          })),
          currentTime: 0,
          destination: {},
          resume: vi.fn(),
          state: "running"
        };
      })
    );

    render(<Page />);

    await act(async () => {
      fireEvent.click(screen.getByLabelText(/toggle sound/i));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /roll dice/i }));
      await Promise.resolve();
    });

    expect(oscillatorStart).toHaveBeenCalled();
    expect(oscillatorStop).toHaveBeenCalled();
  });

  it("mutes sound again if the browser blocks audio playback", async () => {
    vi.stubGlobal(
      "AudioContext",
      vi.fn(function MockBlockedAudioContext() {
        return {
          close: vi.fn(),
          currentTime: 0,
          resume: vi.fn(() => Promise.reject(new Error("blocked"))),
          state: "suspended"
        };
      })
    );

    render(<Page />);

    const soundToggle = screen.getByLabelText(/toggle sound/i);

    await act(async () => {
      fireEvent.click(soundToggle);
    });
    expect(soundToggle).toBeChecked();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /roll dice/i }));
      await Promise.resolve();
    });

    expect(soundToggle).not.toBeChecked();
  });
});
