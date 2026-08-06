import type { ExportData, Priority, SubTask, Task, TaskStatus } from "@/lib/types";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const PRIORITIES: Priority[] = ["low", "medium", "high"];
const STATUSES: TaskStatus[] = ["todo", "in-progress", "completed"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeSubtask(value: unknown): SubTask | null {
  if (!isRecord(value)) return null;
  if (typeof value.title !== "string") return null;
  return {
    id: typeof value.id === "string" ? value.id : uid(),
    title: value.title,
    done: typeof value.done === "boolean" ? value.done : false,
  };
}

export function sanitizeTask(value: unknown): Task | null {
  if (!isRecord(value)) return null;
  if (typeof value.title !== "string" || !value.title.trim()) return null;

  const status: TaskStatus = STATUSES.includes(value.status as TaskStatus)
    ? (value.status as TaskStatus)
    : "todo";

  const priority: Priority = PRIORITIES.includes(value.priority as Priority)
    ? (value.priority as Priority)
    : "medium";

  const rawSubs = Array.isArray(value.subtasks) ? value.subtasks : [];
  const subtasks = rawSubs
    .map((s) => sanitizeSubtask(s))
    .filter((s): s is SubTask => s !== null);

  const now = new Date().toISOString();

  return {
    id: typeof value.id === "string" ? value.id : uid(),
    title: value.title,
    description: typeof value.description === "string" ? value.description : "",
    dueDate: typeof value.dueDate === "string" ? value.dueDate : null,
    priority,
    category: typeof value.category === "string" ? value.category : "General",
    estimatedMinutes:
      typeof value.estimatedMinutes === "number" ? value.estimatedMinutes : null,
    status,
    subtasks,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now,
  };
}

export function validateExport(data: unknown): data is ExportData {
  if (!isRecord(data)) return false;
  return data.app === "advanced-todo-list" && Array.isArray(data.tasks);
}

export function parseExport(json: string): {
  tasks: Task[];
  completedDays: Record<string, number>;
} {
  const parsed: unknown = JSON.parse(json);
  if (!validateExport(parsed)) {
    throw new Error("This file is not a valid TaskFlow backup.");
  }

  const tasks = parsed.tasks
    .map((t) => sanitizeTask(t))
    .filter((t): t is Task => t !== null);

  const completedDays: Record<string, number> = {};
  if (isRecord(parsed.completedDays)) {
    for (const [day, count] of Object.entries(parsed.completedDays)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && typeof count === "number") {
        completedDays[day] = Math.max(0, Math.floor(count));
      }
    }
  }

  return { tasks, completedDays };
}
