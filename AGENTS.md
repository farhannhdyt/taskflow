<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:taskflow-project-state -->

# TaskFlow — Project State

Advanced Todo List web app built with Next.js 16.3.0 (App Router, Turbopack), React 19.2.8, TypeScript, Tailwind v4 (CSS-first, no config file), shadcn (`style: radix-nova`, nova components import from the unified `radix-ui` package, icon lib `lucide-react` v1.28.0 — note `SquareCheckIcon` not `CheckSquareIcon`, `EllipsisIcon` not `MoreHorizontalIcon`). Local-only persistence via `localStorage` (no backend). Brand: `TaskFlow` / `Plan. Focus. Get things done.`

## Verification Status (all green)
- `npx tsc --noEmit` — clean
- `npm run lint` — clean (fixed: unused `TaskStatus` import in filter-bar; removed setState-in-effect in task-form-modal via inner `TaskFormFields` component that mounts fresh per open, no reset effect needed; `useMounted` reimplemented with `useSyncExternalStore` (server snapshot `false`) instead of `useEffect`+`setState`; markdown: `listStack` → `const`, removed unused `codeLang`)
- `npm run build` — succeeds; `/` prerendered static
- `npm run dev` — boots in ~7s; `GET /` 200; SSR HTML contains brand, tagline, header, and hydration-gated skeleton (`useMounted=false` on server) — no server errors

## Remaining (untested by a real browser)
- Interactive flows verified only by code + static render, not headless browser: toggle complete, kanban drag-and-drop, filters/sort, import/export round-trip, dark/light toggle, toasts, dialog validation.
- Recommended: manually `npm run dev` and smoke-test those flows in a browser; watch console for hydration warnings (should be none thanks to `useSyncExternalStore` + `useMounted` gating).

## Architecture
- `hooks/useLocalStorage.ts` — per-key `useSyncExternalStore` shared store, `getServerSnapshot` returns fallback (hydration-safe)
- `hooks/useTasks.ts` — CRUD, status toggle, subtask toggle, undo restore, delete-completed, replace-all (import), stats (total/completed/pending/rate/today/streak)
- `hooks/useMounted.ts` — `useSyncExternalStore` mounted gate, no effects
- `lib/storage.ts` — validates/sanitizes imports with `app: "advanced-todo-list"` marker; keys `todolist.tasks.v1`, `todolist.completedDays.v1`, `todolist.viewMode.v1`, `todolist.filters.v1`
- `lib/markdown.tsx` — emoji + custom markdown renderer (headings, lists, code fences, quotes, inline bold/italic/strike/code/links)
- Task model: `id, title, description, dueDate (ISO|null), priority (low/medium/high), category, estimatedMinutes (number|null), status (todo/in-progress/completed), subtasks: SubTask[], createdAt, updatedAt`
- Sample data seeds 7 tasks on empty storage; export filename `taskflow-backup-YYYY-MM-DD.json`

## Components
`components/todo-app.tsx` (orchestrator), `layout/header.tsx`, `task/` (task-form-modal, task-card, task-list, kanban-view, kanban-column, filter-bar, stats-bar, empty-state, markdown-preview), `theme/theme-toggle.tsx`, `providers/theme-provider.tsx`, 18 generated `ui/*` (do not edit).

<!-- END:taskflow-project-state -->
