export interface DebugFile {
  id: string;
  name: string;
  language: string;
  content: string;
  icon: string;
}

export interface ConsoleLine {
  id: string;
  type: "log" | "error" | "warn" | "info" | "system" | "result";
  message: string;
  timestamp: number;
}

export interface Variable {
  name: string;
  value: string;
  type: string;
  scope: string;
}

export interface Breakpoint {
  fileId: string;
  line: number;
}

export type DebugState = "idle" | "running" | "paused" | "error" | "success";

export interface DebugSession {
  state: DebugState;
  currentLine: number | null;
  variables: Variable[];
  callStack: string[];
  breakpoints: Breakpoint[];
}

export const SAMPLE_FILES: DebugFile[] = [
  {
    id: "main",
    name: "main.js",
    language: "javascript",
    icon: "📄",
    content: `// 🚀 Welcome to CodePulse Debugger!
// Try running or debugging this code.

function fibonacci(n) {
  if (n <= 0) return 0;
  if (n === 1) return 1;

  let prev = 0;
  let curr = 1;

  for (let i = 2; i <= n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }

  return curr;
}

function analyzeArray(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const sum = arr.reduce((acc, val) => acc + val, 0);
  const avg = sum / arr.length;
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  return {
    sorted,
    sum,
    average: avg.toFixed(2),
    min,
    max,
    count: arr.length,
  };
}

// Generate Fibonacci sequence
const fibSequence = [];
for (let i = 0; i < 10; i++) {
  fibSequence.push(fibonacci(i));
}
console.log("Fibonacci sequence:", fibSequence);

// Analyze the sequence
const analysis = analyzeArray(fibSequence);
console.log("Analysis:", JSON.stringify(analysis, null, 2));

// Test with more data
const testData = [42, 17, 93, 5, 68, 31, 84, 12, 56, 79];
console.log("\\nTest data:", testData);
console.log("Test analysis:", JSON.stringify(analyzeArray(testData), null, 2));
`,
  },
  {
    id: "utils",
    name: "utils.js",
    language: "javascript",
    icon: "🔧",
    content: `// Utility functions for data processing

function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item));
  }

  const cloned = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
}

function debounce(fn, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Test the utilities
const original = { a: 1, b: { c: [1, 2, 3] } };
const cloned = deepClone(original);
cloned.b.c.push(4);

console.log("Original:", JSON.stringify(original));
console.log("Cloned:", JSON.stringify(cloned));
console.log("Deep clone works:", original.b.c.length !== cloned.b.c.length);

console.log("\\nFile sizes:");
[0, 1024, 1048576, 1073741824].forEach(size => {
  console.log(\`  \${size} → \${formatBytes(size)}\`);
});
`,
  },
  {
    id: "sorting",
    name: "sorting.js",
    language: "javascript",
    icon: "📊",
    content: `// Sorting Algorithm Comparison

function bubbleSort(arr) {
  const a = [...arr];
  let swaps = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
      }
    }
  }
  return { sorted: a, swaps };
}

function quickSort(arr) {
  if (arr.length <= 1) return { sorted: arr, comparisons: 0 };
  const pivot = arr[arr.length - 1];
  const left = [], right = [];
  let comparisons = 0;

  for (let i = 0; i < arr.length - 1; i++) {
    comparisons++;
    if (arr[i] <= pivot) left.push(arr[i]);
    else right.push(arr[i]);
  }

  const leftResult = quickSort(left);
  const rightResult = quickSort(right);

  return {
    sorted: [...leftResult.sorted, pivot, ...rightResult.sorted],
    comparisons: comparisons + leftResult.comparisons + rightResult.comparisons,
  };
}

// Generate random array
const size = 20;
const data = Array.from({ length: size }, () =>
  Math.floor(Math.random() * 100)
);

console.log("Original array:", data);

const bubbleResult = bubbleSort(data);
console.log("\\nBubble Sort:");
console.log("  Result:", bubbleResult.sorted);
console.log("  Swaps:", bubbleResult.swaps);

const quickResult = quickSort(data);
console.log("\\nQuick Sort:");
console.log("  Result:", quickResult.sorted);
console.log("  Comparisons:", quickResult.comparisons);

// Verify both produce same result
const match = JSON.stringify(bubbleResult.sorted) === JSON.stringify(quickResult.sorted);
console.log("\\nResults match:", match ? "✅ Yes" : "❌ No");
`,
  },
  {
    id: "buggy",
    name: "buggy.js",
    language: "javascript",
    icon: "🐛",
    content: `// 🐛 This file has intentional bugs — try debugging them!

function calculateDiscount(price, discountPercent) {
  // Bug: Missing validation
  const discount = price * discountPercent / 100;
  return price - discount;
}

function findDuplicates(arr) {
  const seen = {};
  const duplicates = [];

  for (let i = 0; i <= arr.length; i++) { // Bug: off-by-one error
    if (seen[arr[i]]) {
      duplicates.push(arr[i]);
    }
    seen[arr[i]] = true;
  }

  return duplicates;
}

function reverseString(str) {
  // Bug: doesn't handle null/undefined
  return str.split('').reverse().join('');
}

// Test calculations
console.log("Price: $100, 20% off =", calculateDiscount(100, 20));
console.log("Price: $50, 10% off =", calculateDiscount(50, 10));

// Test duplicates
const numbers = [1, 2, 3, 2, 4, 5, 3, 6, 1];
console.log("\\nDuplicates in", numbers, ":", findDuplicates(numbers));

// Test reverse
console.log("\\nReverse 'hello':", reverseString("hello"));
console.log("Reverse 'CodePulse':", reverseString("CodePulse"));

// This will cause an error — try to find and fix it!
// console.log("Reverse null:", reverseString(null));
`,
  },
];
