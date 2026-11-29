import { Avatar } from "./Avatar";
import {
  GithubIcon,
  HomeIcon,
  InstagramIcon,
  QiitaIcon,
  SpeakerDeckIcon,
  XIcon,
} from "./icons";

export const Profile = () => {
  return (
    <aside class="my-14 border-t border-rule-strong pt-10">
      <div class="flex gap-5">
        <Avatar src="/static/assets/avatar.webp" />
        <div class="flex flex-col gap-2">
          <span class="font-display text-lg font-bold text-ink-strong">
            Tomoki Ota
          </span>
          <p class="m-0 text-sm leading-7 text-ink-muted">
            フルスタックエンジニア。Goが好き。趣味はカメラと旅行です📷
          </p>
          <div class="mt-1 flex items-center gap-4 text-ink-muted [&_svg]:h-5 [&_svg]:w-auto">
            <a href="https://tomomon.jp" target="_blank" rel="noreferrer" class="transition-colors hover:text-ink-strong">
              <HomeIcon />
            </a>
            <a href="https://x.com/tomomon1227" target="_blank" rel="noreferrer" class="transition-colors hover:text-ink-strong">
              <XIcon />
            </a>
            <a
              href="https://github.com/tomo1227"
              target="_blank"
              rel="noreferrer"
              class="transition-colors hover:text-ink-strong"
            >
              <GithubIcon />
            </a>
            <a
              href="https://www.instagram.com/tomomon1227"
              target="_blank"
              rel="noreferrer"
              class="transition-colors hover:text-ink-strong"
            >
              <InstagramIcon />
            </a>
            <a
              href="https://qiita.com/twrcd1227"
              target="_blank"
              rel="noreferrer"
              class="transition-colors hover:text-ink-strong"
            >
              <QiitaIcon />
            </a>
            <a
              href="https://speakerdeck.com/tomo1227"
              target="_blank"
              rel="noreferrer"
              class="transition-colors hover:text-ink-strong"
            >
              <SpeakerDeckIcon />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
};
