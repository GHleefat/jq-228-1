export interface SpecificityBreakdown {
  ids: string[];
  classes: string[];
  attributes: string[];
  pseudoClasses: string[];
  elements: string[];
  pseudoElements: string[];
}

export interface SpecificityResult {
  a: number;
  b: number;
  c: number;
  total: number;
  selector: string;
  breakdown: SpecificityBreakdown;
  valid: boolean;
  error?: string;
}

const PSEUDO_ELEMENTS_SINGLE_COLON = [
  "first-line",
  "first-letter",
  "before",
  "after",
];

const PSEUDO_CLASSES_NO_ARG = [
  "link",
  "visited",
  "hover",
  "active",
  "focus",
  "focus-within",
  "focus-visible",
  "target",
  "root",
  "empty",
  "enabled",
  "disabled",
  "checked",
  "indeterminate",
  "default",
  "required",
  "optional",
  "valid",
  "invalid",
  "in-range",
  "out-of-range",
  "read-only",
  "read-write",
  "placeholder-shown",
  "fullscreen",
  "defined",
  "host",
];

const PSEUDO_CLASSES_WITH_ARG = [
  "not",
  "is",
  "where",
  "has",
  "nth-child",
  "nth-last-child",
  "nth-of-type",
  "nth-last-of-type",
  "lang",
  "host-context",
];

export function calculateSpecificity(selector: string): SpecificityResult {
  const result: SpecificityResult = {
    a: 0,
    b: 0,
    c: 0,
    total: 0,
    selector: selector.trim(),
    breakdown: {
      ids: [],
      classes: [],
      attributes: [],
      pseudoClasses: [],
      elements: [],
      pseudoElements: [],
    },
    valid: true,
  };

  const trimmed = selector.trim();
  if (!trimmed) {
    result.valid = false;
    result.error = "选择器不能为空";
    return result;
  }

  if (trimmed.includes("@") || trimmed.includes("/*")) {
    result.valid = false;
    result.error = "请输入有效的 CSS 选择器";
    return result;
  }

  try {
    parseSelector(trimmed, result);
  } catch (e) {
    result.valid = false;
    result.error = "解析失败，请检查选择器语法";
  }

  result.total = result.a * 10000 + result.b * 100 + result.c;
  return result;
}

function parseSelector(fullSelector: string, result: SpecificityResult) {
  const parts = fullSelector.split(/\s*,\s*/);
  for (const part of parts) {
    parseSingleSelector(part, result);
  }
}

