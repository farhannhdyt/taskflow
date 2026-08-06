"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PRIORITY_META, STATUS_META } from "@/lib/constants";
import { fromDatetimeLocal, toDatetimeLocal } from "@/lib/date";
import { uid } from "@/lib/storage";
import type { Priority, SubTask, Task, TaskDraft, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TaskFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  defaultStatus?: TaskStatus;
  existingCategories: string[];
  onSubmit: (draft: TaskDraft) => void;
}

interface FormState {
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  category: string;
  estimatedMinutes: string;
  status: TaskStatus;
  subtasks: SubTask[];
}

function emptyState(status: TaskStatus): FormState {
  return {
    title: "",
    description: "",
    dueDate: "",
    priority: "medium",
    category: "",
    estimatedMinutes: "",
    status,
    subtasks: [],
  };
}

function fromTask(task: Task): FormState {
  return {
    title: task.title,
    description: task.description,
    dueDate: toDatetimeLocal(task.dueDate),
    priority: task.priority,
    category: task.category,
    estimatedMinutes:
      task.estimatedMinutes != null ? String(task.estimatedMinutes) : "",
    status: task.status,
    subtasks: task.subtasks.map((s) => ({ ...s })),
  };
}

function TaskFormFields({
  task,
  defaultStatus,
  existingCategories,
  onCancel,
  onSubmit,
}: {
  task?: Task | null;
  defaultStatus: TaskStatus;
  existingCategories: string[];
  onCancel: () => void;
  onSubmit: (draft: TaskDraft) => void;
}) {
  const [form, setForm] = useState<FormState>(() =>
    task ? fromTask(task) : emptyState(defaultStatus)
  );
  const [submitted, setSubmitted] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateSubtask = (id: string, patch: Partial<SubTask>) =>
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));

  const removeSubtask = (id: string) =>
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((s) => s.id !== id),
    }));

  const addSubtask = () =>
    setForm((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { id: uid(), title: "", done: false }],
    }));

  const titleError = submitted && form.title.trim() === "";

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (form.title.trim() === "") return;

    const minutes = parseInt(form.estimatedMinutes, 10);
    onSubmit({
      title: form.title,
      description: form.description,
      dueDate: fromDatetimeLocal(form.dueDate),
      priority: form.priority,
      category: form.category,
      estimatedMinutes: Number.isFinite(minutes) && minutes > 0 ? minutes : null,
      status: form.status,
      subtasks: form.subtasks
        .map((s) => ({ ...s, title: s.title.trim() }))
        .filter((s) => s.title !== ""),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="task-title">
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="task-title"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="What needs to be done?"
          autoFocus
          aria-invalid={titleError}
          maxLength={200}
        />
        {titleError && (
          <p className="text-xs text-destructive">Title is required.</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="task-description">Description (Markdown)</Label>
        <Textarea
          id="task-description"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder={"**Bold**, *italic*, `code`, - lists and more..."}
          rows={4}
        />
        <p className="text-xs text-muted-foreground">
          Supports multi-line text and basic Markdown.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="task-due">Due Date &amp; Time</Label>
          <Input
            id="task-due"
            type="datetime-local"
            value={form.dueDate}
            onChange={(e) => update("dueDate", e.target.value)}
            className="[&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select
            value={form.priority}
            onValueChange={(v) => update("priority", v as Priority)}
          >
            <SelectTrigger id="task-priority" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["high", "medium", "low"] as Priority[]).map((p) => (
                <SelectItem key={p} value={p}>
                  <span className="flex items-center gap-2">
                    <span
                      className={cn("size-2 rounded-full", PRIORITY_META[p].dot)}
                    />
                    {PRIORITY_META[p].label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="task-status">Status</Label>
          <Select
            value={form.status}
            onValueChange={(v) => update("status", v as TaskStatus)}
          >
            <SelectTrigger id="task-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["todo", "in-progress", "completed"] as TaskStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  <span className="flex items-center gap-2">
                    <span
                      className={cn("size-2 rounded-full", STATUS_META[s].dot)}
                    />
                    {STATUS_META[s].label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="task-estimate">Estimate (minutes)</Label>
          <Input
            id="task-estimate"
            type="number"
            min={0}
            step={5}
            value={form.estimatedMinutes}
            onChange={(e) => update("estimatedMinutes", e.target.value)}
            placeholder="e.g. 45"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="task-category">Category / Tag</Label>
        <Input
          id="task-category"
          list="task-category-suggestions"
          value={form.category}
          onChange={(e) => update("category", e.target.value)}
          placeholder="e.g. Work"
        />
        <datalist id="task-category-suggestions">
          {existingCategories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="flex flex-wrap gap-1.5">
          {existingCategories.slice(0, 8).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => update("category", c)}
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-xs transition-colors",
                form.category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label>Subtasks</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addSubtask}
          >
            <PlusIcon data-icon="inline-start" />
            Add subtask
          </Button>
        </div>
        {form.subtasks.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No subtasks yet. Break the task into smaller steps.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {form.subtasks.map((sub, index) => (
              <div key={sub.id} className="flex items-center gap-2">
                <Checkbox
                  checked={sub.done}
                  onCheckedChange={(checked) =>
                    updateSubtask(sub.id, { done: checked === true })
                  }
                  aria-label="Mark subtask done"
                />
                <Input
                  value={sub.title}
                  onChange={(e) => updateSubtask(sub.id, { title: e.target.value })}
                  placeholder={`Subtask ${index + 1}`}
                  autoFocus={
                    sub.title === "" && index === form.subtasks.length - 1
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeSubtask(sub.id)}
                  aria-label="Remove subtask"
                >
                  <Trash2Icon />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={form.title.trim() === ""}>
          {task ? "Save Changes" : "Add Task"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TaskFormModal({
  open,
  onOpenChange,
  task,
  defaultStatus = "todo",
  existingCategories,
  onSubmit,
}: TaskFormModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "New Task"}</DialogTitle>
          <DialogDescription>
            {task
              ? "Update the details below and save your changes."
              : "Add a new task to your list. Fields marked * are required."}
          </DialogDescription>
        </DialogHeader>
        <TaskFormFields
          key={task?.id ?? "new"}
          task={task}
          defaultStatus={defaultStatus}
          existingCategories={existingCategories}
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
