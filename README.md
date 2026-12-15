# DayFlow

Персональная страница на один день: привычки, ближайшие события и лента. Локальная база хранит таблицы приложения. Начальные данные кладёт seed.

## Требования

- Node.js 20.9 или новее. Установленный Next.js 16.5.1 требует `>=20.9.0`. Prisma ORM 7.10 запускается на Node.js 20.19, 22.12 и новее 22-й ветки, либо на 24 и новее.
- Docker с Compose. Локальная база — контейнер `postgres:16-alpine`.

## Локальный запуск

Пароль в примерах ниже годится только для машины разработчика. На хостинге задайте отдельный `DATABASE_URL`, его нет в репозитории.

```bash
docker compose up -d
copy .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

`copy` — команда Windows. На macOS и Linux: `cp .env.example .env`.

Файл `.env` нужен до `npm install`: `postinstall` вызывает `prisma generate` и читает `DATABASE_URL`.

Откройте `http://localhost:3000`.

Для разработки новая миграция создаётся командой `npx prisma migrate dev`. `npm run db:migrate` применяет уже записанные миграции (`prisma migrate deploy`).

`npm run db:seed` дописывает отсутствующие категории, резервные источники, семь весов по 1000 и 21 резервную статью. Привычки и события создаются только если у демонстрационного пользователя их ещё нет: четыре привычки и два события в поясе `Europe/Moscow`, сегодня вечером и завтра утром. Повторный seed не удаляет привычки, события и уже изменённые веса.

`npm run db:reset` очищает данные приложения в базе из `DATABASE_URL` и сразу вызывает seed. Журнал весов, отметки и состояния статей пропадают. Каталог, пользователь «Алекс», привычки и события возвращаются к начальным.

Лента на главной читается из PostgreSQL (резервные статьи seed и материалы после «Обновить ленту»). Список RSS — `src/features/news/config/feeds.ts`, не пользовательский ввод. Проверенные без ключа источники:

| Категория | Источник | URL |
| --- | --- | --- |
| Технологии | Habr | `https://habr.com/ru/rss/all/all/?fl=ru` |
| Наука | N+1 | `https://nplus1.ru/rss` |
| Бизнес | РБК | `https://rssexport.rbc.ru/rbcnews/news/30/full.rss` |
| Культура | The Guardian Culture | `https://www.theguardian.com/culture/rss` |
| Спорт | Спорт-Экспресс | `https://www.sport-express.ru/services/materials/news/se/` |
| Мир | BBC World | `https://feeds.bbci.co.uk/news/world/rss.xml` |
| Здоровье | WHO | `https://www.who.int/rss-feeds/news-english.xml` |

Запасной фид технологий, если Habr недоступен: `https://hnrss.org/frontpage`. Sports.ru из среды проверки не резолвился, поэтому в конфиг не попал. Повторное нажатие чаще чем раз в 60 секунд сеть не вызывает.

## Переменные окружения

`.env.example`:

```text
DATABASE_URL=postgresql://dayflow:dayflow@localhost:5432/dayflow
DEMO_USER_EMAIL=demo@dayflow.local
```

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | Подключение Prisma и адаптера `pg` к локальной базе Compose |
| `DEMO_USER_EMAIL` | Почта демонстрационного пользователя. Запись в базе появится вместе с seed |

## Скрипты

| Скрипт | Назначение |
| --- | --- |
| `db:up` | `docker compose up -d` |
| `db:migrate` | Применить миграции |
| `db:seed` | Идемпотентный seed |
| `db:reset` | Очистить данные приложения и вызвать seed |
| `postinstall` | `prisma generate` |
| `test` | Vitest: unit и component |
| `test:unit` | Только доменные unit-тесты |
| `test:component` | React Testing Library |
| `test:integration` | Vitest + PostgreSQL, сервисы без HTTP |
| `test:e2e` | Playwright, основной сценарий 5.1 |

Перед `test:integration` и `test:e2e` база из `DATABASE_URL` должна быть запущена и с миграциями. E2E перед прогоном делает `db:reset`, поднимает `next start` на порту 3000 и локально использует установленный Chrome (`channel: chrome`). Сначала соберите приложение: `npm run build`. Для отладки на `next dev` задайте `PLAYWRIGHT_WEB_SERVER=dev`.

CI: `.github/workflows/ci.yml` на каждый push поднимает PostgreSQL 16, гоняет `lint`, `test`, `test:integration`, `build` и `test:e2e` (в Actions — Chromium).
