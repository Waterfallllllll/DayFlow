# DayFlow

Персональная страница на один день: привычки, ближайшие события и короткая лента новостей. Порядок ленты меняется от явных жестов (сохранить, скрыть, прочитать) через детерминированные веса категорий. Данные живут в PostgreSQL.

Это рабочий прототип тестового задания: без полноценного входа, без платных API и без командных сценариев. Один демонстрационный пользователь — «Алекс» (`demo@dayflow.local`). Любой, кто открыл локальный сайт, действует от его имени.

## Стек

| Слой | Технологии |
| --- | --- |
| Фреймворк | **Next.js 16** (App Router, Server Actions, Turbopack) |
| UI | **React 19**, **TypeScript**, **Tailwind CSS 4**, Radix UI, Lucide |
| Данные | **PostgreSQL 16**, **Prisma 7** (`@prisma/adapter-pg`), Zod |
| Тесты | Vitest (unit / component / integration), Playwright (e2e) |
| Инфра | PostgreSQL 16 (Compose опционально), GitHub Actions (CI) |

Отдельного backend-сервиса нет: один процесс Next.js пишет и читает PostgreSQL через Prisma.

Подробности продукта и формулы — в [`docs/TECHNICAL_SPECIFICATION.md`](docs/TECHNICAL_SPECIFICATION.md). Карта каталогов — в [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md).

## Что внутри

| Зона | Маршрут | Что делает |
| --- | --- | --- |
| Сегодня | `/` | Отметки привычек, ближайшие события, ранжированная лента |
| Привычки | `/habits`, `/habits/[id]` | Список, архив, сетка 30 дней |
| Календарь | `/calendar` | Месяц, неделя, день; создание и правка событий |
| Персонализация | `/adaptation` | Веса категорий, журнал, сброс |

## Требования

Перед стартом убедитесь, что установлено:

1. **Node.js** ≥ 20.9 (удобнее 20.19+, 22.12+ или 24+; в CI — Node 22)
2. **PostgreSQL 16** — доступный по `DATABASE_URL`. Docker Compose удобен, но **не обязателен**: подойдёт локальный сервер или облачная база
3. Для локального E2E — **Google Chrome**

## Быстрый старт

Четыре шага от клона до открытой страницы.

### 1. PostgreSQL

Нужна база, пользователь и пароль, совпадающие с `DATABASE_URL` (по умолчанию `dayflow` / `dayflow` / `dayflow` на `localhost:5432`).

**Вариант A — Docker Compose** (если Docker уже установлен):

```bash
docker compose up -d
# или: npm run db:up
```

**Вариант B — без Docker:** поставьте PostgreSQL 16 сами и создайте пользователя, пароль и базу `dayflow`. Порт `5432` не должен быть занят другим экземпляром Postgres. Шаг `db:up` пропускается.

### 2. Создать `.env`

Файл нужен **до** `npm install`: `postinstall` читает `DATABASE_URL`.

```bash
copy .env.example .env          # Windows (cmd)
# cp .env.example .env          # macOS / Linux / PowerShell
```

Если база не `dayflow@localhost:5432`, поправьте `DATABASE_URL` в `.env`.

### 3. Зависимости, миграции, демо-данные

```bash
npm install
npm run db:migrate
npm run db:seed
```

### 4. Запуск

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

Продакшен-сборка локально:

```bash
npm run build
npm start
```

### Если что-то пошло не так

| Симптом | Что сделать |
| --- | --- |
| `prisma generate` / `npm install` падает на `DATABASE_URL` | Нет `.env` — скопируйте из `.env.example` и повторите |
| `docker` is not recognized / не найден | Docker не установлен — это нормально; используйте локальный PostgreSQL (вариант B) |
| Ошибка подключения к БД | Убедитесь, что Postgres слушает `DATABASE_URL`. При Compose: `docker compose ps`. Локальный сервер и контейнер оба хотят порт `5432` — одновременно не держите оба |
| Пустые привычки / события / лента | Выполните `npm run db:seed` |
| Данные «испорчены» после демо | `npm run db:reset` — очистка и повторный seed |

Пароль в примерах только для машины разработчика. На хостинге задайте свой `DATABASE_URL` — его нет в репозитории.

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
| `DATABASE_URL` | Подключение Prisma и адаптера `pg` к PostgreSQL |
| `DEMO_USER_EMAIL` | Почта демонстрационного пользователя; запись создаёт seed |

## Скрипты

| Скрипт | Назначение |
| --- | --- |
| `dev` | Режим разработки |
| `build` / `start` | Сборка и запуск production-сервера |
| `lint` | ESLint |
| `db:up` | `docker compose up -d` (опционально; без Docker не нужен) |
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
