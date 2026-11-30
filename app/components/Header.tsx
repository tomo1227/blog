import type { JSX } from "hono/jsx/jsx-runtime";

type Props = {
  children: JSX.Element;
};
export const Header = (props: Props) => {
  const actionLink =
    "inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 shadow-xs transition-colors duration-200 hover:border-slate-400 hover:bg-slate-100 hover:text-blue-700 focus-visible:border-slate-400 focus-visible:bg-slate-100 focus-visible:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-700/40 dark:text-slate-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-600/40 dark:hover:text-blue-400 dark:focus-visible:border-zinc-500 dark:focus-visible:bg-zinc-600/40 dark:focus-visible:text-blue-400 dark:focus-visible:outline-blue-400";

  const iconClass = "h-[18px] w-[18px]";

  return (
    <header class="w-full border-b border-gray-300 py-1.5 dark:border-gray-500 dark:text-gray-100">
      <div class="mx-auto flex w-full max-w-[780px] items-center justify-between px-6 max-md:px-2 min-[1171px]:px-0">
        <a href="/" class="flex items-center">
          <p class="text-lg font-semibold leading-none tracking-tight text-slate-800 dark:text-slate-100">
            Tomoki Ota's Blog
          </p>
        </a>
        <div class="flex items-center gap-2">
          {props.children}
          <a
            class={actionLink}
            href="https://github.com/tomo1227/blog"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg
              class={iconClass}
              fill="currentColor"
              focusable="false"
              viewBox="0 0 24 25"
              xmlns="http://www.w3.org/2000/svg"
            >
            <title>github account link</title>
            <path d="M12 1.27a11 11 0 00-3.48 21.46c.55.09.73-.28.73-.55v-1.84c-3.03.64-3.67-1.46-3.67-1.46-.55-1.29-1.28-1.65-1.28-1.65-.92-.65.1-.65.1-.65 1.1 0 1.73 1.1 1.73 1.1.92 1.65 2.57 1.2 3.21.92a2 2 0 01.64-1.47c-2.47-.27-5.04-1.19-5.04-5.5 0-1.1.46-2.1 1.2-2.84a3.76 3.76 0 010-2.93s.91-.28 3.11 1.1c1.8-.49 3.7-.49 5.5 0 2.1-1.38 3.02-1.1 3.02-1.1a3.76 3.76 0 010 2.93c.83.74 1.2 1.74 1.2 2.94 0 4.21-2.57 5.13-5.04 5.4.45.37.82.92.82 2.02v3.03c0 .27.1.64.73.55A11 11 0 0012 1.27" />
            </svg>
          </a>
          <a
            class={actionLink}
            href={import.meta.env.PROD ? "/rss.xml" : "/rss"}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg class={iconClass} fill="currentColor" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <title>rss link</title>
            <path d="M368 448Q366 364 327 295 288 226 220 186 151 145 64 144L64 64Q171 66 258 116 345 166 396 253 446 339 448 448L368 448ZM232 448Q229 373 184 328 138 282 64 280L64 200Q133 202 189 234 245 265 278 321 310 376 312 448L232 448ZM112 448Q92 448 78 434 64 420 64 400 64 380 78 366 92 352 112 352 132 352 146 366 160 380 160 400 160 420 146 434 132 448 112 448Z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
};
