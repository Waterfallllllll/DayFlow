# Прогресс

## 2026-12-15 — README: персонализация, решения, секреты, AI-история

README приведён к структуре §24 ТЗ и формулировкам приёмки: сигналы и параметры адаптации, хранение/сброс состояния, ключевые решения кода и дизайна, отсутствие платных ключей и работа на seed при недоступных RSS, указатель `docs/ai-history/` с пометкой о ещё не выгруженных диалогах.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `README.md`
- `docs/ai-history/README.md`
- `docs/progress.md`

## 2026-12-15 — README: PostgreSQL без обязательного Docker

В README и ТЗ уточнено: обязателен PostgreSQL 16 по `DATABASE_URL`, Docker Compose — опциональный способ. Добавлены вариант без Docker, правка таблицы стека/требований и строки про «docker is not recognized».

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `README.md`
- `docs/TECHNICAL_SPECIFICATION.md`
- `docs/progress.md`

## 2026-12-15 — Сборка: типы в integration-тестах

`next build` падал на `log`/`event` possibly null после `expect(...).toBeTruthy()`. Добавлены сужающие проверки; тестовые файлы и `e2e` исключены из `tsconfig` typecheck приложения.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/features/adaptation/server/preferences.integration.test.ts`
- `src/features/news/server/articles.integration.test.ts`
- `src/features/calendar/server/events.integration.test.ts`
- `tsconfig.json`
- `docs/progress.md`

## 2026-12-15 — CI: undici 8 и component-тесты на Node 20

`jsdom` тянул `undici@8`, который падает на Node &lt; 22.19 (`decompress.js` / `bind`). В `package.json` override на `undici@^7`, в CI Node 22. `npm test` снова проходит unit и component.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `package.json`
- `package-lock.json`
- `.github/workflows/ci.yml`
- `README.md`
- `docs/progress.md`

## 2026-12-15 — README: о проекте и запуск

Переписан `README.md`: описание DayFlow, маршруты, стек, пошаговый локальный запуск, сценарий проверки, env, скрипты, RSS, тесты и CI.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `README.md`
- `docs/progress.md`

## 2026-12-15 — Удаление неиспользуемых файлов

Убраны дефолтные SVG из `public/`, stub `scripts/allow-server-only.cjs` после перехода на Vitest, учебные `preview.ts` у news/adaptation и неподключённый `components/ui/skeleton.tsx`. `scripts/empty.cjs` оставлен для алиаса `server-only` в тестах.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `public/file.svg` (удалён)
- `public/globe.svg` (удалён)
- `public/next.svg` (удалён)
- `public/vercel.svg` (удалён)
- `public/window.svg` (удалён)
- `scripts/allow-server-only.cjs` (удалён)
- `src/features/adaptation/preview.ts` (удалён)
- `src/features/news/preview.ts` (удалён)
- `src/components/ui/skeleton.tsx` (удалён)
- `docs/progress.md`

## 2026-12-15 — CI на GitHub Actions

Добавлен `.github/workflows/ci.yml`: на каждый push — lint, unit+component, миграции и seed, integration, build, e2e. В сервисе — PostgreSQL 16. В CI Playwright берёт Chromium; локально по-прежнему Chrome.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `.github/workflows/ci.yml`
- `playwright.config.ts`
- `docs/TECHNICAL_SPECIFICATION.md`
- `README.md`
- `docs/progress.md`

## 2026-12-15 — Vitest, RTL и покрытие сценариев §20

Перешли с `node:test` на Vitest 5 с проектами `unit` / `component` / `integration`. Добавлены component-тесты по ТЗ §20: отметка привычки со счётчиком и откатом, пустое название события, тост веса `1,00 → 1,18`, подтверждение удаления. Скрипты: `test`, `test:unit`, `test:component`, `test:integration`. Стек в §9 ТЗ обновлён (Vitest, RTL, user-event, jest-dom, jsdom).

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `package.json`
- `package-lock.json`
- `vitest.config.mts`
- `vitest.setup.ts`
- `vitest.integration.setup.ts`
- `src/features/**/*.test.ts`
- `src/features/**/*.integration.test.ts`
- `src/features/habits/components/today-habit-list.test.tsx`
- `src/features/calendar/components/event-dialog.test.tsx`
- `src/features/news/components/news-feed-panel.test.tsx`
- `src/components/ui/confirm-dialog.test.tsx`
- `docs/TECHNICAL_SPECIFICATION.md`
- `docs/PROJECT_STRUCTURE.md`
- `README.md`
- `docs/progress.md`

## 2026-12-15 — Оценка оптимизации и точечные правки

По навыку optimization-review: LCP ~1,6–1,8 с (TTFB ~1 с на `next dev`), CLS 0. Redis и кэш персональных чтений не внедрялись — против ТЗ. Сделаны безопасные правки без смены поведения продукта.

Индекс `NewsArticle(titleKey, publishedAt)` ускоряет дедуп RSS. Ingest тянет фиды параллельно и не делает лишние SELECT по URL/guid до INSERT (P2002). Сохранённые читаются отдельным запросом по `ArticleState`, а не из окна свежих 80. Отметки привычек ограничены 420 днями. `getHomeClock` в `React.cache` на запрос.

Новых переменных окружения нет. Схема базы: индекс `NewsArticle_titleKey_publishedAt_idx`.

### Файлы

- `prisma/schema.prisma`
- `prisma/migrations/20261215140000_news_article_title_key_idx/migration.sql`
- `src/features/news/server/articles.ts`
- `src/features/news/server/ingest.ts`
- `src/features/habits/server/records.ts`
- `src/features/habits/server/queries.ts`
- `src/features/calendar/server/home-clock.ts`
- `src/features/adaptation/server/queries.ts`
- `docs/progress.md`

## 2026-12-15 — Пустой скролл главной на высоком экране

На `lg` + высота от 800 px список новостей раздувал `document.scrollHeight` сквозь `overflow-clip` у `main`, хотя холст уже был `100dvh`. На оболочку добавлен `contain-paint`: страница больше не даёт пустой прокрут, зоны привычек и ленты по-прежнему скроллятся внутри себя.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/components/layout/page-shell.tsx`
- `docs/progress.md`

