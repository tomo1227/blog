import { Style } from "hono/css";
import { jsxRenderer, useRequestContext } from "hono/jsx-renderer";
import { Link, Script } from "honox/server";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import ThemeButton from "../islands/ThemeButton";


export default jsxRenderer(({ children, frontmatter, title, entryName }) => {
  const blogName = "Tomoki Ota's Blog"
  const ogpTitle = title ? `${title} - ${blogName}` : blogName;
  const ogpPath = title ? `static/assets/img/ogp/${entryName}.png` : "static/assets/img/ogp/ogp.png";
  const twitterCardPath = title ? `static/assets/img/twitterCard/${entryName}.png` : "static/assets/img/twitterCard/twitterCard.png";
  const currentPath = useRequestContext().req.path;
  const baseUrl = "https://pathy.jp";
  const currentUrl = baseUrl + currentPath;

  return (
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="google-site-verification" content="RZUgeeUBHVqNBaiUqj1H5xvc2feSikztj86Nh2KU-C8" />
        <meta name="description" content={frontmatter?.description ?? "フロントエンドからバックエンドまで日々の開発で得た知見や最新の技術トレンドを発信します。"} />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={ogpTitle} />
        <meta property="og:description" content={frontmatter?.description ?? "フロントエンドからバックエンドまで日々の開発で得た知見や最新の技術トレンドを発信します。"} />
        <meta property="og:site_name" content={blogName} />
        <meta
          property="og:image"
          content={`${baseUrl}/${ogpPath}`}
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@tomomon1227" />
        <meta name="twitter:creator" content="@tomomon1227" />
        <meta name="twitter:title" content={ogpTitle} />
        <meta name="twitter:description" content={frontmatter?.description ?? "フロントエンドからバックエンドまで日々の開発で得た知見や最新の技術トレンドを発信します。"} />
        <meta
          name="twitter:image"
          content={`${baseUrl}/${twitterCardPath}`}
        />
        <link rel="canonical" href={currentUrl} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@600;700&display=swap"
        />
        {<title>{frontmatter?.title ?? "Tomoki Ota's Blog"}</title>}
        <Script src="/app/assets/theme.ts" />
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
        <link rel="preconnect" href="https://raw.githubusercontent.com" crossorigin="anonymous" />
      </head>
      {/* Google tag (gtag.js) */}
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
      <body class="mx-2 flex min-h-screen flex-col items-center bg-paper text-ink max-md:mx-0">
        <Header>
          <ThemeButton />
        </Header>
        <div id="main-contents" class="flex w-full flex-row justify-center">
          <main id="main-body" class="mt-10 w-full max-w-3xl grow px-6 max-md:mt-6 max-md:px-5">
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
