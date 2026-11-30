import { formattedDate } from "./date";

type Props = {
  title: string;
  createdDate: string;
  description: string;
  tags: string[];
  entryName: string;
};

export const ArticleListItem = ({ title, createdDate, description, tags, entryName }: Props) => {
  return (
    <a
      class="group -mx-4 flex gap-5 border-l-2 border-slate-200 py-5 pl-5 no-underline transition-colors duration-300 hover:border-blue-700 dark:border-zinc-600 dark:hover:border-blue-400 max-md:-mx-2 max-md:pl-3"
      href={`/posts/${entryName}`}
    >
      <time
        class="w-[4.5rem] shrink-0 pt-1 font-mono text-[13px] tracking-tight text-slate-500 dark:text-slate-400 max-md:w-20 max-md:text-xs"
        datetime={createdDate.slice(0, 10)}
      >
        {formattedDate(createdDate)}
      </time>
      <div class="min-w-0 grow">
        <h2 class="text-lg font-medium leading-snug text-slate-800 transition-colors group-hover:text-blue-700 dark:text-slate-200 dark:group-hover:text-blue-400 max-md:text-base">
          {title}
        </h2>
        <ul class="mt-1.5 flex flex-wrap gap-x-3 font-mono text-xs text-slate-400 dark:text-slate-500">
          {tags.map((tag) => (
            <li>#{tag}</li>
          ))}
        </ul>
        <p class="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </a>
  );
};
