import type { AlgorithmPresetId, Language, TraceResult } from '../types/visualizer';
import { TEMPLATES_SEM_1_TO_4 } from './curriculumSem1to4';
import { TEMPLATES_SEM_5_TO_8 } from './curriculumSem5to8';

export interface LanguageOption {
  id: Language;
  label: string;
  extension: string;
}

export const LANGUAGES: LanguageOption[] = [
  { id: 'python', label: 'Python', extension: '.py' },
  { id: 'c', label: 'C', extension: '.c' },
  { id: 'cpp', label: 'C++', extension: '.cpp' },
  { id: 'java', label: 'Java', extension: '.java' },
  { id: 'javascript', label: 'JavaScript', extension: '.js' },
];

export type AlgorithmCategory =
  | 'Sorting'
  | 'Searching & Pointers'
  | 'Linear & Tree Structures'
  | 'Graph Algorithms'
  | 'Dynamic Programming'
  | 'Strings & Number Theory';

export interface AlgorithmPresetMeta {
  id: AlgorithmPresetId;
  label: string;
  category: AlgorithmCategory;
}

export interface AlgorithmGroup {
  categoryLabel: AlgorithmCategory;
  items: AlgorithmPresetMeta[];
}

export const ALGORITHM_PRESETS: AlgorithmPresetMeta[] = [
  { id: 'bubble-sort', label: 'Bubble Sort', category: 'Sorting' },
  { id: 'merge-sort', label: 'Merge Sort', category: 'Sorting' },
  { id: 'quick-sort', label: 'Quick Sort (Lomuto)', category: 'Sorting' },
  { id: 'linear-search', label: 'Linear Search', category: 'Searching & Pointers' },
  { id: 'binary-search', label: 'Binary Search', category: 'Searching & Pointers' },
  { id: 'two-pointers', label: 'Two Pointers (Pair Sum)', category: 'Searching & Pointers' },
  { id: 'sliding-window', label: 'Sliding Window Max Sum', category: 'Searching & Pointers' },
  { id: 'stack-ops', label: 'Stack Balanced Parentheses', category: 'Linear & Tree Structures' },
  { id: 'linked-list-reverse', label: 'Linked List Reversal', category: 'Linear & Tree Structures' },
  { id: 'bst-search', label: 'Binary Search Tree Search', category: 'Linear & Tree Structures' },
  { id: 'recursive-fibonacci', label: 'Recursive Fibonacci', category: 'Linear & Tree Structures' },
  { id: 'bfs-graph', label: 'Breadth-First Search (BFS)', category: 'Graph Algorithms' },
  { id: 'dijkstra', label: "Dijkstra's Shortest Path", category: 'Graph Algorithms' },
  { id: 'topological-sort', label: "Topological Sort (Kahn's)", category: 'Graph Algorithms' },
  { id: 'knapsack-dp', label: '0/1 Knapsack (DP)', category: 'Dynamic Programming' },
  { id: 'lcs-dp', label: 'Longest Common Subsequence', category: 'Dynamic Programming' },
  { id: 'mod-exp', label: 'Modular Exponentiation', category: 'Strings & Number Theory' },
  { id: 'kmp-search', label: 'KMP Pattern Matching', category: 'Strings & Number Theory' },
];

const CATEGORIES: AlgorithmCategory[] = [
  'Sorting',
  'Searching & Pointers',
  'Linear & Tree Structures',
  'Graph Algorithms',
  'Dynamic Programming',
  'Strings & Number Theory',
];

export const ALGORITHM_GROUPS: AlgorithmGroup[] = CATEGORIES.map((category) => ({
  categoryLabel: category,
  items: ALGORITHM_PRESETS.filter((p) => p.category === category),
}));