## 2026-12-14 — Токены дизайн-системы

Подключены токены из `docs/Design.md`: тёмный `html` с классом `dark` и `lang="ru"`, палитра, типографика, радиусы, тень слоя, длительности. Кольцо фокуса — 2 px `primary`, отступ 2 px. При `prefers-reduced-motion: reduce` смещение обнуляется, ширина прогресса меняется за 1 мс, появление слоя и вспышка — за один кадр (16 мс), смена цвета остаётся 120 мс.

Маршруты перенесены в `src/app/`. Алиас `@/*` указывает на `./src/*`. Стартовая страница create-next-app заменена тёмным холстом с заголовком DayFlow. Оболочка из трёх зон — следующий пункт плана.

Контраст AA на парах `on-surface/neutral` (16.3), `muted/neutral` (9.7), `on-primary/primary` (10.0), `error/neutral` (6.8). Светлоту токенов не менял.

### Файлы

- `src/app/globals.css`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/favicon.ico`
- `tsconfig.json`
- `docs/PROJECT_STRUCTURE.md`
- `.cursor/rules/product-docs.mdc`

### Переменные окружения

Новых переменных нет.

## 2026-12-14 — Примитивы интерфейса

Собраны кнопка, диалог, подтверждение, лист, поле, тост и скелетон в `src/components/ui/`. Кнопка: primary, secondary, danger, занятое и отключённое состояние. Диалог и лист держат фокус и закрываются по Escape, возвращая его на кнопку открытия. Подтверждение не закрывается по клику на фон, фокус сначала на «Отмена». Поле связывает подпись, ввод и текст ошибки. Тост оформлен токенами DayFlow. Скелетон объявляет подпись для вспомогательных технологий.

Зависимости: `radix-ui`, `sonner`, `clsx`, `tailwind-merge`. Новых переменных окружения нет.

### Файлы

- `src/components/ui/button.tsx`
- `src/components/ui/dialog.tsx`
- `src/components/ui/alert-dialog.tsx`
- `src/components/ui/sheet.tsx`
- `src/components/ui/field.tsx`
- `src/components/ui/field-context.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/textarea.tsx`
- `src/components/ui/label.tsx`
- `src/components/ui/skeleton.tsx`
- `src/components/ui/sonner.tsx`
- `src/components/ui/cn.ts`
- `src/app/globals.css`
- `src/app/layout.tsx`
- `package.json`
- `package-lock.json`

## 2026-12-14 — Оболочка главной

Сверстана главная: шапка с приветствием по местному часу в `Europe/Moscow` и полной датой, кнопки «Персонализация» и «Настройки», три зоны линиями. Пустая база показывает «На сегодня привычек нет.» и «Ближайших событий нет.» с одним действием у каждой. Шире 1024 px верхний ряд — привычки `1.4fr` и повестка не уже 320 px, лента снизу. При высоте от 800 px холст занимает `100dvh`, списки привычек и новостей прокручиваются внутри. До 1024 px одна колонка с зазором 32 px и прокруткой страницы. Ссылки «Персонализация», «Открыть календарь» и «Сегодня» ведут на каркас маршрутов. Диалоги привычки и события, сохранение имени и пояс ещё не подключены.

Новых переменных окружения нет.

### Файлы

- `src/app/page.tsx`
- `src/app/error.tsx`
- `src/app/globals.css`
- `src/app/habits/page.tsx`
- `src/app/calendar/page.tsx`
- `src/app/adaptation/page.tsx`
- `src/components/layout/page-shell.tsx`
- `src/components/layout/page-header.tsx`
- `src/components/layout/home-clock.tsx`
- `src/components/layout/settings-dialog.tsx`
- `src/components/layout/empty-state.tsx`
- `src/components/layout/skeleton-rows.tsx`
- `src/components/layout/section-page.tsx`
- `src/features/calendar/domain/time.ts`
- `src/features/calendar/server/home-clock.ts`
- `src/features/calendar/components/agenda.tsx`
- `src/features/calendar/components/agenda-skeleton.tsx`
- `src/features/habits/components/today-habits.tsx`
- `src/features/habits/components/habits-skeleton.tsx`
- `src/features/news/components/ranked-news.tsx`
- `src/features/news/components/news-skeleton.tsx`
- `src/server/user/demo-profile.ts`
- `docs/TECHNICAL_SPECIFICATION.md`

## 2026-12-14 — Вёрстка привычек

На главной вместо пустого состояния показан список на сегодня: полоса «сделано из запланированных», строки с чекбоксом и серией, ссылка «Управлять привычками». Пустые тексты «На сегодня привычек нет.» и «Сегодня по расписанию пусто.» остаются, если список пуст. Отметка меняет чекбокс, счётчик и серию сразу, без тоста.

Страница `/habits`: активные строки с точкой, серией, неделей и месяцем, действия «Изменить» и «Архивировать». Архив свёрнут и появляется, когда в нём есть привычки. «Вернуть» и «Удалить навсегда» — только оттуда. Диалог привычки общий для главной и `/habits`: название, заметка, пять цветов, каждый день или дни недели. `/habits/[id]` — сетка 30 дней: запланированный день — кнопка, незапланированный — тихий маркер.

Числа считает `src/features/habits/domain/stats.ts` по правилам серии и знаменателя. Списки пока из статического набора seed (вода, прогулка, чтение, тренировка) и живут в памяти страницы до перезагрузки. База, сохранение и тесты серии — следующие пункты плана.

Новых переменных окружения нет.

### Файлы

- `src/app/page.tsx`
- `src/app/globals.css`
- `src/app/habits/page.tsx`
- `src/app/habits/days.ts`
- `src/app/habits/[id]/page.tsx`
- `src/app/habits/[id]/not-found.tsx`
- `src/components/ui/checkbox.tsx`
- `src/features/calendar/domain/time.ts`
- `src/features/habits/types.ts`
- `src/features/habits/preview.ts`
- `src/features/habits/domain/civil-date.ts`
- `src/features/habits/domain/schedule.ts`
- `src/features/habits/domain/stats.ts`
- `src/features/habits/components/today-habits.tsx`
- `src/features/habits/components/today-habit-list.tsx`
- `src/features/habits/components/day-progress.tsx`
- `src/features/habits/components/habit-dialog.tsx`
- `src/features/habits/components/habit-manager.tsx`
- `src/features/habits/components/habit-history.tsx`

## 2026-12-14 — Вёрстка календаря

Страница `/calendar` показывает месяц, неделю и день. Вид и дата живут в адресе: `view=month|week|day` и `date=YYYY-MM-DD`. Неизвестный параметр возвращает месяц и сегодняшний день. Обновление страницы сохраняет вид и дату.

Месяц — сетка с понедельника, до трёх названий и «+N». Клик по пустому дню открывает этот день. Неделя и день — часы с 07:00 до 22:00. Событие за окном прижато к краю и перечислено целиком. Наложение рисуется соседними колонками. Клик по пустому часу открывает диалог с этим часом и концом через час.

Диалог: название, «Весь день», дата тремя списками, час и минуты с шагом 15, категория с точкой и подписью, описание. Сохранение проверяет длину, интервал и 14 суток. Удаление сначала спрашивает подтверждение. Тост «Вернуть» на 8 секунд создаёт событие с новым id и теми же полями.

На главной широкая повестка — мини-месяц и четыре ближайших события, чьё окончание ещё не прошло. Узкая — полоса текущей недели и три события. Пустой список — «Ближайших событий нет.»

События пока из набора в памяти страницы и не переживают перезагрузку. Главная и `/calendar` не делят состояние. База — следующий пункт плана.

Арифметика дат — `date-fns` и `@date-fns/tz` в UTC-полдень. Подписи времени только в `time.ts`. Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `package.json`
- `package-lock.json`
- `src/app/page.tsx`
- `src/app/calendar/page.tsx`
- `src/components/ui/select.tsx`
- `src/features/calendar/types.ts`
- `src/features/calendar/preview.ts`
- `src/features/calendar/domain/dates.ts`
- `src/features/calendar/domain/events.ts`
- `src/features/calendar/domain/labels.ts`
- `src/features/calendar/domain/query.ts`
- `src/features/calendar/domain/time.ts`
- `src/features/calendar/server/home-clock.ts`
- `src/features/calendar/components/agenda.tsx`
- `src/features/calendar/components/calendar-board.tsx`
- `src/features/calendar/components/event-dialog.tsx`
- `src/features/calendar/components/mini-month.tsx`
- `src/features/calendar/components/month-grid.tsx`
- `src/features/calendar/components/time-grid.tsx`
- `src/features/calendar/components/use-calendar-events.ts`

## 2026-12-14 — Вёрстка ленты

На главной лента показывает 12 строк из учебного набора: 21 материал, по три на каждую из семи категорий. В строке заголовок, краткое описание, категория и вес `1,00`, источник «Резерв» и местное время. Чип сужает эти 12 и не пишет предпочтение. Под чипами остаётся «Фильтр не меняет предпочтения». Если в подборке категории нет, видна фраза «В текущей подборке нет материалов этой категории.» и ссылка «Посмотреть предпочтения».

«Прочитано» становится нажатой и недоступной, материал остаётся в ленте. «Сохранить» меняет подпись на «Сохранено», убирает строку из двенадцати и кладёт её в лист «Сохранённые». Пустой лист говорит «Сохранённых материалов нет.» «Скрыть» убирает строку и восемь секунд предлагает «Отменить». «Обновить ленту» на время запроса читается «Обновление…», затем тост «Добавлено 0. Ошибок источников: 0». Повтор раньше чем через минуту отвечает «Лента только что обновлялась». Заголовок открывает `https`-ссылку в новой вкладке и помечает строку «Открыто».

Набор живёт в памяти страницы и пропадает после перезагрузки. Вес в строке пока всегда `1,00`: пересчёт и RSS — следующие пункты плана. На ширине 390 px кнопки строки — иконки с подписями «Отметить прочитанным», «Сохранить», «Скрыть». При 1280×900 список ленты прокручивается внутри зоны.

При высоте от 800 px повестка больше не вылезает на ленту: месяц, события и ссылка прокручиваются внутри своей колонки.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `package.json`
- `package-lock.json`
- `src/app/page.tsx`
- `src/components/layout/page-shell.tsx`
- `src/features/calendar/domain/time.ts`
- `src/features/calendar/server/home-clock.ts`
- `src/features/news/types.ts`
- `src/features/news/preview.ts`
- `src/features/news/domain/labels.ts`
- `src/features/news/domain/feed.ts`
- `src/features/news/components/ranked-news.tsx`
- `src/features/news/components/news-feed-panel.tsx`
- `src/features/news/components/article-row.tsx`
- `src/features/news/components/news-skeleton.tsx`

## 2026-12-15 — Вёрстка персонализации

Страница `/adaptation`: абзац правила, семь полос с засечкой на 1,00 и ползунком шага 0,05, четыре счётчика, подборки «Сейчас» и «При начальных весах» по пять заголовков, журнал и кнопки «Вернуть скрытые новости» и «Сбросить предпочтения». Пустой каркас раздела заменён этой страницей.

Учебный набор показывает пример из ТЗ: технологии `1,18` после сохранения, спорт `0,76` после скрытия. Подборки собраны одной функцией `rankArticles`, поэтому списки различаются. Ползунок после ответа обновляет число, пишет строку журнала и тост. Сброс спрашивает подтверждение, возвращает изменившиеся веса к `1,00` и не трогает скрытые статьи. Возврат скрытых не меняет веса и журнал.

Состояние страницы живёт в памяти и пропадает после перезагрузки. Запись в базу — отдельный пункт плана.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/app/adaptation/page.tsx`
- `src/app/globals.css`
- `src/features/adaptation/domain/constants.ts`
- `src/features/adaptation/domain/weight.ts`
- `src/features/adaptation/domain/reasons.ts`
- `src/features/adaptation/domain/rank.ts`
- `src/features/adaptation/types.ts`
- `src/features/adaptation/preview.ts`
- `src/features/adaptation/components/adaptation-board.tsx`
- `src/features/adaptation/components/weight-slider.tsx`
- `src/features/news/domain/labels.ts`

