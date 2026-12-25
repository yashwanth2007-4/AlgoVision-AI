import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_CACHE_ENTRIES = 100;
const traceCache = new Map<string, { status: number; payload: unknown }>();

function getCachedAnalysis(key: string) {
  const hit = traceCache.get(key);
  if (!hit) return null;
  traceCache.delete(key);
  traceCache.set(key, hit);
  return hit;
}

function setCachedAnalysis(key: string, status: number, payload: unknown) {
  if (traceCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = traceCache.keys().next().value;
    if (oldestKey !== undefined) {
      traceCache.delete(oldestKey);
    }
  }
  traceCache.set(key, { status, payload });
}

const traceResponseSchema = {
  type: Type.OBJECT,
  properties: {
    hasSyntaxError: {
      type: Type.BOOLEAN,
      description: 'True if the provided source code contains syntax, parse, compilation, or fatal runtime errors that prevent tracing execution.',
    },
    syntaxErrorMessage: {
      type: Type.STRING,
      description: 'Short overall summary if hasSyntaxError is true; empty string otherwise.',
    },
    syntaxErrorLine: {
      type: Type.INTEGER,
      description: '1-based line number of the first error when hasSyntaxError is true; 0 otherwise.',
    },
    errorReason: {
      type: Type.STRING,
      description: 'Fallback overall error reason if errors array is empty; empty string when valid.',
    },
    errorSolution: {
      type: Type.STRING,
      description: 'Fallback overall solution if errors array is empty; empty string when valid.',
    },
    errors: {
      type: Type.ARRAY,
      description: 'One separate diagnostic object for EACH line that has a syntax, compilation, or runtime error. Never merge multiple lines into one item. Empty array when code is valid.',
      items: {
        type: Type.OBJECT,
        properties: {
          lineNumber: {
            type: Type.INTEGER,
            description: 'Exact 1-based line number from the numbered source code where this error occurs.',
          },
          codeSnippet: {
            type: Type.STRING,
            description: 'Exact text of that line from the user code (trimmed).',
          },
          reason: {
            type: Type.STRING,
            description: 'Clear 1-sentence explanation of why THIS specific line fails.',
          },
          solution: {
            type: Type.STRING,
            description: 'Clear 1-sentence instruction explaining how to fix THIS specific line.',
          },
          fixedLine: {
            type: Type.STRING,
            description: 'Corrected version of THIS single line of code (preserving indentation).',
          },
        },
        required: ['lineNumber', 'codeSnippet', 'reason', 'solution', 'fixedLine'],
      },
    },
    detectedLanguage: {
      type: Type.STRING,
      description: 'Normalized detected language identifier: one of "python", "c", "cpp", "java", "javascript", or "other".',
    },
    detectedLanguageLabel: {
      type: Type.STRING,
      description: 'Human-readable detected programming language name (e.g., "Python", "C", "C++", "Java", "JavaScript", "Rust").',
    },
    algorithmName: {
      type: Type.STRING,
      description: 'Detected algorithm, data structure, or program pattern name (e.g., "Binary Search", "Dijkstra Shortest Path", "0/1 Knapsack").',
    },
    overallExplanation: {
      type: Type.STRING,
      description: 'Clear 2-3 sentence student-friendly explanation describing what this code does, why the logic works, and what output it produces.',
    },
    keyConcepts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 4 concise key programming/algorithmic concepts used in this code.',
    },
    timeComplexity: {
      type: Type.STRING,
      description: 'Worst/average Big-O time complexity (e.g., "O(n log n)", "O(log n)", "O(n^2)").',
    },
    spaceComplexity: {
      type: Type.STRING,
      description: 'Auxiliary Big-O space complexity (e.g., "O(1)", "O(n)").',
    },
    awaitingInput: {
      type: Type.BOOLEAN,
      description: 'True ONLY if execution reached a stdin input statement (input, scanf, cin, Scanner, prompt, etc.) and no unused values remain in the user-provided input list. False when execution completed or code has no stdin reads.',
    },
    inputPrompt: {
      type: Type.STRING,
      description: 'The exact prompt message printed by the code for this input (from SOP/printf/cout/input("...")), or a short clear instruction (e.g. "Enter number of elements"). Empty string if awaitingInput is false.',
    },
    inputVariable: {
      type: Type.STRING,
      description: 'Variable or array element waiting for this input (e.g. "n", "arr[0]", "target"). Empty string if awaitingInput is false.',
    },
    inputLineNumber: {
      type: Type.INTEGER,
      description: '1-based line number of the input statement currently paused waiting for input. 0 if awaitingInput is false.',
    },
    steps: {
      type: Type.ARRAY,
      description: 'Ordered execution trace capped at 40 key steps.',
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: {
            type: Type.INTEGER,
            description: '1-based sequential step number.',
          },
          lineNumber: {
            type: Type.INTEGER,
            description: 'Exact 1-based line number from the numbered source code currently executing.',
          },
          explanation: {
            type: Type.STRING,
            description: 'Concise 1-sentence plain-English explanation of what happens on this step.',
          },
          arrays: {
            type: Type.ARRAY,
            description: 'Primary 1D arrays, lists, DP tables, or matrices active in this step.',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                values: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Array elements serialized as strings (e.g., "19", "7", "A").',
                },
                activeIndices: {
                  type: Type.ARRAY,
                  items: { type: Type.INTEGER },
                  description: 'Indices currently being compared, inspected, or evaluated (highlighted amber).',
                },
                swappedIndices: {
                  type: Type.ARRAY,
                  items: { type: Type.INTEGER },
                  description: 'Indices swapped, written, or modified in this step (highlighted emerald).',
                },
                sortedIndices: {
                  type: Type.ARRAY,
                  items: { type: Type.INTEGER },
                  description: 'Indices confirmed sorted or target-found (highlighted cyan).',
                },
                pointers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      index: { type: Type.INTEGER },
                    },
                    required: ['name', 'index'],
                  },
                },
              },
              required: ['name', 'values', 'activeIndices', 'swappedIndices', 'sortedIndices', 'pointers'],
            },
          },
          variables: {
            type: Type.ARRAY,
            description: 'Local variables and their current values in the active scope.',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.STRING },
                changed: { type: Type.BOOLEAN },
              },
              required: ['name', 'value', 'changed'],
            },
          },
          callStack: {
            type: Type.ARRAY,
            description: 'Ordered stack frames from bottom (main/module) to top (active call).',
            items: {
              type: Type.OBJECT,
              properties: {
                functionName: { type: Type.STRING },
                args: { type: Type.STRING },
                returnValue: { type: Type.STRING },
              },
              required: ['functionName', 'args', 'returnValue'],
            },
          },
          consoleOutput: {
            type: Type.STRING,
            description: 'Cumulative stdout printed up to and including this step.',
          },
          graph: {
            type: Type.OBJECT,
            description: 'Optional node-edge diagram for recursive call trees, binary trees, linked lists, or graphs. Leave nodes empty when purely array-based.',
            properties: {
              title: { type: Type.STRING },
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    state: {
                      type: Type.STRING,
                      description: 'One of: "default", "active", "swapped", "sorted".',
                    },
                    level: {
                      type: Type.INTEGER,
                      description: '0-based depth/rank for clean layered layout.',
                    },
                  },
                  required: ['id', 'label', 'state', 'level'],
                },
              },
              edges: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    from: { type: Type.STRING },
                    to: { type: Type.STRING },
                    label: { type: Type.STRING },
                  },
                  required: ['from', 'to'],
                },
              },
            },
            required: ['nodes', 'edges'],
          },
        },
        required: ['stepNumber', 'lineNumber', 'explanation', 'arrays', 'variables', 'callStack', 'consoleOutput'],
      },
    },
  },
  required: [
    'hasSyntaxError',
    'syntaxErrorMessage',
    'syntaxErrorLine',
    'errorReason',
    'errorSolution',
    'errors',
    'detectedLanguage',
    'detectedLanguageLabel',
    'algorithmName',
    'overallExplanation',
    'keyConcepts',
    'timeComplexity',
    'spaceComplexity',
    'awaitingInput',
    'inputPrompt',
    'inputVariable',
    'inputLineNumber',
    'steps',
  ],
};

