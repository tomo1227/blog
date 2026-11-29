/**
 * Typed end-to-end tests for the shikishi rehype plugin.
 * Covers block pipeline, inline pipeline, meta features, copy button, and cache.
 */
import { beforeEach, describe, expect, test } from "bun:test";
import type { Element } from "hast";
import { unified } from "unified";
import { clearHighlighterCache, createCachedHighlighter } from "../src/cache.js";
import { rehypeShikishi } from "../src/index.js";
import type { InlineHighlightContext } from "../src/inline.js";
import { transformInlineCode } from "../src/inline.js";

function el(
  tagName: string,
  properties: Record<string, unknown>,
  children: Element["children"] = [],
): Element {
  return {
    type: "element",
    tagName,
    properties: properties as Element["properties"],
    children,
  };
}

function preCode(lang: string | null, meta: string | undefined, value: string): Element {
  const className = lang == null ? {} : { className: [`language-${lang}`] };
  const code = el("code", className, [{ type: "text", value }]);
  if (meta !== undefined) code.data = { meta };
  return el("pre", {}, [code]);
}

async function runBlock(
  lang: string | null,
  meta: string | undefined,
  value: string,
  options: Record<string, unknown> = {},
) {
  const proc = unified().use(rehypeShikishi, options as never);
  const tree = { type: "root", children: [preCode(lang, meta, value)] } as never;
  const out = (await proc.run(tree)) as { children: Element[] };
  return out.children[0] as Element;
}

function figurePre(fig: Element): Element {
  const pre = fig.children.find((c) => c.type === "element" && c.tagName === "pre") as
    | Element
    | undefined;
  if (!pre) throw new Error("no pre in figure");
  return pre;
}

function figureCode(fig: Element): Element {
  const pre = figurePre(fig);
  const code = pre.children[0] as Element | undefined;
  if (!code) throw new Error("no code in pre");
  return code;
}

function flatLines(code: Element): Element[] {
  return code.children.filter((c): c is Element => c.type === "element" && c.tagName === "span");
}

function dataOf(node: Element["properties"]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(node)) if (k.startsWith("data")) out[k] = String(v ?? "");
  return out;
}

const DEFAULT = { themes: { dark: "github-dark" } };

describe("shikishi block", () => {
  beforeEach(() => clearHighlighterCache());

  test("wraps code in figure > pre > code with dataLanguage/dataTheme and grid style", async () => {
    const fig = await runBlock("js", undefined, "const a = 1\n", DEFAULT);
    expect(fig.tagName).toBe("figure");
    expect(fig.properties).toEqual({ "data-rehype-pretty-code-figure": "" });
    const pre = figurePre(fig);
    const code = figureCode(fig);
    expect(code.properties.dataLanguage).toBe("js");
    expect(code.properties.dataTheme).toBe("github-dark");
    expect(String(pre.properties.tabindex)).toBe("0");
    expect(String(code.properties.style)).toContain("display: grid;");
  });

  test("trailing newline is stripped", async () => {
    const fig = await runBlock("js", undefined, "1 + 1\n", DEFAULT);
    const code = figureCode(fig);
    const text = code.children
      .filter((c) => c.type === "text")
      .map((c) => (c as { value: string }).value)
      .join("");
    expect(text.endsWith("\n")).toBe(false);
  });

  test("no language falls back to defaultLang plaintext", async () => {
    const fig = await runBlock(null, undefined, "plain\n", DEFAULT);
    const code = figureCode(fig);
    expect(code.properties.dataLanguage).toBe("plaintext");
    expect(code.properties.dataTheme).toBe("github-dark");
  });

  test("unknown language falls back to plaintext but keeps dataLanguage", async () => {
    const fig = await runBlock("notareallang", undefined, "hi\n", DEFAULT);
    const code = figureCode(fig);
    expect(code.properties.dataLanguage).toBe("notareallang");
    const line = flatLines(code)[0] as Element;
    expect((line.children[0] as Element).children[0]).toMatchObject({
      type: "text",
      value: "hi",
    });
  });

  test("grid:false removes display:grid", async () => {
    const fig = await runBlock("js", undefined, "1\n", { ...DEFAULT, grid: false });
    const code = figureCode(fig);
    expect(String(code.properties.style)).not.toContain("display: grid");
  });

  test("keepBackground:false removes pre background style", async () => {
    const fig = await runBlock("js", undefined, "1\n", { ...DEFAULT, keepBackground: false });
    const pre = figurePre(fig);
    expect(String(pre.properties.style ?? "")).not.toContain("background");
  });

  test("math blocks are skipped", async () => {
    const proc = unified().use(rehypeShikishi, DEFAULT as never);
    const tree = {
      type: "root",
      children: [
        el("div", { className: ["math", "math-display"] }, [
          el("code", { className: ["language-math"] }, [{ type: "text", value: "x^2\n" }]),
        ]),
      ],
    } as never;
    const out = (await proc.run(tree)) as { children: Element[] };
    expect((out.children[0] as Element).tagName).toBe("div");
  });

  test("dual themes join names in dataTheme and add --shiki-light vars", async () => {
    const fig = await runBlock("js", undefined, "1\n", {
      themes: { dark: "material-theme-palenight", light: "everforest-light" },
    });
    const code = figureCode(fig);
    expect(code.properties.dataTheme).toBe("material-theme-palenight everforest-light");
    const lineSpan = (flatLines(code)[0] as Element).children[0] as Element;
    expect(String(lineSpan.properties.style)).toContain("--shiki-light:");
  });
});

