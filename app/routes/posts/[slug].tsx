import { jaModel, Parser } from "budoux";
import { ssgParams } from "hono/ssg";
import { createRoute } from "honox/factory";
import { ArticleListItem } from "../../components/feature/blogs/ArticleListItems";
import { formattedDate } from "../../components/feature/blogs/date";
import {
  getLatestPostsWithoutTargetPost,
  getPostByEntryName,
  getPosts,
} from "../../components/feature/blogs/sorts";
import { Profile } from "../../components/parts/Profile";
import { XIcon } from "../../components/parts/icons";
import ShareButtons from "../../islands/ShareButtons";

const parser = new Parser(jaModel);

export default createRoute(
  ssgParams(async () => {
    const posts = await getPosts();
    return posts.map((post) => ({
      slug: post.entryName,
    }));
  }),
  async (c) => {
    const slug = c.req.param("slug");
    if (!slug || slug.trim() === "") {
      return c.notFound();
    }

    const post = await getPostByEntryName(slug);
    if (!post) {
      return c.notFound();
    }

    const pageTitle = post?.frontmatter.title ?? "";
    const createdDate = formattedDate(post?.frontmatter.createdDate ?? "");
    const rawDate = post?.frontmatter.createdDate ?? "";
    const tags = post?.frontmatter.tags ?? [];


    const latestPosts = getLatestPostsWithoutTargetPost(post?.entryName ?? "");
    const hasLatestPosts = latestPosts.length > 0;
    const splitedTitle = parser.parse(post?.frontmatter.title ?? "");
    const titleLen = pageTitle.length;
    return c.render(
      <div>
        <header class="mb-10">
          <div class="flex items-center gap-3 font-mono text-sm text-slate-500 dark:text-slate-400 max-md:text-xs">
            <time datetime={rawDate.slice(0, 10)}>{createdDate}</time>
            <span aria-hidden="true" class="h-px grow bg-slate-200 dark:bg-zinc-600" />
            <ul class="flex flex-wrap gap-x-3">
              {tags.map((tag) => (
                <li key={tag}>
                  <a
                    href={`/tags/${tag}`}
                    class="no-underline transition-colors hover:text-blue-700 dark:hover:text-blue-400"
                  >
                    <span class="text-blue-700 dark:text-blue-400">#</span>
                    {tag}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <h1
            class={`mt-4 leading-tight text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-200 max-md:text-2xl ${titleLen > 20 ? "md:w-[90%]" : ""}`}
          >
            {splitedTitle.map((word, index) => (
              <span key={index}>{word}</span>
            ))}
          </h1>
        </header>
        <article class={"markdown"}>{post?.Component({})}</article>

        <ShareButtons
          url={`https://pathy.jp/posts/${post?.entryName}`}
          title={post?.frontmatter.title ?? ""}
          description={`${post?.frontmatter.title ?? ""} - Tomoki Ota's Blog`}
        />

        <Profile />
        {hasLatestPosts && (
          <div class={"mt-12 flex flex-col gap-3"}>
            <p class="font-mono text-xs text-slate-500 dark:text-slate-400">新着記事</p>
            <div class={"flex flex-col"}>
              {latestPosts.map((post) => (
                <ArticleListItem
                  entryName={post.entryName}
                  createdDate={post.frontmatter.createdDate}
                  title={post.frontmatter.title}
                  tags={post.frontmatter.tags}
                />
              ))}
            </div>
          </div>
        )}
      </div >,
      {
        title: pageTitle,
        entryName: slug,
        frontmatter: post?.frontmatter,
      }
    );
  }
);
