import { createRoute } from "honox/factory";
import { getPostsByPageFilteredByTag, getPostsFilteredByTag, getTags, getTotalPagesFilteredByTag } from "../../components/feature/blogs/sorts";
import { Fragment } from "hono/jsx/jsx-runtime";
import { ssgParams } from "hono/ssg";
import { ArticleListItem } from "../../components/feature/blogs/ArticleListItems";

const pageSize = 10;

export default createRoute(
  ssgParams(async () => {
    const tags = getTags();
    return tags.map((tag) => ({
      tag: tag,
    }));
  }),
  async (c) => {
    const currentPage = 1;
    const tag = c.req.param('tag');
    if (!tag || tag.trim() === "") {
      return c.notFound()
    }
    const totalPages = await getTotalPagesFilteredByTag(pageSize, tag);

    const posts = await getPostsByPageFilteredByTag(1, pageSize, tag);

    if (posts.length === 0) {
      return c.notFound()
    }

    return c.render(
      <div>
        <header class="mb-12 mt-4 border-b border-rule-strong pb-8">
          <p class="m-0 mb-2 flex items-center gap-2 text-sm text-ink-muted">
            <span aria-hidden="true" class="inline-block h-2 w-2 bg-seal"></span>
            タグ
          </p>
          <h1 class="m-0 font-display text-3xl font-bold text-ink-strong">
            {tag}
          </h1>
        </header>
        <div class="mt-2">
          {posts.map((post) => (
            <Fragment key={post.entryName}>
              <ArticleListItem
                title={post.frontmatter.title}
                createdDate={post.frontmatter.createdDate}
                description={post.frontmatter.description}
                iconUrl={post.frontmatter.iconUrl}
                tags={post.frontmatter.tags}
                entryName={post.entryName}
              />
            </Fragment>
          ))}
          <nav aria-label="ページ送り" class="mb-10 mt-14 flex items-center justify-center gap-6 text-sm tabular-nums">
            {currentPage > 1 && (
              <a
                href={`/tags/${tag}/page/${currentPage - 1}`}
                class="text-ink-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-seal hover:decoration-seal"
              >
                &lt;&lt;
              </a>
            )}
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageOffset = Math.max(0, Math.min(currentPage - 3, totalPages - 5));
              const page = i + 1 + pageOffset;
              return page === currentPage ? (
                <span key={page} aria-current="page" class="font-bold text-seal">
                  {page}
                </span>
              ) : (
                <a
                  key={page}
                  href={`/tags/${tag}/page/${page}`}
                  class="text-ink-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-seal hover:decoration-seal"
                >
                  {page}
                </a>
              );
            })}
            {currentPage < totalPages && (
              <a
                href={`/tags/${tag}/page/${currentPage + 1}`}
                class="text-ink-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-seal hover:decoration-seal"
              >
                &gt;&gt;
              </a>
            )}
          </nav>
        </div>
      </div>
    );
  }
);