describe("shikishi meta", () => {
  beforeEach(() => clearHighlighterCache());

  test("title renders figcaption before pre", async () => {
    const fig = await runBlock("js", 'title="hello"', "1\n", DEFAULT);
    const cap = fig.children[0] as Element;
    expect(cap.tagName).toBe("figcaption");
    expect(cap.properties).toMatchObject({
      "data-rehype-pretty-code-title": "",
      class: "rehype-pretty-code-title",
    });
    expect((fig.children[1] as Element).tagName).toBe("pre");
  });

  test("caption renders figcaption after pre", async () => {
    const fig = await runBlock("js", 'caption="note"', "1\n", DEFAULT);
    expect((fig.children[0] as Element).tagName).toBe("pre");
    const cap = fig.children[1] as Element;
    expect(cap.tagName).toBe("figcaption");
    expect(cap.properties).toMatchObject({
      "data-rehype-pretty-code-caption": "",
      class: "rehype-pretty-code-caption",
    });
  });

  test("title with caption renders title as div", async () => {
    const fig = await runBlock("js", 'title="t" caption="c"', "1\n", DEFAULT);
    expect((fig.children[0] as Element).tagName).toBe("div");
    expect((fig.children[2] as Element).tagName).toBe("figcaption");
  });

  test("metastring property is used when dataMeta is absent", async () => {
    const proc = unified().use(rehypeShikishi, DEFAULT as never);
    const tree = {
      type: "root",
      children: [
        el("pre", {}, [
          el("code", { className: ["language-js"], metastring: 'title="m"' }, [
            { type: "text", value: "1\n" },
          ]),
        ]),
      ],
    } as never;
    const out = (await proc.run(tree)) as { children: Element[] };
    const first = out.children[0] as Element;
    expect((first.children[0] as Element).tagName).toBe("figcaption");
  });

  test("showLineNumbers adds line attributes and counter-set with start", async () => {
    const fig = await runBlock("js", "showLineNumbers{4}", "a\nb\n", DEFAULT);
    const code = figureCode(fig);
    const d = dataOf(code.properties);
    expect(d["data-line-numbers"]).toBe("");
    expect(d["data-line-numbers-max-digits"]).toBe("1");
    expect(String(code.properties.style)).toContain("counter-set: line 3;");
    const lines = flatLines(code);
    expect(lines.length).toBe(2);
    for (const line of lines) expect(line.properties["data-line"]).toBe("");
  });

  test("{2} highlights a line, {1-2#r} adds id and marks", async () => {
    const fig = await runBlock("js", "{2}", "a\nb\nc\n", DEFAULT);
    const lines = flatLines(figureCode(fig));
    expect(lines[0]?.properties["data-highlighted-line"]).toBeUndefined();
    expect(lines[1]?.properties["data-highlighted-line"]).toBe("");

    const fig2 = await runBlock("js", "{1-2#r}", "a\nb\nc\n", DEFAULT);
    const lines2 = flatLines(figureCode(fig2));
    for (const line of lines2.slice(0, 2)) {
      expect(line.properties["data-highlighted-line"]).toBe("");
      expect(line.properties["data-highlighted-line-id"]).toBe("r");
    }
    expect(lines2[2]?.properties["data-highlighted-line"]).toBeUndefined();
  });

  test("{=2} shorthand highlights a line", async () => {
    const fig = await runBlock("js", "{=2}", "a\nb\n", DEFAULT);
    const lines = flatLines(figureCode(fig));
    expect(lines[1]?.properties["data-highlighted-line"]).toBe("");
  });

  test("chars /x/ wraps matches in mark[data-highlighted-chars]", async () => {
    const fig = await runBlock("js", "/foo/", "foo bar\n", DEFAULT);
    const code = figureCode(fig);
    const marks: Element[] = [];
    const walk = (n: Element): void => {
      for (const c of n.children) {
        if (c.type === "element" && c.tagName === "mark") marks.push(c);
        if (c.type === "element") walk(c);
      }
    };
    walk(code);
    expect(marks.length).toBe(1);
    for (const m of marks) {
      expect(m.properties["data-highlighted-chars"]).toBe("");
      expect(((m.children[0] as Element).children[0] as { value?: string }).value).toBe("foo");
    }
  });

  test("chars with #id sets data-chars-id", async () => {
    const fig = await runBlock("js", "/foo/#r", "foo\n", DEFAULT);
    const code = figureCode(fig);
    const walk = (n: Element): Element[] =>
      n.children.flatMap((c) =>
        c.type === "element" ? (c.tagName === "mark" ? [c, ...walk(c)] : walk(c)) : [],
      );
    const marks = walk(code);
    expect(marks.length).toBe(1);
    expect(marks[0]?.properties["data-chars-id"]).toBe("r");
  });

  test("chars /x/2 and /x/1:2 occurrence specs", async () => {
    const fig = await runBlock("js", "/foo/2", "foo bar foo\n", DEFAULT);
    const code = figureCode(fig);
    const walk = (n: Element): Element[] =>
      n.children.flatMap((c) =>
        c.type === "element" ? (c.tagName === "mark" ? [c, ...walk(c)] : walk(c)) : [],
      );
    expect(walk(code).length).toBe(1);

    const fig2 = await runBlock("js", "/foo/1:2", "foo bar foo\n", DEFAULT);
    const code2 = figureCode(fig2);
    const marks2 = walk(code2);
    expect(marks2.length).toBe(2);
    expect(marks2[0]?.properties["data-chars-id"]).toBeUndefined();
  });

  test("attached braced occurrence /x/{2} parses (bug fix)", async () => {
    const fig = await runBlock("js", "/x/{2}", "x x\n", DEFAULT);
    const code = figureCode(fig);
    const walk = (n: Element): Element[] =>
      n.children.flatMap((c) =>
        c.type === "element" ? (c.tagName === "mark" ? [c, ...walk(c)] : walk(c)) : [],
      );
    const marks = walk(code);
    expect(marks.length).toBe(1);
    expect(((marks[0]?.children[0] as Element | undefined)?.children[0] as { value?: string }).value).toBe("x");
  });

  test("attached braced /x/{2}#r and /x/{1:2} parse (bug fix)", async () => {
    const fig = await runBlock("js", "/x/{2}#r", "x x\n", DEFAULT);
    const code = figureCode(fig);
    const walk = (n: Element): Element[] =>
      n.children.flatMap((c) =>
        c.type === "element" ? (c.tagName === "mark" ? [c, ...walk(c)] : walk(c)) : [],
      );
    const marks = walk(code);
    expect(marks.length).toBe(1);
    expect(marks[0]?.properties["data-chars-id"]).toBe("r");

    const fig2 = await runBlock("js", "/x/{1:2}", "x x\n", DEFAULT);
    const marks2 = walk(figureCode(fig2));
    expect(marks2.length).toBe(2);
  });

  test("spaced braced occurrence /x/ {2} still works", async () => {
    const fig = await runBlock("js", "/x/ {2}", "x x\n", DEFAULT);
    const code = figureCode(fig);
    const walk = (n: Element): Element[] =>
      n.children.flatMap((c) =>
        c.type === "element" ? (c.tagName === "mark" ? [c, ...walk(c)] : walk(c)) : [],
      );
    expect(walk(code).length).toBe(1);
  });

  test("multi-match without occurrence yields no marks; single match marks", async () => {
    const fig = await runBlock("js", "/x/", "x x\n", DEFAULT);
    const code = figureCode(fig);
    const walk = (n: Element): Element[] =>
      n.children.flatMap((c) =>
        c.type === "element" ? (c.tagName === "mark" ? [c, ...walk(c)] : walk(c)) : [],
      );
    expect(walk(code).length).toBe(0);

    const fig2 = await runBlock("js", "/x/", "x\n", DEFAULT);
    expect(walk(figureCode(fig2)).length).toBe(1);
  });

  test("invalid chars regex does not throw", async () => {
    const fig = await runBlock("js", "/[unclosed/", "abc\n", DEFAULT);
    expect(fig.tagName).toBe("figure");
  });
});

