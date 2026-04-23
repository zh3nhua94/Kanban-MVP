import { expect, test } from "@playwright/test";

test("loads board and supports core interactions", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Kanban MVP" })).toBeVisible();
  const backlogNameInput = page.getByTestId("column-name-col-1");
  await expect(backlogNameInput).toBeVisible();

  await backlogNameInput.fill("Ideas");
  await expect(backlogNameInput).toHaveValue("Ideas");

  await page.getByTestId("title-input-col-1").fill("Playwright card");
  await page.getByTestId("details-input-col-1").fill("Created from browser test");
  await page.getByTestId("add-card-col-1").click();
  await expect(page.getByText("Playwright card")).toBeVisible();

  const card = page.getByRole("button", { name: /Playwright card/i }).first();
  const readyCard = page.getByRole("button", { name: /Schedule stakeholder review/i }).first();
  const cardBox = await card.boundingBox();
  const readyBox = await readyCard.boundingBox();
  if (!cardBox || !readyBox) {
    throw new Error("Missing drag source or target bounds");
  }
  await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(readyBox.x + readyBox.width / 2, readyBox.y + readyBox.height / 2, {
    steps: 25,
  });
  await page.mouse.up();

  await expect(page.locator("section").filter({ has: page.getByLabel("Ready name") }).getByText("Playwright card")).toBeVisible();
});