Подписи сравнения заменены на обычный язык: колонки «При ваших весах» и «При весе 1,00», под ними фраза «Это одни и те же материалы. Слева они стоят по вашим весам, справа — при весе 1,00 у каждой категории.» Та же формулировка записана в ТЗ.

Учебные заголовки заменены на обычные материалы по семи категориям. В сравнении под заголовком видна категория, поэтому сдвиг порядка можно прочитать без знания устройства ленты. Те же заголовки стоят на главной.

## 2026-12-15 — Обратная связь

Отметка привычки на главной и в сетке 30 дней сразу меняет чекбокс, счётчик и серию. Пока запись идёт, строка или день заняты, повторный клик не считается. Если запись не проходит, числа возвращаются и появляется тост «Не удалось сохранить отметку. Повторите.» Успех отметки тост не показывает.

Архив привычки, удаление навсегда, удаление события и сброс весов спрашивают подтверждение. Кнопка согласия занята, пока нет ответа, и не выполняет действие раньше согласия. Escape закрывает подтверждение и возвращает фокус на кнопку, которая его открыла. «Отмена» получает фокус первой.

Жест по новости считает шаг веса: сохранение `1,00 → 1,18`, скрытие `1,00 → 0,76`, чтение `1,00 → 1,05`. Тост называет старое и новое значение и ведёт «Подробнее» на `/adaptation`. Скрытие восемь секунд предлагает «Отменить»: отмена возвращает строку и делает симметричный шаг. Суточный лимит и границы диапазона объясняются в том же тосте. Ошибка жеста возвращает кнопки и вес.

