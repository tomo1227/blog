export default function ThemeButton() {
  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    if (isDark) {
      localStorage.setItem("theme", "light");
      document.documentElement.classList.remove("dark");
    } else {
      localStorage.setItem("theme", "dark");
      document.documentElement.classList.add("dark");
    }
  };
  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label="ダークモードとライトモードを切り替える"
      class="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 shadow-xs transition-colors duration-200 hover:border-slate-400 hover:bg-slate-100 hover:text-blue-700 focus-visible:border-slate-400 focus-visible:bg-slate-100 focus-visible:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-700/40 dark:text-slate-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-600/40 dark:hover:text-blue-400 dark:focus-visible:border-zinc-500 dark:focus-visible:bg-zinc-600/40 dark:focus-visible:text-blue-400 dark:focus-visible:outline-blue-400"
    >
      <LightIcon />
      <DarkIcon />
    </button>
  );
}

const DarkIcon = () => (
  <svg
    class="h-[18px] w-[18px] hidden dark:block"
    fill="currentColor"
    viewBox="0 0 20 20"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
  </svg>
);

const LightIcon = () => (
  <svg
    class="h-[18px] w-[18px] block dark:hidden"
    fill="none"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    stroke="currentColor"
    stroke-width="2"
    aria-hidden="true"
  >
    <path
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);
