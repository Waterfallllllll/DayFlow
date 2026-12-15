# DayFlow

Персональная страница на один день: привычки, ближайшие события и короткая лента новостей. Порядок ленты меняется от явных жестов (сохранить, скрыть, прочитать) через детерминированные веса категорий. Данные живут в PostgreSQL.

Это рабочий прототип тестового задания: без полноценного входа, без платных API и без командных сценариев. Один демонстрационный пользователь — «Алекс» (`demo@dayflow.local`). Любой, кто открыл локальный сайт, действует от его имени.

## Что внутри

| Зона | Маршрут | Что делает |
| --- | --- | --- |
| Сегодня | `/` | Отметки привычек, ближайшие события, ранжированная лента |
| Привычки | `/habits`, `/habits/[id]` | Список, архив, сетка 30 дней |
| Календарь | `/calendar` | Месяц, неделя, день; создание и правка событий |
| Персонализация | `/adaptation` | Веса категорий, журнал, сброс |

Стек: Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 16, Prisma 7, Zod, Vitest, Playwright.

Подробности продукта и формулы — в [`docs/TECHNICAL_SPECIFICATION.md`](docs/TECHNICAL_SPECIFICATION.md). Карта каталогов — в [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md).

## Требования

- **Node.js** 20.9 или новее (для Prisma 7 удобны 20.19+, 22.12+ или 24+). CI использует Node 22
- **Docker** с Compose — локальная база `postgres:16-alpine`
- Для локального E2E — установленный **Google Chrome**

## Как запустить

Пароль в примерах только для машины разработчика. На хостинге задайте свой `DATABASE_URL` — его нет в репозитории.

### 1. База и окружение

```bash
docker compose up -d
```

Скопируйте переменные окружения. Windows:

```bash
copy .env.example .env
```

macOS / Linux:

```bash
cp .env.example .env
```

`.env` нужен **до** `npm install`: `postinstall` вызывает `prisma generate` и читает `DATABASE_URL`.

### 2. Зависимости, схема и seed

```bash
npm install
npm run db:migrate
npm run db:seed
```

### 3. Приложение

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

Продакшен-сборка локально:

```bash
npm run build
npm start
```

## Быстрая проверка сценария

1. На `/` отметьте две привычки и обновите страницу — отметки на месте.
2. Создайте событие на завтра — оно появится в ближайших и в неделе на `/calendar`.
3. Сохраните новость «Технологии» — тост покажет сдвиг веса, статья уйдёт в «Сохранённые».
4. На `/adaptation` смотрите журнал и блок «При ваших весах»; сброс вернёт веса к `1,00`.

## Переменные окружения

Из `.env.example`:

```text
DATABASE_URL=postgresql://dayflow:dayflow@localhost:5432/dayflow
DEMO_USER_EMAIL=demo@dayflow.local
```

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | Подключение Prisma и адаптера `pg` к базе Compose |
| `DEMO_USER_EMAIL` | Почта демонстрационного пользователя; запись создаёт seed |

## Скрипты

| Скрипт | Назначение |
| --- | --- |
| `dev` | Режим разработки |
| `build` / `start` | Сборка и запуск production-сервера |
| `lint` | ESLint |
| `db:up` | `docker compose up -d` |
| `db:migrate` | Применить миграции (`prisma migrate deploy`) |
| `db:seed` | Идемпотентный seed |
| `db:reset` | Очистить данные приложения и снова вызвать seed |
| `test` | Vitest: unit и component |
| `test:unit` / `test:component` | Отдельно домен или UI |
| `test:integration` | Сервисы против PostgreSQL |
| `test:e2e` | Playwright, основной сценарий |
| `test:all` | Unit + component + integration + e2e |

Новая миграция в разработке: `npx prisma migrate dev`.  
`npm run db:migrate` применяет уже записанные миграции.

`db:seed` дописывает категории, резервные источники, семь весов `1000` и 21 резервную статью. Четыре привычки и два события создаются только если у демо-пользователя их ещё нет. Повторный seed не стирает привычки, события и уже изменённые веса.

`db:reset` удаляет данные приложения и снова вызывает seed: журнал весов, отметки и состояния статей пропадают; каталог, «Алекс», привычки и события возвращаются к начальным.

## Лента и RSS

Лента на главной читается из PostgreSQL (резервные статьи seed и материалы после «Обновить ленту»). Список фидов — `src/features/news/config/feeds.ts`, не пользовательский ввод. Повторное нажатие чаще чем раз в 60 секунд в сеть не ходит.

| Категория | Источник | URL |
| --- | --- | --- |
| Технологии | Habr | `https://habr.com/ru/rss/all/all/?fl=ru` |
| Наука | N+1 | `https://nplus1.ru/rss` |
| Бизнес | РБК | `https://rssexport.rbc.ru/rbcnews/news/30/full.rss` |
| Культура | The Guardian Culture | `https://www.theguardian.com/culture/rss` |
| Спорт | Спорт-Экспресс | `https://www.sport-express.ru/services/materials/news/se/` |
| Мир | BBC World | `https://feeds.bbci.co.uk/news/world/rss.xml` |
| Здоровье | WHO | `https://www.who.int/rss-feeds/news-english.xml` |

Запасной фид технологий: `https://hnrss.org/frontpage`.

## Тесты и CI

Перед `test:integration` и `test:e2e` база из `DATABASE_URL` должна быть запущена и с миграциями.

```bash
npm test
npm run test:integration
npm run build
npm run test:e2e
```

E2E перед прогоном делает `db:reset`, поднимает `next start` на порту 3000 и локально использует установленный Chrome. Для отладки на `next dev`: `PLAYWRIGHT_WEB_SERVER=dev`.

CI: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) на каждый push поднимает PostgreSQL 16 и гоняет lint, unit/component, integration, build и e2e (в Actions — Chromium).

## Важно для демо

Данные общие для всех, кто открыл запущенный экземпляр. Их можно испортить — вернуть начальное состояние командой `npm run db:reset`.
