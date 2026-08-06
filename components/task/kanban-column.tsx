"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownIcon } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

import { TaskCard } from "@/components/task/task-card";
import { Badge } from "@/components/ui/badge";
import { STATUS_META } from "@/lib/constants";
import type { Task, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  draggingTaskId: string | null;
  onCardDragStart: (id: string) => void;
  onCardDragEnd: () => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onToggleComplete: (id: string) => void;
  onToggleSubtask: (taskId: string, subId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function KanbanColumn({
  status,
  tasks,
  draggingTaskId,
  onCardDragStart,
  onCardDragEnd,
  onStatusChange,
  onToggleComplete,
  onToggleSubtask,
  onEdit,
  onDelete,
}: KanbanColumnProps) {
  const [isOver, setIsOver] = useState(false);
  const enterCount = useRef(0);
  const meta = STATUS_META[status];

  function handleDragEnter(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    enterCount.current += 1;
    setIsOver(true);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsOver(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    enterCount.current -= 1;
    if (enterCount.current <= 0) {
      enterCount.current = 0;
      setIsOver(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    enterCount.current = 0;
    setIsOver(false);
    const id = e.dataTransfer.getData("text/plain") || draggingTaskId;
    if (id) onStatusChange(id, status);
  }

  return (
    <section className="flex flex-col gap-2">
      <header className="flex items-center gap-2 px-1">
        <span className={cn("size-2 rounded-full", meta.dot)} />
        <h2 className="text-sm font-semibold">{meta.label}</h2>
        <Badge variant="outline" className="ml-auto tabular-nums">
          {tasks.length}
        </Badge>
      </header>

      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex max-h-[55vh] flex-col gap-2 overflow-y-auto rounded-xl border border-dashed p-2 transition-colors lg:max-h-[calc(100vh-21rem)]",
          isOver
            ? "border-primary/60 bg-primary/5"
            : "border-border bg-muted/20"
        )}
      >
        <AnimatePresence initial={false}>
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: draggingTaskId === task.id ? 0.4 : 1,
                y: 0,
              }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
            >
              <TaskCard
                task={task}
                layout="board"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", task.id);
                  e.dataTransfer.effectAllowed = "move";
                  onCardDragStart(task.id);
                }}
                onDragEnd={() => {
                  enterCount.current = 0;
                  setIsOver(false);
                  onCardDragEnd();
                }}
                onStatusChange={onStatusChange}
                onToggleComplete={onToggleComplete}
                onToggleSubtask={onToggleSubtask}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-1 rounded-lg py-8 text-center text-xs text-muted-foreground">
            <ArrowDownIcon className="size-4" />
            <span>Drop tasks here</span>
          </div>
        )}
      </div>
    </section>
  );
}
