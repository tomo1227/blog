import { createRoute } from "honox/factory";
import { ssgParams } from "hono/ssg";

import { getPostsByPageFilteredByTag, getTags, getTotalPagesFilteredByTag } from "../../../../components/feature/blogs/sorts";
import { ArticleListItem } from "../../../../components/feature/blogs/ArticleListItems";
import Pagination from "../../../../components/parts/Pagination";

const pageSize = 10;

export default createRoute(
  ssgParams(async () => {
    const tags = getTags();

    return tags.flatMap((tag) => {
      const totalPages = getTotalPagesFilteredByTag(pageSize, tag);
      return Array.from({ length: totalPages }, (_, pageIndex) => ({
        tag: tag,
        id: (pageIndex + 1).toString(),
      }));
    });
  }),
  async (c) => {
    const id = c.req.param('id');
    const tag = c.req.param('tag');
    const currentPage = Number(id)
    const totalPages = await getTotalPagesFilteredByTag(pageSize, tag);

    if (!id || id.trim() === "") {
      return c.notFound()
    }

    const posts = await getPostsByPageFilteredByTag(Number(id), pageSize, tag);

    if (posts.length === 0) {
      return c.notFound()
    }

    return c.render(
      <div class="mt-6 flex flex-col">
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
    );
  }
);
