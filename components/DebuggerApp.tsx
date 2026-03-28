"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  DebugFile,
  ConsoleLine,
  Variable,
  Breakpoint,
  DebugState,
  SAMPLE_FILES,
} from "@/lib/types";
import { executeCode, getDebugSteps } from "@/lib/executor";
import Header from "./Header";
import Sidebar from "./Sidebar";
import CodeEditor from "./CodeEditor";
import ConsolePanel from "./ConsolePanel";
import DebugPanel from "./DebugPanel";

export default function DebuggerApp() {
  // ─── State ────────────────────────────────────────
  const [files, setFiles] = useState<DebugFile[]>(SAMPLE_FILES);
  const [activeFileId, setActiveFileId] = useState<string>("main");
  const [openTabs, setOpenTabs] = useState<string[]>(["main"]);
  const [consoleOutput, setConsoleOutput] = useState<ConsoleLine[]>([]);
  const [variables, setVariables] = useState<Variable[]>([]);
  const [breakpoints, setBreakpoints] = useState<Breakpoint[]>([]);
  const [debugState, setDebugState] = useState<DebugState>("idle");
  const [currentLine, setCurrentLine] = useState<number | null>(null);
  const [callStack, setCallStack] = useState<string[]>([]);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(280);
  const [rightPanelWidth, setRightPanelWidth] = useState(320);
  const debugStepsRef = useRef<
    { line: number; variables: Variable[]; callStack: string[] }[]
  >([]);
  const debugStepIndexRef = useRef<number>(0);
  const debugIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeFile = files.find((f) => f.id === activeFileId)!;

  // ─── File handling ────────────────────────────────
  const handleFileSelect = useCallback(
    (fileId: string) => {
      setActiveFileId(fileId);
      if (!openTabs.includes(fileId)) {
        setOpenTabs((prev) => [...prev, fileId]);
      }
    },
    [openTabs]
  );

  const handleCloseTab = useCallback(
    (fileId: string) => {
      const newTabs = openTabs.filter((t) => t !== fileId);
      if (newTabs.length === 0) return;
      setOpenTabs(newTabs);
      if (activeFileId === fileId) {
        setActiveFileId(newTabs[newTabs.length - 1]);
      }
    },
    [openTabs, activeFileId]
  );

  const handleCodeChange = useCallback(
    (value: string) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === activeFileId ? { ...f, content: value } : f))
      );
    },
    [activeFileId]
  );

  const handleNewFile = useCallback(() => {
    const id = `file-${Date.now()}`;
    const newFile: DebugFile = {
      id,
      name: `untitled-${files.length + 1}.js`,
      language: "javascript",
      icon: "📄",
      content: "// Start coding here...\n",
    };
    setFiles((prev) => [...prev, newFile]);
    setOpenTabs((prev) => [...prev, id]);
    setActiveFileId(id);
  }, [files.length]);

  // ─── Breakpoints ──────────────────────────────────
  const handleToggleBreakpoint = useCallback(
    (line: number) => {
      setBreakpoints((prev) => {
        const exists = prev.find(
          (b) => b.fileId === activeFileId && b.line === line
        );
        if (exists) {
          return prev.filter(
            (b) => !(b.fileId === activeFileId && b.line === line)
          );
        }
        return [...prev, { fileId: activeFileId, line }];
      });
    },
    [activeFileId]
  );

  // ─── Run code ─────────────────────────────────────
  const handleRun = useCallback(() => {
    setDebugState("running");
    setCurrentLine(null);
    setCallStack([]);

    // Add system message
    const startMsg: ConsoleLine = {
      id: `sys-${Date.now()}`,
      type: "system",
      message: `▶ Running ${activeFile.name}...`,
      timestamp: Date.now(),
    };
    setConsoleOutput((prev) => [...prev, startMsg]);

    // Execute with a small delay for visual feedback
    setTimeout(() => {
      const result = executeCode(activeFile.content);
      setConsoleOutput((prev) => [...prev, ...result.output]);
      setVariables(result.variables);
      setExecutionTime(result.executionTime);

      if (result.error) {
        setDebugState("error");
      } else {
        setDebugState("success");
        const endMsg: ConsoleLine = {
          id: `sys-end-${Date.now()}`,
          type: "system",
          message: `✅ Finished in ${result.executionTime.toFixed(1)}ms`,
          timestamp: Date.now(),
        };
        setConsoleOutput((prev) => [...prev, endMsg]);
      }
    }, 300);
  }, [activeFile]);

  // ─── Debug (step through) ────────────────────────
  const handleDebug = useCallback(() => {
    const steps = getDebugSteps(activeFile.content);
    if (steps.length === 0) return;

    debugStepsRef.current = steps;
    debugStepIndexRef.current = 0;
    setDebugState("paused");
    setCurrentLine(steps[0].line);
    setVariables(steps[0].variables);
    setCallStack(steps[0].callStack);

    const startMsg: ConsoleLine = {
      id: `sys-dbg-${Date.now()}`,
      type: "system",
      message: `🔍 Debug session started — ${steps.length} steps`,
      timestamp: Date.now(),
    };
    setConsoleOutput((prev) => [...prev, startMsg]);
  }, [activeFile]);

  const handleStepOver = useCallback(() => {
    const steps = debugStepsRef.current;
    const nextIdx = debugStepIndexRef.current + 1;

    if (nextIdx >= steps.length) {
      // Execution done — run the actual code
      handleRun();
      return;
    }

    debugStepIndexRef.current = nextIdx;
    setCurrentLine(steps[nextIdx].line);
    setVariables(steps[nextIdx].variables);
    setCallStack(steps[nextIdx].callStack);
  }, [handleRun]);

  const handleContinue = useCallback(() => {
    const steps = debugStepsRef.current;
    const fileBreakpoints = breakpoints
      .filter((b) => b.fileId === activeFileId)
      .map((b) => b.line);

    // Find next breakpoint
    for (
      let i = debugStepIndexRef.current + 1;
      i < steps.length;
      i++
    ) {
      if (fileBreakpoints.includes(steps[i].line)) {
        debugStepIndexRef.current = i;
        setCurrentLine(steps[i].line);
        setVariables(steps[i].variables);
        setCallStack(steps[i].callStack);
        return;
      }
    }

    // No more breakpoints, run to end
    handleRun();
  }, [breakpoints, activeFileId, handleRun]);

  const handleStop = useCallback(() => {
    if (debugIntervalRef.current) {
      clearInterval(debugIntervalRef.current);
      debugIntervalRef.current = null;
    }
    setDebugState("idle");
    setCurrentLine(null);
    setVariables([]);
    setCallStack([]);

    const stopMsg: ConsoleLine = {
      id: `sys-stop-${Date.now()}`,
      type: "system",
      message: "⏹ Execution stopped",
      timestamp: Date.now(),
    };
    setConsoleOutput((prev) => [...prev, stopMsg]);
  }, []);

  const handleClearConsole = useCallback(() => {
    setConsoleOutput([]);
  }, []);

  // ─── Keyboard shortcuts ──────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // F5 = Run
      if (e.key === "F5" && !e.shiftKey) {
        e.preventDefault();
        handleRun();
      }
      // Shift+F5 = Stop
      if (e.key === "F5" && e.shiftKey) {
        e.preventDefault();
        handleStop();
      }
      // F9 = Debug
      if (e.key === "F9") {
        e.preventDefault();
        handleDebug();
      }
      // F10 = Step Over
      if (e.key === "F10") {
        e.preventDefault();
        if (debugState === "paused") handleStepOver();
      }
      // Ctrl+L = Clear console
      if (e.key === "l" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleClearConsole();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleRun, handleStop, handleDebug, handleStepOver, handleClearConsole, debugState]);

  // ─── Resize bottom panel ─────────────────────────
  const handleBottomResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const startY = e.clientY;
      const startHeight = bottomPanelHeight;

      const onMove = (ev: MouseEvent) => {
        const delta = startY - ev.clientY;
        setBottomPanelHeight(Math.max(120, Math.min(600, startHeight + delta)));
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [bottomPanelHeight]
  );

  // ─── Resize right panel ──────────────────────────
  const handleRightResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = rightPanelWidth;

      const onMove = (ev: MouseEvent) => {
        const delta = startX - ev.clientX;
        setRightPanelWidth(Math.max(200, Math.min(600, startWidth + delta)));
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [rightPanelWidth]
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--color-bg-primary)]">
      {/* Header */}
      <Header
        debugState={debugState}
        executionTime={executionTime}
        onRun={handleRun}
        onDebug={handleDebug}
        onStop={handleStop}
        onStepOver={handleStepOver}
        onContinue={handleContinue}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activeFileName={activeFile.name}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <Sidebar
            files={files}
            activeFileId={activeFileId}
            onFileSelect={handleFileSelect}
            onNewFile={handleNewFile}
            breakpoints={breakpoints}
            onRemoveBreakpoint={(fileId, line) =>
              setBreakpoints((prev) =>
                prev.filter((b) => !(b.fileId === fileId && b.line === line))
              )
            }
          />
        )}

        {/* Editor + Bottom panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor area with right panel */}
          <div className="flex-1 flex overflow-hidden">
            {/* Code Editor */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Tabs */}
              <div className="flex items-center bg-[var(--color-bg-primary)] border-b border-[var(--color-border-default)] overflow-x-auto">
                {openTabs.map((tabId) => {
                  const file = files.find((f) => f.id === tabId);
                  if (!file) return null;
                  const isActive = tabId === activeFileId;
                  return (
                    <button
                      key={tabId}
                      onClick={() => handleFileSelect(tabId)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                        isActive ? "tab-active" : "tab-inactive"
                      }`}
                    >
                      <span className="text-xs">{file.icon}</span>
                      {file.name}
                      {openTabs.length > 1 && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCloseTab(tabId);
                          }}
                          className="ml-1 opacity-50 hover:opacity-100 hover:text-[var(--color-accent-error)] transition-opacity text-xs"
                        >
                          ✕
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Monaco Editor */}
              <CodeEditor
                file={activeFile}
                onChange={handleCodeChange}
                currentLine={currentLine}
                breakpoints={breakpoints.filter(
                  (b) => b.fileId === activeFileId
                )}
                onToggleBreakpoint={handleToggleBreakpoint}
              />
            </div>

            {/* Right resize handle */}
            <div
              className="resize-handle w-1 cursor-col-resize bg-[var(--color-border-default)] hover:bg-[var(--color-accent-primary)] transition-colors flex-shrink-0"
              onMouseDown={handleRightResize}
            />

            {/* Debug panel */}
            <div
              className="bg-[var(--color-bg-secondary)] flex-shrink-0 overflow-hidden"
              style={{ width: rightPanelWidth }}
            >
              <DebugPanel
                variables={variables}
                callStack={callStack}
                breakpoints={breakpoints}
                debugState={debugState}
                files={files}
                onRemoveBreakpoint={(fileId, line) =>
                  setBreakpoints((prev) =>
                    prev.filter(
                      (b) => !(b.fileId === fileId && b.line === line)
                    )
                  )
                }
              />
            </div>
          </div>

          {/* Bottom resize handle */}
          <div
            className="resize-handle h-1 cursor-row-resize bg-[var(--color-border-default)] hover:bg-[var(--color-accent-primary)] transition-colors flex-shrink-0"
            onMouseDown={handleBottomResize}
          />

          {/* Console panel */}
          <div className="flex-shrink-0" style={{ height: bottomPanelHeight }}>
            <ConsolePanel
              output={consoleOutput}
              onClear={handleClearConsole}
              debugState={debugState}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
