import type { Element, ElementContent, Root } from "hast";
import type { ShikishiOptions } from "./types.js";

export const INLINE_LANG_RE = /\{:([a-zA-Z][\w.-]*)\}$/;
export const SCOPE_RE = /^\{\.?([\w.-]+)\}$/;
// `\{:js}` or `\{{:js}` (any brace depth) escapes to the literal braced text
export const ESCAPED_PREFIX_RE = /^\\(\{+):([a-zA-Z][\w.-]*)\}$/;
export interface InlineHighlightContext {
  highlight: (code: string, lang: string) => Promise<ElementContent[]>;
  themeVars: (lang: string) => string | undefined;
}

interface InlineJob {
  type: "replace" | "highlight";
  parent: Element;
  index: number;
  text: string;
  lang?: string;
}

function wrapInline(
  children: ElementContent[],
  lang: string,
  theme: string | undefined,
): ElementContent {
  const codeEl: Element = {
    type: "element",
    tagName: "code",
    properties: {
      dataLanguage: lang,
      ...(theme ? { dataTheme: theme } : {}),
    },
    children,
  };
  return {
    type: "element",
    tagName: "span",
    properties: {},
    children: [codeEl],
  };
}

export async function transformInlineCode(
  root: Root,
  context: InlineHighlightContext,
  options: { bypassInlineCode: boolean },
): Promise<void> {
  if (options.bypassInlineCode) return;

  const jobs: InlineJob[] = [];

  const visit = (parent: Element | Root, ancestors: Element[]): void => {
    for (let i = 0; i < parent.children.length; i++) {
      const child = parent.children[i];
      if (!child) continue;
      if (child.type === "text") {
        const value = child.value;
        if (!value.includes("{:")) continue;
        if (value.includes("\n")) continue;

        // block code (pre > code) is handled by the block pipeline
        const insideBlockCode =
          parent.type === "element" &&
          parent.tagName === "code" &&
          ancestors[ancestors.length - 1]?.tagName === "pre";
        if (insideBlockCode) continue;

        // `\{:js}`/`\{{:js}` (with optional prefix) → escaped; INLINE_LANG_RE only
        // sees the un-escaped tail, so test the raw value instead
        const escapedSuffix = /^(.*?)\\(\{+):([a-zA-Z][\w.-]*)\}$/.exec(value);
        if (
          escapedSuffix &&
          escapedSuffix[1] !== undefined &&
          escapedSuffix[2] !== undefined &&
          escapedSuffix[3] !== undefined
        ) {
          // unescape exactly one backslash, keep the rest of the braces
          jobs.push({
            type: "replace",
            parent: parent as Element,
            index: i,
            text: `${escapedSuffix[1]}${"{".repeat(escapedSuffix[2].length - 1)}{:${escapedSuffix[3]}}`,
            lang: escapedSuffix[3],
          });
          continue;
        }
        const match = INLINE_LANG_RE.exec(value);
        if (match && match[1] !== undefined) {
          jobs.push({
            type: "highlight",
            parent: parent as Element,
            index: i,
            text: value.slice(0, value.length - match[0].length),
            lang: match[1],
          });
          continue;
        }
        const scope = SCOPE_RE.exec(value);
        if (scope && scope[1] !== undefined) {
          jobs.push({
            type: "replace",
            parent: parent as Element,
            index: i,
            text: "",
            lang: scope[1],
          });
        }
        continue;
      }
      if (child.type === "element") {
        visit(child, [...ancestors, child]);
      }
    }
  };
  visit(root, []);

  const highlightJobs: InlineJob[] = [];
  for (const job of jobs) {
    if (job.type === "replace") {
      // escape `\{:js}` → literal text
      if (job.text.length > 0) {
        job.parent.children[job.index] = { type: "text", value: job.text };
      } else {
        // token-scope `{:string}` → empty code placeholder
        const token = job.lang ?? "";
        job.parent.children[job.index] = wrapInline([], `token:${token}`, context.themeVars(`token:${token}`));
      }
      continue;
    }
    highlightJobs.push(job);
  }

  await Promise.all(
    highlightJobs.map(async (job) => {
      const lang = job.lang ?? "plaintext";
      let children: ElementContent[];
      try {
        children = await context.highlight(job.text, lang);
      } catch {
        children = [{ type: "text", value: job.text }];
      }
      const theme = context.themeVars(lang);
      job.parent.children[job.index] = wrapInline(children, lang, theme);
    }),
  );
}
