# shikishi

A modern, fast, and configurable [rehype](https://github.com/rehypejs/rehype) plugin for code syntax highlighting, powered by [Shiki](https://shiki.style). A drop-in reimagining of [rehype-pretty-code](https://rehype-pretty.pages.dev) — same familiar markup, cleaner API, fewer footguns.

[![npm](https://img.shields.io/npm/v/shikishi)](https://www.npmjs.com/package/shikishi)
[![license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

- **Zero-config dual themes** — pass `{ dark, light }` and get CSS-variable output that follows `prefers-color-scheme` or any class/dark-mode toggle.
- **Familiar output** — emits the same `data-rehype-pretty-code-figure` / `data-line` / `data-highlighted-line` markup ecosystem tooling already targets, so migration is mostly a one-liner.
- **Fast** — highlighters are cached on `globalThis` and shared across the whole pipeline; identical options are never rebuilt.
- **No style spam** — the copy-button `<style>` is injected **once per document**, not once per code block.
- **Escape hatch that actually works** — `` `\{:js}` `` renders as literal text `` `{:js}` ``; mid-string escapes like `` `x\{:js}` `` keep the prefix.

## Install

```bash
# bun
bun add shikishi
# npm
npm install shikishi
# pnpm
pnpm add shikishi
```

Peer deps: `shiki ^1 || ^2 || ^3 || ^4`. `unified ^11` is optional — provide it yourself if you use `unified().use()` directly (MDX pipelines already have it).

## Quick start

```ts
import { rehypeShikishi } from "shikishi";

await unified()
  .use(rehypeShikishi, {
    themes: { dark: "github-dark", light: "github-light" },
    copyButton: { visibility: "hover" },
  })
  .use(remarkRehype) // or feed an HTML hast tree directly
  .use(rehypeStringify);
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `themes` | `string \| Record<string, string>` | — | Single theme name or named theme map. Map keys become CSS variable suffixes (`--shiki-dark`, `--shiki-light`, …). |
| `defaultLang` | `string` | `"plaintext"` | Language used when a block has no `language-*` class. |
| `keepBackground` | `boolean` | `true` | Keep Shiki's computed background on `<pre>`. |
| `grid` | `boolean` | `true` | Use CSS grid layout for line numbers. |
| `copyButton` | `object` | — | Copy button config; omit to disable. |
| `copyButton.visibility` | `"hover" \| "always"` | `"hover"` | Show on hover only, or always. |
| `copyButton.feedbackDuration` | `number` | `3000` | ms the "Copied!" state stays. |
| `copyButton.copyIcon` / `successIcon` | `string` | built-in | Custom SVG (data URI or markup). |
| `copyButton.copyLabel` / `copiedLabel` | `string` | `"Copy code"` / `"Copied!"` | Button tooltip / feedback text. |
| `transformers` | `unknown[]` | `[]` | Shiki transformers passed straight through. |
| `bypassInlineCode` | `boolean` | `false` | Skip inline-code highlighting (escapes are still unwrapped). |
| `onVisitLine` | `(el, line) => void` | — | Hook per rendered line. |
| `onVisitHighlightedLine` | `(el) => void` | — | Hook per highlighted line. |
| `onVisitHighlightedChars` | `(el, id) => void` | — | Hook per highlighted word. |
| `onVisitTitle` / `onVisitCaption` | `(el) => void` | — | Hook per title / caption. |

## Meta syntax

Attach options to a fenced block's info string:

````md
```ts {1,3-5} title="app.ts" caption="highlighted"
const a = 1;
const b = 2;
const c = 3;
```
````

| Syntax | Meaning |
| --- | --- |
| `{1}`, `{1,3-5}` | Highlight lines (1-indexed). |
| `{1-2#id}` | Give a highlighted range an anchor id (`data-highlighted-line-id`). |
| `/word/` | Highlight first match of a word. |
| `/word/2`, `/word/1-3`, `/word/{1:3}` | Highlight the nth / a range of occurrences. |
| `/word/{2}#id` | Occurrence with an anchor id. |
| `=2` / `=2-4` | Shorthand for `{2}` / `{2-4}`. |
| `title="…"` / `title:'…'` | Render a `<figcaption>` title. |
| `caption="…"` | Render a `<figcaption>` caption. |
| `showLineNumbers` | Show line numbers. |
| `showLineNumbers{5}` | Show line numbers starting at 5. |

### Inline code

Inline code spans can specify a language with a trailing `{:lang}`:

- `` `const x = 1{:js}` `` → highlighted inline `const x = 1` as JavaScript.
- `` `{:string}` `` → keeps the literal token and highlights it as plain text.
- `` `x\{:js}` `` → renders literal `x{:js}` (single-backslash escape, one per span).
- `` `\{{:js}` `` → renders literal `{{:js}` (double-brace escape).

### Output markup

```html
<figure data-rehype-pretty-code-figure>
  <figcaption data-rehype-pretty-code-title>app.ts</figcaption>
  <pre data-language="ts" data-theme="github-dark" style="--shiki-dark:#c9d1d9;--shiki-light:#24292e">
    <code data-line-numbers>
      <span data-line>…</span>
      <span data-line data-highlighted-line>…</span>
    </code>
    <button class="rehype-pretty-copy" …>…</button>
  </pre>
</figure>
```

Theme colors are emitted as `--shiki-<key>` CSS variables on each `<pre>`. Style them yourself or reuse your existing rehype-pretty-code CSS — the selectors match.

### Migrating from rehype-pretty-code

1. Swap the import: `rehypePrettyCode` → `rehypeShikishi`, default export → named export.
2. `theme: "github-dark"` → `themes: "github-dark"`; `theme: { dark, light }` → `themes: { dark, light }` (keys drive the CSS-variable suffixes).
3. `keepBackground`, `onVisitLine`, `onVisitHighlightedLine`, `onVisitHighlightedChars`, `transformers` carry over as-is.
4. Everything emitted under `data-rehype-pretty-code-*` / `data-line` / `data-highlighted-line` is unchanged, so your existing CSS keeps working.
5. Delete the "style tag repeated 30 times in a page" workaround — shikishi deduplicates the copy-button style automatically.

### Improvements over rehype-pretty-code

- Highlighter instances are cached on `globalThis` and reused across pipelines — no repeated WASM/grammar loads.
- Copy-button `<style>` is emitted once per document instead of per code block.
- Escapes work mid-string (`` `x\{:js}` ``), not only at the start.
- `{:lang}` inline highlighting and `{:string}` scope tokens are first-class, with plain-text fallback instead of a crash when a language fails to load.
- Named export only (`rehypeShikishi`) — no default-export ambiguity across CJS/ESM.

## License

MIT © [Tomoki Ota](https://github.com/tomo1227)
