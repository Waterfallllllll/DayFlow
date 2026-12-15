import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

function moscowIsoDate(instant = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

function addIsoDays(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

function resetDatabase() {
  execFileSync(
    process.execPath,
    ["--import", "tsx", "prisma/seed.ts", "--reset"],
    {
      cwd: process.cwd(),
      env: process.env,
      stdio: "inherit",
    },
  );
}

async function markHabit(page: Page, title: string) {
  const done = page.getByRole("checkbox", { name: `${title}, выполнено` });
  if (await done.isVisible().catch(() => false)) return;

  const unfinished = page.getByRole("checkbox", {
    name: `${title}, не выполнено`,
  });
  await expect(unfinished).toBeVisible();
  await unfinished.click();
  await expect(done).toBeVisible();
  await expect(page.locator('li[aria-busy="true"]')).toHaveCount(0);
}

test.describe("основной сценарий 5.1", () => {
  test.beforeAll(() => {
    resetDatabase();
  });

  test("привычки, событие, сохранение новости, персонализация и сброс", async ({
    page,
  }) => {
    const today = moscowIsoDate();
    const tomorrow = addIsoDays(today, 1);
    const eventTitle = `Проверка сценария ${tomorrow}`;

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "DayFlow" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Сегодня" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ближайшее" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Новости" })).toBeVisible();
    await page.waitForLoadState("networkidle");

    await markHabit(page, "Выпить воду");
    await markHabit(page, "Прогулка");
    await expect(page.getByText(/Сделано 2 из/)).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("checkbox", { name: "Выпить воду, выполнено" }),
    ).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "Прогулка, выполнено" }),
    ).toBeVisible();
    await expect(page.getByText(/Сделано 2 из/)).toBeVisible();

    await page.goto(`/calendar?view=week&date=${tomorrow}`);
    await page.getByRole("button", { name: "Событие", exact: true }).click();
    await page.getByLabel("Название").fill(eventTitle);
    await page.getByRole("button", { name: "Сохранить событие" }).click();
    await expect(page.getByText("Событие создано")).toBeVisible();
    await expect(page.getByText(eventTitle)).toBeVisible();

    await page.goto("/");
    await expect(page.getByText(eventTitle)).toBeVisible();

    const news = page.locator('section[aria-labelledby="news-heading"]');
    const technologyRow = news
      .locator("li")
      .filter({ hasText: "Технологии" })
      .filter({ has: page.getByRole("button", { name: "Сохранить" }) })
      .first();
    await expect(technologyRow).toBeVisible();
    const articleTitle = (await technologyRow.locator("a").first().innerText())
      .replace(/, новая вкладка$/, "")
      .trim();
    await technologyRow.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText(/Технологии: 1,00 → 1,18/)).toBeVisible();
    await expect(news.getByRole("link", { name: articleTitle })).toHaveCount(0);

    await page.getByRole("button", { name: "Сохранённые" }).click();
    await expect(page.getByRole("dialog").getByText(articleTitle)).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("link", { name: "Персонализация" }).click();
    await expect(page.getByRole("heading", { name: "Персонализация" })).toBeVisible();
    const techWeight = page
      .locator("label")
      .filter({ hasText: "Технологии" })
      .locator("..")
      .getByText("1,18");
    await expect(techWeight).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Журнал" }).locator("..").getByText("Вы сохранили материал.", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "При ваших весах" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "При весе 1,00" })).toBeVisible();

    await page.getByRole("button", { name: "Сбросить предпочтения" }).click();
    const confirm = page.getByRole("alertdialog");
    await expect(confirm).toBeVisible();
    await confirm.getByRole("button", { name: "Сбросить предпочтения" }).click();
    await expect(page.getByText("Предпочтения сброшены")).toBeVisible();

    await page.reload();
    await expect(
      page.locator("label").filter({ hasText: "Технологии" }).locator("..").getByText("1,00"),
    ).toBeVisible();
  });
});
