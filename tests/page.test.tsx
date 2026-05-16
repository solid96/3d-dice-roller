import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Page from "@/app/page";

vi.mock("@/components/DiceScene", () => ({
  default: () => <div data-testid="dice-scene" />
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
    expect(button).toBeEnabled();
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
});
