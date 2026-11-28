import type { Root } from "hast";
import { visit } from "unist-util-visit";

/**
 * 同一内容の <style> 要素をページ内で1つにまとめる。
 * rehype-pretty-codeのコピーボタンがコードブロック毎に同じCSSを出力するため。
 */
export const rehypeDedupeStyles = () => {
  return (tree: Root) => {
    const seen = new Set<string>();
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "style" || index === undefined || !parent) return;
      const content = node.children
        .map((child) => (child.type === "text" ? child.value : ""))
        .join("");
      if (seen.has(content)) {
        parent.children.splice(index, 1);
        return index;
      }
      seen.add(content);
    });
  };
};
