"use client";

import { useState } from "react";

import { KanbanColumn } from "@/components/task/kanban-column";
import { STATUS_ORDER } from "@/lib/constants";
import type { Task, TaskStatus } from "@/lib/types";

interface KanbanViewProps {
  tasks: Task[];
  onStatusChange: (id: string, status: TaskStatus) => void;
  onToggleComplete: (id: string) => void;
  onToggleSubtask: (taskId: string, subId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function KanbanView({
  tasks,
  onStatusChange,
  onToggleComplete,
  onToggleSubtask,
  onEdit,
  onDelete,
}: KanbanViewProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  const byStatus = (status: TaskStatus) =>
    tasks.filter((task) => task.status === status);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {STATUS_ORDER.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={byStatus(status)}
          draggingTaskId={draggingTaskId}
          onCardDragStart={setDraggingTaskId}
          onCardDragEnd={() => setDraggingTaskId(null)}
          onStatusChange={onStatusChange}
          onToggleComplete={onToggleComplete}
          onToggleSubtask={onToggleSubtask}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
