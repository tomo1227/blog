import { createRoute } from "honox/factory";
import { ssgParams } from "hono/ssg";
import { getPostsByPage, getTotalPages } from "../../components/feature/blogs/sorts";
import { ArticleListItem } from "../../components/feature/blogs/ArticleListItems";
import { Fragment } from "hono/jsx/jsx-runtime";

const pageSize = 10;

export default createRoute(
  ssgParams(async () => {
    const totalPages = getTotalPages(pageSize);
    const ids = Array.from({ length: totalPages }, (_, i) => i + 1);

    return ids.map((id) => ({
      id: id.toString(),
    }));
  }),
  async (c) => {
    const id = c.req.param('id');
    const currentPage = Number(id)
    const totalPages = getTotalPages(pageSize);

    if (!id || id.trim() === "") {
      return c.notFound()
    }

    const posts = await getPostsByPage(Number(id), pageSize);

    if (posts.length === 0) {
      return c.notFound()
    }

    return c.render(
      <div class="mt-6">
        <h1 class="sr-only">記事一覧</h1>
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
              href={`/page/${currentPage - 1}`}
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
                href={`/page/${page}`}
                class="text-ink-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-seal hover:decoration-seal"
              >
                {page}
              </a>
            );
          })}
          {currentPage < totalPages && (
            <a
              href={`/page/${currentPage + 1}`}
              class="text-ink-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-seal hover:decoration-seal"
            >
              &gt;&gt;
            </a>
          )}
        </nav>
      </div>
    );
  }
);
