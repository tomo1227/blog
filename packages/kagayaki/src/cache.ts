import { createHighlighter, type Highlighter } from "shiki";
import { bundledLanguages } from "shiki/langs";

export interface CacheKey {
  themes: Record<string, string>;
  engine: string | null;
}

interface CacheStore {
  __kagayakiHighlighterCache__?: Map<string, Promise<Highlighter>>;
}

const globalCache = globalThis as typeof globalThis & CacheStore;

function getStore(): Map<string, Promise<Highlighter>> {
  let store = globalCache.__kagayakiHighlighterCache__;
  if (!store) {
    store = new Map<string, Promise<Highlighter>>();
    globalCache.__kagayakiHighlighterCache__ = store;
  }
  return store;
}

function stableKey(key: CacheKey): string {
  return JSON.stringify([key.engine ?? null, key.themes]);
}

export function getOrCreateHighlighter(
  key: CacheKey,
  factory: () => Promise<Highlighter>,
): Promise<Highlighter> {
  const store = getStore();
  const id = stableKey(key);
  const existing = store.get(id);
  if (existing) return existing;
  const promise = factory().catch((err: unknown) => {
    store.delete(id);
    throw err;
  });
  store.set(id, promise);
  return promise;
}

export function createCachedHighlighter(
  themes: Record<string, string>,
  engine?: unknown,
): Promise<Highlighter> {
  return getOrCreateHighlighter(
    { themes, engine: engine === undefined ? null : String(engine) },
    () => createHighlighter({ themes: Object.values(themes), langs: ["plaintext"] }),
  );
}

const PLAIN_LANGS = new Set(["plaintext", "ansi", "text", "txt"]);

export async function ensureLanguage(
  highlighter: Highlighter,
  lang: string,
): Promise<boolean> {
  const loaded = highlighter.getLoadedLanguages();
  if (loaded.includes(lang)) return true;
  if (PLAIN_LANGS.has(lang)) return true;
  if (Object.hasOwn(bundledLanguages, lang)) {
    await highlighter.loadLanguage(
      bundledLanguages[lang as keyof typeof bundledLanguages],
    );
    return true;
  }
  return false;
}

/** Test-only: drop every cached highlighter. */
export function clearHighlighterCache(): void {
  getStore().clear();
}
