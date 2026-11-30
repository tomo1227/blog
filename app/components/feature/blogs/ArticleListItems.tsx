type Props = {
  entryName: string;
  createdDate: string;
  title: string;
  tags?: string[];
};

export function ArticleListItem({
  entryName,
  createdDate,
  title,
  tags,
}: Props) {
  const year = createdDate.slice(0, 4);
  const monthDay = createdDate.slice(5, 10).replaceAll("-", "/");

  return (
    <a
      class="group relative -mx-4 flex gap-5 rounded-r-lg py-5 pl-5 pr-4 no-underline outline-none transition-colors duration-200 hover:bg-slate-100/80 focus-visible:bg-slate-100/80 dark:hover:bg-zinc-700/40 dark:focus-visible:bg-zinc-700/40 max-md:-mx-2 max-md:pl-3 max-md:pr-2"
      href={`/posts/${entryName}`}
    >
      <span
        aria-hidden="true"
        class="absolute inset-y-0 left-0 w-0.5 origin-center scale-y-0 rounded-full bg-blue-700 transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:scale-y-100 group-focus-visible:scale-y-100 dark:bg-blue-400"
      />
      <time
        class="flex w-12 shrink-0 flex-col justify-start pt-0.5 font-mono leading-tight max-md:w-11"
        datetime={createdDate.slice(0, 10)}
      >
        <span class="text-[10px] tracking-tight text-slate-400 dark:text-slate-500">
          {year}
        </span>
        <span class="text-sm font-medium text-slate-600 dark:text-slate-300">
          {monthDay}
        </span>
      </time>
      <div class="min-w-0 grow">
        <h2 class="text-lg font-medium leading-snug text-slate-800 transition-colors group-hover:text-blue-700 group-focus-visible:text-blue-700 dark:text-slate-200 dark:group-hover:text-blue-400 dark:group-focus-visible:text-blue-400 max-md:text-base">
          {title}
        </h2>
        <ul class="mt-2 flex flex-wrap gap-1.5 font-mono text-xs">
          {tags?.map((tag) => (
            <li
              class="whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-slate-500 transition-colors group-hover:text-blue-700 dark:bg-zinc-900/40 dark:text-slate-400 dark:group-hover:text-blue-400"
              key={tag}
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </a>
  );
}
