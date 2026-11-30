import * as tocbot from "tocbot";

tocbot.init({
  tocSelector: "#toc",
  contentSelector: ".markdown",
  headingSelector: "h1, h2, h3",
  headingsOffset: 72,
  collapseDepth: 3,
  scrollSmoothOffset: -72,
});
