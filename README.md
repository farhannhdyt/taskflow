# TaskFlow

**Plan. Focus. Get things done.**

A modern, responsive Advanced Todo List web app. Manage tasks with priorities, due dates, categories, subtasks, and time estimates across a List or Kanban view — with analytics, streaks, and JSON backup/restore. All data lives in your browser's `localStorage`; no backend required.

## Features

- **Task CRUD** — create, edit, delete, and toggle tasks; undo deletes via toast
- **Subtasks** — checklist breakdown with per-task progress
- **Markdown descriptions** — headings, lists, code fences, quotes, inline bold/italic/strike/code/links, and emoji
- **Two views** — List and Kanban (drag-and-drop between status columns)
- **Filtering & sorting** — full-text search plus status/priority/category filters; sort by due date, created date, priority, or title
- **Priorities & due dates** — overdue/due-soon highlighting, time estimates in minutes
- **Stats** — total, completed rate, done today, and current streak
- **Categories** — free-form tags with suggestions
- **Persistence** — everything saved to `localStorage`, auto-seeded with sample data on first run
- **Import / Export** — JSON backup and restore (`taskflow-backup-YYYY-MM-DD.json`)
- **Dark / Light mode** — toggleable, respects system preference

## Tech Stack

- [Next.js](https://nextjs.org) 16.3.0 (App Router, Turbopack)
- [React](https://react.dev) 19.2.8 + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4 (CSS-first, no config file)
- [shadcn/ui](https://ui.shadcn.com) (Radix Nova) + [lucide-react](https://lucide.dev) icons
- [framer-motion](https://motion.dev) for animations
- [next-themes](https://github.com/pacocoursey/next-themes) for theming
- [sonner](https://sonner.emilkowal.ski) for toasts

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Scripts

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Start the development server           |
| `npm run build`   | Create an optimized production build   |
| `npm run start`   | Run the production build               |
| `npm run lint`    | Lint the codebase (ESLint)             |
| `npx tsc --noEmit`| Type-check without emitting            |

## Data & Storage

All state is persisted locally in the browser under these keys:

| Key                               | Purpose                                   |
| --------------------------------- | ----------------------------------------- |
| `todolist.tasks.v1`               | The task list                             |
| `todolist.completedDays.v1`       | Per-day completed counts (for streaks)    |
| `todolist.viewMode.v1`            | Last used view (list / kanban)            |
| `todolist.filters.v1`             | Last used search/filter/sort settings     |

On first load with empty storage, the app seeds **7 sample tasks** so you can explore immediately.

> **Privacy:** no data is ever sent to a server. Exports are JSON files you download and keep yourself. To move between browsers, use **Export** on one device and **Import** on the other.

## Project Structure

```
app/
  layout.tsx            Root layout: fonts, ThemeProvider, Toaster
  page.tsx              Renders <TodoApp/>
  globals.css           Tailwind v4 CSS + theme tokens
components/
  todo-app.tsx          Main orchestrator (state, dialogs, import/export)
  layout/header.tsx     Brand, theme toggle, import/export, new task
  task/                 task-form-modal, task-card, task-list,
                        kanban-view, kanban-column, filter-bar,
                        stats-bar, empty-state, markdown-preview
  theme/theme-toggle.tsx
  providers/theme-provider.tsx
  ui/                   18 generated shadcn components (do not edit)
hooks/
  useLocalStorage.ts    Hydration-safe per-key store (useSyncExternalStore)
  useTasks.ts           CRUD, toggles, undo, import, stats
  useMounted.ts         Mounted gate (no effects)
lib/
  types.ts              Task / SubTask / Filter / Export models
  constants.ts          Storage keys, labels, defaults, brand
  date.ts               Date helpers, formatting, streak computation
  filter.ts             applyFilters + category helpers
  storage.ts            Validation/sanitization, uid, export helpers
  sampleData.ts         7 seeding tasks
  markdown.tsx          Emoji + custom Markdown renderer
  utils.ts              cn() helper
```

## Task Model

```ts
interface Task {
  id: string;
  title: string;
  description: string;            // markdown
  dueDate: string | null;         // ISO string
  priority: "low" | "medium" | "high";
  category: string;
  estimatedMinutes: number | null;
  status: "todo" | "in-progress" | "completed";
  subtasks: SubTask[];            // { id, title, done }[]
  createdAt: string;              // ISO string
  updatedAt: string;              // ISO string
}
```

## Deployment

The app is fully static-friendly and can be deployed to any Node.js host or platform that supports Next.js, such as [Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme):

```bash
npm run build
```

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
