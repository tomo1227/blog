import { createRoute } from "honox/factory";
import { getPosts } from "../components/feature/blogs/sorts";
import { BLOG_TITLE, DEV_BLOG_URL } from "../constants";

export default createRoute((c) => {
  const posts = getPosts();
  const blogUrl = `${DEV_BLOG_URL}/`;

  const postSections = posts
    .map((post) => {
      const url = `${DEV_BLOG_URL}/posts/${post.entryName}`;
      const date = post.frontmatter.createdDate.slice(0, 10);
      return [
        `## ${post.frontmatter.title}`,
        `- URL: ${url}`,
        `- Date: ${date}`,
        `- Tags: ${post.frontmatter.tags.join(", ")}`,
        `- Description: ${post.frontmatter.description}`,
      ].join("\n");
    })
    .join("\n\n");

  const content = `# ${BLOG_TITLE}

> フロントエンドからバックエンドまで日々の開発で得た知見や最新の技術トレンドを発信する、Tomoki Otaのテックブログ。

${blogUrl} で公開。以下は全記事の一覧。

## 著者について

- Name: Tomoki Ota
- Site: https://tomomon.jp
- X: https://x.com/tomomon1227
- GitHub: https://github.com/tomo1227
- Qiita: https://qiita.com/twrcd1227
- Speaker Deck: https://speakerdeck.com/tomo1227
- Bio: フルスタックエンジニア。Goが好き。趣味はカメラと旅行です。

## 最終更新

- Generated: ${new Date().toISOString().slice(0, 10)}
- 記事数: ${posts.length}件

${postSections}

## その他のリソース

- 全記事インデックス: ${DEV_BLOG_URL}/sitemap.xml
- RSSフィード: ${DEV_BLOG_URL}/rss.xml
`;

  return c.body(content, 200, { "Content-Type": "text/plain; charset=UTF-8" });
});