На главной в таб-порядке один день месяца или недели. Стрелки переходят к соседним дням. Дальше идут события повестки, чипы и кнопки новости.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/components/ui/confirm-dialog.tsx`
- `src/components/ui/preview-action.ts`
- `src/features/adaptation/domain/constants.ts`
- `src/features/adaptation/domain/reasons.ts`
- `src/features/adaptation/domain/signal.ts`
- `src/features/adaptation/domain/signal.test.ts`
- `src/features/adaptation/domain/weight.ts`
- `src/features/adaptation/components/adaptation-board.tsx`
- `src/features/calendar/components/event-dialog.tsx`
- `src/features/calendar/components/mini-month.tsx`
- `src/features/calendar/components/use-calendar-events.ts`
- `src/features/habits/components/habit-history.tsx`
- `src/features/habits/components/habit-manager.tsx`
- `src/features/habits/components/today-habit-list.tsx`
- `src/features/habits/components/use-habit-mark.ts`
- `src/features/news/components/article-row.tsx`
- `src/features/news/components/news-feed-panel.tsx`
- `src/features/news/domain/ledger.ts`

## 2026-12-15 — PostgreSQL и Prisma

Поднят PostgreSQL 16 и подключён Prisma ORM 7.10 с адаптером `@prisma/adapter-pg`. Клиент — обычный `PrismaClient` в `src/server/db.ts`. Генератор пишет клиент в `src/generated/prisma/`, этот каталог в git не входит. `postinstall` вызывает `prisma generate`.

Compose поднимает `postgres:16-alpine`: база `dayflow`, пользователь `dayflow`, порт 5432. Пустая миграция `20261215000000_init` только отмечает подключение. После `npm run db:migrate` в `public` есть служебная таблица `_prisma_migrations` и нет таблиц приложения.

На этой машине нет Docker, поэтому миграция проверена на PostgreSQL 16.16 из официальных бинарников (`%LOCALAPPDATA%\Dayflow`). `npm run db:up` заработает, когда появится Docker. Перед этим локальный сервер нужно остановить: оба слушают порт 5432.

### Файлы

- `docker-compose.yml`
- `.env.example`
- `.gitignore`
- `eslint.config.mjs`
- `package.json`
- `package-lock.json`
- `prisma.config.ts`
- `prisma/schema.prisma`
- `prisma/migrations/migration_lock.toml`
- `prisma/migrations/20261215000000_init/migration.sql`
- `src/server/db.ts`
- `README.md`

### Переменные окружения

- `DATABASE_URL` — подключение к локальной базе. Значение для машины разработчика лежит в `.env.example`.
- `DEMO_USER_EMAIL` — почта демонстрационного пользователя. Запись в базе появится вместе с seed.

`.env` в gitignore. Пароль хостинга в репозиторий не кладётся.

## 2026-12-15 — Таблицы, индексы и проверки

В базе появились таблицы раздела 14: пользователь, привычки и отметки, события, каталог новостей, состояние статьи, журнал жестов, семь слотов веса и журнал адаптации. Идентификаторы — UUID, категории — слаг. Время — `timestamptz`, день отметки — `date`, веса — целые миллидоли.

Индексы совпадают с ТЗ: почта, лента привычек, интервал событий, уникальный день отметки, адрес фида, канонический URL, пара источник и внешний идентификатор, свежесть статей, сохранение и скрытие, журнал жестов и журнал весов.

Prisma 7.10 не принимает `CHECK` в `schema.prisma`, поэтому ограничения записаны в SQL миграции. Вес предпочтения и оба веса журнала лежат в 200–2500, `appliedDelta` равен разнице. Конец события строго позже начала и не дальше 14 суток. Дополнительно база не принимает пустое имя и название, пояс вне списка настроек, ежедневную привычку с маской не 127, дни вне 1–127 и адрес источника не на `https`.

Миграция применена к локальной PostgreSQL. Следующий `migrate diff` не предлагает снять эти проверки. Проверочные вставки откатили транзакцией: веса 199 и 2501, дельта не по формуле, нулевая и 14-суточная плюс миллисекунда длительность, повтор дня, пустое имя, чужой пояс, неполная маска «каждый день» и `http` фид отклонены. Границы 200, 2500 и ровно 14 суток проходят. Удаление привычки забирает отметки. Таблицы после проверки пустые: seed — следующий пункт.

Новых переменных окружения нет.

### Файлы

- `prisma/schema.prisma`
- `prisma/migrations/20261215120000_create_app_tables/migration.sql`
- `docs/PROJECT_STRUCTURE.md`

## 2026-12-15 — Seed

`npm run db:seed` заполняет базу идемпотентно. Появляется пользователь «Алекс» (`demo@dayflow.local`, пояс `Europe/Moscow`), семь категорий, по резервному источнику на категорию, семь весов 1000 и 21 статья `SEED` с адресами `https://dayflow.local/seed/{category}/{n}`. Даты публикации лежат в последних двух сутках от момента первой вставки и при повторе не сдвигаются.

