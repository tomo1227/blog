import { Style } from "hono/css";
import { jsxRenderer, useRequestContext } from "hono/jsx-renderer";
import { Link, Script } from "honox/server";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import ThemeButton from "../islands/ThemeButton";
import { getTags } from "../components/feature/blogs/sorts";
import SideBar from "../islands/SideBar";
import { BLOG_TITLE, DEV_BLOG_URL } from "../constants";

const DEFAULT_DESCRIPTION =
  "フロントエンドからバックエンドまで日々の開発で得た知見や最新の技術トレンドを発信します。";

const AUTHOR_NAME = "Tomoki Ota";
const AUTHOR_URL = "https://tomomon.jp";
const AUTHOR_SAME_AS = [
  "https://tomomon.jp",
  "https://x.com/tomomon1227",
  "https://github.com/tomo1227",
  "https://www.instagram.com/tomomon1227",
  "https://qiita.com/twrcd1227",
  "https://speakerdeck.com/tomo1227",
];

const personJsonLd = () => ({
  "@type": "Person",
  "@id": `${DEV_BLOG_URL}/#author`,
  name: AUTHOR_NAME,
  url: AUTHOR_URL,
  sameAs: AUTHOR_SAME_AS,
});

const websiteJsonLd = () => ({
  "@type": "WebSite",
  "@id": `${DEV_BLOG_URL}/#website`,
  url: `${DEV_BLOG_URL}/`,
  name: BLOG_TITLE,
  description: DEFAULT_DESCRIPTION,
  inLanguage: "ja-JP",
  publisher: { "@id": `${DEV_BLOG_URL}/#author` },
});

const blogPostingJsonLd = (params: {
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  url: string;
  imageUrl: string;
  tags?: string[];
  breadcrumbId: string;
}) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: params.headline,
    description: params.description,
    datePublished: params.datePublished,
    ...(params.dateModified ? { dateModified: params.dateModified } : {}),
    ...(params.tags?.length ? { keywords: params.tags.join(", ") } : {}),
    author: { "@id": `${DEV_BLOG_URL}/#author` },
    publisher: { "@id": `${DEV_BLOG_URL}/#author` },
    image: params.imageUrl,
    mainEntityOfPage: params.url,
    inLanguage: "ja-JP",
    isPartOf: { "@id": `${DEV_BLOG_URL}/#website` },
    breadcrumb: { "@id": params.breadcrumbId },
  });

export default jsxRenderer(({ children, frontmatter, title, entryName, description: pageDescription }) => {
  const blogName = BLOG_TITLE;
  const tags = getTags();
  const pageTitle = title ? `${title} - ${blogName}` : blogName;
  const ogpPath = title ? `static/assets/img/ogp/${entryName}.png` : "static/assets/img/ogp/ogp.png";
  const twitterCardPath = title ? `static/assets/img/twitterCard/${entryName}.png` : "static/assets/img/twitterCard/twitterCard.png";
  const currentPath = useRequestContext().req.path;
  const baseUrl = DEV_BLOG_URL;
  const currentUrl = baseUrl + currentPath;
  const description = pageDescription ?? frontmatter?.description ?? DEFAULT_DESCRIPTION;
  const isPostPage = Boolean(title && entryName && frontmatter);
  const dateModified = frontmatter?.updatedDate;
  const rssPath = import.meta.env.PROD ? "/rss.xml" : "/rss";

  const breadcrumbJsonLd = () =>
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${currentUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: `${baseUrl}/` },
        { "@type": "ListItem", position: 2, name: title, item: currentUrl },
      ],
    });

  return (
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="google-site-verification" content="RZUgeeUBHVqNBaiUqj1H5xvc2feSikztj86Nh2KU-C8" />
        <meta name="description" content={description} />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={blogName}
          href={`${baseUrl}${rssPath}`}
        />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:type" content={isPostPage ? "article" : "website"} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:site_name" content={blogName} />
        <meta property="og:locale" content="ja_JP" />
        <meta
          property="og:image"
          content={`${baseUrl}/${ogpPath}`}
        />
        {isPostPage && frontmatter && (
          <>
            <meta property="article:published_time" content={frontmatter.createdDate} />
            {dateModified && (
              <meta property="article:modified_time" content={dateModified} />
            )}
            <meta property="article:author" content={AUTHOR_NAME} />
            {frontmatter.tags.map((tag) => (
              <meta property="article:tag" content={tag} />
            ))}
          </>
        )}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@tomomon1227" />
        <meta name="twitter:creator" content="@tomomon1227" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta
          name="twitter:image"
          content={`${baseUrl}/${twitterCardPath}`}
        />
        <link rel="canonical" href={currentUrl} />
        <title>{pageTitle}</title>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [websiteJsonLd(), personJsonLd()],
            }),
          }}
        />
        {isPostPage && frontmatter && (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: blogPostingJsonLd({
                  headline: frontmatter.title,
                  description,
                  datePublished: frontmatter.createdDate,
                  dateModified,
                  url: currentUrl,
                  imageUrl: `${baseUrl}/static/assets/img/ogp/${entryName}.png`,
                  tags: frontmatter.tags,
                  breadcrumbId: `${currentUrl}#breadcrumb`,
                }),
              }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd() }}
            />
          </>
        )}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-F6RL6PBSF9"
        ></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag() {
              dataLayer.push(arguments);
            }
            gtag('js', new Date());
            gtag('config', 'G-F6RL6PBSF9');
          `,
          }}
        />
        <Script src="/app/assets/theme.ts" />
        <Script src="/app/assets/header.ts" />
        <Script src="/app/client.ts" />
        <Style />
        <Link href="/app/assets/styles/tailwind.css" rel="stylesheet" />
        {/* <Link href="/app/assets/styles/markdown.css" rel="stylesheet" />
        <Link href="/app/assets/styles/katex.css" rel="stylesheet" />
        <Link href="/app/assets/styles/syntax-highlight.css" rel="stylesheet" /> */}
        <link rel="icon" href="/static/assets/favicon.ico" />
        <link rel="apple-touch-icon" href="/static/assets/apple-touch-icon.png" />
        <link rel="manifest" href="/static/assets/site.webmanifest" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossorigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
        />
      </head>
      <body class="flex flex-col items-center mb-2 bg-[#fbf9f2] dark:bg-zinc-800 mx-2 min-h-screen">
        <Header>
          <ThemeButton />
        </Header>
        <div id="main-contents" class="flex flex-row">
          <SideBar tags={tags}></SideBar>
          <main id="main-body" class="max-w-[780px] w-screen px-6 mt-6 grow">
            <div id="toc"></div>
            <article>{children}</article>
          </main>
        </div>
        <Footer />
      </body>
      {/* 目次は記事ページでのみ使用する */}
      {entryName && <Script src="/app/assets/tocbot.ts" />}
    </html>
  );
});
