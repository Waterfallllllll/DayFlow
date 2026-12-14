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
