export type TaskStatus = "todo" | "in-progress" | "completed";

export type Priority = "low" | "medium" | "high";

export type ViewMode = "list" | "kanban";

export type SortKey = "dueDate" | "createdAt" | "priority" | "title";

export type SortDirection = "asc" | "desc";

export interface SubTask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: Priority;
  category: string;
  estimatedMinutes: number | null;
  status: TaskStatus;
  subtasks: SubTask[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskDraft {
  title: string;
  description: string;
  dueDate: string | null;
  priority: Priority;
  category: string;
  estimatedMinutes: number | null;
  status: TaskStatus;
  subtasks: SubTask[];
}

export interface FilterState {
  search: string;
  status: "all" | TaskStatus;
  priority: "all" | Priority;
  category: "all" | string;
  sortBy: SortKey;
  sortDir: SortDirection;
}

export interface ExportData {
  version: number;
  app: "advanced-todo-list";
  exportedAt: string;
  tasks: Task[];
  completedDays: Record<string, number>;
}
