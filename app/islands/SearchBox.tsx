import { useState, useEffect, useMemo, useCallback } from "hono/jsx";
import { ArticleListItem } from "../components/feature/blogs/ArticleListItems";

export type SearchEntry = {
  entryName: string;
  title: string;
  description: string;
  tags: string[];
  createdDate: string;
  iconUrl: string;
};

type Props = {
  entries: SearchEntry[];
  tags: string[];
  initialQuery?: string;
};

const debounceMs = 200;

const SearchBox = (props: Props) => {
  const [query, setQuery] = useState(props.initialQuery ?? "");
  const [deferredQuery, setDeferredQuery] = useState(query);

  useEffect(() => {
    // 静的ホスティングでは ?q= がサーバーに渡らないため、マウント時に URL から復元する
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    if (q && !props.initialQuery) {
      setQuery(q);
      setDeferredQuery(q);
    }
  }, []);

  useEffect(() => {
    if (query === deferredQuery) return;
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => setDeferredQuery(query), debounceMs);
    return () => window.clearTimeout(timer);
  }, [query, deferredQuery]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (deferredQuery) {
      url.searchParams.set("q", deferredQuery);
    } else {
      url.searchParams.delete("q");
    }
    window.history.replaceState(null, "", url);
  }, [deferredQuery]);

  const trimQuery = deferredQuery.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimQuery) return props.entries;
    return props.entries.filter((entry) => {
      const haystack =
        `${entry.title}\n${entry.description}\n${entry.tags.join("\n")}`.toLowerCase();
      return haystack.includes(trimQuery);
    });
  }, [props.entries, trimQuery]);

  const handleClear = useCallback(() => {
    setQuery("");
  }, []);

  const searching = trimQuery.length > 0;

  return (
    <div>
      <form role="search" class="mb-2" onSubmit={(e) => e.preventDefault()}>
        <label for="search-query" class="mb-3 block text-sm text-ink-muted">
          キーワードで記事を探します。対象はタイトル・説明・タグです。
        </label>
        <div class="flex items-center border-b border-rule-strong transition-colors focus-within:border-seal">
          <input
            id="search-query"
            name="q"
            type="search"
            value={query}
            onInput={(e) => setQuery(e.currentTarget.value)}
            placeholder="キーワードを入力"
            autocomplete="off"
            spellcheck={false}
            aria-label="記事検索キーワード"
            class="min-w-0 grow border-0 bg-transparent p-0 font-display text-2xl font-bold leading-loose text-ink-strong placeholder:font-body placeholder:text-base placeholder:font-normal placeholder:text-ink-muted focus:outline-none max-md:text-xl"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="検索キーワードを削除"
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink-strong"
            >
              <svg
                class="fill-current"
                width="20"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title>削除アイコン</title>
                <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          )}
        </div>
      </form>

      <nav
        aria-label="タグから探す"
        class="mb-10 mt-8 border-b border-rule pb-8"
      >
        <p class="m-0 mb-4 flex items-center gap-2 text-sm text-ink-muted">
          <span aria-hidden="true" class="inline-block h-2 w-2 bg-seal"></span>
          タグから探す
        </p>
        <div class="flex flex-wrap gap-2">
          {props.tags.map((tag) => (
            <a
              key={tag}
              href={`/tags/${tag}`}
              class="rounded-none border border-rule-strong px-3 py-2 text-sm text-ink transition-colors hover:border-seal hover:text-seal"
            >
              {tag}
            </a>
          ))}
        </div>
      </nav>

      <section aria-label="検索結果">
        <p
          aria-live="polite"
          class="mb-8 text-sm tabular-nums text-ink-muted"
        >
          {searching
            ? `${results.length}件の記事が見つかりました`
            : `全${props.entries.length}件の記事と${props.tags.length}個のタグ`}
        </p>

        <div class="mt-2">
          {results.map((entry) => (
            <ArticleListItem
              key={entry.entryName}
              title={entry.title}
              createdDate={entry.createdDate}
              description={entry.description}
              iconUrl={entry.iconUrl}
              tags={entry.tags}
              entryName={entry.entryName}
            />
          ))}
          {searching && results.length === 0 && (
            <div class="py-16 text-center">
              <p class="m-0 font-display text-xl font-bold text-ink-strong">
                該当する記事は見つかりませんでした
              </p>
              <p class="mx-auto mt-3 mb-0 max-w-prose text-sm leading-6 text-ink-muted">
                キーワードを変えるか、上のタグから探してください。
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default SearchBox;
