import { jaModel, Parser } from "budoux";
import { Fragment } from "hono/jsx/jsx-runtime";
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
    const tags = post?.frontmatter.tags ?? [];


    const latestPosts = getLatestPostsWithoutTargetPost(post?.entryName ?? "");
    const hasLatestPosts = latestPosts.length > 0;
    const splitedTitle = parser.parse(post?.frontmatter.title ?? "");
    const titleLen = pageTitle.length;
    return c.render(
      <div>
        <header class="mb-12 mt-6">
          <p class="m-0 mb-4 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <time datetime={post?.frontmatter.createdDate ?? ""} class="tabular-nums">
              {createdDate}
            </time>
            <span aria-hidden="true" class="inline-block h-1 w-1 rounded-full bg-rule-strong"></span>
            {tags.length > 0 && (
              <span class="flex flex-wrap gap-3">
                {tags.map((tag) => (
                  <a
                    key={tag}
                    href={`/tags/${tag}`}
                    class="text-ink-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-seal hover:decoration-seal"
                  >
                    {tag}
                  </a>
                ))}
              </span>
            )}
          </p>
          <h1
            class={`font-display text-3xl font-bold leading-snug text-ink-strong ${titleLen > 20 ? "md:w-[90%]" : ""}`}
          >
            {splitedTitle.map((word, index) => (
              <span key={index}>{word}</span>
            ))}
          </h1>
        </header>
        <article class={"markdown"}>{post?.Component({})}</article>

        <div class="mt-14 flex items-center justify-center gap-3 border-t border-rule pt-8 text-sm text-ink-muted">
          <span>この記事をシェアする</span>
          <a
            href={`https://twitter.com/intent/tweet?url=https://pathy.jp/posts/${post?.entryName
              }&text=${post?.frontmatter.title}${" - "}Tomoki Ota's Blog`}
            referrerpolicy="no-referrer"
            aria-label="Xでシェアする"
            class={"text-ink-muted transition-colors hover:text-ink-strong"}
          >
            <XIcon size={18} />
          </a>
        </div>

        <Profile />
        {hasLatestPosts && (
          <section aria-labelledby="latest-posts-heading" class="mt-14">
            <h2 id="latest-posts-heading" class="mb-2 mt-0 font-display text-xl font-bold text-ink-strong">
              新着記事
            </h2>
            <div>
              {latestPosts.map((post) => (
                <Fragment key={post.entryName}>
                  <ArticleListItem
                    entryName={post.entryName}
                    createdDate={post.frontmatter.createdDate}
                    title={post.frontmatter.title}
                    description={post.frontmatter.description}
                    iconUrl={post.frontmatter.iconUrl}
                    tags={post.frontmatter.tags}
                  />
                </Fragment>
              ))}
            </div>
          </section>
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
