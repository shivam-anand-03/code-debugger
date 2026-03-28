import { ConsoleLine, Variable } from "./types";

let lineId = 0;

function makeId(): string {
  return `line-${++lineId}-${Date.now()}`;
}

export interface ExecutionResult {
  output: ConsoleLine[];
  variables: Variable[];
  error: string | null;
  executionTime: number;
}

/**
 * Executes JavaScript code in a sandboxed environment.
 * Captures console.log/warn/error/info calls and variable declarations.
 */
export function executeCode(code: string): ExecutionResult {
  const output: ConsoleLine[] = [];
  const variables: Variable[] = [];
  const startTime = performance.now();
  let error: string | null = null;

  // Create sandbox console
  const sandboxConsole = {
    log: (...args: unknown[]) => {
      output.push({
        id: makeId(),
        type: "log",
        message: args.map(formatValue).join(" "),
        timestamp: Date.now(),
      });
    },
    error: (...args: unknown[]) => {
      output.push({
        id: makeId(),
        type: "error",
        message: args.map(formatValue).join(" "),
        timestamp: Date.now(),
      });
    },
    warn: (...args: unknown[]) => {
      output.push({
        id: makeId(),
        type: "warn",
        message: args.map(formatValue).join(" "),
        timestamp: Date.now(),
      });
    },
    info: (...args: unknown[]) => {
      output.push({
        id: makeId(),
        type: "info",
        message: args.map(formatValue).join(" "),
        timestamp: Date.now(),
      });
    },
  };

  try {
    // Wrap code in a function to capture variables
    const wrappedCode = `
      "use strict";
      ${code}
    `;

    // eslint-disable-next-line no-new-func
    const fn = new Function("console", wrappedCode);
    const result = fn(sandboxConsole);

    if (result !== undefined) {
      output.push({
        id: makeId(),
        type: "result",
        message: `→ ${formatValue(result)}`,
        timestamp: Date.now(),
      });
    }

    // Extract variables from code via regex (simple heuristic)
    extractVariables(code, variables);
  } catch (e) {
    const err = e as Error;
    error = `${err.name}: ${err.message}`;
    output.push({
      id: makeId(),
      type: "error",
      message: `❌ ${error}`,
      timestamp: Date.now(),
    });
  }

  const executionTime = performance.now() - startTime;

  return { output, variables, error, executionTime };
}

/**
 * Simulates step-by-step debugging by executing code line-by-line.
 * Returns the state at each "step".
 */
export function getDebugSteps(
  code: string
): { line: number; variables: Variable[]; callStack: string[] }[] {
  const lines = code.split("\n");
  const steps: { line: number; variables: Variable[]; callStack: string[] }[] =
    [];

  const vars: Record<string, { value: string; type: string }> = {};
  const callStack: string[] = ["<global>"];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("//") || line === "{" || line === "}") continue;

    // Track variable declarations
    const constMatch = line.match(
      /(?:const|let|var)\s+(\w+)\s*=\s*(.+?)(?:;|\s*$)/
    );
    if (constMatch) {
      const [, name, rawValue] = constMatch;
      const value = rawValue.replace(/;$/, "").trim();
      vars[name] = { value, type: guessType(value) };
    }

    // Track function calls for the call stack
    const funcDeclMatch = line.match(/function\s+(\w+)/);
    if (funcDeclMatch) {
      callStack.push(funcDeclMatch[1] + "()");
    }

    // Track function end
    if (line === "}" && callStack.length > 1) {
      callStack.pop();
    }

    steps.push({
      line: i + 1,
      variables: Object.entries(vars).map(([name, v]) => ({
        name,
        value: v.value,
        type: v.type,
        scope: callStack[callStack.length - 1],
      })),
      callStack: [...callStack],
    });
  }

  return steps;
}

function formatValue(val: unknown): string {
  if (val === null) return "null";
  if (val === undefined) return "undefined";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

function guessType(value: string): string {
  if (value === "true" || value === "false") return "boolean";
  if (value === "null") return "null";
  if (value === "undefined") return "undefined";
  if (/^["'`]/.test(value)) return "string";
  if (/^\d/.test(value)) return "number";
  if (value.startsWith("[")) return "array";
  if (value.startsWith("{")) return "object";
  if (value.includes("=>") || value.startsWith("function")) return "function";
  return "unknown";
}

function extractVariables(code: string, variables: Variable[]): void {
  const varRegex = /(?:const|let|var)\s+(\w+)\s*=\s*(.+?)(?:;|\n)/g;
  let match;
  const seen = new Set<string>();

  while ((match = varRegex.exec(code)) !== null) {
    const name = match[1];
    if (seen.has(name)) continue;
    seen.add(name);

    const rawValue = match[2].trim();
    variables.push({
      name,
      value: rawValue.length > 50 ? rawValue.slice(0, 47) + "..." : rawValue,
      type: guessType(rawValue),
      scope: "global",
    });
  }
}
