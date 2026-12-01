import { createRoute } from "honox/factory";
import { ssgParams } from "hono/ssg";

import { getPostsByPageFilteredByTag, getTags, getTotalPagesFilteredByTag } from "../../../../components/feature/blogs/sorts";
import { ArticleListItem } from "../../../../components/feature/blogs/ArticleListItems";
import Pagination from "../../../../components/parts/Pagination";
import { BLOG_TITLE, POSTS_PER_PAGE } from "../../../../constants";

const pageSize = POSTS_PER_PAGE;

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
        <h1 class="sr-only">{tag} の記事一覧</h1>
        {posts.map((post) => (
          <ArticleListItem
            title={post.frontmatter.title}
            createdDate={post.frontmatter.createdDate}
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
      </div>,
      {
        title: `${tag} の記事一覧 ${currentPage + 1}ページ目`,
        description: `「${tag}」タグの記事一覧の${currentPage + 1}ページ目です。${BLOG_TITLE}の${tag}に関する技術記事をすべて読めます。`,
      }
    );
  }
);
