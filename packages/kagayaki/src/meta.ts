import type { CharsSpec, IdGroup, LineSpec, ParsedMeta } from "./types.js";

type Token = string;

const LINE_RANGE_RE = /^(\d+)(?:\s*-\s*(\d+))?(?:#([A-Za-z0-9_]+))?$/;
const CHARS_SUFFIX_RE = /^(\d+)?(?::(\d+))?(?:([#$])([A-Za-z0-9_]+))?/;

/** Upstream parity: `title="x"` / `title:'x'` yield the unquoted value. */
function stripQuotes(text: string): string {
  if (
    text.length >= 2 &&
    ((text.startsWith('"') && text.endsWith('"')) ||
      (text.startsWith("'") && text.endsWith("'")))
  ) {
    return text.slice(1, -1);
  }
  return text;
}

interface MetaOut extends ParsedMeta {}

export function parseMeta(raw: string): ParsedMeta {
  const out: MetaOut = {
    lineNumbers: false,
    lineNumbersStart: undefined,
    lines: [],
    chars: [],
    ids: new Map<string, IdGroup>(),
    title: undefined,
    caption: undefined,
    lang: undefined,
    words: [],
  };

  const tokens = splitTop(raw);
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token === undefined) {
      i++;
      continue;
    }
    const cls = classify(token);

    if (cls === "title") {
      out.title = { text: stripQuotes(token.slice(6)), raw: token };
      i++;
      continue;
    }
    if (cls === "caption") {
      out.caption = { text: stripQuotes(token.slice(8)), raw: token };
      i++;
      continue;
    }
    if (cls === "lang") {
      out.lang = token.slice(1);
      i++;
      continue;
    }

    // showLineNumbers{N} attached form
    const attached = /^showLineNumbers\{(\d+)\}$/.exec(token);
    if (attached && attached[1] !== undefined) {
      out.lineNumbers = true;
      out.lineNumbersStart = Number(attached[1]);
      i++;
      continue;
    }

    if (cls === "word") {
      if (/^showLineNumbers\d*$/.test(token)) {
        out.lineNumbers = true;
        i++;
        continue;
      }
      // `=N` line-range shorthand
      const eq = /^=(\d+)(?:-(\d+))?$/.exec(token);
      if (eq && eq[1] !== undefined) {
        const spec: LineSpec = {
          start: Number(eq[1]),
          end: eq[2] !== undefined ? Number(eq[2]) : Number(eq[1]),
        };
        out.lines.push(spec);
        i++;
        continue;
      }
      out.words.push(token);
      i++;
      continue;
    }

    if (cls === "braced") {
      // possible spaced form: `showLineNumbers {5}`
      const prev = i > 0 ? tokens[i - 1] : undefined;
      if (prev !== undefined && /^showLineNumbers\d*$/.test(prev)) {
        const start = /^\{(\d+)\}$/.exec(token);
        if (start && start[1] !== undefined) {
          out.lineNumbers = true;
          out.lineNumbersStart = Number(start[1]);
          i++;
          continue;
        }
      }
      // braced chars pattern: /pat/{occ}
      const braced = /^\{(\d+)\}$/.exec(token);
      if (braced && braced[1] !== undefined && out.chars.length > 0) {
        const last = out.chars[out.chars.length - 1];
        if (last && last.occurrence === undefined) {
          last.occurrence = Number(braced[1]);
          i++;
          continue;
        }
      }
      // braced line spec(s)
      const inner = token.slice(1, -1);
      const specs = classifyLines(inner);
      out.lines.push(...specs);
      i++;
      continue;
    }

    if (cls === "slashed") {
      const spec = parseCharsSpec(token);
      if (spec) {
        out.chars.push(spec);
        i++;
        continue;
      }
      out.words.push(token);
      i++;
      continue;
    }

    out.words.push(token);
    i++;
  }

  return out;
}

function parseCharsSpec(token: string): CharsSpec | undefined {
  if (!token.startsWith("/")) return undefined;
  const close = findClosingSlash(token, 1);
  if (close === undefined) return undefined;
  const pattern = token.slice(1, close);
  if (pattern.length === 0) return undefined;
  const rest = token.slice(close + 1);
  const spec: CharsSpec = {
    pattern,
    delimiter: token.slice(0, close + 1),
    occurrence: undefined,
    occurrenceEnd: undefined,
    id: undefined,
  };
  const suffix = CHARS_SUFFIX_RE.exec(rest);
  if (suffix) {
    if (suffix[1] !== undefined) {
      spec.occurrence = Number(suffix[1]);
      if (suffix[2] !== undefined) {
        spec.occurrenceEnd = Number(suffix[2]);
      }
    }
    if (suffix[4] !== undefined && suffix[3]) {
      spec.id = suffix[4];
    }
  }
  // attached braced occurrence: `/pat/{occ}`, `/pat/{occ}:{occEnd}`, `/pat/{occ}#id`
  if (spec.occurrence === undefined) {
    const braced = /^\{(\d+)(?::(\d+))?\}(?:#([A-Za-z0-9_]+))?/.exec(rest);
    if (braced) {
      if (braced[1] !== undefined) {
        spec.occurrence = Number(braced[1]);
      }
      if (braced[2] !== undefined) {
        spec.occurrenceEnd = Number(braced[2]);
      }
      if (braced[3] !== undefined) {
        spec.id = braced[3];
      }
    }
  }
  return spec;
}

function findClosingSlash(s: string, from: number): number | undefined {
  for (let i = from; i < s.length; i++) {
    const ch = s[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "/") return i;
  }
  return undefined;
}

/** Split on spaces, respecting ""/'' quotes, {} and // groups. */
export function splitTop(input: string): string[] {
  const out: string[] = [];
  let current = "";
  let depthBrace = 0;
  let inSlash = false;
  let quote: string | undefined;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === undefined) break;
    if (quote) {
      current += ch;
      if (ch === quote) {
        quote = undefined;
      } else if (ch === "\\" && i + 1 < input.length) {
        const next = input[i + 1];
        if (next !== undefined) {
          current += next;
          i++;
        }
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "\\") {
      current += ch;
      const next = input[i + 1];
      if (next !== undefined) {
        current += next;
        i++;
      }
      continue;
    }
    if (inSlash) {
      current += ch;
      if (ch === "/") inSlash = false;
      else if (ch === "\\") {
        const next = input[i + 1];
        if (next !== undefined) {
          current += next;
          i++;
        }
      }
      continue;
    }
    if (ch === "/") {
      inSlash = true;
      current += ch;
      continue;
    }
    if (ch === "{") {
      depthBrace++;
      current += ch;
      continue;
    }
    if (ch === "}") {
      depthBrace = Math.max(0, depthBrace - 1);
      current += ch;
      continue;
    }
    if (ch === " " && depthBrace === 0) {
      if (current.length > 0) {
        out.push(current);
        current = "";
      }
      continue;
    }
    current += ch;
  }
  if (current.length > 0) out.push(current);
  return out;
}

type TokenClass = "word" | "braced" | "slashed" | "title" | "caption" | "lang";

export function classify(token: string): TokenClass {
  if (token.startsWith("title=") || token.startsWith("title:")) {
    return "title";
  }
  if (token.startsWith("caption=") || token.startsWith("caption:")) {
    return "caption";
  }
  if (token.startsWith("#")) {
    return "lang";
  }
  if (token.startsWith("/")) {
    return "slashed";
  }
  if (token.startsWith("{") && token.endsWith("}")) {
    return "braced";
  }
  return "word";
}

export function parseLineNumbersOption(token: string): boolean | number | undefined {
  const plain = /^showLineNumbers$/.exec(token);
  if (plain) return true;
  const withStart = /^showLineNumbers\{(\d+)\}$/.exec(token);
  if (withStart && withStart[1] !== undefined) return Number(withStart[1]);
  return undefined;
}

function classifyLines(inner: string): LineSpec[] {
  const out: LineSpec[] = [];
  for (const part of inner.split(",")) {
    const trimmed = part.trim();
    if (trimmed.length === 0) continue;
    // `=N` shorthand (also `{=2-3}`): highlights line N
    const eq = /^=(\d+)(?:-(\d+))?$/.exec(trimmed);
    if (eq && eq[1] !== undefined) {
      out.push({
        start: Number(eq[1]),
        end: eq[2] !== undefined ? Number(eq[2]) : Number(eq[1]),
      });
      continue;
    }
    const m = LINE_RANGE_RE.exec(trimmed);
    if (!m || m[1] === undefined) continue;
    const start = Number(m[1]);
    const end = m[2] !== undefined ? Number(m[2]) : start;
    const spec: LineSpec = { start, end };
    if (m[3] !== undefined) {
      spec.id = m[3];
    }
    out.push(spec);
  }
  return out;
}
