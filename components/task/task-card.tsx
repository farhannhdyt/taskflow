"use client";

import { CalendarClockIcon, CheckIcon, ChevronDownIcon, Clock3Icon, ListChecksIcon, MoreHorizontalIcon, PencilIcon, TagIcon, Trash2Icon } from "lucide-react";
import { useState, type DragEvent } from "react";

import { MarkdownPreview } from "@/components/task/markdown-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { PRIORITY_META, STATUS_META, STATUS_ORDER } from "@/lib/constants";
import {
  formatDateTime,
  formatMinutes,
  isDueSoon,
  isOverdue,
} from "@/lib/date";
import type { Task, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  layout?: "list" | "board";
  draggable?: boolean;
  onDragStart?: (e: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
  onToggleComplete: (id: string) => void;
  onToggleSubtask: (taskId: string, subId: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function DueBadge({ task }: { task: Task }) {
  if (!task.dueDate || task.status === "completed") return null;
  const overdue = isOverdue(task.dueDate);
  const soon = isDueSoon(task.dueDate, 24 * 60 * 60 * 1000);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.7rem] font-medium",
        overdue
          ? "bg-red-500/10 text-red-600 dark:text-red-400"
          : soon
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            : "text-muted-foreground"
      )}
      title={formatDateTime(task.dueDate)}
    >
      <CalendarClockIcon className="size-3" />
      {formatDateTime(task.dueDate)}
      {overdue && (
        <span className="hidden font-semibold uppercase sm:inline">overdue</span>
      )}
    </span>
  );
}

export function TaskCard({
  task,
  layout = "list",
  draggable = false,
  onDragStart,
  onDragEnd,
  onToggleComplete,
  onToggleSubtask,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const completed = task.status === "completed";
  const [showDetails, setShowDetails] = useState(false);

  const subtaskTotal = task.subtasks.length;
  const subtaskDone = task.subtasks.filter((s) => s.done).length;
  const subtaskPct =
    subtaskTotal > 0 ? Math.round((subtaskDone / subtaskTotal) * 100) : 0;

  return (
    <Card
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "group/card gap-0 ring-foreground/5 transition-shadow hover:shadow-sm",
        layout === "board" && "p-0",
        draggable && "cursor-grab active:cursor-grabbing",
        completed && "opacity-75"
      )}
    >
      <div className="flex items-start gap-3 px-3 pt-3 pb-2">
        <Checkbox
          checked={completed}
          onCheckedChange={() => onToggleComplete(task.id)}
          aria-label={completed ? "Mark as not completed" : "Mark as completed"}
          className="mt-0.5 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-1">
            <h3
              className={cn(
                "text-sm leading-snug font-medium break-words",
                completed && "text-muted-foreground line-through"
              )}
            >
              {task.title}
            </h3>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="-mt-0.5 -mr-1 shrink-0 text-muted-foreground opacity-70 transition-opacity group-hover/card:opacity-100"
                  aria-label="Task actions"
                >
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel className="truncate">
                  {task.title}
                </DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => onEdit(task)}>
                  <PencilIcon data-icon="inline-start" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                  Move to
                </DropdownMenuLabel>
                {STATUS_ORDER.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onSelect={() => onStatusChange(task.id, status)}
                    className="justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          STATUS_META[status].dot
                        )}
                      />
                      {STATUS_META[status].label}
                    </span>
                    {task.status === status && (
                      <CheckIcon className="size-3.5 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => onDelete(task)}
                >
                  <Trash2Icon data-icon="inline-start" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {task.category && (
              <Badge variant="outline" className="gap-1 pr-2 text-[0.7rem]">
                <TagIcon className="size-3 text-muted-foreground" />
                {task.category}
              </Badge>
            )}
            <Badge className={cn("gap-1 text-[0.7rem]", PRIORITY_META[task.priority].badge)}>
              <span
                className={cn("size-1.5 rounded-full", PRIORITY_META[task.priority].dot)}
              />
              {PRIORITY_META[task.priority].label}
            </Badge>
            {task.dueDate && <DueBadge task={task} />}
            {task.estimatedMinutes != null && (
              <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.7rem] text-muted-foreground">
                <Clock3Icon className="size-3" />
                {formatMinutes(task.estimatedMinutes)}
              </span>
            )}
          </div>
        </div>
      </div>

      {task.description && (
        <div className="px-3 pb-1">
          <div className={cn(showDetails ? "" : "line-clamp-2")}>
            <MarkdownPreview content={task.description} />
          </div>
          <Button
            variant="ghost"
            size="xs"
            className="-ml-1 mt-0.5 h-6 px-1.5 text-xs text-muted-foreground"
            onClick={() => setShowDetails((v) => !v)}
          >
            {showDetails ? "Show less" : "Show more"}
            <ChevronDownIcon
              className={cn("size-3 transition-transform", showDetails && "rotate-180")}
            />
          </Button>
        </div>
      )}

      {subtaskTotal > 0 && (
        <div className="px-3 pb-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <ListChecksIcon className="size-3.5" />
              {subtaskDone}/{subtaskTotal}
            </span>
            <Progress value={subtaskPct} className="h-1 flex-1" aria-label="Subtask progress" />
          </div>
          <ul className="mt-1.5 space-y-1">
            {task.subtasks.map((sub) => (
              <li key={sub.id}>
                <label className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 transition-colors hover:bg-muted/60">
                  <Checkbox
                    checked={sub.done}
                    onCheckedChange={() => onToggleSubtask(task.id, sub.id)}
                    aria-label={`Toggle subtask: ${sub.title}`}
                  />
                  <span
                    className={cn(
                      "text-[0.8rem] leading-tight break-words",
                      sub.done && "text-muted-foreground line-through"
                    )}
                  >
                    {sub.title}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
