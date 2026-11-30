import { createRoute } from "honox/factory";
import { ssgParams } from "hono/ssg";
import { getPostsByPage, getTotalPages } from "../../components/feature/blogs/sorts";
import { ArticleListItem } from "../../components/feature/blogs/ArticleListItems";
import Pagination from "../../components/parts/Pagination";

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
      <div class={"mt-6 flex flex-col"}>
        <h1 class="sr-only">記事一覧</h1>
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
          hrefBase="/page/"
          ariaLabel="記事一覧のページ送り"
        />
        <div class="h-8" />
      </div>
    );
  }
);
