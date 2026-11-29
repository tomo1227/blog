import type { Element, ElementContent, Root, Text } from "hast";
import type { Plugin } from "unified";
import { createCachedHighlighter, ensureLanguage } from "./cache.js";
import { parseMeta } from "./meta.js";
import { transformInlineCode } from "./inline.js";
import { createCopyButton, createCopyButtonStyle } from "./copyButton.js";
import type { CharsSpec, LineSpec, KagayakiOptions, ThemeInput } from "./types.js";

type HastParent = Root | Element;

interface ThemeSetup {
  themes: Record<string, string>;
  themeNames: string[];
  dataTheme: string;
}

function flattenTheme(theme: ThemeInput): ThemeSetup {
  if (typeof theme === "string") {
    return { themes: { dark: theme }, themeNames: [theme], dataTheme: theme };
  }
  const themeNames = Object.values(theme);
  return { themes: { ...theme }, themeNames, dataTheme: themeNames.join(" ") };
}

function isParent(node: ElementContent): node is Element {
  return node.type === "element";
}

function getClassList(el: Element): unknown[] {
  const props = el.properties as Record<string, unknown> | undefined;
  if (!props) return [];
  const out: unknown[] = [];
  for (const key of ["className", "class"]) {
    const value = props[key];
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      out.push(...value);
    } else if (typeof value === "string") {
      out.push(...value.split(/\s+/));
    }
  }
  return out;
}

function getLangFromCode(classList: unknown[]): string | undefined {
  for (const cls of classList) {
    if (typeof cls === "string" && cls.startsWith("language-")) {
      return cls.slice("language-".length);
    }
  }
  return undefined;
}

function parseLang(classList: unknown[]): string {
  return getLangFromCode(classList) ?? "plaintext";
}

function getRawMeta(codeEl: Element): string {
  const data = codeEl.data as { meta?: unknown } | undefined;
  if (typeof data?.meta === "string") {
    return data.meta;
  }
  const props = codeEl.properties as Record<string, unknown> | undefined;
  const metastring = props?.metastring ?? props?.meta;
  return typeof metastring === "string" ? metastring : "";
}

function getElementText(el: Element): string {
  let text = "";
  for (const child of el.children) {
    if (child.type === "text") {
      text += child.value;
    } else if (child.type === "element") {
      text += getElementText(child);
    }
  }
  return text;
}

