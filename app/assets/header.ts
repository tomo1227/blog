// 下スクロール中はヘッダーを隠し、上スクロールで再表示する
const header = document.querySelector("header");

if (header) {
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const delta = y - lastY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    if (y <= header.offsetHeight) {
      // ページ上部では常に表示する
      header.removeAttribute("data-header-hidden");
    } else if (delta > 1 && y < maxScroll) {
      // 下スクロール(ただし最下部での跳ね返りは除く)で隠す
      header.setAttribute("data-header-hidden", "");
    } else if (delta < -1) {
      // 上スクロールで表示する
      header.removeAttribute("data-header-hidden");
    }

    lastY = y;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
}
