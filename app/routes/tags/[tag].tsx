import { createRoute } from "honox/factory";
import { getPostsByPageFilteredByTag, getPostsFilteredByTag, getTags, getTotalPagesFilteredByTag } from "../../components/feature/blogs/sorts";
import { ssgParams } from "hono/ssg";
import { ArticleListItem } from "../../components/feature/blogs/ArticleListItems";
import Pagination from "../../components/parts/Pagination";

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
        <header class="mt-8 mb-2">
          <h1 class="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-200 max-md:text-2xl">
            <span class="font-mono font-medium text-blue-700 dark:text-blue-400">#</span>
            {tag}
          </h1>
          <p class="mt-1 font-mono text-sm text-slate-500 dark:text-slate-400">{posts.length} 件の記事</p>
        </header>
        <div class="mt-8 flex flex-col">
          {posts.map((post) => (
            <ArticleListItem
              title={post.frontmatter.title}
              createdDate={post.frontmatter.createdDate}
              description={post.frontmatter.description}
              tags={post.frontmatter.tags}
              entryName={post.entryName}
            />
          ))}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            hrefBase={`/tags/${tag}/page/`}
            ariaLabel={`タグ ${tag} のページ送り`}
          />
          <div class="h-8" />
        </div>
      </div>
    );
  }
);
