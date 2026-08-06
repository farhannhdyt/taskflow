import type { ReactNode } from "react";

type InlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "italic"; text: string }
  | { type: "strike"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: string };

const INLINE_RE =
  /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function tokenizeInline(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const parts = input.split(INLINE_RE);

  for (const part of parts) {
    if (!part) continue;

    if (part.startsWith("**") && part.endsWith("**")) {
      tokens.push({ type: "bold", text: part.slice(2, -2) });
    } else if (part.startsWith("*") && part.endsWith("*")) {
      tokens.push({ type: "italic", text: part.slice(1, -1) });
    } else if (part.startsWith("~~") && part.endsWith("~~")) {
      tokens.push({ type: "strike", text: part.slice(2, -2) });
    } else if (part.startsWith("`") && part.endsWith("`")) {
      tokens.push({ type: "code", text: part.slice(1, -1) });
    } else {
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (linkMatch) {
        tokens.push({ type: "link", text: linkMatch[1], href: linkMatch[2] });
      } else {
        tokens.push({ type: "text", text: part });
      }
    }
  }

  return tokens;
}

function renderInline(input: string, keyPrefix: string): ReactNode {
  const tokens = tokenizeInline(input);
  return tokens.map((token, i) => {
    const key = `${keyPrefix}-${i}`;
    switch (token.type) {
      case "bold":
        return <strong key={key}>{renderInline(token.text, key)}</strong>;
      case "italic":
        return <em key={key}>{renderInline(token.text, key)}</em>;
      case "strike":
        return <s key={key}>{renderInline(token.text, key)}</s>;
      case "code":
        return (
          <code
            key={key}
            className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]"
          >
            {token.text}
          </code>
        );
      case "link":
        return (
          <a
            key={key}
            href={token.href}
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-primary underline underline-offset-2"
          >
            {token.text}
          </a>
        );
      default:
        return <span key={key}>{token.text}</span>;
    }
  });
}

export function renderMarkdown(markdown: string): ReactNode {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  const listStack: Array<{ ordered: boolean; items: ReactNode[] }> = [];
  let codeBuffer: string[] = [];
  let inCode = false;
  let key = 0;

  function flushList(): void {
    while (listStack.length > 0) {
      const list = listStack.pop()!;
      blocks.push(
        list.ordered ? (
          <ol
            key={`${key++}`}
            className="my-1.5 ml-1 list-decimal space-y-0.5 pl-5"
          >
            {list.items}
          </ol>
        ) : (
          <ul
            key={`${key++}`}
            className="my-1.5 ml-1 list-disc space-y-0.5 pl-5"
          >
            {list.items}
          </ul>
        )
      );
    }
  }

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (inCode) {
      if (line.trim().startsWith("```")) {
        inCode = false;
        blocks.push(
          <pre
            key={`${key++}`}
            className="my-2 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed"
          >
            <code>{codeBuffer.join("\n")}</code>
          </pre>
        );
        codeBuffer = [];
      } else {
        codeBuffer.push(line);
      }
      continue;
    }

    if (line.trim().startsWith("```")) {
      flushList();
      inCode = true;
      continue;
    }

    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushList();
      const level = heading[1].length;
      const content = renderInline(heading[2], `h-${key}`);
      if (level === 1) {
        blocks.push(
          <p key={`${key++}`} className="mt-2 text-base font-semibold">
            {content}
          </p>
        );
      } else if (level === 2) {
        blocks.push(
          <p key={`${key++}`} className="mt-1.5 text-sm font-semibold">
            {content}
          </p>
        );
      } else {
        blocks.push(
          <p key={`${key++}`} className="mt-1 text-[0.8rem] font-medium text-muted-foreground">
            {content}
          </p>
        );
      }
      continue;
    }

    if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
      flushList();
      blocks.push(<hr key={`${key++}`} className="my-2 border-border" />);
      continue;
    }

    const quote = trimmed.match(/^>\s?(.*)$/);
    if (quote) {
      flushList();
      blocks.push(
        <blockquote
          key={`${key++}`}
          className="my-1.5 border-l-2 border-border pl-2 text-muted-foreground"
        >
          {renderInline(quote[1], `q-${key}`)}
        </blockquote>
      );
      continue;
    }

    const ulItem = trimmed.match(/^[-*+]\s+(.*)$/);
    if (ulItem) {
      const last = listStack[listStack.length - 1];
      if (!last || last.ordered) {
        if (last?.ordered) listStack.pop();
        listStack.push({ ordered: false, items: [] });
      }
      listStack[listStack.length - 1].items.push(
        <li key={`${key++}`}>{renderInline(ulItem[1], `li-${key}`)}</li>
      );
      continue;
    }

    const olItem = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (olItem) {
      const last = listStack[listStack.length - 1];
      if (!last || !last.ordered) {
        if (last && !last.ordered) listStack.pop();
        listStack.push({ ordered: true, items: [] });
      }
      listStack[listStack.length - 1].items.push(
        <li key={`${key++}`}>{renderInline(olItem[1], `oli-${key}`)}</li>
      );
      continue;
    }

    flushList();
    blocks.push(
      <p key={`${key++}`}>{renderInline(trimmed, `p-${key}`)}</p>
    );
  }

  if (inCode && codeBuffer.length > 0) {
    blocks.push(
      <pre
        key={`${key++}`}
        className="my-2 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed"
      >
        <code>{codeBuffer.join("\n")}</code>
      </pre>
    );
  }

  flushList();

  return blocks;
}
