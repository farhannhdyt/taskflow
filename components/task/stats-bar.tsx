"use client";

import {
  CalendarCheck2Icon,
  CircleCheckIcon,
  FlameIcon,
  ListTodoIcon,
  TrendingUpIcon,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { TaskStats } from "@/hooks/useTasks";
import { cn } from "@/lib/utils";

interface StatsBarProps {
  stats: TaskStats;
}

function StatTile({
  icon,
  label,
  value,
  accent,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent?: string;
  hint?: string;
}) {
  return (
    <Card size="sm" className="gap-1 px-3 py-2.5">
      <CardContent className="flex items-center justify-between gap-2 px-0 py-0">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className={cn("flex size-6 items-center justify-center rounded-md bg-muted", accent)}>
            {icon}
          </span>
          <span className="text-xs font-medium">{label}</span>
        </div>
        <span className="text-lg leading-none font-semibold tabular-nums">
          {value}
        </span>
      </CardContent>
      {hint && (
        <p className="px-0 text-[0.7rem] text-muted-foreground">{hint}</p>
      )}
    </Card>
  );
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <StatTile
        icon={<ListTodoIcon className="size-3.5" />}
        label="Total"
        value={stats.total}
      />
      <StatTile
        icon={<CircleCheckIcon className="size-3.5" />}
        label="Completed"
        value={stats.completed}
        accent="text-emerald-600 dark:text-emerald-400"
        hint={stats.total > 0 ? `${stats.rate}% of all tasks` : "No tasks yet"}
      />
      <StatTile
        icon={<CalendarCheck2Icon className="size-3.5" />}
        label="Done today"
        value={stats.today}
      />
      <StatTile
        icon={<FlameIcon className="size-3.5" />}
        label="Streak"
        value={stats.streak}
        accent="text-orange-500"
        hint={
          stats.streak > 0
            ? `${stats.streak} day${stats.streak === 1 ? "" : "s"} in a row`
            : "Complete a task to start a streak"
        }
      />

      <div className="col-span-2 sm:col-span-4">
        <Card size="sm" className="px-3 py-2.5">
          <CardContent className="flex flex-col gap-1.5 px-0 py-0">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium">
                <TrendingUpIcon className="size-3.5 text-primary" />
                Completion rate
              </span>
              <span className="font-semibold tabular-nums">
                {stats.rate}%
              </span>
            </div>
            <Progress value={stats.rate} className="h-1.5" aria-label="Completion rate" />
            <p className="text-[0.7rem] text-muted-foreground">
              {stats.completed} of {stats.total} tasks completed ·{" "}
              {stats.pending} still pending
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
