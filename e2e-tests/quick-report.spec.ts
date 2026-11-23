import { test, expect } from "@playwright/test";

test("student reports an issue with AI draft and tracks it", async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/login");
  await expect(page.getByTestId("auth-panel")).toHaveAttribute("data-auth-ready", "true");

  await page.getByRole("button", { name: /Student portal/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();

  await page.getByRole("button", { name: "Report a Campus Issue" }).click();
  await expect(page).toHaveURL(/\/dashboard\/report$/);

  await page.getByLabel("Describe it in your own words").fill("water leakage in restroom");
  await page.getByRole("button", { name: "Generate draft" }).click();

  await expect(page.getByText("Does this look right?", { exact: true })).toBeVisible();
  await expect(page.getByText("AI-filled", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Plumbing", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Accept all AI fields" }).click();
  await page.getByRole("button", { name: "Submit report" }).click();

  await expect(
    page.getByText("Could not submit your report. Please try again.")
  ).toBeHidden();

  await expect
    .poll(
      () => ({
        url: page.url(),
        pageErrors: [...pageErrors],
        consoleErrors: [...consoleErrors],
      }),
      { timeout: 5000 }
    )
    .toEqual({
      url: expect.stringMatching(/\/dashboard\/complaints\/COMP-/),
      pageErrors: [],
      consoleErrors: [],
    });
  await expect(page.getByRole("heading", { name: "Water leakage in restroom" })).toBeVisible();
  await expect(page.getByText("Submitted via quick report")).toBeVisible();

  await page.getByRole("link", { name: "My complaints" }).click();
  await expect(page).toHaveURL(/\/dashboard\/complaints$/);
  await expect(page.getByText("Water leakage in restroom")).toBeVisible();
});
