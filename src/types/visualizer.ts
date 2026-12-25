export type Language = 'python' | 'c' | 'cpp' | 'java' | 'javascript';

export type LanguageSelection = Language | 'auto';

export type AlgorithmPresetId =
  | 'bubble-sort'
  | 'linear-search'
  | 'binary-search'
  | 'two-pointers'
  | 'stack-ops'
  | 'linked-list-reverse'
  | 'bst-search'
  | 'recursive-fibonacci'
  | 'merge-sort'
  | 'quick-sort'
  | 'sliding-window'
  | 'bfs-graph'
  | 'dijkstra'
  | 'knapsack-dp'
  | 'lcs-dp'
  | 'topological-sort'
  | 'mod-exp'
  | 'kmp-search';

export interface PointerMarker {
  name: string;
  index: number;
}

export interface ArrayState {
  name: string;
  values: (number | string)[];
  activeIndices: number[];
  swappedIndices: number[];
  sortedIndices?: number[];
  pointers: PointerMarker[];
}

export interface VariableState {
  name: string;
  value: string;
  changed: boolean;
}

export interface StackFrame {
  functionName: string;
  args: string;
  returnValue: string;
}

export interface GraphNode {
  id: string;
  label: string;
  state?: 'default' | 'active' | 'swapped' | 'sorted';
  level?: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  label?: string;
}

export interface GraphState {
  title?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ExecutionStep {
  stepNumber: number;
  lineNumber: number;
  explanation: string;
  arrays: ArrayState[];
  variables: VariableState[];
  callStack: StackFrame[];
  consoleOutput: string;
  graph?: GraphState;
}

export interface TraceResult {
  detectedLanguage?: Language | 'other';
  detectedLanguageLabel?: string;
  algorithmName: string;
  overallExplanation?: string;
  keyConcepts?: string[];
  timeComplexity: string;
  spaceComplexity: string;
  awaitingInput?: boolean;
  inputPrompt?: string;
  inputVariable?: string;
  inputLineNumber?: number;
  steps: ExecutionStep[];
}

export interface LineDiagnostic {
  lineNumber: number;
  codeSnippet: string;
  reason: string;
  solution: string;
  fixedLine: string;
}

export interface AnalyzeErrorResponse {
  error: string;
  errorLine?: number;
  errorReason?: string;
  errorSolution?: string;
  errors?: LineDiagnostic[];
}

