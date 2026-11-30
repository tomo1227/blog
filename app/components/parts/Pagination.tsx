import type { PaginationProps } from "../../types/pagination";

export default function Pagination({ currentPage, totalPages, hrefBase, ariaLabel }: PaginationProps) {
  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, i) => Math.max(0, Math.min(currentPage - 3, totalPages - 5)) + i + 1,
  );

  const navLink =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-slate-500 no-underline transition-colors duration-200 hover:bg-slate-100 hover:text-blue-700 focus-visible:bg-slate-100 focus-visible:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:text-slate-400 dark:hover:bg-zinc-700/40 dark:hover:text-blue-400 dark:focus-visible:bg-zinc-700/40 dark:focus-visible:text-blue-400 dark:focus-visible:outline-blue-400";

  return (
    <nav aria-label={ariaLabel} class="mt-12 flex items-center justify-center gap-1 font-mono text-sm">
      {currentPage !== 1 && (
        <a
          aria-label="前のページ"
          class={navLink}
          href={`${hrefBase}${currentPage - 1}`}
          rel="prev"
        >
          {"<<"}
        </a>
      )}
      {pageNumbers.map((page, i) => (
        <a
          aria-current={page === currentPage ? "page" : undefined}
          class={
            page === currentPage
              ? "inline-flex h-8 min-w-8 items-center justify-center rounded-md bg-blue-700 px-2 text-[#fbf9f2] dark:bg-blue-400 dark:text-zinc-800"
              : navLink + (i === 0 ? " ml-6" : "")
          }
          href={hrefBase + page}
          key={page}
        >
          {page}
        </a>
      ))}
      {currentPage !== totalPages && (
        <a
          aria-label="次のページ"
          class={navLink}
          href={`${hrefBase}${currentPage + 1}`}
          rel="next"
        >
          {">>"}
        </a>
      )}
    </nav>
  );
}
