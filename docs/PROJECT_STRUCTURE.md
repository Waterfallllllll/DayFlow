# Структура проекта DayFlow

Карта каталогов, слоёв и границ модулей. Источник решений — [TECHNICAL_SPECIFICATION.md](./TECHNICAL_SPECIFICATION.md), разделы 10–13 и 19. Продуктовые правила, схема таблиц и формула персонализации остаются в ТЗ. Этот файл говорит, куда класть код и что откуда можно импортировать.

Целевая структура ниже — та, по которой пишется приложение. Маршруты лежат в `src/app/`, алиас `@/*` указывает на `./src/*`. Новые файлы DayFlow в корневой `app/` не добавляются.

## Форма

Один процесс Next.js и одна база PostgreSQL. Четыре прикладных модуля: `habits`, `calendar`, `news`, `adaptation`. Отдельного backend-сервиса и публичных Route Handlers нет.

```text
представление (Server / Client Components)
        ↓
Server Actions и чтения (Zod, ActionResult)
        ↓
домен (чистые функции)
        ↓
Prisma
```

## Дерево

```text
src/
  app/                          маршруты App Router
    globals.css                 токены дизайн-системы
    layout.tsx
    error.tsx
    page.tsx                    главная, три зоны
    calendar/page.tsx
    habits/page.tsx
    habits/[id]/page.tsx
    adaptation/page.tsx
  features/
    habits/
      domain/                   серия и статистика, без React и Prisma
      server/                   queries.ts, actions.ts
      components/
    calendar/
      domain/                   пояс и стенное время (time.ts)
      server/
      components/
    news/
      config/feeds.ts           список RSS, не пользовательский ввод
      domain/                   разбор фида и канонический URL
      server/                   queries.ts, actions.ts, ingest.ts
      components/
    adaptation/
      domain/                   константы, шаг веса, ранг, тексты причин
      server/                   queries.ts, actions.ts, apply-user-signal.ts
      components/
  components/
    ui/                         примитивы shadcn
    layout/page-shell.tsx       общая оболочка страниц
  server/
    db.ts                       единственный экземпляр Prisma
    result.ts                   ActionResult
    user/get-demo-user.ts       демонстрационный пользователь
  generated/prisma/             вывод prisma generate, в git не входит
prisma/
  schema.prisma
  migrations/
  seed.ts
prisma.config.ts
docker-compose.yml
.env.example
playwright.config.ts
e2e/
docs/
  TECHNICAL_SPECIFICATION.md
  PROJECT_STRUCTURE.md
```

Алиас `@/*` указывает на `./src/*`. Сгенерированный клиент лежит в `src/generated/prisma/`, не внутри `src/app/`.

Модели, ключи и индексы раздела 14 ТЗ — в `prisma/schema.prisma`. Проверки `CHECK`, которые Prisma 7.10 не выражает в схеме, — в `prisma/migrations/20261215120000_create_app_tables`: вес 200–2500, `appliedDelta = newWeight - oldWeight`, конец события позже начала и не дальше 14 суток, непустые названия, маска дней, шесть поясов, `https` у адресов источников. Состав колонок остаётся в ТЗ.

`prisma/seed.ts` заполняет пользователя «Алекс», семь весов, резервные источники и 21 статью, а при пустых списках — четыре привычки и два события. `db:reset` очищает данные приложения и вызывает тот же seed.

## Куда класть новый файл

| Что добавляется | Куда |
| --- | --- |
| Страница и её `error.tsx` | `src/app/<маршрут>/` |
| Экран модуля, диалог, список | `src/features/<модуль>/components/` |
| Чистый расчёт и его unit-тест | `src/features/<модуль>/domain/` |
| Чтение базы и сборка view-model | `src/features/<модуль>/server/queries.ts` |
| Изменение данных | `src/features/<модуль>/server/actions.ts` |
| Схема Zod конкретного действия | рядом с действием, в том же server-файле или соседнем файле модуля |
| Кнопка, диалог, поле, тост | `src/components/ui/` |
| Оболочка, общая для маршрутов | `src/components/layout/` |
| Клиент Prisma, тип результата, поиск пользователя | `src/server/` |

Тесты домена лежат рядом с функцией: `stats.test.ts` рядом со `stats.ts`. Component-тесты — рядом с UI: `*.test.tsx`. Интеграционные — `*.integration.test.ts` рядом с сервисом. Фикстуры RSS — в `src/features/news/domain/fixtures/`. Конфиг: `vitest.config.mts`.

## Слои

**Представление.** Страницы в `src/app/` — Server Components. Они собирают оболочку и границы `Suspense`, затем вызывают чтения своего модуля. Client Components живут в `features/*/components/` и держат формы, оптимистичные жесты и открытость диалога. Веса, отметки и события в `localStorage` не пишутся.

**Прикладные операции.** Server Action разбирает вход Zod, берёт пользователя из `getDemoUser()`, вызывает сервис и возвращает `ActionResult`. Ожидаемый отказ — это `ok: false`, не исключение. Неожиданный сбой ловится на границе действия и превращается в общее сообщение.

**Домен.** Функции без импорта React, Prisma, `next/cache` и `next/navigation`. Сюда входят серия привычек, ранг ленты, пересчёт веса и разбор стенного времени. Vitest импортирует эти файлы напрямую.

