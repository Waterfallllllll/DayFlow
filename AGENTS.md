<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

<!-- BEGIN:dayflow -->

# DayFlow

Персональная страница: привычки, ближайшие события и лента новостей. Подробные правила лежат в `.cursor/rules/`. Перед задачей прочитай каждый файл из таблицы, чьё условие совпало. Одно изменение часто требует нескольких правил сразу.

Три блока Next.js выше остаются в этом файле. Их заново записывает `next dev`, в `.cursor/rules/` их не переносить.

## Оглавление правил

| Когда | Задача | Правило |
| --- | --- | --- |
| Нужно выбрать источник правды или документы спорят | Поведение, схема, сигналы, приёмка, каталоги, внешний вид | `.cursor/rules/product-docs.mdc` |
| Появляется или меняется код модулей, действий, Prisma | Куда класть файл, слои, импорты, кэш, ранжирование | `.cursor/rules/architecture.mdc` |
| Меняется то, что видит человек | Вёрстка, токены, тексты, состояния кнопок и списков | `.cursor/rules/design-system.mdc` |
| Хочется добавить экран, библиотеку или интеграцию | Проверка, что это всё ещё одна персональная страница | `.cursor/rules/scope.mdc` |
| Начинается фича, рефакторинг или исправление бага | Ветка, worktree, коммиты, вопрос про слияние | `.cursor/rules/git-workflow.mdc` |
| Пишутся или уже существуют тесты | Новый функционал и правка старого поведения | `.cursor/rules/testing.mdc` |
| Задача сделана и код работает, пора отчитываться | Проверки, `docs/progress.md`, безопасность, схема базы | `.cursor/rules/task-completion.mdc` |

Правила с `globs` подключаются сами, когда открыты подходящие файлы. Если условие из таблицы уже наступило, а файл правила в контекст не попал, прочитай его явно.

<!-- END:dayflow -->
