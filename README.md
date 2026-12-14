# DayFlow

Персональная страница на один день: привычки, ближайшие события и лента. Этот шаг поднимает локальный PostgreSQL и клиент Prisma. Таблицы и начальные данные подключаются следующими шагами.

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
npm run dev
```

`copy` — команда Windows. На macOS и Linux: `cp .env.example .env`.

Файл `.env` нужен до `npm install`: `postinstall` вызывает `prisma generate` и читает `DATABASE_URL`.

Откройте `http://localhost:3000`.

Для разработки новая миграция создаётся командой `npx prisma migrate dev`. `npm run db:migrate` применяет уже записанные миграции (`prisma migrate deploy`). Сейчас в репозитории одна пустая миграция подключения, без таблиц приложения.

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
| `postinstall` | `prisma generate` |