Привычки создаются только при пустом списке: «Выпить воду» и «Прогулка» каждый день, «Чтение» по будням, «Тренировка» в понедельник, среду и пятницу. События тоже только при пустом списке, в поясе Москвы: «Вечерний час» сегодня в 19:00 и «Утренний разбор» завтра в 09:00. Уже изменённый вес seed не возвращает к 1000.

`npm run db:reset` удаляет данные приложения и вызывает тот же seed. Журнал весов после него пуст, счётчики снова 1 пользователь, 7 весов, 21 статья, 4 привычки и 2 события. Повторный seed эти числа не увеличивает.

Резервные источники выключены: их адреса не являются живыми RSS. Страницы по-прежнему показывают прежний набор в памяти, чтение из базы — следующие пункты.

Новых переменных окружения нет. `DEMO_USER_EMAIL` уже был в `.env.example`.

### Файлы

- `prisma/seed.ts`
- `prisma.config.ts`
- `package.json`
- `package-lock.json`
- `src/features/news/domain/reserve.ts`
- `src/features/news/preview.ts`
- `src/features/calendar/domain/time.ts`
- `README.md`
- `docs/PROJECT_STRUCTURE.md`

## 2026-12-15 — Привычки из базы

Отметка, серия, архив и уникальный день привычки читаются и пишутся в PostgreSQL. Главная, `/habits` и карточка 30 дней больше не держат список в памяти страницы.

