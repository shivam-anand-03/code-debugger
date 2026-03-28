"use client";

import React, { useRef, useCallback } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { DebugFile, Breakpoint } from "@/lib/types";

interface CodeEditorProps {
  file: DebugFile;
  onChange: (value: string) => void;
  currentLine: number | null;
  breakpoints: Breakpoint[];
  onToggleBreakpoint: (line: number) => void;
}

export default function CodeEditor({
  file,
  onChange,
  currentLine,
  breakpoints,
  onToggleBreakpoint,
}: CodeEditorProps) {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);

  const updateDecorations = useCallback(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const decorations: any[] = [];

    // Breakpoint decorations
    breakpoints.forEach((bp) => {
      decorations.push({
        range: new monaco.Range(bp.line, 1, bp.line, 1),
        options: {
          isWholeLine: true,
          className: "breakpoint-line",
          glyphMarginClassName: "breakpoint-decoration",
        },
      });
    });

    // Current line decoration
    if (currentLine !== null) {
      decorations.push({
        range: new monaco.Range(currentLine, 1, currentLine, 1),
        options: {
          isWholeLine: true,
          className: "current-line-decoration",
        },
      });
    }

    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      decorations
    );
  }, [breakpoints, currentLine]);

  const handleEditorMount: OnMount = useCallback(
    (editor, monaco) => {
      editorRef.current = editor;
      monacoRef.current = monaco;

      // Define custom dark theme
      monaco.editor.defineTheme("codepulse-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "comment", foreground: "6b7280", fontStyle: "italic" },
          { token: "keyword", foreground: "c084fc" },
          { token: "string", foreground: "34d399" },
          { token: "number", foreground: "f59e0b" },
          { token: "type", foreground: "38bdf8" },
          { token: "function", foreground: "818cf8" },
          { token: "variable", foreground: "e2e8f0" },
          { token: "operator", foreground: "94a3b8" },
        ],
        colors: {
          "editor.background": "#111827",
          "editor.foreground": "#e2e8f0",
          "editor.lineHighlightBackground": "#1e293b",
          "editor.selectionBackground": "#6366f140",
          "editor.inactiveSelectionBackground": "#6366f120",
          "editorLineNumber.foreground": "#4b5563",
          "editorLineNumber.activeForeground": "#818cf8",
          "editorCursor.foreground": "#818cf8",
          "editorGutter.background": "#111827",
          "editor.selectionHighlightBackground": "#6366f120",
          "editorBracketMatch.background": "#6366f130",
          "editorBracketMatch.border": "#6366f150",
          "editorIndentGuide.activeBackground1": "#334155",
          "editorIndentGuide.background1": "#1e293b",
          "editorWidget.background": "#1a2235",
          "editorWidget.border": "#1e293b",
          "editorSuggestWidget.background": "#1a2235",
          "editorSuggestWidget.border": "#1e293b",
          "editorSuggestWidget.selectedBackground": "#6366f130",
          "scrollbarSlider.background": "#24314720",
          "scrollbarSlider.hoverBackground": "#24314740",
          "scrollbarSlider.activeBackground": "#24314760",
        },
      });

      monaco.editor.setTheme("codepulse-dark");

      // Enable glyph margin for breakpoints
      editor.updateOptions({
        glyphMargin: true,
        folding: true,
        lineNumbersMinChars: 3,
        smoothScrolling: true,
        cursorSmoothCaretAnimation: "on",
        cursorBlinking: "smooth",
        bracketPairColorization: { enabled: true },
        minimap: {
          enabled: true,
          scale: 1,
          showSlider: "mouseover",
        },
        padding: { top: 12 },
        fontSize: 14,
        fontFamily: "var(--font-geist-mono), 'Fira Code', monospace",
        fontLigatures: true,
        renderLineHighlight: "gutter",
        scrollBeyondLastLine: false,
      });

      // Click on glyph margin to toggle breakpoints
      editor.onMouseDown((e: any) => {
        if (
          e.target.type ===
          monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN
        ) {
          const lineNumber = e.target.position?.lineNumber;
          if (lineNumber) {
            onToggleBreakpoint(lineNumber);
          }
        }
      });

      updateDecorations();
    },
    [onToggleBreakpoint, updateDecorations]
  );

  // Update decorations when breakpoints or currentLine change
  React.useEffect(() => {
    updateDecorations();
  }, [updateDecorations]);

  // Scroll to current line when debugging
  React.useEffect(() => {
    if (currentLine !== null && editorRef.current) {
      editorRef.current.revealLineInCenter(currentLine);
    }
  }, [currentLine]);

  return (
    <div className="flex-1 overflow-hidden">
      <Editor
        height="100%"
        language={file.language}
        value={file.content}
        onChange={(val) => onChange(val ?? "")}
        onMount={handleEditorMount}
        theme="codepulse-dark"
        loading={
          <div className="flex items-center justify-center h-full bg-[var(--color-bg-secondary)]">
            <div className="flex items-center gap-3 text-[var(--color-text-muted)]">
              <div className="w-5 h-5 border-2 border-[var(--color-accent-primary)] border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Loading editor...</span>
            </div>
          </div>
        }
        options={{
          automaticLayout: true,
          wordWrap: "on",
          tabSize: 2,
        }}
      />
    </div>
  );
}
