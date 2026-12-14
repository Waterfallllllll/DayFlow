import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { WEIGHT_INITIAL } from "../src/features/adaptation/domain/constants";
import { formatIsoDate, zonedWallTime } from "../src/features/calendar/domain/time";
import { DAILY_MASK } from "../src/features/habits/domain/schedule";
import {
  RESERVE_CATEGORIES,
  RESERVE_SOURCE_NAME,
  reserveArticles,
  reserveSourceUrls,
} from "../src/features/news/domain/reserve";
import {
  DEMO_DISPLAY_NAME,
  DEMO_TIMEZONE,
} from "../src/server/user/demo-profile";
import { PrismaClient } from "../src/generated/prisma/client";

const WEEKDAY_MASK = 31;
const MON_WED_FRI_MASK = 21;
const SEED_ZONE = "Europe/Moscow";
const EVENING_HOUR = 19;
const MORNING_HOUR = 9;

const SEED_HABITS = [
  {
    title: "Выпить воду",
    note: null,
    color: "BLUE",
    schedule: "DAILY",
    weekdays: DAILY_MASK,
    position: 0,
  },
  {
    title: "Прогулка",
    note: null,
    color: "MOSS",
    schedule: "DAILY",
    weekdays: DAILY_MASK,
    position: 1,
  },
  {
    title: "Чтение",
    note: "Двадцать страниц",
    color: "AMBER",
    schedule: "WEEKDAYS",
    weekdays: WEEKDAY_MASK,
    position: 2,
  },
  {
    title: "Тренировка",
    note: null,
    color: "ROSE",
    schedule: "WEEKDAYS",
    weekdays: MON_WED_FRI_MASK,
    position: 3,
  },
] as const;

type SeedDb = Pick<
  PrismaClient,
  | "user"
  | "habit"
  | "event"
  | "newsCategory"
  | "newsSource"
  | "newsArticle"
  | "userPreference"
  | "adaptationLog"
  | "userInteraction"
  | "articleState"
  | "habitCompletion"
>;

function demoEmail(): string {
  const email = process.env.DEMO_USER_EMAIL?.trim();
  return email ? email : "demo@dayflow.local";
}

function nextCivilDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + 1));
  const nextYear = shifted.getUTCFullYear();
  const nextMonth = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(shifted.getUTCDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

function titleKey(title: string): string {
  return title
    .toLocaleLowerCase("ru-RU")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

function seedEvents(now: Date) {
  const today = formatIsoDate(now, SEED_ZONE);
  const tomorrow = nextCivilDate(today);

  return [
    {
      title: "Вечерний час",
      category: "PERSONAL" as const,
      startsAt: zonedWallTime(today, EVENING_HOUR, 0, SEED_ZONE),
      endsAt: zonedWallTime(today, EVENING_HOUR + 1, 0, SEED_ZONE),
    },
    {
      title: "Утренний разбор",
      category: "WORK" as const,
      startsAt: zonedWallTime(tomorrow, MORNING_HOUR, 0, SEED_ZONE),
      endsAt: zonedWallTime(tomorrow, MORNING_HOUR + 1, 0, SEED_ZONE),
    },
  ];
}

async function clearApplicationData(db: SeedDb) {
  await db.adaptationLog.deleteMany();
  await db.userInteraction.deleteMany();
  await db.articleState.deleteMany();
  await db.userPreference.deleteMany();
  await db.habitCompletion.deleteMany();
  await db.habit.deleteMany();
  await db.event.deleteMany();
  await db.user.deleteMany();
  await db.newsArticle.deleteMany();
  await db.newsSource.deleteMany();
  await db.newsCategory.deleteMany();
}

async function seed(db: SeedDb, now: Date) {
  const email = demoEmail();
  const user = await db.user.upsert({
    where: { email },
    create: {
      email,
      displayName: DEMO_DISPLAY_NAME,
      timezone: DEMO_TIMEZONE,
    },
    update: {},
  });

  const sourceByCategory = new Map<string, string>();

  for (const category of RESERVE_CATEGORIES) {
    await db.newsCategory.upsert({
      where: { id: category.id },
      create: category,
      update: { title: category.title, sortOrder: category.sortOrder },
    });

    const urls = reserveSourceUrls(category.id);
    const source = await db.newsSource.upsert({
      where: { feedUrl: urls.feedUrl },
      create: {
        categoryId: category.id,
        name: RESERVE_SOURCE_NAME,
        siteUrl: urls.siteUrl,
        feedUrl: urls.feedUrl,
        enabled: false,
      },
      update: {},
    });
    sourceByCategory.set(category.id, source.id);
  }

  for (const article of reserveArticles(now.toISOString())) {
    const sourceId = sourceByCategory.get(article.category);
    if (!sourceId) {
      throw new Error(`Нет резервного источника для категории ${article.category}.`);
    }

    await db.newsArticle.upsert({
      where: { canonicalUrl: article.url },
      create: {
        sourceId,
        categoryId: article.category,
        externalGuid: article.id,
        canonicalUrl: article.url,
        title: article.title,
        summary: article.summary,
        publishedAt: new Date(article.publishedAt),
        origin: "SEED",
        titleKey: titleKey(article.title),
        fetchedAt: now,
      },
      update: {},
    });
  }

  const preferences = await db.userPreference.findMany({
    where: { userId: user.id },
    select: { categoryId: true },
  });
  const present = new Set(preferences.map((row) => row.categoryId));
  const missing = RESERVE_CATEGORIES.filter(
    (category) => !present.has(category.id),
  );

  if (missing.length > 0) {
    await db.userPreference.createMany({
      data: missing.map((category) => ({
        userId: user.id,
        categoryId: category.id,
        weight: WEIGHT_INITIAL,
      })),
    });
  }

  const habitCount = await db.habit.count({ where: { userId: user.id } });
  if (habitCount === 0) {
    await db.habit.createMany({
      data: SEED_HABITS.map((habit) => ({ ...habit, userId: user.id })),
    });
  }

  const eventCount = await db.event.count({ where: { userId: user.id } });
  if (eventCount === 0) {
    await db.event.createMany({
      data: seedEvents(now).map((event) => ({
        ...event,
        userId: user.id,
        allDay: false,
      })),
    });
  }
}

async function report(db: SeedDb) {
  const [users, weights, articles, habits, events] = await Promise.all([
    db.user.count(),
    db.userPreference.count(),
    db.newsArticle.count({ where: { origin: "SEED" } }),
    db.habit.count(),
    db.event.count(),
  ]);

  console.log(
    `Seed: пользователей ${users}, весов ${weights}, резервных статей ${articles}, привычек ${habits}, событий ${events}.`,
  );
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL не задан.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    if (process.argv.includes("--reset")) {
      await clearApplicationData(tx);
    }
    await seed(tx, now);
  });

  await report(prisma);
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Seed не выполнен.";
    console.error(message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
