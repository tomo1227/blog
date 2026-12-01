import { Feed } from "feed";
import { getPosts } from "../sorts";
import { BLOG_TITLE, DEV_BLOG_URL } from "../../../../constants";

export default async function generatedRssFeed() {
  const posts = getPosts();

  const baseUrl = DEV_BLOG_URL;
  const latestPost = posts[0];
  const date = latestPost
    ? new Date(latestPost.frontmatter.createdDate)
    : new Date();

  const feed = new Feed({
    title: BLOG_TITLE,
    description: "Tomoki Otaのテックブログ",
    id: DEV_BLOG_URL,
    link: baseUrl,
    language: "ja",
    copyright: "© 2024 Tomoki Ota's Blog. All rights reserved.",
    updated: date,
    author: {
      name: "Tomoki Ota",
      link: "https://tomomon.jp",
    },
    // feedLinks: {
    //   rss2: `${DEV_BLOG_URL}/rss/feed.xml`,
    //   json: `${DEV_BLOG_URL}/rss/feed.json`,
    // },
  });

  posts.forEach((post) => {
    feed.addItem({
      id: `${DEV_BLOG_URL}/posts/${post.entryName}`,
      title: post.frontmatter.title,
      description: post.frontmatter.description,
      link: `${DEV_BLOG_URL}/posts/${post.entryName}`,
      date: new Date(post.frontmatter.createdDate),
      ...(post.frontmatter.updatedDate
        ? { modified: new Date(post.frontmatter.updatedDate) }
        : {}),
    });
    post.frontmatter.tags.forEach((tag) => feed.addCategory(tag));
  });
  return feed.rss2();
  // fs.mkdirSync("/static/rss", { recursive: true });
  // fs.writeFileSync("/static/rss/feed.xml", feed.rss2());
  // fs.writeFileSync("/static/rss/feed.json", feed.json1());
  // feed.items = feed.items.slice(0, 3);
  // fs.writeFileSync("/static/rss/last_three_feed.json", feed.json1());
}
