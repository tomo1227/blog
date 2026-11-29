import { createRoute } from "honox/factory";
import { getPosts, getTags } from "../../components/feature/blogs/sorts";
import SearchBox from "../../islands/SearchBox";

export default createRoute((c) => {
  const initialQuery = c.req.query("q") ?? "";
  const entries = getPosts().map((post) => ({
    entryName: post.entryName,
    title: post.frontmatter.title,
    description: post.frontmatter.description,
    tags: post.frontmatter.tags,
    createdDate: post.frontmatter.createdDate,
    iconUrl: post.frontmatter.iconUrl,
  }));
  const tags = getTags();

  return c.render(
    <div>
      <header class="mb-12 mt-4 border-b border-rule-strong pb-8">
        <p class="m-0 mb-2 flex items-center gap-2 text-sm text-ink-muted">
          <span aria-hidden="true" class="inline-block h-2 w-2 bg-seal"></span>
          検索
        </p>
        <h1 class="m-0 font-display text-3xl font-bold text-ink-strong">検索</h1>
      </header>
      <SearchBox entries={entries} tags={tags} initialQuery={initialQuery} />
    </div>
  );
});
