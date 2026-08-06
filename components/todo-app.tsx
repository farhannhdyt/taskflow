"use client";

import { KanbanIcon, ListIcon, Trash2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Header } from "@/components/layout/header";
import { EmptyState } from "@/components/task/empty-state";
import { FilterBar } from "@/components/task/filter-bar";
import { KanbanView } from "@/components/task/kanban-view";
import { StatsBar } from "@/components/task/stats-bar";
import { TaskFormModal } from "@/components/task/task-form-modal";
import { TaskList } from "@/components/task/task-list";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useMounted } from "@/hooks/useMounted";
import { useTasks } from "@/hooks/useTasks";
import {
  DEFAULT_FILTERS,
  DEFAULT_VIEW_MODE,
  STORAGE_KEYS,
} from "@/lib/constants";
import { todayKey } from "@/lib/date";
import { applyFilters, getCategories } from "@/lib/filter";
import { downloadJson, parseExport } from "@/lib/storage";
import type {
  ExportData,
  FilterState,
  Task,
  TaskDraft,
  ViewMode,
} from "@/lib/types";

interface ModalState {
  open: boolean;
  task: Task | null;
}

function AppSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[4.5rem] rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-16 rounded-xl" />
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-28 rounded-xl" />
    </div>
  );
}

export function TodoApp() {
  const {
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
  } = useTasks();

  const [viewMode, setViewMode] = useLocalStorage<ViewMode>(
    STORAGE_KEYS.viewMode,
    DEFAULT_VIEW_MODE
  );
  const [filters, setFilters] = useLocalStorage<FilterState>(
    STORAGE_KEYS.filters,
    DEFAULT_FILTERS
  );
  const [modal, setModal] = useState<ModalState>({ open: false, task: null });
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const mounted = useMounted();

  const filteredTasks = useMemo(
    () => applyFilters(tasks, filters),
    [tasks, filters]
  );
  const categories = useMemo(() => getCategories(tasks), [tasks]);

  const openNewTask = () => setModal({ open: true, task: null });
  const openEditTask = (task: Task) => setModal({ open: true, task });

  const handleSubmitDraft = (draft: TaskDraft) => {
    if (modal.task) {
      updateTask(modal.task.id, draft);
      toast.success("Task updated", { description: draft.title });
    } else {
      const created = addTask(draft);
      toast.success("Task created", { description: created.title });
    }
  };

  const handleDelete = (task: Task) => {
    deleteTask(task.id);
    toast("Task deleted", {
      description: task.title,
      action: {
        label: "Undo",
        onClick: () => restoreTasks([task]),
      },
    });
  };

  const handleClearCompleted = () => {
    const removed = deleteCompleted();
    if (removed.length === 0) {
      toast("No completed tasks", { description: "Nothing to clear." });
      return;
    }
    toast(`Cleared ${removed.length} completed task${removed.length === 1 ? "" : "s"}`, {
      action: {
        label: "Undo",
        onClick: () => restoreTasks(removed),
      },
    });
  };

  const handleExport = () => {
    const data: ExportData = {
      version: 1,
      app: "advanced-todo-list",
      exportedAt: new Date().toISOString(),
      tasks,
      completedDays,
    };
    downloadJson(data, `taskflow-backup-${todayKey()}.json`);
    toast.success("Export ready", {
      description: "Your tasks were downloaded as a JSON backup.",
    });
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseExport(text);
      replaceAll(parsed.tasks, parsed.completedDays);
      toast.success("Import successful", {
        description: `Imported ${parsed.tasks.length} task${parsed.tasks.length === 1 ? "" : "s"}.`,
      });
    } catch (err) {
      toast.error("Import failed", {
        description:
          err instanceof Error
            ? err.message
            : "The selected file could not be read.",
      });
    }
  };

  const hasTasks = tasks.length > 0;
  const isEmpty = filteredTasks.length === 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        onNewTask={openNewTask}
        onExport={handleExport}
        onImport={handleImport}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6 pb-16">
        {!mounted ? (
          <AppSkeleton />
        ) : (
          <>
            <StatsBar stats={stats} />

            <FilterBar
              filters={filters}
              onFiltersChange={setFilters}
              categories={categories}
              resultCount={filteredTasks.length}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs
                value={viewMode}
                onValueChange={(value) => setViewMode(value as ViewMode)}
              >
                <TabsList>
                  <TabsTrigger value="list">
                    <ListIcon data-icon="inline-start" />
                    List
                  </TabsTrigger>
                  <TabsTrigger value="kanban">
                    <KanbanIcon data-icon="inline-start" />
                    Kanban
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {stats.completed > 0 && (
                <AlertDialog
                  open={confirmClearOpen}
                  onOpenChange={setConfirmClearOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Trash2Icon data-icon="inline-start" />
                      Clear completed ({stats.completed})
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear completed tasks?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently remove {stats.completed} completed
                        task{stats.completed === 1 ? "" : "s"}. You can undo this
                        action from the notification that follows.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearCompleted}>
                        Clear tasks
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>

            {isEmpty ? (
              <EmptyState
                variant={hasTasks ? "no-results" : "empty"}
                onCreateTask={openNewTask}
              />
            ) : viewMode === "kanban" ? (
              <KanbanView
                tasks={filteredTasks}
                onStatusChange={setStatus}
                onToggleComplete={toggleTaskComplete}
                onToggleSubtask={toggleSubtask}
                onEdit={openEditTask}
                onDelete={handleDelete}
              />
            ) : (
              <TaskList
                tasks={filteredTasks}
                onToggleComplete={toggleTaskComplete}
                onToggleSubtask={toggleSubtask}
                onStatusChange={setStatus}
                onEdit={openEditTask}
                onDelete={handleDelete}
              />
            )}
          </>
        )}
      </main>

      <TaskFormModal
        open={modal.open}
        onOpenChange={(open) => setModal((prev) => ({ ...prev, open }))}
        task={modal.task}
        existingCategories={categories}
        onSubmit={handleSubmitDraft}
      />
    </div>
  );
}