Серия и «сколько из запланированных» считаются при чтении из отметок и текущей маски. На главной видны только активные привычки, запланированные на сегодняшний день в поясе пользователя. Отметка сразу меняет чекбокс, счётчик и серию; после обновления страницы она на месте. Повторная вставка того же дня не создаёт вторую строку. Создание, правка, архив, возврат и удаление из архива сохраняются. Удалить активную привычку нельзя. Правка названия не стирает отметки. Активных привычек не больше двенадцати.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/server/result.ts`
- `src/server/user/get-demo-user.ts`
- `src/features/habits/schema.ts`
- `src/features/habits/view.ts`
- `src/features/habits/domain/stats.ts`
- `src/features/habits/domain/stats.test.ts`
- `src/features/habits/domain/completion-day.ts`
- `src/features/habits/domain/completion-day.test.ts`
- `src/features/habits/domain/db-date.ts`
- `src/features/habits/server/records.ts`
- `src/features/habits/server/habits.ts`
- `src/features/habits/server/queries.ts`
- `src/features/habits/server/actions.ts`
- `src/features/habits/server/completion.integration.test.ts`
- `src/features/habits/components/today-habits.tsx`
- `src/features/habits/components/today-habit-list.tsx`
- `src/features/habits/components/habit-manager.tsx`
- `src/features/habits/components/habit-history.tsx`
- `src/features/habits/components/habit-dialog.tsx`
- `src/features/habits/components/use-habit-mark.ts`
- `src/features/habits/components/use-prop-state.ts`
- `src/features/habits/types.ts`
- `src/features/habits/preview.ts`
- `src/components/ui/confirm-dialog.tsx`
- `src/app/page.tsx`
- `src/app/habits/page.tsx`
- `src/app/habits/[id]/page.tsx`
- `package.json`
- `package-lock.json`

## 2026-12-15 — Календарь из базы

Создание, правка и удаление события пишутся в PostgreSQL. Главная и `/calendar` читают одни и те же записи. Событие, созданное на завтра в 10:00, остаётся после обновления страницы, видно в ближайших и в неделе. Пустое название и конец раньше начала остаются у поля, диалог не закрывается. Удаление спрашивает подтверждение. «Отмена» оставляет событие. После согласия тост восемь секунд предлагает «Вернуть»: возврат создаёт новую запись с прежними полями.

Имя и пояс сохраняются в `User`. Сервер сразу считает «сегодня», подписи событий и время ленты в выбранном поясе. Стенные 10:00 в Москве хранятся как 07:00Z и показываются как 10:00. Смена на UTC не переписывает мгновение: вечерний час виден как 16:00. Пояс возвращён к `Europe/Moscow`.

Чужая запись по id не находится: чтение и изменение идут вместе с id демонстрационного пользователя. `userId` с клиента не принимается.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/app/page.tsx`
- `src/app/calendar/page.tsx`
- `src/app/adaptation/page.tsx`
- `src/components/layout/settings-dialog.tsx`
- `src/server/user/actions.ts`
- `src/server/user/profile.ts`
- `src/server/user/schema.ts`
- `src/server/user/viewer.ts`
- `src/features/calendar/schema.ts`
- `src/features/calendar/schema.test.ts`
- `src/features/calendar/types.ts`
- `src/features/calendar/domain/dates.ts`
- `src/features/calendar/domain/events.ts`
- `src/features/calendar/domain/events.test.ts`
- `src/features/calendar/domain/time.ts`
- `src/features/calendar/domain/time.test.ts`
- `src/features/calendar/server/actions.ts`
- `src/features/calendar/server/events.ts`
- `src/features/calendar/server/events.integration.test.ts`
- `src/features/calendar/server/queries.ts`
- `src/features/calendar/components/agenda.tsx`
- `src/features/calendar/components/agenda-panel.tsx`
- `src/features/calendar/components/calendar-board.tsx`
- `src/features/calendar/components/event-dialog.tsx`
- `src/features/calendar/components/use-calendar-events.ts`
- `src/features/calendar/preview.ts`

