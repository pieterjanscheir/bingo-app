import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const squares = (page: Page) => page.locator("button[aria-pressed]:visible");

async function createGame(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Maak het spel" }).click();
  await expect(page).toHaveURL(/\/spel\/[A-Z0-9]{5}$/);
  await expect(page.getByRole("textbox", { name: "Naam" })).toBeVisible();
}

async function join(page: Page, name: string) {
  await page.getByRole("textbox", { name: "Naam" }).fill(name);
  await page.getByRole("button", { name: "Geef mijn kaart" }).click();
  await expect(squares(page)).toHaveCount(24);
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
}

/** Marks the middle row; the free cell does the rest. */
async function markMiddleRow(page: Page) {
  for (const i of [10, 11, 12, 13]) await squares(page).nth(i).click();
}

test("explains what is missing before creating a game", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Vakjes, één per regel").fill("a\nb");
  await page.getByRole("button", { name: "Maak het spel" }).click();
  await expect(page.getByText("Nog 22 vakjes nodig")).toBeVisible();
});

test("plays to bingo, survives a reload and can be undone", async ({
  page,
}) => {
  await createGame(page);
  await join(page, "Anna");
  const status = page.getByRole("status").filter({ visible: true });
  await expect(status).toHaveText("Vijf op een rij? Roep bingo!");
  await markMiddleRow(page);
  await expect(status).toHaveText("Bingo!");

  const card = await squares(page).allInnerTexts();
  await page.reload();
  await expect(status).toHaveText("Bingo!");
  expect(await squares(page).allInnerTexts()).toEqual(card);

  await squares(page).nth(10).click();
  await expect(status).toHaveText("Vijf op een rij? Roep bingo!");
});

test("several players share one device", async ({ page }) => {
  await createGame(page);
  await join(page, "Anna");
  await squares(page).nth(0).click();
  await page.getByRole("button", { name: "Speler toevoegen" }).click();
  await join(page, "Bram");
  await expect(
    page.getByText("Kaart 2").filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open de kaart van Anna" }).click();
  await expect(
    page.getByText("Kaart 1").filter({ visible: true }),
  ).toBeVisible();
  await expect(squares(page).nth(0)).toHaveAttribute("aria-pressed", "true");
});

test("returns to an earlier game and starts a new round", async ({ page }) => {
  await createGame(page);
  const first = page.url();
  await page.getByRole("link", { name: "Naar het begin" }).click();
  await page.getByRole("link", { name: /^Kerstbingo/ }).click();
  await expect(page).toHaveURL(first);
  await page.getByRole("button", { name: "Nieuwe ronde" }).click();
  await expect(page).not.toHaveURL(first);
  await expect(page).toHaveURL(/\/spel\//);
  await join(page, "Anna");
});

test("handles an unknown code", async ({ page }) => {
  await page.goto("/spel/zzzzz");
  await expect(page.getByText("Geen spel met code ZZZZZ")).toBeVisible();
});

test("has no detectable accessibility problems", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await createGame(page);
  await expectAccessible(page);
  await join(page, "Anna");
  await page.getByRole("button", { name: "Speler toevoegen" }).click();
  await join(page, "Bram");
  await markMiddleRow(page);
  await expectAccessible(page);
  await page.goto("/");
  await expect(page.getByText("Verder spelen")).toBeVisible();
  await expectAccessible(page);
});

test("prints every card on its own page", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "PDF output needs Chromium");
  await createGame(page);
  await join(page, "Anna");
  await page.getByRole("button", { name: "Speler toevoegen" }).click();
  await join(page, "Bram");
  await markMiddleRow(page);
  await page.emulateMedia({ media: "print" });
  const strokes = page.locator(".pen-stroke:visible");
  await expect(strokes).toHaveCount(6); // Two free cells and four marks.
  await expect(strokes.last()).toHaveCSS("animation-name", "none");
  await expect(
    page.getByText(/^Kaart \d$/).filter({ visible: true }),
  ).toHaveCount(2);
  for (const format of ["A4", "Letter"]) {
    const pdf = (await page.pdf({ format })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b/g), format).toHaveLength(2);
  }
  await expect(page.getByRole("heading", { name: "Spelers" })).toBeHidden();
  await expect(page.getByRole("button", { name: /^Print/ })).toBeHidden();
});

test("removes a mistyped player after confirming", async ({ page }) => {
  await createGame(page);
  await join(page, "Anan");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Verwijder deze kaart" }).click();
  await expect(page.getByText("Nog niemand.")).toBeVisible();
});

test("keeps typed squares after a reload", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Vakjes, één per regel");
  await input.fill("Oma danst");
  await page.reload();
  await expect(input).toHaveValue("Oma danst");
});

test("shows a Dutch page for a wrong address", async ({ page }) => {
  await page.goto("/bestaat-niet");
  await expect(page.getByText("Deze pagina bestaat niet")).toBeVisible();
});