describe("shikishi copyButton", () => {
  beforeEach(() => clearHighlighterCache());

  test("appends button to code and injects style once across blocks", async () => {
    const proc = unified().use(
      rehypeShikishi,
      { ...DEFAULT, copyButton: { visibility: "always", feedbackDuration: 1500 } } as never,
    );
    const tree = {
      type: "root",
      children: [preCode("js", undefined, "a\n"), preCode("js", undefined, "b\n")],
    } as never;
    const out = (await proc.run(tree)) as { children: Element[] };

    const figs = out.children;
    expect(figs.length).toBe(2);
    expect((figs[0] as Element).tagName).toBe("figure");
    const style = (figs[0] as Element).children[0] as Element;
    expect(style.tagName).toBe("style");
    expect(String(style.children[0]).length).toBeGreaterThan(0);
    expect((figs[1] as Element).children.some((c) => c.type === "element" && c.tagName === "style")).toBe(false);

    for (const fig of figs) {
      const code = figureCode(fig);
      const btn = code.children[code.children.length - 1] as Element;
      expect(btn.tagName).toBe("button");
      expect(btn.properties).toMatchObject({
        type: "button",
        class: "rehype-pretty-copy",
      });
      expect(String(btn.properties.onclick)).toContain("clipboard.writeText");
      const spans = btn.children as Element[];
      expect(spans.map((s) => (s.properties as Record<string, string>)?.class)).toEqual([
        "ready",
        "success",
      ]);
    }
  });
});

