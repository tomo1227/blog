import { useState } from "hono/jsx";

type SideBarProps = {
  tags: string[];
};

// 表示数の切り替えはCSS(tailwind.cssの.tag-list)で行い、SSRの初期描画と
// hydration後の見た目を一致させてちらつきを防ぐ。JSは開閉操作のみ扱う。
export default function SideBar({ tags }: SideBarProps) {
  const [expanded, setExpanded] = useState(false);

  const toggleTags = () => {
    setExpanded((prev) => !prev);
  };

  return (
    <aside id="side-tag-bar" class="w-1/6 p-4 flex justify-center fixed left-10">
      <nav id="tag-nav">
        <ul
          class={`tag-list flex flex-wrap gap-2 mt-20 p-0 list-none${expanded ? " expanded" : ""}`}
        >
          {tags.map((tag) => (
            <li key={tag} class="inline-block">
              <a
                href={`/tags/${tag}`}
                class="relative inline-block h-7 leading-7 px-3 bg-sky-500 rounded-full text-white text-xs no-underline transition duration-200 hover:bg-gray-700"
              >
                {tag}
              </a>
            </li>
          ))}
          <li class="tag-list-more inline-block">
            <button
              onClick={toggleTags}
              aria-expanded={expanded}
              class="relative inline-block h-7 leading-7 px-3 bg-slate-500 rounded-full text-white text-xs no-underline transition duration-200 hover:bg-gray-700"
            >
              {expanded ? "タグを隠す" : "タグを表示"}
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
