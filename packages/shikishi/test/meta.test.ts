import { describe, expect, test } from "bun:test";
import { clearHighlighterCache } from "../src/cache.js";
import { classify, parseLineNumbersOption, parseMeta, splitTop } from "../src/meta.js";

describe("splitTop", () => {
  test("splits on spaces", () => {
    expect(splitTop("a b c")).toEqual(["a", "b", "c"]);
  });

  test("keeps quoted strings together", () => {
    expect(splitTop('title="hello world" /foo/')).toEqual([
      'title="hello world"',
      "/foo/",
    ]);
  });

  test("keeps braces and slashes as single tokens", () => {
    expect(splitTop("{1,2-3} /a b/ x")).toEqual(["{1,2-3}", "/a b/", "x"]);
  });

  test("empty input", () => {
    expect(splitTop("")).toEqual([]);
  });

  test("escaped space inside quotes", () => {
    expect(splitTop(`title="a \\"quoted\\" name"`)).toEqual([
      'title="a \\"quoted\\" name"',
    ]);
  });
});

describe("classify", () => {
  test("title forms", () => {
    expect(classify('title="x"')).toBe("title");
    expect(classify("title:x")).toBe("title");
  });

  test("caption forms", () => {
    expect(classify('caption="x"')).toBe("caption");
    expect(classify("caption:x")).toBe("caption");
  });

  test("lang form", () => {
    expect(classify("#go")).toBe("lang");
  });

  test("slashed, braced, word", () => {
    expect(classify("/Println/")).toBe("slashed");
    expect(classify("{1-2}")).toBe("braced");
    expect(classify("showLineNumbers")).toBe("word");
  });
});

describe("parseMeta", () => {
  test("empty meta", () => {
    const m = parseMeta("");
    expect(m.lineNumbers).toBe(false);
    expect(m.lines).toEqual([]);
    expect(m.chars).toEqual([]);
    expect(m.title).toBeUndefined();
    expect(m.caption).toBeUndefined();
    expect(m.lang).toBeUndefined();
    expect(m.words).toEqual([]);
  });

  test("title and caption", () => {
    const m = parseMeta('title="hello" caption="world"');
    expect(m.title?.text).toBe("hello");
    expect(m.caption?.text).toBe("world");
  });

  test("title with colon form", () => {
    const m = parseMeta("title:my title");
    expect(m.title?.text).toBe("my");
  });

  test("showLineNumbers plain", () => {
    const m = parseMeta("showLineNumbers");
    expect(m.lineNumbers).toBe(true);
    expect(m.lineNumbersStart).toBeUndefined();
  });

  test("showLineNumbers{5} attached", () => {
    const m = parseMeta("showLineNumbers{5}");
    expect(m.lineNumbers).toBe(true);
    expect(m.lineNumbersStart).toBe(5);
  });

  test("showLineNumbers {5} spaced", () => {
    const m = parseMeta("showLineNumbers {5}");
    expect(m.lineNumbers).toBe(true);
    expect(m.lineNumbersStart).toBe(5);
  });

  test("line range {2}", () => {
    const m = parseMeta("{2}");
    expect(m.lines).toEqual([{ start: 2, end: 2 }]);
  });

  test("line range with id {1-2#r}", () => {
    const m = parseMeta("{1-2#r}");
    expect(m.lines).toEqual([{ start: 1, end: 2, id: "r" }]);
  });

  test("multiple line ranges {1,3-5}", () => {
    const m = parseMeta("{1,3-5}");
    expect(m.lines).toEqual([
      { start: 1, end: 1 },
      { start: 3, end: 5 },
    ]);
  });

  test("=N shorthand", () => {
    const m = parseMeta("=4");
    expect(m.lines).toEqual([{ start: 4, end: 4 }]);
  });

  test("=N-M shorthand", () => {
    const m = parseMeta("=2-4");
    expect(m.lines).toEqual([{ start: 2, end: 4 }]);
  });

  test("chars with id /age/#r", () => {
    const m = parseMeta("/age/#r");
    expect(m.chars).toHaveLength(1);
    expect(m.chars[0]?.pattern).toBe("age");
    expect(m.chars[0]?.id).toBe("r");
    expect(m.chars[0]?.occurrence).toBeUndefined();
  });

  test("chars with occurrence /foo/2", () => {
    const m = parseMeta("/foo/2");
    expect(m.chars[0]?.occurrence).toBe(2);
    expect(m.chars[0]?.occurrenceEnd).toBeUndefined();
  });

  test("chars with occurrence range /foo/1:2", () => {
    const m = parseMeta("/foo/1:2");
    expect(m.chars[0]?.occurrence).toBe(1);
    expect(m.chars[0]?.occurrenceEnd).toBe(2);
  });

  test("braced occurrence after chars /Println/ {2}", () => {
    const m = parseMeta("/Println/ {2}");
    expect(m.chars[0]?.pattern).toBe("Println");
    expect(m.chars[0]?.occurrence).toBe(2);
  });

  test("marker battery from blog post", () => {
    const m = parseMeta("/age/#r /name/#r /setAge/#y /setName/#y /50/#p /\"Taylor\"/#p");
    expect(m.chars).toHaveLength(6);
    expect(m.chars.map((c) => c.id)).toEqual(["r", "r", "y", "y", "p", "p"]);
    expect(m.chars[0]?.pattern).toBe("age");
    expect(m.chars[5]?.pattern).toBe('"Taylor"');
  });

  test("complex combination", () => {
    const m = parseMeta('title="t" showLineNumbers{3} {1-2#r} /foo/#y /bar/2');
    expect(m.title?.text).toBe("t");
    expect(m.lineNumbers).toBe(true);
    expect(m.lineNumbersStart).toBe(3);
    expect(m.lines).toEqual([{ start: 1, end: 2, id: "r" }]);
    expect(m.chars).toHaveLength(2);
    expect(m.chars[0]?.id).toBe("y");
    expect(m.chars[1]?.occurrence).toBe(2);
  });

  test("lang override", () => {
    const m = parseMeta("#jsx");
    expect(m.lang).toBe("jsx");
  });

  test("unknown words are preserved", () => {
    const m = parseMeta("foo bar");
    expect(m.words).toEqual(["foo", "bar"]);
  });
});

describe("parseLineNumbersOption", () => {
  test("plain", () => {
    expect(parseLineNumbersOption("showLineNumbers")).toBe(true);
  });

  test("with start", () => {
    expect(parseLineNumbersOption("showLineNumbers{7}")).toBe(7);
  });

  test("not a line-numbers token", () => {
    expect(parseLineNumbersOption("foo")).toBeUndefined();
  });
});

describe("clearHighlighterCache", () => {
  test("is callable repeatedly", () => {
    clearHighlighterCache();
    clearHighlighterCache();
    expect(true).toBe(true);
  });
});