**Данные.** Функции на Prisma. Наружу модуля уходят view-model, не типы Prisma. Файлы `server/`, которые импортируют Prisma, начинаются с `import "server-only"`. У домена этого импорта нет.

Часовой пояс форматирует только `src/features/calendar/domain/time.ts`. Компоненты получают готовые строки и не вызывают `toLocaleString`.

## Границы модулей

Зависимость между модулями одна: `news` → `adaptation`. `habits` и `calendar` с новостями и весами не связаны и друг друга не импортируют.

| Модуль | Отдаёт наружу | Не делает |
| --- | --- | --- |
| `habits` | `getTodayHabits`, `getHabitList`, `getHabitDetail`, действия привычек, типы `HabitTodayPanel` и `HabitDetail` | Не шлёт сигналы в персонализацию |
| `calendar` | `getUpcomingEvents`, `getEventsInRange`, действия событий, тип `AgendaPanel` | Не читает веса и не создаёт привычки |
| `news` | `getRankedFeed`, `getSavedArticles`, `refreshFeeds`, `recordArticleSignal`, `restoreHiddenArticles` | Не считает вес внутри компонента |
| `adaptation` | `rankArticles`, `applySignal`, `applyUserSignal`, `setCategoryWeight`, `resetAdaptation`, `getAdaptationSnapshot` | Не импортирует компоненты новостей |

`news` передаёт в `adaptation` уже загруженные категорию, состояние статьи и сумму модулей дельты за сегодня. Ранг ленты вызывает `rankArticles`. Смена веса по сигналу идёт через `applyUserSignal` внутри транзакции новости.

Общее для всех модулей: `src/server/db.ts`, `src/server/result.ts`, `src/server/user/get-demo-user.ts`, токены в `globals.css` и примитивы в `src/components/ui/`.

`getDemoUser()` обёрнут в `React.cache`. Вход Server Actions не содержит `userId`.

## Маршруты

| Путь | Файл | Что на странице |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | `PageShell`, затем три независимых `Suspense`: привычки, повестка, лента |
| `/calendar` | `src/app/calendar/page.tsx` | Месяц, неделя, день. Вид и дата — в адресе |
| `/habits` | `src/app/habits/page.tsx` | Список, архив, сводка |
| `/habits/[id]` | `src/app/habits/[id]/page.tsx` | История 30 дней |
| `/adaptation` | `src/app/adaptation/page.tsx` | Веса, журнал, сравнение подборок, сброс |

Постоянного бокового меню нет. Лист «Сохранённые» — компонент поверх главной, не маршрут. Диалоги события, привычки и настроек тоже не маршруты.

`loading.tsx` у вложенного маршрута не обязателен, если ожидание закрыто локальным `Suspense`. Корневой `src/app/error.tsx` обязателен.

## Главная страница

```text
src/app/page.tsx
  PageShell                         src/components/layout/page-shell.tsx
    Suspense → TodayHabits          features/habits
    Suspense → Agenda               features/calendar
    Suspense → RankedNews           features/news
```

Каждая зона сама читает базу и передаёт view-model в свой клиентский список. Скелетон совпадает с геометрией зоны и лежит рядом с этой зоной.

## Действия и чтения

Публичного HTTP API нет. Загрузка RSS — `ingestFeeds()` в `src/features/news/server/ingest.ts`. Её вызывает действие `refreshFeeds`, а не обработчик маршрута и не запрос во время открытия страницы.

| Модуль | Действия | Чтения |
| --- | --- | --- |
| habits | `toggleHabitCompletion`, `createHabit`, `updateHabit`, `archiveHabit`, `restoreHabit`, `deleteHabit` | `getTodayHabits`, `getHabitList`, `getHabitDetail` |
| calendar | `createEvent`, `updateEvent`, `deleteEvent` | `getUpcomingEvents`, `getEventsInRange` |
| news | `recordArticleSignal`, `refreshFeeds`, `restoreHiddenArticles` | `getRankedFeed`, `getSavedArticles` |
| adaptation | `setCategoryWeight`, `resetAdaptation` | `getAdaptationSnapshot` |
| профиль | `updateProfile` в сервере пользователя | через `getDemoUser` |

Сигнатуры входов и ответов — в разделе 19 ТЗ. Схема Zod проверяет вход и на клиенте формы, и на сервере. Защитой считается только серверная проверка.

## Транзакции

Одна транзакция Prisma на связанное изменение. Граница транзакции — сервис модуля, не компонент.

- Отметка привычки: вставка или удаление `HabitCompletion`.
- Сигнал новости: состояние статьи, взаимодействие, вес и журнал — вместе.
- Сброс весов: семь предпочтений и журнал по тем, что изменились.
- RSS: каждый источник коммитится отдельно. Ошибка одного не откатывает остальные.

## Что не добавлять без правки ТЗ

- Новые прикладные модули и равнозначные разделы навигации.
- Файлы `src/app/api/**/route.ts`.
- Импорт Prisma в компонент или в домен.
- Импорт `adaptation` из `habits` или `calendar`.
- Импорт компонентов `news` из `adaptation`.
- Второй клиент базы вне `src/server/db.ts`.
- Кэш `use cache` вокруг персональных чтений главной.