export const CODE_TEMPLATES: Record<Language, Record<AlgorithmPresetId, string>> = {
  python: { ...TEMPLATES_SEM_1_TO_4.python, ...TEMPLATES_SEM_5_TO_8.python },
  c: { ...TEMPLATES_SEM_1_TO_4.c, ...TEMPLATES_SEM_5_TO_8.c },
  cpp: { ...TEMPLATES_SEM_1_TO_4.cpp, ...TEMPLATES_SEM_5_TO_8.cpp },
  java: { ...TEMPLATES_SEM_1_TO_4.java, ...TEMPLATES_SEM_5_TO_8.java },
  javascript: { ...TEMPLATES_SEM_1_TO_4.javascript, ...TEMPLATES_SEM_5_TO_8.javascript },
};

export const DEFAULT_BUBBLE_SORT_TRACE: TraceResult = {
  detectedLanguage: 'python',
  detectedLanguageLabel: 'Python',
  algorithmName: 'Bubble Sort (Early Exit)',
  overallExplanation:
    'Bubble Sort repeatedly steps through the array, compares adjacent elements, and swaps them when they are out of order so the largest unsorted value bubbles to the end on each pass. Tracking the swapped flag lets the loop exit early if a full pass finishes without any swaps.',
  keyConcepts: [
    'Adjacent pairwise comparison and in-place swap',
    'Shrinking unsorted boundary (n - i - 1)',
    'Early-exit optimization via swapped flag',
  ],
  timeComplexity: 'O(n²)',
  spaceComplexity: 'O(1)',
  steps: [
    {
      stepNumber: 1,
      lineNumber: 13,
      explanation: 'Initialize the unsorted input list nums with 5 integers.',
      arrays: [
        {
          name: 'nums',
          values: [19, 7, 25, 11, 4],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [],
        },
      ],
      variables: [{ name: 'nums', value: '[19, 7, 25, 11, 4]', changed: true }],
      callStack: [{ functionName: '<module>', args: '—', returnValue: 'pending' }],
      consoleOutput: '',
    },
    {
      stepNumber: 2,
      lineNumber: 14,
      explanation: 'Call bubble_sort(nums) to sort the array in ascending order in place.',
      arrays: [
        {
          name: 'arr',
          values: [19, 7, 25, 11, 4],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [],
        },
      ],
      variables: [{ name: 'arr', value: '[19, 7, 25, 11, 4]', changed: true }],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[19, 7, 25, 11, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 3,
      lineNumber: 2,
      explanation: 'Store array length n = 5 so outer and inner loops know their bounds.',
      arrays: [
        {
          name: 'arr',
          values: [19, 7, 25, 11, 4],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [],
        },
      ],
      variables: [{ name: 'n', value: '5', changed: true }],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[19, 7, 25, 11, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 4,
      lineNumber: 6,
      explanation: 'Pass 1 (i=0): Compare index 0 (val: 19) with index 1 (val: 7). Since 19 > 7, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [19, 7, 25, 11, 4],
          activeIndices: [0, 1],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 0 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: true },
        { name: 'j', value: '0', changed: true },
        { name: 'swapped', value: 'False', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[19, 7, 25, 11, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 5,
      lineNumber: 7,
      explanation: 'Swap arr[0] and arr[1] so 7 moves before 19, and mark swapped = True.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 25, 11, 4],
          activeIndices: [],
          swappedIndices: [0, 1],
          sortedIndices: [],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 0 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: false },
        { name: 'j', value: '0', changed: false },
        { name: 'swapped', value: 'True', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 25, 11, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 6,
      lineNumber: 6,
      explanation: 'Advance j to 1: compare index 1 (val: 19) with index 2 (val: 25). Since 19 <= 25, no swap needed.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 25, 11, 4],
          activeIndices: [1, 2],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 1 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: false },
        { name: 'j', value: '1', changed: true },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 25, 11, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 7,
      lineNumber: 6,
      explanation: 'Advance j to 2: compare index 2 (val: 25) with index 3 (val: 11). Since 25 > 11, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 25, 11, 4],
          activeIndices: [2, 3],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 2 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: false },
        { name: 'j', value: '2', changed: true },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 25, 11, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 8,
      lineNumber: 7,
      explanation: 'Swap arr[2] and arr[3] so 25 bubbles rightward past 11.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 11, 25, 4],
          activeIndices: [],
          swappedIndices: [2, 3],
          sortedIndices: [],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 2 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: false },
        { name: 'j', value: '2', changed: false },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 11, 25, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 9,
      lineNumber: 6,
      explanation: 'Advance j to 3: compare index 3 (val: 25) with index 4 (val: 4). Since 25 > 4, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 11, 25, 4],
          activeIndices: [3, 4],
          swappedIndices: [],
          sortedIndices: [],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 3 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: false },
        { name: 'j', value: '3', changed: true },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 11, 25, 4]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 10,
      lineNumber: 7,
      explanation: 'Swap arr[3] and arr[4]. The largest element 25 is now locked in at index 4.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 11, 4, 25],
          activeIndices: [],
          swappedIndices: [3, 4],
          sortedIndices: [4],
          pointers: [
            { name: 'i', index: 0 },
            { name: 'j', index: 3 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '0', changed: false },
        { name: 'j', value: '3', changed: false },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 11, 4, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 11,
      lineNumber: 6,
      explanation: 'Pass 2 (i=1): Compare index 0 (val: 7) with index 1 (val: 19). Since 7 <= 19, keep order.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 11, 4, 25],
          activeIndices: [0, 1],
          swappedIndices: [],
          sortedIndices: [4],
          pointers: [
            { name: 'i', index: 1 },
            { name: 'j', index: 0 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '1', changed: true },
        { name: 'j', value: '0', changed: true },
        { name: 'swapped', value: 'False', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 11, 4, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 12,
      lineNumber: 6,
      explanation: 'Advance j to 1: compare index 1 (val: 19) with index 2 (val: 11). Since 19 > 11, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [7, 19, 11, 4, 25],
          activeIndices: [1, 2],
          swappedIndices: [],
          sortedIndices: [4],
          pointers: [
            { name: 'i', index: 1 },
            { name: 'j', index: 1 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '1', changed: false },
        { name: 'j', value: '1', changed: true },
        { name: 'swapped', value: 'False', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 19, 11, 4, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 13,
      lineNumber: 7,
      explanation: 'Swap arr[1] and arr[2], placing 11 before 19 and setting swapped = True.',
      arrays: [
        {
          name: 'arr',
          values: [7, 11, 19, 4, 25],
          activeIndices: [],
          swappedIndices: [1, 2],
          sortedIndices: [4],
          pointers: [
            { name: 'i', index: 1 },
            { name: 'j', index: 1 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '1', changed: false },
        { name: 'j', value: '1', changed: false },
        { name: 'swapped', value: 'True', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 11, 19, 4, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 14,
      lineNumber: 6,
      explanation: 'Advance j to 2: compare index 2 (val: 19) with index 3 (val: 4). Since 19 > 4, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [7, 11, 19, 4, 25],
          activeIndices: [2, 3],
          swappedIndices: [],
          sortedIndices: [4],
          pointers: [
            { name: 'i', index: 1 },
            { name: 'j', index: 2 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '1', changed: false },
        { name: 'j', value: '2', changed: true },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 11, 19, 4, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 15,
      lineNumber: 7,
      explanation: 'Swap arr[2] and arr[3]. Element 19 settles into its final sorted position at index 3.',
      arrays: [
        {
          name: 'arr',
          values: [7, 11, 4, 19, 25],
          activeIndices: [],
          swappedIndices: [2, 3],
          sortedIndices: [3, 4],
          pointers: [
            { name: 'i', index: 1 },
            { name: 'j', index: 2 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '1', changed: false },
        { name: 'j', value: '2', changed: false },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 11, 4, 19, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 16,
      lineNumber: 6,
      explanation: 'Pass 3 (i=2): Compare index 0 (val: 7) with index 1 (val: 11). Since 7 <= 11, no swap needed.',
      arrays: [
        {
          name: 'arr',
          values: [7, 11, 4, 19, 25],
          activeIndices: [0, 1],
          swappedIndices: [],
          sortedIndices: [3, 4],
          pointers: [
            { name: 'i', index: 2 },
            { name: 'j', index: 0 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '2', changed: true },
        { name: 'j', value: '0', changed: true },
        { name: 'swapped', value: 'False', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 11, 4, 19, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 17,
      lineNumber: 6,
      explanation: 'Advance j to 1: compare index 1 (val: 11) with index 2 (val: 4). Since 11 > 4, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [7, 11, 4, 19, 25],
          activeIndices: [1, 2],
          swappedIndices: [],
          sortedIndices: [3, 4],
          pointers: [
            { name: 'i', index: 2 },
            { name: 'j', index: 1 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '2', changed: false },
        { name: 'j', value: '1', changed: true },
        { name: 'swapped', value: 'False', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 11, 4, 19, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 18,
      lineNumber: 7,
      explanation: 'Swap arr[1] and arr[2]. Element 11 settles into its final sorted position at index 2.',
      arrays: [
        {
          name: 'arr',
          values: [7, 4, 11, 19, 25],
          activeIndices: [],
          swappedIndices: [1, 2],
          sortedIndices: [2, 3, 4],
          pointers: [
            { name: 'i', index: 2 },
            { name: 'j', index: 1 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '2', changed: false },
        { name: 'j', value: '1', changed: false },
        { name: 'swapped', value: 'True', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 4, 11, 19, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 19,
      lineNumber: 6,
      explanation: 'Pass 4 (i=3): Compare index 0 (val: 7) with index 1 (val: 4). Since 7 > 4, prepare to swap.',
      arrays: [
        {
          name: 'arr',
          values: [7, 4, 11, 19, 25],
          activeIndices: [0, 1],
          swappedIndices: [],
          sortedIndices: [2, 3, 4],
          pointers: [
            { name: 'i', index: 3 },
            { name: 'j', index: 0 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '3', changed: true },
        { name: 'j', value: '0', changed: true },
        { name: 'swapped', value: 'False', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[7, 4, 11, 19, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 20,
      lineNumber: 7,
      explanation: 'Swap arr[0] and arr[1]. All 5 elements are now in sorted ascending order.',
      arrays: [
        {
          name: 'arr',
          values: [4, 7, 11, 19, 25],
          activeIndices: [],
          swappedIndices: [0, 1],
          sortedIndices: [0, 1, 2, 3, 4],
          pointers: [
            { name: 'i', index: 3 },
            { name: 'j', index: 0 },
          ],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '3', changed: false },
        { name: 'j', value: '0', changed: false },
        { name: 'swapped', value: 'True', changed: true },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[4, 7, 11, 19, 25]', returnValue: 'pending' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 21,
      lineNumber: 11,
      explanation: 'Outer loop finishes. Return the sorted array [4, 7, 11, 19, 25] to the caller.',
      arrays: [
        {
          name: 'arr',
          values: [4, 7, 11, 19, 25],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: [0, 1, 2, 3, 4],
          pointers: [],
        },
      ],
      variables: [
        { name: 'n', value: '5', changed: false },
        { name: 'i', value: '3', changed: false },
        { name: 'swapped', value: 'True', changed: false },
      ],
      callStack: [
        { functionName: '<module>', args: '—', returnValue: 'pending' },
        { functionName: 'bubble_sort', args: 'arr=[4, 7, 11, 19, 25]', returnValue: '[4, 7, 11, 19, 25]' },
      ],
      consoleOutput: '',
    },
    {
      stepNumber: 22,
      lineNumber: 15,
      explanation: 'Print the final sorted array to the console.',
      arrays: [
        {
          name: 'result',
          values: [4, 7, 11, 19, 25],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: [0, 1, 2, 3, 4],
          pointers: [],
        },
      ],
      variables: [
        { name: 'nums', value: '[4, 7, 11, 19, 25]', changed: false },
        { name: 'result', value: '[4, 7, 11, 19, 25]', changed: true },
      ],
      callStack: [{ functionName: '<module>', args: '—', returnValue: 'done' }],
      consoleOutput: 'Sorted: [4, 7, 11, 19, 25]',
    },
  ],
};
