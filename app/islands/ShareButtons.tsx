import { useEffect, useState } from "hono/jsx";

const XIcon = () => (
  <svg
    class="fill-current"
    width="18"
    height="18"
    viewBox="0 0 31 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M18.4492 13.5498L29.9897 0H27.2549L17.2344 11.7651L9.23097 0H0L12.1027 17.7909L0 32H2.73487L13.3169 19.5756L21.769 32H31L18.4485 13.5498H18.4492ZM14.7034 17.9477L13.4772 16.1761L3.72028 2.07949H7.92089L15.7948 13.4559L17.0211 15.2275L27.2562 30.0151H23.0556L14.7034 17.9484V17.9477Z" />
  </svg>
);

const CopyIcon = () => (
  <svg
    class="stroke-current"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M8 16H6C4.89543 16 4 15.1046 4 14V6C4 4.89543 4.89543 4 6 4H14C15.1046 4 16 4.89543 16 6V8"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M20 10H10C8.89543 10 8 10.8954 8 12V20C8 21.1046 8.89543 22 10 22H20C21.1046 22 22 21.1046 22 20V12C22 10.8954 21.1046 10 20 10Z"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const CheckIcon = () => (
  <svg
    class="stroke-green-600 dark:stroke-green-400"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M20 6L9 17L4 12"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const ShareIcon = () => (
  <svg
    class="stroke-current"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M4 12V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M16 6L12 2L8 6"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M12 2V15"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

type ShareButtonsProps = {
  url: string;
  title: string;
  description: string;
};

export default function ShareButtons({ url, title, description }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const shareText = `${title} - Tomoki Ota's Blog`;
  const xUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    // クリップボード書き込みの完了を待たずに即時フィードバックを出す
    // (writeText が解決しない環境でも UI が確実に切り替わる)
    if (copied) return;
    setCopied(true);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // 非対応環境では書き込みに失敗してもフィードバックは維持する
    }
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url });
      } catch {
        // ユーザーがキャンセルした場合などは無視
      }
    }
  };

  // 記事一覧と同じLEDスパイン+ホバーサーフェスの帯
  const shareControl =
    "group relative inline-flex h-11 items-center gap-2 rounded-r-lg pl-4 pr-4 font-mono text-sm no-underline cursor-pointer touch-manipulation text-slate-700 transition-colors duration-200 hover:bg-slate-100/80 hover:text-blue-700 active:bg-slate-200/70 focus-visible:bg-slate-100/80 focus-visible:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:h-9 dark:text-slate-300 dark:hover:bg-zinc-700/40 dark:hover:text-blue-400 dark:active:bg-zinc-700/60 dark:focus-visible:bg-zinc-700/40 dark:focus-visible:text-blue-400 dark:focus-visible:outline-blue-400";

  const spine =
    "absolute inset-y-1.5 left-0 w-0.5 origin-center rounded-full bg-blue-700 transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:scale-y-100 group-focus-visible:scale-y-100 dark:bg-blue-400";

  return (
    <div class="mt-12">
      <p class="flex items-center gap-3 font-mono text-xs text-slate-500 dark:text-slate-400">
        この記事をシェア
        <span aria-hidden="true" class="h-px grow bg-slate-200 dark:bg-zinc-600" />
      </p>
      <div class="mt-3 flex flex-wrap items-center justify-end gap-3 md:-ml-4">
        <a class={shareControl} href={xUrl} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true" class={`${spine} scale-y-0`} />
          <XIcon />
          <span class="sr-only sm:not-sr-only">Xでシェア</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          class={`${shareControl}${copied ? " bg-slate-100/80 dark:bg-zinc-700/40" : ""}`}
        >
          <span
            aria-hidden="true"
            class={`${spine} ${copied ? "scale-y-100" : "scale-y-0"}`}
          />
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span class="sr-only sm:not-sr-only">{copied ? "コピー済み" : "リンクをコピー"}</span>
        </button>

        {canShare && (
          <button type="button" onClick={handleNativeShare} class={shareControl}>
            <span aria-hidden="true" class={`${spine} scale-y-0`} />
            <ShareIcon />
            <span class="sr-only sm:not-sr-only">シェア</span>
          </button>
        )}
      </div>
      <span role="status" aria-atomic="true" class="sr-only">
        {copied ? "URLをコピーしました" : ""}
      </span>
    </div>
  );
}
