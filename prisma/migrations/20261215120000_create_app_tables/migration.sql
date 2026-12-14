-- CreateEnum
CREATE TYPE "HabitColor" AS ENUM ('MOSS', 'AMBER', 'BLUE', 'ROSE', 'VIOLET');

-- CreateEnum
CREATE TYPE "HabitSchedule" AS ENUM ('DAILY', 'WEEKDAYS');

-- CreateEnum
CREATE TYPE "EventCategory" AS ENUM ('WORK', 'PERSONAL', 'HEALTH', 'FOCUS');

-- CreateEnum
CREATE TYPE "ArticleOrigin" AS ENUM ('FEED', 'SEED');

-- CreateEnum
CREATE TYPE "Signal" AS ENUM ('OPEN', 'READ', 'SAVE', 'UNSAVE', 'HIDE', 'UNHIDE', 'MANUAL', 'RESET');

-- CreateEnum
CREATE TYPE "WeightClip" AS ENUM ('NONE', 'STEP', 'DAILY_CAP', 'WEIGHT_BOUND');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "displayName" VARCHAR(40) NOT NULL,
    "timezone" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Habit" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" VARCHAR(80) NOT NULL,
    "note" VARCHAR(240),
    "color" "HabitColor" NOT NULL,
    "schedule" "HabitSchedule" NOT NULL,
    "weekdays" SMALLINT NOT NULL,
    "archivedAt" TIMESTAMPTZ(3),
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Habit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HabitCompletion" (
    "id" UUID NOT NULL,
    "habitId" UUID NOT NULL,
    "completedOn" DATE NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HabitCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "description" VARCHAR(2000),
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "allDay" BOOLEAN NOT NULL,
    "category" "EventCategory" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsCategory" (
    "id" VARCHAR(32) NOT NULL,
    "title" VARCHAR(40) NOT NULL,
    "sortOrder" SMALLINT NOT NULL,

    CONSTRAINT "NewsCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsSource" (
    "id" UUID NOT NULL,
    "categoryId" VARCHAR(32) NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "siteUrl" VARCHAR(300) NOT NULL,
    "feedUrl" VARCHAR(300) NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "lastSuccessAt" TIMESTAMPTZ(3),
    "lastAttemptAt" TIMESTAMPTZ(3),
    "lastError" VARCHAR(300),

    CONSTRAINT "NewsSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsArticle" (
    "id" UUID NOT NULL,
    "sourceId" UUID NOT NULL,
    "categoryId" VARCHAR(32) NOT NULL,
    "externalGuid" VARCHAR(500) NOT NULL,
    "canonicalUrl" VARCHAR(500) NOT NULL,
    "title" VARCHAR(300) NOT NULL,
    "summary" VARCHAR(600) NOT NULL,
    "publishedAt" TIMESTAMPTZ(3) NOT NULL,
    "origin" "ArticleOrigin" NOT NULL,
    "titleKey" VARCHAR(180) NOT NULL,
    "fetchedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "NewsArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArticleState" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "articleId" UUID NOT NULL,
    "openedAt" TIMESTAMPTZ(3),
    "readAt" TIMESTAMPTZ(3),
    "savedAt" TIMESTAMPTZ(3),
    "hiddenAt" TIMESTAMPTZ(3),
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ArticleState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserInteraction" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "articleId" UUID,
    "signal" "Signal" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserInteraction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPreference" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "categoryId" VARCHAR(32) NOT NULL,
    "weight" INTEGER NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdaptationLog" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "categoryId" VARCHAR(32) NOT NULL,
    "articleId" UUID,
    "signal" "Signal" NOT NULL,
    "oldWeight" INTEGER NOT NULL,
    "newWeight" INTEGER NOT NULL,
    "appliedDelta" INTEGER NOT NULL,
    "reason" VARCHAR(300) NOT NULL,
    "clip" "WeightClip" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdaptationLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Habit_userId_archivedAt_position_idx" ON "Habit"("userId", "archivedAt", "position");

-- CreateIndex
CREATE UNIQUE INDEX "HabitCompletion_habitId_completedOn_key" ON "HabitCompletion"("habitId", "completedOn");

-- CreateIndex
CREATE INDEX "Event_userId_startsAt_idx" ON "Event"("userId", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "NewsSource_feedUrl_key" ON "NewsSource"("feedUrl");

-- CreateIndex
CREATE UNIQUE INDEX "NewsArticle_canonicalUrl_key" ON "NewsArticle"("canonicalUrl");

-- CreateIndex
CREATE INDEX "NewsArticle_categoryId_publishedAt_idx" ON "NewsArticle"("categoryId", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "NewsArticle_publishedAt_idx" ON "NewsArticle"("publishedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "NewsArticle_sourceId_externalGuid_key" ON "NewsArticle"("sourceId", "externalGuid");

-- CreateIndex
CREATE INDEX "ArticleState_userId_savedAt_idx" ON "ArticleState"("userId", "savedAt");

-- CreateIndex
CREATE INDEX "ArticleState_userId_hiddenAt_idx" ON "ArticleState"("userId", "hiddenAt");

-- CreateIndex
CREATE UNIQUE INDEX "ArticleState_userId_articleId_key" ON "ArticleState"("userId", "articleId");

-- CreateIndex
CREATE INDEX "UserInteraction_userId_createdAt_idx" ON "UserInteraction"("userId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "UserPreference_userId_categoryId_key" ON "UserPreference"("userId", "categoryId");

-- CreateIndex
CREATE INDEX "AdaptationLog_userId_createdAt_idx" ON "AdaptationLog"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AdaptationLog_userId_categoryId_createdAt_idx" ON "AdaptationLog"("userId", "categoryId", "createdAt");

-- AddForeignKey
ALTER TABLE "Habit" ADD CONSTRAINT "Habit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HabitCompletion" ADD CONSTRAINT "HabitCompletion_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "Habit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsSource" ADD CONSTRAINT "NewsSource_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "NewsCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsArticle" ADD CONSTRAINT "NewsArticle_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "NewsSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsArticle" ADD CONSTRAINT "NewsArticle_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "NewsCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArticleState" ADD CONSTRAINT "ArticleState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArticleState" ADD CONSTRAINT "ArticleState_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "NewsArticle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInteraction" ADD CONSTRAINT "UserInteraction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInteraction" ADD CONSTRAINT "UserInteraction_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "NewsArticle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "NewsCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdaptationLog" ADD CONSTRAINT "AdaptationLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdaptationLog" ADD CONSTRAINT "AdaptationLog_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "NewsCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdaptationLog" ADD CONSTRAINT "AdaptationLog_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "NewsArticle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Prisma 7.10 не выражает CHECK в schema.prisma. Ограничения раздела 14 ТЗ живут здесь.
-- Веса — целые миллидоли 200..2500. Конец события позже начала и не дальше 14 суток.

ALTER TABLE "User"
  ADD CONSTRAINT "User_displayName_not_blank" CHECK (char_length(btrim("displayName")) > 0),
  ADD CONSTRAINT "User_timezone_allowed" CHECK (
    "timezone" IN (
      'Europe/Kaliningrad',
      'Europe/Moscow',
      'Asia/Yekaterinburg',
      'Asia/Novosibirsk',
      'Asia/Vladivostok',
      'UTC'
    )
  );

ALTER TABLE "Habit"
  ADD CONSTRAINT "Habit_title_not_blank" CHECK (char_length(btrim("title")) > 0),
  ADD CONSTRAINT "Habit_weekdays_range" CHECK ("weekdays" BETWEEN 1 AND 127),
  ADD CONSTRAINT "Habit_daily_full_week" CHECK ("schedule"::text <> 'DAILY' OR "weekdays" = 127);

ALTER TABLE "Event"
  ADD CONSTRAINT "Event_title_not_blank" CHECK (char_length(btrim("title")) > 0),
  ADD CONSTRAINT "Event_interval" CHECK (
    "endsAt" > "startsAt"
    AND "endsAt" <= "startsAt" + INTERVAL '14 days'
  );

ALTER TABLE "NewsSource"
  ADD CONSTRAINT "NewsSource_siteUrl_https" CHECK ("siteUrl" LIKE 'https://%'),
  ADD CONSTRAINT "NewsSource_feedUrl_https" CHECK ("feedUrl" LIKE 'https://%');

ALTER TABLE "UserPreference"
  ADD CONSTRAINT "UserPreference_weight_range" CHECK ("weight" BETWEEN 200 AND 2500);

ALTER TABLE "AdaptationLog"
  ADD CONSTRAINT "AdaptationLog_oldWeight_range" CHECK ("oldWeight" BETWEEN 200 AND 2500),
  ADD CONSTRAINT "AdaptationLog_newWeight_range" CHECK ("newWeight" BETWEEN 200 AND 2500),
  ADD CONSTRAINT "AdaptationLog_appliedDelta_identity" CHECK ("appliedDelta" = "newWeight" - "oldWeight");
