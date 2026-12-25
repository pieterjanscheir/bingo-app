import { expect, type Page, test } from "@playwright/test";

const squares = (page: Page) => page.locator("button[aria-pressed]:visible");

async function join(page: Page, name: string) {
  await page.getByRole("textbox", { name: "Naam" }).fill(name);
  await page.getByRole("button", { name: "Geef mijn kaart" }).click();
  await expect(squares(page)).toHaveCount(24);
}

test("a second tab does not swap the card in the first", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Maak het spel" }).click();
  await join(page, "Anna");

  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByRole("button", { name: "Speler toevoegen" }).click();
  await join(other, "Bram");
  await squares(other).nth(0).click();

  // The other tab's mark has arrived, and this is still Anna's card.
  await expect(page.getByText("1 aangekruist")).toBeVisible();
  await expect(
    page.getByText("Kaart 1").filter({ visible: true }),
  ).toBeVisible();
});

test("a double tap on a slow connection creates one game", async ({ page }) => {
  await page.goto("/");
  await page.route(/_rsc=/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  const button = page.getByRole("button", { name: "Maak het spel" });
  await button.click();
  await page.waitForTimeout(150);
  await button.click({ force: true, noWaitAfter: true }).catch(() => {});
  await expect(page).toHaveURL(/\/spel\//);
  const games = await page.evaluate(
    () => JSON.parse(localStorage.getItem("bingo:v1") ?? "{}").games.length,
  );
  expect(games).toBe(1);
});

test("cleans up a pasted code and explains a short one", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Heb je een spelcode?");
  await input.pressSequentially("abcd");
  await page.getByRole("button", { name: "Doe mee" }).click();
  await expect(page.getByText("Een spelcode heeft 5 tekens.")).toBeVisible();
  await input.fill(" k7p-2q ");
  await expect(input).toHaveValue("K7P2Q");
});

test("explains blocked storage instead of crashing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Maak het spel" }).click();
  await expect(page.getByText("Opslaan lukt niet.")).toBeVisible();
});
