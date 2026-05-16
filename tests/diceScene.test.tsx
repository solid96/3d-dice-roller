import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DiceScene from "@/components/DiceScene";

describe("DiceScene", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows text dice results when WebGL is unavailable", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    render(
      <DiceScene
        values={[3, 4]}
        rollId={1}
        isRolling={false}
        durationMs={1800}
        theme="white"
      />
    );

    await waitFor(() => {
      expect(screen.getByText("3")).toBeInTheDocument();
      expect(screen.getByText("4")).toBeInTheDocument();
      expect(screen.getByText("3D preview unavailable")).toBeInTheDocument();
    });
  });
});
