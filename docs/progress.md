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