## 2026-12-15 — Новости из базы и RSS

Лента на главной читается из PostgreSQL: двенадцать самых свежих несохранённых и нескрытых статей. Резервный набор seed виден без сети. Кнопка «Обновить ленту» вызывает `ingestFeeds`: источники из `config/feeds.ts` запрашиваются последовательно с таймаутом 8 с и общим потолком 45 с. Дубликаты отсекаются по каноническому URL, паре «источник + guid» и нормализованному заголовку в окне трёх суток. Повтор чаще 60 секунд сеть не трогает. Тост показывает число добавленных и упавшие источники.

Разбор RSS и Atom — `fast-xml-parser` без сети в тестах на фикстурах. HTML в заголовке и summary снимается до обычной строки. Жесты пишут `ArticleState` и `UserInteraction`; пересчёт веса ещё не подключён (`weightChange` пока `null`). Порядок ленты временный — по свежести, ранг персонализации на следующем пункте.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/features/news/config/feeds.ts`
- `src/features/news/domain/canonicalize.ts`
- `src/features/news/domain/canonicalize.test.ts`
- `src/features/news/domain/parse-feed.ts`
- `src/features/news/domain/parse-feed.test.ts`
- `src/features/news/domain/fixtures/sample-rss.xml`
- `src/features/news/domain/fixtures/sample-atom.xml`
- `src/features/news/server/ingest.ts`
- `src/features/news/server/articles.ts`
- `src/features/news/server/queries.ts`
- `src/features/news/server/actions.ts`
- `src/features/news/schema.ts`
- `src/features/news/types.ts`
- `src/features/news/components/ranked-news.tsx`
- `src/features/news/components/news-feed-panel.tsx`
- `src/features/news/components/article-row.tsx`
- `prisma/seed.ts`
- `README.md`
- `package.json`
- `package-lock.json`

## 2026-12-15 — Персонализация из базы

Страница `/adaptation` читает веса, журнал, счётчики жестов и статьи для сравнения из PostgreSQL. Ползунок пишет `MANUAL` и строку журнала. Сброс ставит семь весов в 1000 и пишет журнал только для изменившихся категорий. «Вернуть скрытые» вызывает действие новостей без сдвига весов.

Лента на главной ранжируется `rankArticles`: вес × свежесть × множитель прочтения, затем правило разнообразия. Готов `applyUserSignal` для транзакции жеста; подключение сигнала статьи к весу — следующий пункт плана.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/features/adaptation/schema.ts`
- `src/features/adaptation/types.ts`
- `src/features/adaptation/domain/signal.ts`
- `src/features/adaptation/domain/signal.test.ts`
- `src/features/adaptation/domain/rank.test.ts`
- `src/features/adaptation/server/apply-user-signal.ts`
- `src/features/adaptation/server/spent-today.ts`
- `src/features/adaptation/server/preferences.ts`
- `src/features/adaptation/server/preferences.integration.test.ts`
- `src/features/adaptation/server/queries.ts`
- `src/features/adaptation/server/actions.ts`
- `src/features/adaptation/components/adaptation-board.tsx`
- `src/features/adaptation/components/weight-slider.tsx`
- `src/features/calendar/domain/time.ts`
- `src/features/news/server/articles.ts`
- `src/features/news/domain/feed.ts`
- `src/app/adaptation/page.tsx`
- `src/server/db.ts`
- `scripts/allow-server-only.cjs`
- `scripts/empty.cjs`
- `eslint.config.mjs`

