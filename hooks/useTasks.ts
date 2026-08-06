"use client";

import { useCallback, useMemo } from "react";

import { useLocalStorage } from "@/hooks/useLocalStorage";
import { STORAGE_KEYS } from "@/lib/constants";
import { computeStreak, todayKey } from "@/lib/date";
import { createSampleTasks } from "@/lib/sampleData";
import { uid } from "@/lib/storage";
import type { Task, TaskDraft, TaskStatus } from "@/lib/types";

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  rate: number;
  today: number;
  streak: number;
}

export function useTasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    STORAGE_KEYS.tasks,
    createSampleTasks
  );
  const [completedDays, setCompletedDays] = useLocalStorage<
    Record<string, number>
  >(STORAGE_KEYS.completedDays, {});

  const addTask = useCallback(
    (draft: TaskDraft): Task => {
      const now = new Date().toISOString();
      const task: Task = {
        id: uid(),
        title: draft.title.trim(),
        description: draft.description,
        dueDate: draft.dueDate,
        priority: draft.priority,
        category: draft.category.trim() || "General",
        estimatedMinutes: draft.estimatedMinutes,
        status: draft.status,
        subtasks: draft.subtasks,
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [task, ...prev]);
      return task;
    },
    [setTasks]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<TaskDraft>) => {
      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, ...patch, updatedAt: now } : t
        )
      );
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [setTasks]
  );

  const deleteCompleted = useCallback((): Task[] => {
    let removed: Task[] = [];
    setTasks((prev) => {
      removed = prev.filter((t) => t.status === "completed");
      return prev.filter((t) => t.status !== "completed");
    });
    return removed;
  }, [setTasks]);

  const restoreTasks = useCallback(
    (restored: Task[]) => {
      if (restored.length === 0) return;
      setTasks((prev) => {
        const existing = new Set(prev.map((t) => t.id));
        return [...prev, ...restored.filter((t) => !existing.has(t.id))];
      });
    },
    [setTasks]
  );

  const replaceAll = useCallback(
    (nextTasks: Task[], nextDays: Record<string, number>) => {
      setTasks(nextTasks);
      setCompletedDays(nextDays);
    },
    [setTasks, setCompletedDays]
  );

  const setStatus = useCallback(
    (id: string, status: TaskStatus) => {
      let wasCompleted = false;
      let nowCompleted = false;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          wasCompleted = t.status === "completed";
          nowCompleted = status === "completed";
          return { ...t, status, updatedAt: new Date().toISOString() };
        })
      );
      if (wasCompleted !== nowCompleted) {
        setCompletedDays((prev) => {
          const key = todayKey();
          const count = (prev[key] ?? 0) + (nowCompleted ? 1 : -1);
          return { ...prev, [key]: Math.max(0, count) };
        });
      }
    },
    [setTasks, setCompletedDays]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      let nowCompleted = false;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const nextStatus =
            t.status === "completed" ? "todo" : "completed";
          nowCompleted = nextStatus === "completed";
          return { ...t, status: nextStatus, updatedAt: new Date().toISOString() };
        })
      );
      setCompletedDays((prev) => {
        const key = todayKey();
        const count = (prev[key] ?? 0) + (nowCompleted ? 1 : -1);
        return { ...prev, [key]: Math.max(0, count) };
      });
    },
    [setTasks, setCompletedDays]
  );

  const toggleSubtask = useCallback(
    (taskId: string, subId: string) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                updatedAt: new Date().toISOString(),
                subtasks: t.subtasks.map((s) =>
                  s.id === subId ? { ...s, done: !s.done } : s
                ),
              }
            : t
        )
      );
    },
    [setTasks]
  );

  const stats = useMemo<TaskStats>(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const today = completedDays[todayKey()] ?? 0;
    const streak = computeStreak(completedDays);
    return { total, completed, pending, rate, today, streak };
  }, [tasks, completedDays]);

  return {
    tasks,
    stats,
    completedDays,
    addTask,
    updateTask,
    deleteTask,
    deleteCompleted,
    restoreTasks,
    replaceAll,
    setStatus,
    toggleTaskComplete,
    toggleSubtask,
  };
}
