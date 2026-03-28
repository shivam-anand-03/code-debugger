"use client";

import React, { useRef, useEffect, useState } from "react";
import { ConsoleLine, DebugState } from "@/lib/types";
import { TerminalIcon, TrashIcon, CopyIcon } from "./Icons";

interface ConsolePanelProps {
  output: ConsoleLine[];
  onClear: () => void;
  debugState: DebugState;
}

export default function ConsolePanel({
  output,
  onClear,
  debugState,
}: ConsolePanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<"all" | "log" | "error" | "warn">(
    "all"
  );
  const [copied, setCopied] = useState(false);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  const filteredOutput =
    filter === "all"
      ? output
      : output.filter((line) => line.type === filter || line.type === "system");

  const typeColors: Record<string, string> = {
    log: "text-[var(--color-text-primary)]",
    error: "text-[var(--color-accent-error)]",
    warn: "text-[var(--color-accent-warning)]",
    info: "text-[var(--color-accent-info)]",
    system: "text-[var(--color-text-muted)] italic",
    result: "text-[var(--color-accent-success)]",
  };

  const typeIcons: Record<string, string> = {
    log: "›",
    error: "✖",
    warn: "⚠",
    info: "ℹ",
    system: "⊡",
    result: "←",
  };

  const handleCopy = () => {
    const text = output.map((l) => l.message).join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const filterButtons = [
    { key: "all" as const, label: "All", count: output.length },
    {
      key: "log" as const,
      label: "Log",
      count: output.filter((l) => l.type === "log").length,
    },
    {
      key: "error" as const,
      label: "Errors",
      count: output.filter((l) => l.type === "error").length,
    },
    {
      key: "warn" as const,
      label: "Warnings",
      count: output.filter((l) => l.type === "warn").length,
    },
  ];

  return (
    <div className="h-full flex flex-col bg-[var(--color-bg-secondary)] overflow-hidden">
      {/* Console header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--color-border-default)] flex-shrink-0">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            Console
          </span>

          {/* Filters */}
          <div className="flex items-center gap-0.5 ml-2">
            {filterButtons.map((btn) => (
              <button
                key={btn.key}
                onClick={() => setFilter(btn.key)}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  filter === btn.key
                    ? "bg-[var(--color-accent-primary)]/15 text-[var(--color-text-accent)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
                }`}
              >
                {btn.label}
                {btn.count > 0 && (
                  <span className="ml-1 opacity-60">{btn.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Copy */}
          <button
            onClick={handleCopy}
            className="p-1 rounded hover:bg-[var(--color-bg-hover)] transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            title="Copy output"
          >
            {copied ? (
              <span className="text-[10px] text-[var(--color-accent-success)]">
                ✓ Copied
              </span>
            ) : (
              <CopyIcon className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Clear */}
          <button
            onClick={onClear}
            className="p-1 rounded hover:bg-[var(--color-bg-hover)] transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            title="Clear console (Ctrl+L)"
          >
            <TrashIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Console output */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto font-mono text-xs p-2 space-y-0.5"
      >
        {filteredOutput.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--color-text-muted)]">
            <div className="text-center space-y-1">
              <TerminalIcon className="w-6 h-6 mx-auto opacity-30" />
              <p className="text-xs">Console output will appear here</p>
              <p className="text-[10px] opacity-60">
                Press F5 to run • F9 to debug
              </p>
            </div>
          </div>
        ) : (
          filteredOutput.map((line) => (
            <div
              key={line.id}
              className={`console-line flex items-start gap-2 px-2 py-1 rounded-sm hover:bg-[var(--color-bg-hover)] transition-colors ${typeColors[line.type]}`}
            >
              <span className="flex-shrink-0 w-3 text-center opacity-60">
                {typeIcons[line.type]}
              </span>
              <pre className="whitespace-pre-wrap break-all flex-1 leading-relaxed">
                {line.message}
              </pre>
              <span className="flex-shrink-0 text-[9px] opacity-30 tabular-nums">
                {new Date(line.timestamp).toLocaleTimeString("en-US", {
                  hour12: false,
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            </div>
          ))
        )}

        {/* Running indicator */}
        {debugState === "running" && (
          <div className="flex items-center gap-2 px-2 py-1 text-[var(--color-accent-info)] animate-pulse-dot">
            <span className="w-3 text-center">⟳</span>
            <span>Executing...</span>
          </div>
        )}
      </div>
    </div>
  );
}
