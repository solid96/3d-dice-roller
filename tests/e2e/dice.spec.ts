import { expect, test } from "@playwright/test";

test("rolls two dice and displays a correct sum", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Roll Dice" }).click();

  await expect(page.getByTestId("die1-value")).toHaveText(/[1-6]/, { timeout: 5_000 });
  await expect(page.getByTestId("die2-value")).toHaveText(/[1-6]/);

  const die1 = Number(await page.getByTestId("die1-value").innerText());
  const die2 = Number(await page.getByTestId("die2-value").innerText());
  const sum = Number(await page.getByTestId("sum-value").innerText());

  expect(sum).toBe(die1 + die2);
});
