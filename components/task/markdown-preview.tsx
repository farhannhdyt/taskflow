"use client";

import { useMemo } from "react";

import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

interface MarkdownPreviewProps {
  content: string;
  className?: string;
}

export function MarkdownPreview({ content, className }: MarkdownPreviewProps) {
  const rendered = useMemo(() => renderMarkdown(content), [content]);

  if (!content.trim()) return null;

  return (
    <div
      className={cn(
        "space-y-0.5 text-sm leading-relaxed text-muted-foreground",
        className
      )}
    >
      {rendered}
    </div>
  );
}