function makeElement(
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[],
): Element {
  return { type: "element", tagName, properties, children };
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function filterShikiClasses(el: Element, themeNames: string[]): void {
  const props = el.properties as Record<string, unknown> | undefined;
  if (!props) return;
  const re = new RegExp(`^(?:shiki|${themeNames.map(escapeRe).join("|")})`);
  for (const key of ["className", "class"]) {
    if (!(key in props)) continue;
    const value = props[key];
    const list = Array.isArray(value)
      ? value
      : typeof value === "string"
        ? value.split(/\s+/)
        : undefined;
    if (!list) continue;
    const filtered = list.filter((c) => typeof c !== "string" || !re.test(c));
    props[key] = Array.isArray(value) ? filtered : filtered.join(" ");
    if ((props[key] as unknown[]).length === 0) delete props[key];
  }
}

function stripTrailingNewline(children: ElementContent[]): ElementContent[] {
  const out = [...children];
  for (let i = out.length - 1; i >= 0; i--) {
    const child = out[i];
    if (!child) continue;
    if (child.type === "text" && child.value.endsWith("\n")) {
      out[i] = { ...child, value: child.value.replace(/\n$/, "") };
      return out;
    }
    if (child.type === "element") {
      const inner = stripTrailingNewline(child.children);
      if (inner !== child.children) {
        out[i] = { ...child, children: inner };
      }
      return out;
    }
  }
  return out;
}

export const rehypeKagayaki: Plugin<[KagayakiOptions?], Root> = function rehypeKagayakiPlugin(
  userOptions,
) {
  const options = userOptions ?? ({} as KagayakiOptions);
  const {
    themes,
    defaultLang = "plaintext",
    keepBackground = true,
    grid = true,
    copyButton,
    transformers = [],
    bypassInlineCode = false,
    onVisitLine,
    onVisitHighlightedLine,
    onVisitHighlightedChars,
    onVisitTitle,
    onVisitCaption,
  } = options;
  const themeSetup = flattenTheme(themes);

  return async (tree: Root) => {
    const highlighter = await createCachedHighlighter(themeSetup.themes);
    const { codeToHast } = await import("shiki");
    let copyStyleInjected = false;

    const highlightInline = async (code: string, lang: string): Promise<ElementContent[]> => {
      const run = async (): Promise<ElementContent[]> => {
        const result = await codeToHast(code, {
          lang,
          themes: themeSetup.themes,
          defaultColor: false,
          structure: "inline",
        } as never) as unknown as Root;
        const out: ElementContent[] = [];
        for (const child of result.children) {
          if (child.type === "element") {
            out.push(child);
          }
        }
        if (out.length === 0) out.push({ type: "text", value: code });
        return out;
      };
      try {
        return await run();
      } catch {
        const loaded = await ensureLanguage(highlighter, lang);
        if (!loaded) return [{ type: "text", value: code }];
        try {
          return await run();
        } catch {
          return [{ type: "text", value: code }];
        }
      }
    };

    const inlineContext = {
      highlight: highlightInline,
      themeVars: (lang: string): string | undefined => {
        if (lang.startsWith("token:")) return undefined;
        return themeSetup.dataTheme;
      },
    };

    await transformInlineCode(tree, inlineContext, { bypassInlineCode });

    type BlockTarget = { parent: HastParent; index: number; pre: Element; code: Element };
    const blocks: BlockTarget[] = [];
    const collectBlocks = (parent: HastParent): void => {
      for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children[i];
        if (!child) continue;
        if (child.type === "element" && child.tagName === "pre") {
          const first = child.children[0];
          if (
            child.children.length === 1 &&
            first &&
            first.type === "element" &&
            first.tagName === "code"
          ) {
            blocks.push({ parent, index: i, pre: child, code: first });
          }
          continue;
        }
        if (child.type !== "doctype" && isParent(child)) {
          collectBlocks(child);
        }
      }
    };
    collectBlocks(tree);

    for (const block of blocks) {
      const { parent, index, pre, code } = block;
      const lang = parseLang(getClassList(code));
      const rawMeta = getRawMeta(code);
      if (lang === "math") continue;

      let source = getElementText(code);
      source = source.replace(/\n$/, "");

      const parsed = parseMeta(rawMeta);
      const metaPayload = { __raw: rawMeta };

      const shikiOptions = {
        lang,
        themes: themeSetup.themes,
        defaultColor: false,
        transformers: transformers as never[],
        meta: metaPayload,
      };

      let hast: Root | undefined;
      try {
        hast = await codeToHast(source, shikiOptions as never) as unknown as Root;
      } catch {
        const loaded = await ensureLanguage(highlighter, lang);
        const retryLang = loaded ? lang : "plaintext";
        try {
          hast = await codeToHast(
            source,
            { ...shikiOptions, lang: retryLang } as never,
          ) as unknown as Root;
        } catch {
          continue;
        }
      }
      if (!hast) continue;

      const resultPre = hast.children.find(
        (c): c is Element => c.type === "element" && c.tagName === "pre",
      );
      if (!resultPre) continue;
      const resultCode = resultPre.children.find(
        (c): c is Element => c.type === "element" && c.tagName === "code",
      );
      if (!resultCode) continue;

      filterShikiClasses(resultPre, themeSetup.themeNames);
      filterShikiClasses(resultCode, themeSetup.themeNames);
      if (!keepBackground) {
        delete (resultPre.properties as Record<string, unknown>).style;
      }

      resultCode.properties = {
        ...(resultCode.properties as Record<string, unknown>),
        dataLanguage: lang,
        dataTheme: themeSetup.dataTheme,
      };
      resultPre.properties = {
        ...(resultPre.properties as Record<string, unknown>),
        dataLanguage: lang,
        dataTheme: themeSetup.dataTheme,
      };

      if (grid) {
        const style = (resultCode.properties as Record<string, unknown>).style;
        const styleStr = typeof style === "string" ? style : "";
        (resultCode.properties as Record<string, unknown>).style = styleStr
          ? `${styleStr};display: grid;`
          : "display: grid;";
      }

      resultCode.children = stripTrailingNewline(resultCode.children);

      const lineSpecs: LineSpec[] = parsed.lines;
      let lineIndex = 0;
      let maxDigits = 0;
      for (const child of resultCode.children) {
        if (child.type !== "element") continue;
        lineIndex++;
        const lineNo = parsed.lineNumbersStart ? parsed.lineNumbersStart - 1 + lineIndex : lineIndex;
        if (String(lineNo).length > maxDigits) maxDigits = String(lineNo).length;

        if (onVisitLine) onVisitLine(child, lineIndex);

        if (parsed.lineNumbers) {
          (child.properties as Record<string, unknown>)["data-line"] = "";
        }

        const spec = lineSpecs.find((s) => lineIndex >= s.start && lineIndex <= s.end);
        if (spec) {
          (child.properties as Record<string, unknown>)["data-highlighted-line"] = "";
          if (spec.id) {
            (child.properties as Record<string, unknown>)["data-highlighted-line-id"] = spec.id;
          }
          if (onVisitHighlightedLine) onVisitHighlightedLine(child);
        }
      }

      if (parsed.lineNumbers) {
        (resultCode.properties as Record<string, unknown>)["data-line-numbers"] = "";
        if (parsed.lineNumbersStart) {
          const style = (resultCode.properties as Record<string, unknown>).style;
          const styleStr = typeof style === "string" ? style : "";
          (resultCode.properties as Record<string, unknown>).style =
            `${styleStr};counter-set: line ${parsed.lineNumbersStart - 1};`;
        }
        (resultCode.properties as Record<string, unknown>)["data-line-numbers-max-digits"] =
          String(maxDigits);
      }

      for (const spec of parsed.chars) {
        highlightChars(resultCode, spec, onVisitHighlightedChars);
      }

      const figureChildren: ElementContent[] = [];
      if (parsed.title) {
        const titleEl = makeElement(
          parsed.caption ? "div" : "figcaption",
          {
            "data-rehype-pretty-code-title": "",
            class: "rehype-pretty-code-title",
          },
          [{ type: "text", value: parsed.title.text }],
        );
        if (onVisitTitle) onVisitTitle(titleEl);
        figureChildren.push(titleEl);
      }
      figureChildren.push(resultPre);
      if (parsed.caption) {
        const captionEl = makeElement(
          "figcaption",
          {
            "data-rehype-pretty-code-caption": "",
            class: "rehype-pretty-code-caption",
          },
          [{ type: "text", value: parsed.caption.text }],
        );
        if (onVisitCaption) onVisitCaption(captionEl);
        figureChildren.push(captionEl);
      }

      if (copyButton) {
        const button = createCopyButton(source, copyButton);
        resultCode.children = [...resultCode.children, button];
        if (!copyStyleInjected) {
          figureChildren.unshift(createCopyButtonStyle(copyButton));
          copyStyleInjected = true;
        }
      }

      const figure = makeElement("figure", { "data-rehype-pretty-code-figure": "" }, figureChildren);
      parent.children[index] = figure;
    }
  };
};

