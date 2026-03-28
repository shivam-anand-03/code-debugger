"use client";

import React from "react";
import { DebugState } from "@/lib/types";
import {
  PlayIcon,
  StopIcon,
  BugIcon,
  StepOverIcon,
  LayoutIcon,
} from "./Icons";

interface HeaderProps {
  debugState: DebugState;
  executionTime: number | null;
  onRun: () => void;
  onDebug: () => void;
  onStop: () => void;
  onStepOver: () => void;
  onContinue: () => void;
  onToggleSidebar: () => void;
  activeFileName: string;
}

export default function Header({
  debugState,
  executionTime,
  onRun,
  onDebug,
  onStop,
  onStepOver,
  onContinue,
  onToggleSidebar,
  activeFileName,
}: HeaderProps) {
  const stateColors: Record<DebugState, string> = {
    idle: "bg-[var(--color-text-muted)]",
    running: "bg-[var(--color-accent-info)] animate-pulse-dot",
    paused: "bg-[var(--color-accent-warning)] animate-pulse-dot",
    error: "bg-[var(--color-accent-error)]",
    success: "bg-[var(--color-accent-success)]",
  };

  const stateLabels: Record<DebugState, string> = {
    idle: "Ready",
    running: "Running",
    paused: "Paused",
    error: "Error",
    success: "Done",
  };

  return (
    <header className="flex items-center justify-between h-12 px-4 bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-default)] flex-shrink-0 z-20">
      {/* Left section */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-md hover:bg-[var(--color-bg-hover)] transition-colors text-[var(--color-text-secondary)]"
          title="Toggle sidebar"
        >
          <LayoutIcon className="w-4 h-4" />
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--color-gradient-start)] to-[var(--color-gradient-end)] flex items-center justify-center shadow-lg">
            <span className="text-white text-sm font-bold">⚡</span>
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/20 to-transparent" />
          </div>
          <span className="text-sm font-semibold bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] bg-clip-text text-transparent">
            CodePulse
          </span>
        </div>

        <div className="w-px h-5 bg-[var(--color-border-default)]" />

        {/* File name */}
        <span className="text-xs text-[var(--color-text-muted)] font-mono">
          {activeFileName}
        </span>
      </div>

      {/* Center — Action buttons */}
      <div className="flex items-center gap-1">
        {/* Run */}
        <button
          onClick={onRun}
          disabled={debugState === "running"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--color-accent-success)]/15 text-[var(--color-accent-success)] hover:bg-[var(--color-accent-success)]/25 transition-all text-xs font-medium disabled:opacity-40 disabled:pointer-events-none"
          title="Run (F5)"
        >
          <PlayIcon className="w-3.5 h-3.5" />
          Run
        </button>

        {/* Debug */}
        <button
          onClick={onDebug}
          disabled={debugState === "running"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--color-accent-warning)]/15 text-[var(--color-accent-warning)] hover:bg-[var(--color-accent-warning)]/25 transition-all text-xs font-medium disabled:opacity-40 disabled:pointer-events-none"
          title="Debug (F9)"
        >
          <BugIcon className="w-3.5 h-3.5" />
          Debug
        </button>

        {/* Step Over (only when paused) */}
        {debugState === "paused" && (
          <button
            onClick={onStepOver}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--color-accent-info)]/15 text-[var(--color-accent-info)] hover:bg-[var(--color-accent-info)]/25 transition-all text-xs font-medium animate-fadeIn"
            title="Step Over (F10)"
          >
            <StepOverIcon className="w-3.5 h-3.5" />
            Step
          </button>
        )}

        {/* Continue (only when paused) */}
        {debugState === "paused" && (
          <button
            onClick={onContinue}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--color-accent-primary)]/15 text-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary)]/25 transition-all text-xs font-medium animate-fadeIn"
            title="Continue (F5)"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            Continue
          </button>
        )}

        {/* Stop */}
        {(debugState === "running" || debugState === "paused") && (
          <button
            onClick={onStop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--color-accent-error)]/15 text-[var(--color-accent-error)] hover:bg-[var(--color-accent-error)]/25 transition-all text-xs font-medium animate-fadeIn"
            title="Stop (Shift+F5)"
          >
            <StopIcon className="w-3.5 h-3.5" />
            Stop
          </button>
        )}
      </div>

      {/* Right — Status */}
      <div className="flex items-center gap-3">
        {executionTime !== null && debugState !== "idle" && (
          <span className="text-[10px] text-[var(--color-text-muted)] font-mono animate-fadeIn">
            {executionTime.toFixed(1)}ms
          </span>
        )}
        <div className="status-badge bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)]">
          <span className={`w-2 h-2 rounded-full ${stateColors[debugState]}`} />
          <span className="text-[var(--color-text-secondary)]">
            {stateLabels[debugState]}
          </span>
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="hidden lg:flex items-center gap-1 text-[10px] text-[var(--color-text-muted)]">
          <kbd className="px-1 py-0.5 rounded bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)]">
            F5
          </kbd>
          <span>run</span>
          <kbd className="px-1 py-0.5 rounded bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] ml-1">
            F9
          </kbd>
          <span>debug</span>
        </div>
      </div>
    </header>
  );
}