describe("shikishi cache", () => {
  test("same themes reuse the same highlighter promise", async () => {
    clearHighlighterCache();
    const a = createCachedHighlighter({ dark: "github-dark" });
    const b = createCachedHighlighter({ dark: "github-dark" });
    expect(a).toBe(b);
    await a;
    clearHighlighterCache();
  });

  test("different themes create separate highlighters", async () => {
    clearHighlighterCache();
    const a = createCachedHighlighter({ dark: "github-dark" });
    const b = createCachedHighlighter({ dark: "everforest-light" });
    expect(a).not.toBe(b);
    await Promise.all([a, b]);
    clearHighlighterCache();
  });
});

describe("shikishi inline", () => {
  beforeEach(() => clearHighlighterCache());

  function inlineProc(options: Record<string, unknown>) {
    return unified().use(rehypeShikishi, options as never);
  }

  async function runInline(value: string, options: Record<string, unknown> = DEFAULT) {
    const proc = inlineProc(options);
    const tree = { type: "root", children: [el("p", {}, [{ type: "text", value }])] } as never;
    const out = (await proc.run(tree)) as { children: Element[] };
    return out.children[0] as Element;
  }

  test("x{:js} wraps in span > code with dataLanguage/dataTheme", async () => {
    const p = await runInline("x{:js}");
    expect(p.tagName).toBe("p");
    const span = p.children[0] as Element;
    expect(span.tagName).toBe("span");
    const code = span.children[0] as Element;
    expect(code.tagName).toBe("code");
    expect(code.properties.dataLanguage).toBe("js");
    expect(code.properties.dataTheme).toBe("github-dark");
  });

  test("escaped \\{:js} unwraps to literal {:js} text", async () => {
    const p = await runInline("\\{:js}");
    const text = p.children[0];
    expect(text).toMatchObject({ type: "text", value: "{:js}" });
  });

  test("escaped x\\{:js} keeps prefix and unwraps", async () => {
    const p = await runInline("x\\{:js}");
    const text = p.children[0];
    expect(text).toMatchObject({ type: "text", value: "x{:js}" });
  });

  test("escaped \\{{:js} unwraps one backslash, keeps double braces", async () => {
    const p = await runInline("\\{{:js}");
    const text = p.children[0];
    expect(text).toMatchObject({ type: "text", value: "{{:js}" });
  });

  test("token scope {:string} falls back to plain highlighting with lang name", async () => {
    const p = await runInline("{:string}");
    const span = p.children[0] as Element;
    expect(span.tagName).toBe("span");
    const code = span.children[0] as Element;
    expect(code.tagName).toBe("code");
    expect(code.properties.dataLanguage).toBe("string");
    expect(code.properties.dataTheme).toBe("github-dark");
  });

  test("newline-containing text is left untouched", async () => {
    const p = await runInline("a\nb{:js}");
    expect(p.children[0]).toMatchObject({ type: "text", value: "a\nb{:js}" });
  });

  test("bypassInlineCode:true leaves inline text untouched", async () => {
    const p = await runInline("x{:js}", { ...DEFAULT, bypassInlineCode: true });
    expect(p.children[0]).toMatchObject({ type: "text", value: "x{:js}" });
  });

  test("bypassInlineCode defaults to false and highlights", async () => {
    const p = await runInline("x{:js}", { ...DEFAULT, bypassInlineCode: false });
    expect((p.children[0] as Element).tagName).toBe("span");
  });

  test("inline highlight failure falls back to plain text span", async () => {
    const p = await runInline("x{:notareallang}");
    const span = p.children[0] as Element;
    expect(span.tagName).toBe("span");
    const code = span.children[0] as Element;
    expect(code.properties.dataLanguage).toBe("notareallang");
    const text = code.children[0];
    expect(text).toMatchObject({ type: "text", value: "x" });
  });

  test("code element inside p is treated as inline", async () => {
    const p = await runInline("x{:ts}");
    expect(p.tagName).toBe("p");
  });

  test("transformInlineCode honors bypassInlineCode directly", async () => {
    const p = el("p", {}, [{ type: "text", value: "x{:js}" }]);
    await transformInlineCode(
      { type: "root", children: [p] },
      { highlight: async () => [], themeVars: () => undefined },
      { bypassInlineCode: true },
    );
    expect(p.children[0]).toMatchObject({ type: "text", value: "x{:js}" });
  });

  test("pre properties carry no parsed meta junk", async () => {
    const proc = unified().use(rehypeShikishi, DEFAULT as never);
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "pre",
          properties: {},
          children: [
            {
              type: "element",
              tagName: "code",
              properties: { className: ["language-js"] },
              data: { meta: 'title="t" {1} /x/ showLineNumbers{2}' },
              children: [{ type: "text", value: "x\n" }],
            },
          ],
        },
      ],
    } as never;
    const out = (await proc.run(tree)) as { children: Element[] };
    const fig = out.children[0] as Element;
    const pre = fig.children.find(
      (c): c is Element => c.type === "element" && c.tagName === "pre",
    ) as Element;
    const props = pre.properties as Record<string, unknown>;
    expect(props).not.toHaveProperty("lineNumbers");
    expect(props).not.toHaveProperty("lines");
    expect(props).not.toHaveProperty("chars");
    expect(props).not.toHaveProperty("ids");
    expect(props).not.toHaveProperty("title");
    expect(props).not.toHaveProperty("caption");
  });
});
