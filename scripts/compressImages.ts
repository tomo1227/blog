/**
 * 投稿画像を圧縮するスクリプト。
 *
 * 使い方: bun scripts/compressImages.ts
 * public/static/assets/img/posts 配下の 300KB 超の画像を同じ形式で上書き圧縮する。
 */
import { readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import sharp from "sharp";

const ROOT = "public/static/assets/img/posts";
const THRESHOLD_BYTES = 300 * 1024;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const targets = walk(ROOT).filter((p) => {
  const ext = extname(p).toLowerCase();
  return [".jpg", ".jpeg", ".png"].includes(ext) && statSync(p).size > THRESHOLD_BYTES;
});

for (const file of targets) {
  const before = statSync(file).size;
  const ext = extname(file).toLowerCase();
  const isJpeg = ext === ".jpg" || ext === ".jpeg";
  const image = sharp(file);
  const meta = await image.metadata();
  // 縦横 1600px 超はリサイズする(スクリーンショット用途なら十分)
  const resized =
    (meta.width && meta.width > 1600) || (meta.height && meta.height > 1600)
      ? image.resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      : image;
  const buf = isJpeg
    ? await resized.jpeg({ quality: 80, mozjpeg: true }).toBuffer()
    : await resized.png({ compressionLevel: 9, palette: true }).toBuffer();

  if (buf.length < before) {
    await Bun.write(file, buf);
    console.log(
      `${file}: ${(before / 1024).toFixed(0)}KB -> ${(buf.length / 1024).toFixed(0)}KB`,
    );
  } else {
    console.log(`${file}: skip (no improvement)`);
  }
}
