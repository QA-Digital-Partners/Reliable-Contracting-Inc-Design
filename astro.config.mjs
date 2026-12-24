import { defineConfig } from 'astro/config';

export default defineConfig({
  // Keep the spaces between inline elements: by default Astro 7 drops the ones at line breaks
  compressHTML: true,
  vite: {
    // The CSS minifier breaks the scroll-driven animation of the Welcome photo and alters the glass blur
    build: { cssMinify: false },
  },
});
