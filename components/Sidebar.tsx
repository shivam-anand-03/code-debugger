"use client";

import React, { useState } from "react";
import { DebugFile, Breakpoint } from "@/lib/types";
import {
  FileIcon,
  PlusIcon,
  SearchIcon,
  BreakpointIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "./Icons";

interface SidebarProps {
  files: DebugFile[];
  activeFileId: string;
  onFileSelect: (fileId: string) => void;
  onNewFile: () => void;
  breakpoints: Breakpoint[];
  onRemoveBreakpoint: (fileId: string, line: number) => void;
}

export default function Sidebar({
  files,
  activeFileId,
  onFileSelect,
  onNewFile,
  breakpoints,
  onRemoveBreakpoint,
}: SidebarProps) {
  const [search, setSearch] = useState("");
  const [filesExpanded, setFilesExpanded] = useState(true);
  const [breakpointsExpanded, setBreakpointsExpanded] = useState(true);

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="w-64 bg-[var(--color-bg-secondary)] border-r border-[var(--color-border-default)] flex flex-col flex-shrink-0 overflow-hidden">
      {/* Search */}
      <div className="p-2">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] focus-within:border-[var(--color-border-focus)] transition-colors">
          <SearchIcon className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none"
          />
        </div>
      </div>

      {/* Files section */}
      <div className="flex-1 overflow-y-auto">
        <button
          onClick={() => setFilesExpanded(!filesExpanded)}
          className="flex items-center gap-1 w-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
        >
          {filesExpanded ? (
            <ChevronDownIcon className="w-3 h-3" />
          ) : (
            <ChevronRightIcon className="w-3 h-3" />
          )}
          Explorer
          <span className="ml-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNewFile();
              }}
              className="p-0.5 rounded hover:bg-[var(--color-bg-hover)] transition-colors"
              title="New file"
            >
              <PlusIcon className="w-3 h-3" />
            </button>
          </span>
        </button>

        {filesExpanded && (
          <div className="animate-fadeIn">
            {filteredFiles.map((file) => {
              const isActive = file.id === activeFileId;
              const fileBreakpoints = breakpoints.filter(
                (b) => b.fileId === file.id
              ).length;

              return (
                <button
                  key={file.id}
                  onClick={() => onFileSelect(file.id)}
                  className={`flex items-center gap-2 w-full px-4 py-1.5 text-sm transition-all ${
                    isActive
                      ? "bg-[var(--color-accent-primary)]/10 text-[var(--color-text-accent)] border-l-2 border-[var(--color-accent-primary)]"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] border-l-2 border-transparent"
                  }`}
                >
                  <span className="text-xs">{file.icon}</span>
                  <span className="truncate font-mono text-xs">
                    {file.name}
                  </span>
                  {fileBreakpoints > 0 && (
                    <span className="ml-auto flex items-center gap-0.5 text-[10px] text-[var(--color-accent-error)]">
                      <BreakpointIcon className="w-2.5 h-2.5" />
                      {fileBreakpoints}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Breakpoints section */}
        <div className="mt-4">
          <button
            onClick={() => setBreakpointsExpanded(!breakpointsExpanded)}
            className="flex items-center gap-1 w-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
          >
            {breakpointsExpanded ? (
              <ChevronDownIcon className="w-3 h-3" />
            ) : (
              <ChevronRightIcon className="w-3 h-3" />
            )}
            Breakpoints
            <span className="ml-auto text-[var(--color-accent-error)] font-mono">
              {breakpoints.length}
            </span>
          </button>

          {breakpointsExpanded && breakpoints.length > 0 && (
            <div className="animate-fadeIn">
              {breakpoints.map((bp) => {
                const file = files.find((f) => f.id === bp.fileId);
                return (
                  <div
                    key={`${bp.fileId}-${bp.line}`}
                    className="flex items-center gap-2 px-4 py-1 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] transition-colors group"
                  >
                    <BreakpointIcon className="w-3 h-3 text-[var(--color-accent-error)]" />
                    <span className="font-mono truncate">
                      {file?.name}:{bp.line}
                    </span>
                    <button
                      onClick={() => onRemoveBreakpoint(bp.fileId, bp.line)}
                      className="ml-auto opacity-0 group-hover:opacity-100 text-[var(--color-text-muted)] hover:text-[var(--color-accent-error)] transition-all text-[10px]"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {breakpointsExpanded && breakpoints.length === 0 && (
            <p className="px-4 py-2 text-[10px] text-[var(--color-text-muted)] italic">
              Click on the editor gutter to add breakpoints
            </p>
          )}
        </div>
      </div>

      {/* Bottom info */}
      <div className="p-3 border-t border-[var(--color-border-default)]">
        <div className="flex items-center gap-2 text-[10px] text-[var(--color-text-muted)]">
          <FileIcon className="w-3 h-3" />
          <span>{files.length} files</span>
          <span className="ml-auto">JavaScript</span>
        </div>
      </div>
    </aside>
  );
}