function highlightChars(
  code: Element,
  spec: CharsSpec,
  onVisitHighlightedChars: KagayakiOptions["onVisitHighlightedChars"],
): void {
  if (!spec.pattern) return;
  const source = getElementText(code);

  const matches: { start: number; end: number }[] = [];
  let re: RegExp;
  try {
    re = new RegExp(spec.pattern, "g");
  } catch {
    return;
  }
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) {
    matches.push({ start: m.index, end: m.index + m[0].length });
    if (m[0].length === 0) re.lastIndex++;
    if (matches.length >= 1000) break;
  }

  const selected = selectMatches(matches, spec);

  // Segments are rebuilt per match to stay valid after siblings mutate.
  for (const match of selected) {
    const segments: Segment[] = [];
    const spans = collectSpans(code);
    for (const span of spans) {
      const spanStart = span.start;
      const spanEnd = span.start + span.textLength;
      if (spanStart < match.end && spanEnd > match.start) {
        segments.push({ el: span.el, node: span.node, index: span.index, start: spanStart, length: span.textLength, style: span.style });
      }
    }
    if (segments.length === 0) continue;

    const markChildren: ElementContent[] = [];
    for (const seg of segments) {
      const tn = seg.node;
      const before = match.start > seg.start ? match.start - seg.start : 0;
      const after =
        match.end < seg.start + seg.length ? seg.start + seg.length - match.end : 0;
      const matched = seg.length - before - after;
      const pieces: ElementContent[] = [];
      if (before > 0) pieces.push({ type: "text", value: tn.value.slice(0, before) });
      const inner = makeElement("span", { style: seg.style }, [
        { type: "text", value: tn.value.slice(before, before + matched) },
      ]);
      pieces.push(inner);
      if (after > 0) pieces.push({ type: "text", value: tn.value.slice(before + matched) });
      if (pieces.length === 1 && pieces[0] !== undefined) {
        seg.el.children[seg.index] = pieces[0];
      } else {
        seg.el.children.splice(seg.index, 1, ...pieces);
      }
      markChildren.push(inner);
    }
    if (markChildren.length === 0) continue;
    const markProps: Element["properties"] = {
      "data-highlighted-chars": "",
    };
    if (spec.id) markProps["data-chars-id"] = spec.id;
    if (markChildren.length > 1) {
      markProps["data-highlighted-chars-mark"] = "";
    }
    const mark = makeElement("mark", markProps, markChildren);
    const firstSeg = segments[0];
    if (firstSeg) {
      const insertIdx = firstSeg.el.children.findIndex((c) => c === markChildren[0]);
      if (insertIdx !== -1) {
        firstSeg.el.children.splice(insertIdx, markChildren.length, mark);
      }
    }
    if (onVisitHighlightedChars) onVisitHighlightedChars(mark, spec.id);
  }
}

