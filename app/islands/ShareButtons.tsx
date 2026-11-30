import { useEffect, useState } from "hono/jsx";

const XIcon = (props: { size?: number }) => (
  <svg
    class="dark:fill-white fill-black"
    height={props.size ?? 20}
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
    class="dark:stroke-white stroke-black"
    width="20"
    height="20"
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
    width="20"
    height="20"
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
    class="dark:stroke-white stroke-black"
    width="20"
    height="20"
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
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 非対応環境では何もしない
    }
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

  const buttonBaseClass =
    "inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-800";

  return (
    <div class="mt-10 flex flex-col items-center gap-3">
      <span class="text-sm text-slate-600 dark:text-slate-400">この記事をシェアする</span>
      <div class="flex flex-wrap items-center justify-center gap-3">
        <a
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          class={`${buttonBaseClass} border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-slate-100 dark:hover:bg-zinc-700`}
          aria-label="X（旧Twitter）でシェア"
        >
          <XIcon size={18} />
          <span class="hidden sm:inline">Xでシェア</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          class={`${buttonBaseClass} border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-slate-100 dark:hover:bg-zinc-700`}
          aria-label={copied ? "URLをコピーしました" : "URLをコピー"}
          aria-live="polite"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span class="hidden sm:inline">{copied ? "コピー済み" : "リンクをコピー"}</span>
        </button>

        {canShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            class={`${buttonBaseClass} border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-slate-100 dark:hover:bg-zinc-700`}
            aria-label="他のアプリでシェア"
          >
            <ShareIcon />
            <span class="hidden sm:inline">シェア</span>
          </button>
        )}
      </div>
    </div>
  );
}
