import type { Element } from "hast";

export interface LineSpec {
  start: number;
  end: number;
  /** `#id` / `$id` suffix on a braced range: `{1-2#r}`. */
  id?: string;
}

export interface CharsSpec {
  pattern: string;
  delimiter: string;
  occurrence: number | undefined;
  /** Inclusive end for occurrence ranges: `/foo/1:2` selects occurrences 1..2. */
  occurrenceEnd: number | undefined;
  id: string | undefined;
}

export type IdGroup = "#" | "$";

export interface TitleSpec {
  text: string;
  raw: string;
}

export interface CaptionSpec {
  text: string;
  raw: string;
}

export interface ParsedMeta {
  lineNumbers: boolean;
  lineNumbersStart: number | undefined;
  lines: LineSpec[];
  chars: CharsSpec[];
  ids: Map<string, IdGroup>;
  title: TitleSpec | undefined;
  caption: CaptionSpec | undefined;
  lang: string | undefined;
  words: string[];
}

export type ThemeInput = string | Record<string, string>;

export type MaybePromise<T> = T | Promise<T>;

export interface MetaOptions {
  title?: string;
  caption?: string;
  lineNumbers?: boolean | number;
  lines?: LineSpec[];
  chars?: CharsSpec[];
}

export interface ShikishiOptions {
  /** Shiki theme(s). A string means a single (dark) theme; an object maps custom keys to theme names. */
  themes: ThemeInput;
  /** Language used when a code block has no `language-*` class. Default "plaintext". */
  defaultLang?: string;
  /** Keep the shiki-computed background on <pre>. Default true. */
  keepBackground?: boolean;
  /** Use CSS grid layout for line numbers. Default true. */
  grid?: boolean;
  /** Copy-button config. Omit to disable the button. */
  copyButton?: {
    visibility?: "hover" | "always";
    feedbackDuration?: number;
    copyIcon?: string;
    successIcon?: string;
    copyLabel?: string;
    copiedLabel?: string;
  };
  /** Shiki transformers run inside codeToHast (e.g. transformerNotationDiff). */
  transformers?: unknown[];
  /** Skip inline-code highlighting entirely (still unescapes `\{:lang}` forms). */
  bypassInlineCode?: boolean;
  onVisitLine?: (element: Element, line: number) => void;
  onVisitHighlightedLine?: (element: Element) => void;
  onVisitHighlightedChars?: (element: Element, id: string | undefined) => void;
  onVisitTitle?: (element: Element) => void;
  onVisitCaption?: (element: Element) => void;
}

export type { Element };