## 2026-12-15 — Жест статьи, вес и журнал в одной транзакции

`recordArticleSignal` при реальном переходе состояния в той же транзакции вызывает `applyUserSignal`: блокирует статью, состояние и предпочтение (`FOR UPDATE`), пишет `ArticleState` и `UserInteraction`, пересчитывает вес с суточным лимитом и добавляет `AdaptationLog` даже при нулевой дельте из-за лимита. Повторный `OPEN` без смены состояния журнал весов не пишет. Ответ с `weightChange` показывает тост на ленте.

Интеграционные проверки: `SAVE` даёт `appliedDelta = 180`, повторный `OPEN` — одна строка журнала.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `src/features/news/server/articles.ts`
- `src/features/news/server/actions.ts`
- `src/features/news/server/articles.integration.test.ts`
- `docs/progress.md`

## 2026-12-15 — Тесты серии, ранга, шага веса и сценарий 5.1

`npm test` гоняет unit по серии (`stats.test.ts`), шагу веса (`signal.test.ts`) и рангу (`rank.test.ts`). `npm run test:integration` поднимает сервисы привычек, календаря, новостей и персонализации против PostgreSQL; добавлена проверка, что сброс весов не чистит `ArticleState`.

`npm run test:e2e` — Playwright по сценарию 5.1: две отметки привычек с reload, событие на завтра, сохранение новости с тостом `1,00 → 1,18`, журнал на `/adaptation`, сброс к `1,00`. Сервер для E2E — `next start` и установленный Chrome: у Playwright Chromium на `next dev` ломалась гидратация из‑за HMR.

Новых переменных окружения нет. Схема базы не менялась.

### Файлы

- `package.json`
- `package-lock.json`
- `playwright.config.ts`
- `e2e/main-scenario.spec.ts`
- `src/features/adaptation/server/preferences.integration.test.ts`
- `README.md`
- `docs/PROJECT_STRUCTURE.md`
- `docs/progress.md`
- `.gitignore`
