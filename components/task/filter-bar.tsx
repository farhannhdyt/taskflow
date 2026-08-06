"use client";

import {
  ArrowDownWideNarrowIcon,
  ArrowUpNarrowWideIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRIORITY_ORDER, SORT_LABELS, STATUS_ORDER } from "@/lib/constants";
import { isFilterActive } from "@/lib/filter";
import type { FilterState, Priority, SortKey } from "@/lib/types";

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  categories: string[];
  resultCount: number;
}

export function FilterBar({
  filters,
  onFiltersChange,
  categories,
  resultCount,
}: FilterBarProps) {
  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    onFiltersChange({ ...filters, [key]: value });

  const clearAll = () =>
    onFiltersChange({
      ...filters,
      search: "",
      status: "all",
      priority: "all",
      category: "all",
    });

  const active = isFilterActive(filters);

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-2.5 ring-1 ring-foreground/5">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filters.search}
          onChange={(e) => update("search", e.target.value)}
          placeholder="Search by title, tag or description..."
          className="h-8 pl-8 pr-8"
          aria-label="Search tasks"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => update("search", "")}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Clear search"
          >
            <XIcon className="size-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={filters.status}
          onValueChange={(v) => update("status", v as FilterState["status"])}
        >
          <SelectTrigger className="w-[8.2rem]" size="sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_ORDER.map((s) => (
              <SelectItem key={s} value={s}>
                {s === "todo" ? "To Do" : s === "in-progress" ? "In Progress" : "Completed"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.priority}
          onValueChange={(v) => update("priority", v as Priority)}
        >
          <SelectTrigger className="w-[7.4rem]" size="sm">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {PRIORITY_ORDER.map((p) => (
              <SelectItem key={p} value={p} className="capitalize">
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.category}
          onValueChange={(v) => update("category", v)}
        >
          <SelectTrigger className="max-w-[9rem]" size="sm">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ml-auto flex items-center gap-2">
          {active && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <XIcon data-icon="inline-start" />
              Clear
            </Button>
          )}

          <Select
            value={filters.sortBy}
            onValueChange={(v) => update("sortBy", v as SortKey)}
          >
            <SelectTrigger className="w-[7.8rem]" size="sm">
              <SlidersHorizontalIcon data-icon="inline-start" />
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              {(
                Object.keys(SORT_LABELS) as Array<keyof typeof SORT_LABELS>
              ).map((key) => (
                <SelectItem key={key} value={key}>
                  {SORT_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon-sm"
            onClick={() =>
              update(
                "sortDir",
                filters.sortDir === "asc" ? "desc" : "asc"
              )
            }
            aria-label={`Sort ${filters.sortDir === "asc" ? "descending" : "ascending"}`}
            title={filters.sortDir === "asc" ? "Ascending" : "Descending"}
          >
            {filters.sortDir === "asc" ? (
              <ArrowDownWideNarrowIcon />
            ) : (
              <ArrowUpNarrowWideIcon />
            )}
          </Button>
        </div>
      </div>

      <p className="px-1 text-xs text-muted-foreground">
        {resultCount} task{resultCount === 1 ? "" : "s"} match your filters.
      </p>
    </div>
  );
}