function normalizeArrayValue(raw: string): number | string {
  const trimmed = raw.trim();
  if (trimmed !== '' && !Number.isNaN(Number(trimmed))) {
    return Number(trimmed);
  }
  return raw;
}

function formatNumberedCode(code: string): string {
  return code
    .split('\n')
    .map((line, index) => `${index + 1}: ${line}`)
    .join('\n');
}

const modelCooldownUntil = new Map<string, number>();

async function analyzeAlgorithmWithRetry(
  ai: GoogleGenAI,
  language: string,
  code: string,
  inputs: string[]
) {
  const numberedCode = formatNumberedCode(code);
  const languageDirective =
    language === 'auto'
      ? 'Automatically identify the programming language from the source code (set detectedLanguage to "python", "c", "cpp", "java", "javascript", or "other", and detectedLanguageLabel to its proper name like "C", "Python", etc.) and automatically identify the algorithm or logic.'
      : `The user selected "${language}". Verify the syntax against ${language} (or note the actual detected language if clearly mismatched) and set detectedLanguage & detectedLanguageLabel accordingly.`;

  const formattedInputsList = inputs
    .map((val, idx) => `Submission #${idx + 1}: ${JSON.stringify(val)}`)
    .join('\n');

  const inputDirective = `CRITICAL — Interactive Sequential Input (stdin) Rules:
User input submissions entered so far (in chronological order):
${inputs.length > 0 ? formattedInputsList : '(NONE YET — 0 inputs provided so far)'}

Follow this exact interactive execution model:
1. If the program contains stdin input calls (e.g., Python input()/sys.stdin, C scanf()/fgets()/gets(), C++ cin >>/getline(), Java Scanner.nextInt/nextDouble/nextLine/next/BufferedReader, JS prompt()/readline):
   - Execute statements strictly in sequence from line 1.
   - Whenever an output/prompt statement executes (System.out.println/print, printf, cout, print), emit that step AND append its message to consoleOutput BEFORE any following input statement.
   - Whenever an input statement executes:
     * If unused values remain in the user's input submissions above:
       - Line-based readers (input(), getline(), nextLine(), readLine()) consume the next unused submission.
       - Token-based readers (scanf, cin >>, Scanner.nextInt/nextDouble/next) consume the next whitespace-separated token from the current submission (advancing to the next submission once all tokens in a submission are consumed; e.g. "10 20 30" satisfies 3 consecutive integer reads!).
       - Assign the exact consumed value to the target variable/array element, echo the entered value cleanly onto consoleOutput (e.g. "> 4\\n" or inline after prompt), and CONTINUE executing!
     * If NO unused value remains to satisfy this input statement:
       - PAUSE EXECUTION IMMEDIATELY at this input line! Do NOT invent or guess sample values!
       - Make sure all steps up to and including any preceding print/SOP/printf/cout prompt step ARE in "steps", plus a final step on this input line explaining what value is awaited (and if Python input("...")/JS prompt("...") has an inline prompt string, append that prompt string to this final step's consoleOutput).
       - Set awaitingInput = true, inputLineNumber = exact 1-based line number of this input statement, inputVariable = target variable/element name, and inputPrompt = the exact prompt message printed for this input (or a clear short prompt like "Enter value for n").
       - Stop generating further steps and return immediately!
2. If the program has NO stdin input calls:
   - Execute normally to completion with awaitingInput = false, inputPrompt = "", inputVariable = "", inputLineNumber = 0.
   - If the user supplied Submission #1 on code that has hardcoded sample data and no stdin calls, override the primary input array/target/arguments with Submission #1.`;

  const systemInstruction = `You are AlgoVision AI, an expert multi-language algorithm tutor and interactive execution tracer for engineering students (supporting Python, C, C++, Java, JavaScript, and general pasted code).
Your job:
1. ${languageDirective}
2. ${inputDirective}
3. Thoroughly check EVERY line of the source code from line 1 to the end for syntax, compilation, indentation, type, or fatal runtime errors.
   - IMPORTANT: Do NOT stop at the first error and do NOT bundle multiple errors into one string!
   - If one or more errors exist:
     * Set hasSyntaxError=true, awaitingInput=false, inputPrompt="", inputVariable="", inputLineNumber=0, and steps=[].
     * Populate "errors" with ONE SEPARATE OBJECT PER ERRONEOUS LINE (sorted by lineNumber ascending).
     * Each item in "errors" MUST specify:
       - lineNumber: exact 1-based line number from the numbered code
       - codeSnippet: the exact trimmed code on that line
       - reason: concise 1-sentence reason explaining ONLY what is wrong on that line
       - solution: concise 1-sentence instruction explaining how to fix ONLY that line
       - fixedLine: the corrected single line of code (preserving original leading indentation)
     * Set syntaxErrorLine to the first error's lineNumber, and syntaxErrorMessage/errorReason/errorSolution to a short summary.
4. If the code is valid, set hasSyntaxError=false, errors=[], and provide:
   - algorithmName: clear name of the algorithm or logic.
   - overallExplanation: 2-3 plain-English sentences explaining what the code does and how it works.
   - keyConcepts: 2-4 crisp bullet takeaways (under 10 words each).
   - timeComplexity & spaceComplexity in Big-O notation.
5. Simulate execution step-by-step from entry point up to either completion OR the next unsatisfied stdin pause point (up to 40 key execution steps).
6. Every step's lineNumber MUST match an exact 1-based line number from the numbered source code provided.
7. Keep each step explanation to 1 crisp plain-English sentence naming concrete indices, pointers, or values.
8. Populate arrays accurately (activeIndices=amber comparing/reading, swappedIndices=emerald modified/swapped, sortedIndices=cyan sorted/found, pointers=active index variables).
9. Populate variables (changed=true ONLY on variables created or updated on this step) and callStack (bottom to top).
10. CRITICAL — Console Output (stdout):
   - NEVER skip output statements (print, println, System.out.print, System.out.println, printf, cout, console.log). Always include execution steps for output statements BEFORE any following input statement and for final output.
   - Maintain CUMULATIVE consoleOutput on every step: append each new printed string to the previous step's consoleOutput, never erasing previously printed lines.
   - Include actual newline characters between lines produced by print(), System.out.println(), console.log(), cout << endl, or printf("...\\n"), and keep inline prints (System.out.print, printf without \\n) on the same line.
11. For trees, linked lists, graphs (BFS, Dijkstra, Topological Sort), or recursive call trees (Fibonacci, Merge Sort), populate step.graph with nodes (unique ids, short labels, state: "default" | "active" | "swapped" | "sorted", and 0-based level) and directed edges.`;

  const prompt = `Selected Mode: ${language === 'auto' ? 'Auto-Detect Language & Algorithm' : language}
${inputs.length > 0 ? `\nUser Input Submissions So Far:\n${formattedInputsList}\n` : '\nUser Input Submissions So Far: None\n'}
Numbered Source Code:
\`\`\`
${numberedCode}
\`\`\`

Check every line for errors first. If valid, trace sequentially using the input submissions above, and pause immediately (awaitingInput=true) at the next stdin read that does not have an input yet.`;

  const now = Date.now();
  const modelCandidates = [
    { model: 'gemini-4-hydrogen', useThinking: true },
    { model: 'gemini-3.5-flash-lite', useThinking: false },
  ] as const;

  const activeCandidates = modelCandidates.filter(
    (c) => (modelCooldownUntil.get(c.model) ?? 0) <= now
  );
  const orderedCandidates =
    activeCandidates.length > 0 ? activeCandidates : modelCandidates;

  let lastError: unknown = null;

  for (const candidate of orderedCandidates) {
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const config: Record<string, unknown> = {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: traceResponseSchema,
        };
        if (candidate.useThinking) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.MEDIUM };
        }

        const response = await ai.models.generateContent({
          model: candidate.model,
          contents: prompt,
          config,
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw new Error('Empty response received from Gemini API.');
        }

        const parsed = JSON.parse(rawText);
        return parsed;
      } catch (err: any) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const status = Number(err?.status);
        const isQuotaError =
          status === 429 ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.toLowerCase().includes('quota');
        const isNotFound = status === 404 || msg.includes('NOT_FOUND');

        if (isQuotaError || isNotFound) {
          modelCooldownUntil.set(candidate.model, Date.now() + 10 * 60 * 1000);
          break;
        }

        const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE');
        if (!isTransient || attempt === maxAttempts) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
      }
    }
  }

  throw lastError;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.post('/api/analyze', async (req, res) => {
    try {
      const { code, language, customInput, inputs } = req.body ?? {};

      if (typeof code !== 'string' || !code.trim()) {
        return res.status(400).json({
          error: 'Please enter or paste algorithm code before analyzing.',
          errorReason: 'No source code was provided to analyze.',
          errorSolution: 'Paste or type a program in the code editor, or choose a preset from the dropdown.',
        });
      }

      if (code.length > 15000) {
        return res.status(400).json({
          error: 'Code snippet is too long (maximum 15,000 characters).',
          errorReason: 'The submitted code exceeds the 15,000-character limit.',
          errorSolution: 'Trim unused code or focus on the core algorithm function you want to trace.',
        });
      }

      const safeCustomInput =
        typeof customInput === 'string' ? customInput.slice(0, 2000) : '';

      let normalizedInputs: string[] = [];
      if (Array.isArray(inputs)) {
        normalizedInputs = inputs
          .slice(0, 40)
          .map((item) => String(item ?? '').slice(0, 500))
          .filter((item) => item.trim().length > 0);
      } else if (safeCustomInput.trim()) {
        normalizedInputs = safeCustomInput
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
      }

      const allowedLanguages = new Set(['python', 'c', 'cpp', 'java', 'javascript', 'auto']);
      const normalizedLang = typeof language === 'string' && allowedLanguages.has(language)
        ? language
        : 'auto';

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Please add it in the Settings > Secrets panel.',
        });
      }

      const cacheKey = `${normalizedLang}::${JSON.stringify(normalizedInputs)}::${code.trim()}`;
      const cached = getCachedAnalysis(cacheKey);
      if (cached) {
        return res.status(cached.status).json(cached.payload);
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const parsed = await analyzeAlgorithmWithRetry(ai, normalizedLang, code, normalizedInputs);

      const codeLines = code.split('\n');
      const totalLines = codeLines.length;
      const rawErrors = Array.isArray(parsed.errors) ? parsed.errors : [];
      const formattedErrors = rawErrors
        .map((errItem: any) => {
          const lineNum = Math.min(
            Math.max(1, Number(errItem?.lineNumber) || Number(parsed.syntaxErrorLine) || 1),
            totalLines
          );
          const fallbackSnippet = (codeLines[lineNum - 1] ?? '').trim();
          return {
            lineNumber: lineNum,
            codeSnippet: String(errItem?.codeSnippet || fallbackSnippet).trim(),
            reason: String(errItem?.reason || parsed.errorReason || parsed.syntaxErrorMessage || 'Syntax or runtime error on this line.').trim(),
            solution: String(errItem?.solution || parsed.errorSolution || 'Check the syntax and types on this line.').trim(),
            fixedLine: String(errItem?.fixedLine ?? ''),
          };
        })
        .sort((a: { lineNumber: number }, b: { lineNumber: number }) => a.lineNumber - b.lineNumber);

      if (parsed.hasSyntaxError || formattedErrors.length > 0) {
        if (formattedErrors.length === 0) {
          const lineNum = parsed.syntaxErrorLine > 0
            ? Math.min(Math.max(1, Number(parsed.syntaxErrorLine)), totalLines)
            : 1;
          formattedErrors.push({
            lineNumber: lineNum,
            codeSnippet: (codeLines[lineNum - 1] ?? '').trim(),
            reason:
              String(parsed.errorReason || parsed.syntaxErrorMessage || '').trim() ||
              'Syntax or compilation error detected in the provided code.',
            solution:
              String(parsed.errorSolution || '').trim() ||
              'Review this line for missing punctuation, indentation, or type mismatches.',
            fixedLine: '',
          });
        }

        const first = formattedErrors[0];
        return res.status(422).json({
          error: first.reason,
          errorLine: first.lineNumber,
          errorReason: first.reason,
          errorSolution: first.solution,
          errors: formattedErrors,
        });
      }
      const steps = Array.isArray(parsed.steps)
        ? parsed.steps.slice(0, 40).map((step: any, idx: number) => {
            const clampedLine = Math.min(
              Math.max(1, Number(step.lineNumber) || 1),
              totalLines
            );

            const arrays = Array.isArray(step.arrays)
              ? step.arrays.map((arr: any) => ({
                  name: String(arr.name ?? 'arr'),
                  values: Array.isArray(arr.values)
                    ? arr.values.map((v: unknown) => normalizeArrayValue(String(v ?? '')))
                    : [],
                  activeIndices: Array.isArray(arr.activeIndices)
                    ? arr.activeIndices.map(Number).filter(Number.isInteger)
                    : [],
                  swappedIndices: Array.isArray(arr.swappedIndices)
                    ? arr.swappedIndices.map(Number).filter(Number.isInteger)
                    : [],
                  sortedIndices: Array.isArray(arr.sortedIndices)
                    ? arr.sortedIndices.map(Number).filter(Number.isInteger)
                    : [],
                  pointers: Array.isArray(arr.pointers)
                    ? arr.pointers
                        .filter((p: any) => p && typeof p.name === 'string' && Number.isInteger(Number(p.index)))
                        .map((p: any) => ({ name: p.name, index: Number(p.index) }))
                    : [],
                }))
              : [];

            const graph =
              step.graph &&
              Array.isArray(step.graph.nodes) &&
              step.graph.nodes.length > 0
                ? {
                    title: step.graph.title ? String(step.graph.title) : undefined,
                    nodes: step.graph.nodes.map((n: any) => ({
                      id: String(n.id),
                      label: String(n.label ?? n.id),
                      state: ['default', 'active', 'swapped', 'sorted'].includes(n.state)
                        ? n.state
                        : 'default',
                      level: Number.isInteger(Number(n.level)) ? Number(n.level) : 0,
                    })),
                    edges: Array.isArray(step.graph.edges)
                      ? step.graph.edges.map((e: any) => ({
                          from: String(e.from),
                          to: String(e.to),
                          label: e.label ? String(e.label) : undefined,
                        }))
                      : [],
                  }
                : undefined;

            return {
              stepNumber: idx + 1,
              lineNumber: clampedLine,
              explanation: String(step.explanation ?? ''),
              arrays,
              variables: Array.isArray(step.variables)
                ? step.variables.map((v: any) => ({
                    name: String(v.name ?? ''),
                    value: String(v.value ?? ''),
                    changed: Boolean(v.changed),
                  }))
                : [],
              callStack: Array.isArray(step.callStack)
                ? step.callStack.map((frame: any) => ({
                    functionName: String(frame.functionName ?? 'fn'),
                    args: String(frame.args ?? ''),
                    returnValue: String(frame.returnValue ?? 'pending'),
                  }))
                : [],
              consoleOutput: String(step.consoleOutput ?? '')
                .replace(/\\r\\n/g, '\n')
                .replace(/\\n/g, '\n')
                .replace(/\\t/g, '\t'),
              ...(graph ? { graph } : {}),
            };
          })
        : [];

      // Ensure consoleOutput remains cumulative across steps (stdout never shrinks)
      let runningStdout = '';
      for (const s of steps) {
        if (!s.consoleOutput && runningStdout) {
          s.consoleOutput = runningStdout;
        } else if (s.consoleOutput) {
          if (runningStdout && !s.consoleOutput.startsWith(runningStdout) && s.consoleOutput.length < runningStdout.length) {
            const sep = runningStdout.endsWith('\n') ? '' : '\n';
            s.consoleOutput = `${runningStdout}${sep}${s.consoleOutput}`;
          }
          runningStdout = s.consoleOutput;
        }
      }

      const awaitingInput = Boolean(parsed.awaitingInput);
      const inputLineNumber = awaitingInput
        ? Math.min(Math.max(1, Number(parsed.inputLineNumber) || 1), totalLines)
        : 0;
      const inputPrompt = awaitingInput
        ? String(parsed.inputPrompt || '').trim() || 'Enter input value'
        : '';
      const inputVariable = awaitingInput
        ? String(parsed.inputVariable || '').trim()
        : '';

      if (awaitingInput && steps.length === 0) {
        steps.push({
          stepNumber: 1,
          lineNumber: inputLineNumber || 1,
          explanation: `Waiting for user input: ${inputPrompt}`,
          arrays: [],
          variables: [],
          callStack: [],
          consoleOutput: inputPrompt ? `${inputPrompt}\n` : '',
        });
      }

      if (steps.length === 0) {
        const reason =
          'Could not extract execution steps from this snippet. No runnable entry point or traceable algorithm steps were found.';
        return res.status(422).json({
          error: reason,
          errorReason: reason,
          errorSolution:
            'Make sure your code includes a complete function or main block and try again.',
        });
      }

      const detectedRaw = String(parsed.detectedLanguage || '').toLowerCase();
      const detectedLanguage = ['python', 'c', 'cpp', 'java', 'javascript'].includes(detectedRaw)
        ? detectedRaw
        : 'other';

      const successPayload = {
        detectedLanguage,
        detectedLanguageLabel: String(parsed.detectedLanguageLabel || detectedRaw || 'Code'),
        algorithmName: String(parsed.algorithmName || 'Algorithm Trace'),
        overallExplanation: String(parsed.overallExplanation || ''),
        keyConcepts: Array.isArray(parsed.keyConcepts)
          ? parsed.keyConcepts.slice(0, 4).map(String)
          : [],
        timeComplexity: String(parsed.timeComplexity || 'O(?)'),
        spaceComplexity: String(parsed.spaceComplexity || 'O(?)'),
        awaitingInput,
        inputPrompt,
        inputVariable,
        inputLineNumber,
        steps,
      };
      setCachedAnalysis(cacheKey, 200, successPayload);
      return res.json(successPayload);
    } catch (err: any) {
      console.error('Error in /api/analyze:', err);
      const message = err?.message || 'Failed to analyze algorithm.';

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || err?.status === 400 || err?.status === 403) {
        const reason =
          'Invalid or missing Gemini API key. Please check your key in the Settings > Secrets panel.';
        return res.status(403).json({
          error: reason,
          errorReason: reason,
          errorSolution:
            'Verify that GEMINI_API_KEY is configured properly in your environment secrets and restart the server.',
        });
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429') || err?.status === 429) {
        const reason =
          'Daily Gemini API Free Tier request quota has been reached for your current API key.';
        return res.status(429).json({
          error: reason,
          errorReason: reason,
          errorSolution:
            'Wait for the Free Tier quota window to reset, or attach a billing-enabled Gemini API key in Settings > Secrets to increase your daily limit.',
        });
      }

      const fallbackReason =
        'Unable to trace algorithm right now due to an unexpected parsing or syntax issue.';
      return res.status(500).json({
        error: fallbackReason,
        errorReason: fallbackReason,
        errorSolution:
          'Check your code syntax, ensure brackets/indentation are balanced, and click Analyze & Visualize again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AlgoVision AI server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