interface Segment {
  el: Element;
  node: Text;
  index: number;
  start: number;
  length: number;
  style: string;
}

function collectSpans(code: Element): { el: Element; node: Text; index: number; start: number; textLength: number; style: string }[] {
  const out: { el: Element; node: Text; index: number; start: number; textLength: number; style: string }[] = [];
  const walk = (el: Element, offset: number, inheritedStyle: string): number => {
    let cursor = offset;
    const elStyle = (el.properties as Record<string, unknown>).style;
    const ownStyle = typeof elStyle === "string" && elStyle.length > 0 ? elStyle : inheritedStyle;
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i];
      if (!child) continue;
      if (child.type === "text") {
        if (child.value.length > 0) {
          out.push({ el, node: child, index: i, start: cursor, textLength: child.value.length, style: ownStyle });
        }
        cursor += child.value.length;
      } else if (child.type === "element") {
        cursor = walk(child, cursor, ownStyle);
      }
    }
    return cursor;
  };
  walk(code, 0, "");
  return out;
}

function selectMatches(
  matches: { start: number; end: number }[],
  spec: CharsSpec,
): { start: number; end: number }[] {
  if (matches.length === 0) return [];
  const occ = spec.occurrence;
  const occEnd = spec.occurrenceEnd;
  if (occ !== undefined && occEnd !== undefined) {
    if (occEnd < occ) return [];
    return matches.slice(occ - 1, occEnd);
  }
  if (occ !== undefined) {
    const picked = matches[occ - 1];
    return picked ? [picked] : [];
  }
  if (matches.length === 1) return matches;
  return [];
}
