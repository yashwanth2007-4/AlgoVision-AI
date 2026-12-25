export interface ExtractedInputInfo {
  prompts: string[];
  expectsStdin: boolean;
}

function cleanPromptText(raw: string): string {
  return raw
    .replace(/\\n|\\r|\\t/g, ' ')
    .replace(/%[.\d]*[dfsucx]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isLikelyOutputOnly(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.startsWith('sorted') ||
    lower.startsWith('result') ||
    lower.startsWith('output') ||
    lower.startsWith('answer') ||
    lower.startsWith('sum =') ||
    lower.startsWith('found at') ||
    lower.startsWith('not found')
  );
}

/**
 * Extracts SOP / print / input prompt strings from Java, C, C++, Python, or JS code
 * so the user immediately sees what input values their program expects.
 */
export function extractInputPrompts(code: string): ExtractedInputInfo {
  const lines = code.split('\n');
  const prompts: string[] = [];
  const seen = new Set<string>();

  const hasStdinRead =
    /\b(scanf|fgets|gets|getchar|cin\s*>>|getline|Scanner|nextInt|nextDouble|nextFloat|nextLong|nextLine|next\(|BufferedReader|readLine|input\s*\(|sys\.stdin|prompt\s*\(|readline)/i.test(
      code
    );

  const addPrompt = (candidate: string) => {
    const cleaned = cleanPromptText(candidate);
    if (!cleaned || cleaned.length < 2) return;
    if (isLikelyOutputOnly(cleaned)) return;
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      prompts.push(cleaned);
    }
  };

  // Track last line index containing a stdin call so we prioritize prompts before or on input lines
  let lastStdinLine = -1;
  lines.forEach((line, idx) => {
    if (
      /\b(scanf|fgets|gets|getchar|cin\s*>>|getline|nextInt|nextDouble|nextFloat|nextLong|nextLine|next\(|readLine|input\s*\(|sys\.stdin|prompt\s*\()/i.test(
        line
      )
    ) {
      lastStdinLine = idx;
    }
  });

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
      return;
    }

    // 1. Python input("...") or JS prompt("...")
    const inlineInputMatches = trimmed.matchAll(
      /\b(?:input|prompt)\s*\(\s*(['"`])((?:\\.|(?!\1).)*)\1\s*\)/g
    );
    for (const match of inlineInputMatches) {
      addPrompt(match[2]);
    }

    // If there are stdin reads in the file, only inspect print/SOP/cout lines up to the last stdin read
    const withinInputRegion = !hasStdinRead || lastStdinLine === -1 || idx <= lastStdinLine;
    if (!withinInputRegion) return;

    // 2. Java System.out.print / System.out.println / System.out.printf("...")
    const javaSopMatches = trimmed.matchAll(
      /System\.out\.(?:println|print|printf)\s*\(\s*"((?:\\.|[^"\\])*)"/g
    );
    for (const match of javaSopMatches) {
      const text = match[1];
      if (hasStdinRead || /\b(enter|input|give|type|size|number|target|array|element|value|key)\b/i.test(text)) {
        addPrompt(text);
      }
    }

    // 3. C printf("...")
    const printfMatches = trimmed.matchAll(/\bprintf\s*\(\s*"((?:\\.|[^"\\])*)"/g);
    for (const match of printfMatches) {
      const text = match[1];
      if (hasStdinRead || /\b(enter|input|give|type|size|number|target|array|element|value|key)\b/i.test(text)) {
        addPrompt(text);
      }
    }

    // 4. C++ cout << "..."
    const coutMatches = trimmed.matchAll(/\bcout\s*<<\s*"((?:\\.|[^"\\])*)"/g);
    for (const match of coutMatches) {
      const text = match[1];
      if (hasStdinRead || /\b(enter|input|give|type|size|number|target|array|element|value|key)\b/i.test(text)) {
        addPrompt(text);
      }
    }

    // 5. Python print("...") / JS console.log("...") immediately near input
    const printMatches = trimmed.matchAll(
      /\b(?:print|console\.log)\s*\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g
    );
    for (const match of printMatches) {
      const text = match[2];
      if (
        (hasStdinRead && idx < lastStdinLine) ||
        /\b(enter|input|give|type|size|number|target|array|element|value|key)\b/i.test(text)
      ) {
        addPrompt(text);
      }
    }
  });

  return {
    prompts: prompts.slice(0, 5),
    expectsStdin: hasStdinRead,
  };
}
