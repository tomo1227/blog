# blog

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[Tomoki Ota's Blog](https://pathy.jp/) のリポジトリ。

## Usage

ビルドには Node.js 22.22.2 以上の22系、24.15.0 以上の24系、または26系以降が必要（jsdom の要件）。
生成した静的ファイルは Cloudflare Workers Static Assets で配信する。

Dev-Containerを立ち上げて、コンテナ内で以下のコマンドを叩く。

```sh
make run
```

OR

```sh
bun run dev
```

OR

```sh
bunx --bun vite
```

http://localhost:3001/ (もしくは、自分で指定したポート) を開く

## CI

CI は lint、主要ルートのスモークテスト、静的サイトのビルドを実行する。
ローカルでも同じチェックを実行できる。

```sh
make ci
bun run lint
bunx playwright install chromium
bun run test
make build
```

## Emoji

記事のアイコンは以下のサイトから取得する。

https://fluent-ui.julienc.me/

## deploy

```shell
bun run build
bunx wrangler login
bun run deploy
```
