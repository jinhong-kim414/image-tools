import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://imagetools.kr',
  output: 'static',
  integrations: [
    preact({ compat: false }),
    sitemap(),
  ],
  build: {
    format: 'directory',
  },
});
