import { formattedDate } from "./date";

type Props = {
  title: string;
  createdDate: string;
  description: string;
  iconUrl: string;
  tags: string[];
  entryName: string;
};
export const ArticleListItem = (props: Props) => {
  return (
    <article class="group">
      <a
        href={`/posts/${props.entryName}`}
        class="group block border-b border-rule pb-12 transition-colors duration-300 hover:border-seal focus-visible:border-seal no-underline"
      >
        <div class="flex items-baseline gap-4 max-md:flex-col max-md:gap-1">
          <time
            class="shrink-0 text-sm tabular-nums text-ink-muted"
            datetime={props.createdDate}
          >
            {formattedDate(props.createdDate)}
          </time>
          <h2 class="font-display text-xl font-bold leading-snug text-ink-strong transition-colors duration-300 group-hover:text-seal max-md:text-lg">
            {props.title}
          </h2>
        </div>
        <p class="mt-3 max-w-prose text-[15px] leading-7 text-ink-muted max-md:text-sm max-md:leading-6">
          {props.description}
        </p>
        {props.tags.length > 0 && (
          <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {props.tags.map((tag) => (
              <span
                key={tag}
                class="text-xs text-ink-muted underline decoration-rule-strong underline-offset-4"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </a>
    </article>
  );
};
