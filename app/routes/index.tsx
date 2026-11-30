import { createRoute } from "honox/factory";
import { getTotalPages, getPostsByPage } from "../components/feature/blogs/sorts";
import { ArticleListItem } from "../components/feature/blogs/ArticleListItems";
import Pagination from "../components/parts/Pagination";
import { POSTS_PER_PAGE } from "../constants";

const pageSize = POSTS_PER_PAGE;

export default createRoute((c) => {
  const posts = getPostsByPage(1, pageSize);
  const currentPage = 1;
  const totalPages = getTotalPages(pageSize);

  return c.render(
    <div class={"mt-6 flex flex-col"}>
      <h1 class="sr-only">記事一覧</h1>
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
        hrefBase="/page/"
        ariaLabel="記事一覧のページ送り"
      />
      <div class="h-8" />
    </div>
  );
});
