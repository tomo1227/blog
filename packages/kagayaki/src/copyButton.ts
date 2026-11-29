import type { Element } from "hast";

export interface CopyButtonOptions {
  /** "hover" (default) hides the button until the figure is hovered; "always" shows it. */
  visibility?: "hover" | "always";
  /** ms before the "copied" state resets. */
  feedbackDuration?: number;
  copyIcon?: string;
  successIcon?: string;
  copyLabel?: string;
  copiedLabel?: string;
}

const DEFAULTS: Required<CopyButtonOptions> = {
  visibility: "hover",
  feedbackDuration: 3000,
  copyIcon:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath fill='%23adadad' d='M16.187 9.5H12.25a1.75 1.75 0 0 0-1.75 1.75v28.5c0 .967.784 1.75 1.75 1.75h23.5a1.75 1.75 0 0 0 1.75-1.75v-28.5a1.75 1.75 0 0 0-1.75-1.75h-3.937a4.25 4.25 0 0 1-4.063 3h-7.5a4.25 4.25 0 0 1-4.063-3M31.813 7h3.937A4.25 4.25 0 0 1 40 11.25v28.5A4.25 4.25 0 0 1 35.75 44h-23.5A4.25 4.25 0 0 1 8 39.75v-28.5A4.25 4.25 0 0 1 12.25 7h3.937a4.25 4.25 0 0 1 4.063-3h7.5a4.25 4.25 0 0 1 4.063 3M18.5 8.25c0 .966.784 1.75 1.75 1.75h7.5a1.75 1.75 0 1 0 0-3.5h-7.5a1.75 1.75 0 0 0-1.75 1.75'/%3E%3C/svg%3E",
  successIcon:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2366ff85' d='M9 16.17L5.53 12.7a.996.996 0 1 0-1.41 1.41l4.18 4.18c.39.39 1.02.39 1.41 0L20.29 7.71a.996.996 0 1 0-1.41-1.41z'/%3E%3C/svg%3E",
  copyLabel: "Copy code",
  copiedLabel: "Copied!",
};

const trim = (css: string): string =>
  css
    .split("\n")
    .map((line) => line.trim())
    .join("")
    .trim();

function buttonStyle(o: Required<CopyButtonOptions>): string {
  let css = `
    :root {
      --copy-icon: url("${o.copyIcon}");
      --success-icon: url("${o.successIcon}");
    }
    pre:has(code) {
      position: relative;
    }
    pre button.rehype-pretty-copy {
      right: 1px;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      margin-top: 2px;
      margin-right: 8px;
      position: absolute;
      border-radius: 25%;
      backdrop-filter: blur(3px);
      & span {
        width: 100%;
        aspect-ratio: 1 / 1;
      }
      & .ready {
        background-image: var(--copy-icon);
      }
      & .success {
        display: none; background-image: var(--success-icon);
      }
    }
    &.rehype-pretty-copied {
      & .success {
        display: block;
      } & .ready {
        display: none;
      }
    }
    pre button.rehype-pretty-copy.rehype-pretty-copied {
      opacity: 1;
      & .ready { display: none; }
      & .success { display: block; }
    }
`;
  if (o.visibility === "hover") {
    css += `
        pre button.rehype-pretty-copy { opacity: 0; }
        figure[data-rehype-pretty-code-figure]:hover > pre > code button.rehype-pretty-copy,
        pre > code:hover button.rehype-pretty-copy {
          opacity: 1;
        }
      `;
  }
  return trim(css);
}

/**
 * Build the copy <button> element appended to a code element.
 * `source` is the raw code string to copy.
 */
export function createCopyButton(source: string, options: CopyButtonOptions = {}): Element {
  const o = { ...DEFAULTS, ...options };
  return {
    type: "element",
    tagName: "button",
    properties: {
      type: "button",
      title: o.copyLabel,
      "aria-label": o.copyLabel,
      data: source,
      class: "rehype-pretty-copy",
      onclick: trim(`
        navigator.clipboard.writeText(this.attributes.data.value);
        this.classList.add('rehype-pretty-copied');
        window.setTimeout(() => this.classList.remove('rehype-pretty-copied'), ${o.feedbackDuration});
      `),
    },
    children: [
      { type: "element", tagName: "span", properties: { class: "ready" }, children: [] },
      { type: "element", tagName: "span", properties: { class: "success" }, children: [] },
    ],
  };
}

/**
 * Build the single deduped <style> element for the copy button.
 * Attach once per document, not once per code block (upstream emits one per block).
 */
export function createCopyButtonStyle(options: CopyButtonOptions = {}): Element {
  const o = { ...DEFAULTS, ...options };
  return {
    type: "element",
    tagName: "style",
    properties: {},
    children: [{ type: "text", value: buttonStyle(o) }],
  };
}
