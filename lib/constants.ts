import type {
  FilterState,
  Priority,
  SortKey,
  TaskStatus,
  ViewMode,
} from "@/lib/types";

export const STORAGE_KEYS = {
  tasks: "todolist.tasks.v1",
  completedDays: "todolist.completedDays.v1",
  viewMode: "todolist.viewMode.v1",
  filters: "todolist.filters.v1",
} as const;

export const STATUS_ORDER: TaskStatus[] = ["todo", "in-progress", "completed"];

export const STATUS_META: Record<
  TaskStatus,
  { label: string; dot: string; accent: string }
> = {
  todo: {
    label: "To Do",
    dot: "bg-slate-400 dark:bg-slate-500",
    accent: "text-slate-600 dark:text-slate-400",
  },
  "in-progress": {
    label: "In Progress",
    dot: "bg-blue-500",
    accent: "text-blue-600 dark:text-blue-400",
  },
  completed: {
    label: "Completed",
    dot: "bg-emerald-500",
    accent: "text-emerald-600 dark:text-emerald-400",
  },
};

export const PRIORITY_ORDER: Priority[] = ["high", "medium", "low"];

export const PRIORITY_RANK: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; badge: string; dot: string }
> = {
  high: {
    label: "High",
    badge:
      "bg-red-500/10 text-red-600 ring-1 ring-red-500/30 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/40",
    dot: "bg-red-500",
  },
  medium: {
    label: "Medium",
    badge:
      "bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/40",
    dot: "bg-amber-500",
  },
  low: {
    label: "Low",
    badge:
      "bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/40",
    dot: "bg-emerald-500",
  },
};

export const SORT_LABELS: Record<SortKey, string> = {
  dueDate: "Due Date",
  createdAt: "Created Date",
  priority: "Priority",
  title: "Alphabetical",
};

export const CATEGORY_SUGGESTIONS = [
  "Work",
  "Personal",
  "Fitness",
  "Shopping",
  "Study",
  "Home",
  "Finance",
  "Health",
];

export const DEFAULT_FILTERS: FilterState = {
  search: "",
  status: "all",
  priority: "all",
  category: "all",
  sortBy: "dueDate",
  sortDir: "asc",
};

export const DEFAULT_VIEW_MODE: ViewMode = "list";

export const APP_NAME = "TaskFlow";
export const APP_TAGLINE = "Plan. Focus. Get things done.";