function parseSingleSelector(sel: string, result: SpecificityResult) {
  if (!sel) return;

  let remaining = sel;
  const tokens: { type: string; value: string; inner?: string }[] = [];

  while (remaining.length > 0) {
    remaining = remaining.replace(/^\s+/, "");
    if (!remaining) break;

    if (remaining.startsWith("::")) {
      const match = remaining.match(/^::([a-zA-Z-]+)(\([^)]*\))?/);
      if (match) {
        tokens.push({ type: "pseudoElement", value: match[0] });
        remaining = remaining.slice(match[0].length);
        continue;
      }
    }

    if (remaining.startsWith(":")) {
      const peMatch = remaining.match(/^:([a-zA-Z-]+)(\([^)]*\))?/);
      if (peMatch) {
        const name = peMatch[1].toLowerCase();
        if (PSEUDO_ELEMENTS_SINGLE_COLON.includes(name)) {
          tokens.push({ type: "pseudoElement", value: peMatch[0] });
        } else if (
          PSEUDO_CLASSES_NO_ARG.includes(name) ||
          PSEUDO_CLASSES_WITH_ARG.includes(name) ||
          peMatch[2]
        ) {
          if (name === "where") {
            tokens.push({ type: "pseudoClassWhere", value: peMatch[0] });
          } else if (name === "not" || name === "is" || name === "has") {
            tokens.push({
              type: "pseudoClassArg",
              value: peMatch[0],
              inner: peMatch[2]?.slice(1, -1) || "",
            });
          } else {
            tokens.push({ type: "pseudoClass", value: peMatch[0] });
          }
        } else {
          tokens.push({ type: "pseudoClass", value: peMatch[0] });
        }
        remaining = remaining.slice(peMatch[0].length);
        continue;
      }
    }

    if (remaining.startsWith("#")) {
      const match = remaining.match(/^#([a-zA-Z_][\w-]*)/);
      if (match) {
        tokens.push({ type: "id", value: match[0] });
        remaining = remaining.slice(match[0].length);
        continue;
      }
    }

    if (remaining.startsWith(".")) {
      const match = remaining.match(/^\.([a-zA-Z_][\w-]*)/);
      if (match) {
        tokens.push({ type: "class", value: match[0] });
        remaining = remaining.slice(match[0].length);
        continue;
      }
    }

    if (remaining.startsWith("[")) {
      let depth = 0;
      let end = -1;
      for (let i = 0; i < remaining.length; i++) {
        if (remaining[i] === "[") depth++;
        if (remaining[i] === "]") {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (end >= 0) {
        tokens.push({ type: "attribute", value: remaining.slice(0, end + 1) });
        remaining = remaining.slice(end + 1);
        continue;
      }
    }

    if (remaining.startsWith("*")) {
      tokens.push({ type: "universal", value: "*" });
      remaining = remaining.slice(1);
      continue;
    }

    if (/^[>+~]/.test(remaining)) {
      tokens.push({ type: "combinator", value: remaining[0] });
      remaining = remaining.slice(1);
      continue;
    }

    if (/^[a-zA-Z]/.test(remaining)) {
      const match = remaining.match(/^([a-zA-Z][\w-]*)/);
      if (match) {
        tokens.push({ type: "element", value: match[0] });
        remaining = remaining.slice(match[0].length);
        continue;
      }
    }

    if (remaining[0] === "|") {
      const match = remaining.match(/^\|([a-zA-Z][\w-]*)?/);
      if (match) {
        remaining = remaining.slice(match[0].length);
        continue;
      }
    }

    remaining = remaining.slice(1);
  }

  for (const token of tokens) {
    switch (token.type) {
      case "id":
        result.a++;
        result.breakdown.ids.push(token.value);
        break;
      case "class":
        result.b++;
        result.breakdown.classes.push(token.value);
        break;
      case "attribute":
        result.b++;
        result.breakdown.attributes.push(token.value);
        break;
      case "pseudoClass":
      case "pseudoClassArg":
        result.b++;
        result.breakdown.pseudoClasses.push(token.value);
        if (token.type === "pseudoClassArg" && token.inner) {
          parseSingleSelector(token.inner, result);
        }
        break;
      case "pseudoElement":
        result.c++;
        result.breakdown.pseudoElements.push(token.value);
        break;
      case "element":
        result.c++;
        result.breakdown.elements.push(token.value);
        break;
    }
  }
}

export function compareSpecificity(
  a: SpecificityResult,
  b: SpecificityResult,
): -1 | 0 | 1 {
  if (a.a !== b.a) return a.a > b.a ? 1 : -1;
  if (a.b !== b.b) return a.b > b.b ? 1 : -1;
  if (a.c !== b.c) return a.c > b.c ? 1 : -1;
  return 0;
}

export interface ConflictRule {
  id: string;
  selector: string;
  declarations: string;
  order: number;
}

export interface ParsedDeclaration {
  property: string;
  value: string;
  important: boolean;
}

export function parseDeclarations(declarations: string): ParsedDeclaration[] {
  const result: ParsedDeclaration[] = [];
  const parts = declarations
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean);
  for (const part of parts) {
    const colonIdx = part.indexOf(":");
    if (colonIdx < 0) continue;
    const property = part.slice(0, colonIdx).trim().toLowerCase();
    let value = part.slice(colonIdx + 1).trim();
    let important = false;
    if (value.includes("!important")) {
      important = true;
      value = value.replace(/!important/gi, "").trim();
    }
    if (property && value) {
      result.push({ property, value, important });
    }
  }
  return result;
}

export interface SimulationResult {
  resolvedStyles: Record<
    string,
    { value: string; ruleId: string; selector: string }
  >;
  rankedRules: (ConflictRule & { specificity: SpecificityResult })[];
}

export function simulateConflict(rules: ConflictRule[]): SimulationResult {
  const rankedRules = rules
    .map((r) => ({ ...r, specificity: calculateSpecificity(r.selector) }))
    .sort((x, y) => {
      const cmp = compareSpecificity(x.specificity, y.specificity);
      if (cmp !== 0) return cmp;
      return x.order - y.order;
    });

  const resolvedStyles: SimulationResult["resolvedStyles"] = {};
  const importantStyles: Record<
    string,
    { value: string; ruleId: string; selector: string }
  > = {};

  for (const rule of rankedRules) {
    const decls = parseDeclarations(rule.declarations);
    for (const decl of decls) {
      if (decl.important) {
        importantStyles[decl.property] = {
          value: decl.value,
          ruleId: rule.id,
          selector: rule.selector,
        };
      } else {
        resolvedStyles[decl.property] = {
          value: decl.value,
          ruleId: rule.id,
          selector: rule.selector,
        };
      }
    }
  }

  return {
    resolvedStyles: { ...resolvedStyles, ...importantStyles },
    rankedRules,
  };
}
