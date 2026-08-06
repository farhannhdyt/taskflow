"use client";

import { ClipboardListIcon, SearchXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  variant?: "empty" | "no-results";
  onCreateTask?: () => void;
}

export function EmptyState({ variant = "empty", onCreateTask }: EmptyStateProps) {
  const isNoResults = variant === "no-results";

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {isNoResults ? (
          <SearchXIcon className="size-6" />
        ) : (
          <ClipboardListIcon className="size-6" />
        )}
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">
          {isNoResults ? "No tasks match your filters" : "Your list is empty"}
        </h3>
        <p className="max-w-xs text-sm text-muted-foreground">
          {isNoResults
            ? "Try adjusting the search or clearing the active filters."
            : "Add your first task and start getting things done."}
        </p>
      </div>
      {!isNoResults && onCreateTask && (
        <Button onClick={onCreateTask}>Add your first task</Button>
      )}
      {isNoResults && onCreateTask && (
        <Button variant="outline" onClick={onCreateTask}>
          New task anyway
        </Button>
      )}
    </div>
  );
}
