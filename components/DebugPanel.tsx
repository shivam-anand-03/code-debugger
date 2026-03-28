"use client";

import React, { useState } from "react";
import {
  Variable,
  Breakpoint,
  DebugFile,
  DebugState,
} from "@/lib/types";
import {
  VariableIcon,
  StackIcon,
  BreakpointIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "./Icons";

interface DebugPanelProps {
  variables: Variable[];
  callStack: string[];
  breakpoints: Breakpoint[];
  debugState: DebugState;
  files: DebugFile[];
  onRemoveBreakpoint: (fileId: string, line: number) => void;
}

type PanelTab = "variables" | "callstack" | "breakpoints";

export default function DebugPanel({
  variables,
  callStack,
  breakpoints,
  debugState,
  files,
  onRemoveBreakpoint,
}: DebugPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>("variables");
  const [expandedScopes, setExpandedScopes] = useState<Set<string>>(
    new Set(["global", "<global>"])
  );

  const toggleScope = (scope: string) => {
    setExpandedScopes((prev) => {
      const next = new Set(prev);
      if (next.has(scope)) next.delete(scope);
      else next.add(scope);
      return next;
    });
  };

  // Group variables by scope
  const groupedVars = variables.reduce(
    (acc, v) => {
      if (!acc[v.scope]) acc[v.scope] = [];
      acc[v.scope].push(v);
      return acc;
    },
    {} as Record<string, Variable[]>
  );

  const typeColors: Record<string, string> = {
    string: "text-[var(--color-accent-success)]",
    number: "text-[var(--color-accent-warning)]",
    boolean: "text-[var(--color-accent-info)]",
    array: "text-[var(--color-accent-secondary)]",
    object: "text-[var(--color-accent-primary)]",
    function: "text-[var(--color-text-accent)]",
    null: "text-[var(--color-text-muted)]",
    undefined: "text-[var(--color-text-muted)]",
    unknown: "text-[var(--color-text-secondary)]",
  };

  const tabs = [
    {
      id: "variables" as PanelTab,
      label: "Variables",
      icon: <VariableIcon className="w-3.5 h-3.5" />,
      count: variables.length,
    },
    {
      id: "callstack" as PanelTab,
      label: "Call Stack",
      icon: <StackIcon className="w-3.5 h-3.5" />,
      count: callStack.length,
    },
    {
      id: "breakpoints" as PanelTab,
      label: "Breakpoints",
      icon: <BreakpointIcon className="w-3.5 h-3.5 text-[var(--color-accent-error)]" />,
      count: breakpoints.length,
    },
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Tabs */}
      <div className="flex items-center border-b border-[var(--color-border-default)] px-1 flex-shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id ? "tab-active" : "tab-inactive"
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-0.5 px-1.5 py-0 rounded-full bg-[var(--color-bg-hover)] text-[9px] font-mono">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* Variables tab */}
        {activeTab === "variables" && (
          <div className="space-y-1 animate-fadeIn">
            {variables.length === 0 ? (
              <EmptyState
                icon={<VariableIcon className="w-6 h-6" />}
                title="No variables"
                subtitle={
                  debugState === "idle"
                    ? "Run or debug code to inspect variables"
                    : "No variables detected in current scope"
                }
              />
            ) : (
              Object.entries(groupedVars).map(([scope, vars]) => (
                <div key={scope}>
                  <button
                    onClick={() => toggleScope(scope)}
                    className="flex items-center gap-1 w-full px-1 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
                  >
                    {expandedScopes.has(scope) ? (
                      <ChevronDownIcon className="w-3 h-3" />
                    ) : (
                      <ChevronRightIcon className="w-3 h-3" />
                    )}
                    {scope}
                    <span className="ml-auto font-mono text-[9px]">
                      {vars.length}
                    </span>
                  </button>

                  {expandedScopes.has(scope) && (
                    <div className="ml-2 space-y-0.5 animate-fadeIn">
                      {vars.map((v, i) => (
                        <div
                          key={`${v.name}-${i}`}
                          className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-[var(--color-bg-hover)] transition-colors group"
                        >
                          <span className="text-xs font-mono text-[var(--color-text-primary)] font-medium">
                            {v.name}
                          </span>
                          <span className="text-[10px] text-[var(--color-text-muted)]">
                            =
                          </span>
                          <span
                            className={`text-xs font-mono truncate ${typeColors[v.type] || typeColors.unknown}`}
                            title={v.value}
                          >
                            {v.value}
                          </span>
                          <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
                            {v.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Call Stack tab */}
        {activeTab === "callstack" && (
          <div className="space-y-0.5 animate-fadeIn">
            {callStack.length === 0 ? (
              <EmptyState
                icon={<StackIcon className="w-6 h-6" />}
                title="No call stack"
                subtitle="Start debugging to see the call stack"
              />
            ) : (
              callStack.map((frame, i) => (
                <div
                  key={`${frame}-${i}`}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors ${
                    i === callStack.length - 1
                      ? "bg-[var(--color-accent-primary)]/10 border border-[var(--color-accent-primary)]/20"
                      : "hover:bg-[var(--color-bg-hover)]"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center text-[9px] font-bold ${
                      i === callStack.length - 1
                        ? "bg-[var(--color-accent-primary)] text-white"
                        : "bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]"
                    }`}
                  >
                    {i}
                  </span>
                  <span className="text-xs font-mono text-[var(--color-text-primary)]">
                    {frame}
                  </span>
                  {i === callStack.length - 1 && (
                    <span className="ml-auto text-[9px] text-[var(--color-accent-primary)]">
                      current
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Breakpoints tab */}
        {activeTab === "breakpoints" && (
          <div className="space-y-0.5 animate-fadeIn">
            {breakpoints.length === 0 ? (
              <EmptyState
                icon={
                  <BreakpointIcon className="w-6 h-6 text-[var(--color-accent-error)]" />
                }
                title="No breakpoints"
                subtitle="Click the gutter in the editor to set breakpoints"
              />
            ) : (
              breakpoints.map((bp) => {
                const file = files.find((f) => f.id === bp.fileId);
                return (
                  <div
                    key={`${bp.fileId}-${bp.line}`}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--color-bg-hover)] transition-colors group"
                  >
                    <BreakpointIcon className="w-3 h-3 text-[var(--color-accent-error)] flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-mono text-[var(--color-text-primary)] truncate block">
                        {file?.name}
                      </span>
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        Line {bp.line}
                      </span>
                    </div>
                    <button
                      onClick={() => onRemoveBreakpoint(bp.fileId, bp.line)}
                      className="opacity-0 group-hover:opacity-100 text-[var(--color-text-muted)] hover:text-[var(--color-accent-error)] transition-all text-xs px-1"
                    >
                      ✕
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="opacity-20 mb-2">{icon}</div>
      <p className="text-xs text-[var(--color-text-secondary)] font-medium">
        {title}
      </p>
      <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
        {subtitle}
      </p>
    </div>
  );
}
