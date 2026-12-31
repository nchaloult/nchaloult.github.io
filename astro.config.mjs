// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeExternalLinks from "rehype-external-links";

// https://astro.build/config
export default defineConfig({
  site: "https://nchaloult.com",
  // GitHub Pages redirects "/blog/foo" to "/blog/foo/", which costs a round trip,
  // so always link to the latter.
  trailingSlash: "always",

  // Every page is small enough that a separate stylesheet request costs more
  // than the bytes that caching it would save.
  build: { inlineStylesheets: "always" },

  // See src/assets/fonts/README.md for how these files were made.
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Libertinus Serif",
      cssVariable: "--font-serif",
      fallbacks: ["serif"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/libertinus-serif-400.woff2"],
          },
          {
            weight: 400,
            style: "italic",
            src: ["./src/assets/fonts/libertinus-serif-400-italic.woff2"],
          },
          {
            weight: 700,
            style: "normal",
            src: ["./src/assets/fonts/libertinus-serif-700.woff2"],
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Figtree",
      cssVariable: "--font-sans",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: 650,
            style: "normal",
            src: ["./src/assets/fonts/figtree-650.woff2"],
          },
        ],
      },
    },
  ],

  markdown: {
    processor: unified({
      rehypePlugins: [
        [
          rehypeExternalLinks,
          { target: "_blank", rel: ["noopener", "noreferrer"] },
        ],
      ],
    }),
  },
});
