"use client";

import { DownloadIcon, PlusIcon, SquareCheckIcon, UploadIcon } from "lucide-react";
import { useRef } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

interface HeaderProps {
  onNewTask: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function Header({ onNewTask, onExport, onImport }: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <SquareCheckIcon className="size-5" />
          </span>
          <div className="leading-tight">
            <h1 className="text-base font-bold tracking-tight">{APP_NAME}</h1>
            <p className="hidden text-xs text-muted-foreground sm:block">
              {APP_TAGLINE}
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Import tasks"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImport(file);
              e.target.value = "";
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="hidden sm:inline-flex"
          >
            <UploadIcon data-icon="inline-start" />
            Import
          </Button>
          <Button variant="ghost" size="sm" onClick={onExport} className="hidden sm:inline-flex">
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="sm:hidden"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Import tasks"
          >
            <UploadIcon />
          </Button>
          <Button variant="outline" size="icon" className="sm:hidden" onClick={onExport} aria-label="Export tasks">
            <DownloadIcon />
          </Button>
          <ThemeToggle />
          <Button onClick={onNewTask} className="ml-1">
            <PlusIcon data-icon="inline-start" />
            <span className="hidden sm:inline">New Task</span>
            <span className="sm:hidden">Task</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
