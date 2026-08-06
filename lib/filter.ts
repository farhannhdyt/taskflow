import { PRIORITY_RANK } from "@/lib/constants";
import type { FilterState, Task } from "@/lib/types";

function byDueDate(a: Task, b: Task): number {
  if (!a.dueDate && !b.dueDate) return 0;
  if (!a.dueDate) return 1;
  if (!b.dueDate) return -1;
  return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
}

function searchableText(task: Task): string {
  return [
    task.title,
    task.description,
    task.category,
    ...task.subtasks.map((s) => s.title),
  ]
    .join(" ")
    .toLowerCase();
}

export function applyFilters(tasks: Task[], filters: FilterState): Task[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }
    if (filters.category !== "all" && task.category !== filters.category) {
      return false;
    }
    if (query && !searchableText(task).includes(query)) return false;
    return true;
  });

  const dir = filters.sortDir === "desc" ? -1 : 1;

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    switch (filters.sortBy) {
      case "dueDate":
        cmp = byDueDate(a, b);
        break;
      case "createdAt":
        cmp = a.createdAt.localeCompare(b.createdAt);
        break;
      case "priority":
        cmp = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        break;
      case "title":
        cmp = a.title.localeCompare(b.title, undefined, {
          sensitivity: "base",
        });
        break;
    }
    return cmp * dir;
  });

  return sorted;
}

export function getCategories(tasks: Task[]): string[] {
  const set = new Set<string>();
  for (const task of tasks) {
    const cat = task.category.trim();
    if (cat) set.add(cat);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

export function isFilterActive(filters: FilterState): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.category !== "all"
  );
}

export function hasActiveFilters(tasks: Task[], filters: FilterState): boolean {
  return applyFilters(tasks, filters).length > 0;
}
