"use client";

import { AnimatePresence, motion } from "framer-motion";

import { TaskCard } from "@/components/task/task-card";
import type { Task, TaskStatus } from "@/lib/types";

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onToggleSubtask: (taskId: string, subId: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({
  tasks,
  onToggleComplete,
  onToggleSubtask,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskListProps) {
  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {tasks.map((task) => (
          <motion.div
            key={task.id}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 0.96,
              transition: { duration: 0.16, ease: "easeIn" },
            }}
            transition={{
              type: "spring",
              stiffness: 350,
              damping: 28,
              layout: { type: "spring", stiffness: 320, damping: 30 },
            }}
          >
            <TaskCard
              task={task}
              layout="list"
              onToggleComplete={onToggleComplete}
              onToggleSubtask={onToggleSubtask}
              onStatusChange={onStatusChange}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
