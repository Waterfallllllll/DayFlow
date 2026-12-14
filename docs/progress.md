# Прогресс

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
