import { createRoute } from "honox/factory";
import {
  getPosts,
  getTags,
  getPostsFilteredByTag,
  getTotalPages,
  getTotalPagesFilteredByTag,
} from "../components/feature/blogs/sorts";
import { DEV_BLOG_URL, POSTS_PER_PAGE } from "../constants";

export default createRoute((c) => {
  const posts = getPosts();
  const tags = getTags();

  const urls: string[] = [];
  const addUrl = (path: string, lastmod?: string) => {
    urls.push(
      [
        "  <url>",
        `    <loc>${DEV_BLOG_URL}${path}</loc>`,
        lastmod ? `    <lastmod>${lastmod}</lastmod>` : undefined,
        "  </url>",
      ]
        .filter(Boolean)
        .join("\n")
    );
  };

  addUrl("/", posts[0]?.frontmatter.createdDate.slice(0, 10));

  posts.forEach((post) => {
    const lastmod = (post.frontmatter.updatedDate ?? post.frontmatter.createdDate).slice(0, 10);
    addUrl(`/posts/${post.entryName}`, lastmod);
  });

  tags.forEach((tag) => {
    const encodedTag = encodeURIComponent(tag);
    const latestPost = getPostsFilteredByTag(tag)[0];
    const lastmod = latestPost
      ? (latestPost.frontmatter.updatedDate ?? latestPost.frontmatter.createdDate).slice(0, 10)
      : undefined;
    addUrl(`/tags/${encodedTag}`, lastmod);
    const totalPages = getTotalPagesFilteredByTag(POSTS_PER_PAGE, tag);
    for (let page = 2; page <= totalPages; page++) {
      addUrl(`/tags/${encodedTag}/page/${page}`, lastmod);
    }
  });

  for (let page = 2; page <= getTotalPages(POSTS_PER_PAGE); page++) {
    addUrl(`/page/${page}`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return c.body(xml, 200, { "Content-Type": "application/xml" });
});
