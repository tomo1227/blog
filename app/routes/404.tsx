import { createRoute } from "honox/factory";

// FIX: ローカルでは期待した動作をしない
export default createRoute((c) => {
  return c.render(
    <div class="flex flex-col items-center gap-2 py-24 text-center">
      <h1 class="m-0 font-display text-7xl font-bold tabular-nums text-ink-strong">
        404
      </h1>
      <p class="mt-4 mb-0 text-ink-muted">
        お探しのページが見つかりませんでした。
      </p>
      <a
        href="/"
        class="text-sm text-seal underline decoration-rule-strong underline-offset-4 transition-colors hover:text-ink-strong hover:decoration-ink-strong"
      >
        ホームに戻る
      </a>
      <a
        href="/search"
        class="mt-2 text-sm text-seal underline decoration-rule-strong underline-offset-4 transition-colors hover:text-ink-strong hover:decoration-ink-strong"
      >
        記事を検索する
      </a>
    </div>
  );
}
);
