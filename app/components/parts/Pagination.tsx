import type { PaginationProps } from "../../types/pagination";

export default function Pagination({ currentPage, totalPages, hrefBase, ariaLabel }: PaginationProps) {
  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, i) => Math.max(0, Math.min(currentPage - 3, totalPages - 5)) + i + 1,
  );

  return (
    <nav aria-label={ariaLabel} class="mt-12 flex items-center justify-center gap-1 font-mono text-sm">
      {currentPage !== 1 && (
        <a
          class="inline-flex items-center justify-center h-8 px-2 text-slate-500 no-underline hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
          href={`${hrefBase}${currentPage - 1}`}
          rel="prev"
          aria-label="前のページ"
        >
          {"<<"}
        </a>
      )}
      {pageNumbers.map((page) => (
        <a
          aria-current={page === currentPage ? "page" : undefined}
          class={
            page === currentPage
              ? "inline-flex h-8 min-w-8 items-center justify-center px-2 bg-blue-700 text-[#fbf9f2] dark:bg-blue-400 dark:text-zinc-800"
              : "inline-flex h-8 min-w-8 items-center justify-center px-2 text-slate-500 no-underline hover:text-blue-700 hover:underline hover:underline-offset-4 dark:text-slate-400 dark:hover:text-blue-400"
          }
          href={hrefBase + page}
        >
          {page}
        </a>
      ))}
      {currentPage !== totalPages && (
        <a
          class="inline-flex items-center justify-center h-8 px-2 text-slate-500 no-underline hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
          href={`${hrefBase}${currentPage + 1}`}
          rel="next"
          aria-label="次のページ"
        >
          {">>"}
        </a>
      )}
    </nav>
  );
}
