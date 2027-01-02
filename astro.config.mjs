import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';
import netlify from '@astrojs/netlify';
import node from '@astrojs/node';
import { remarkMarkdocTable } from './src/utils/remark-markdoc-table.ts';
import { remarkMarkdocVideo } from './src/utils/remark-markdoc-video.ts';
import { rehypeMarkdownImageMeta } from './src/utils/rehype-markdown-image-meta.ts';
import { rehypeMarkdownExternalLinks } from './src/utils/rehype-markdown-external-links.ts';

const isDev =
  process.argv.includes('dev') ||
  process.env.npm_lifecycle_event === 'dev' ||
  process.env.npm_lifecycle_event === 'start';
const isNetlify = Boolean(process.env.NETLIFY);
const useKeystatic = isDev || isNetlify;

// Exclude non-indexable pages; remove /protokolle once public protocols exist.
const excludedSitemapPaths = new Set([
  '/suche',
  '/suche/',
  '/tooling',
  '/tooling/',
  '/404',
  '/404/',
  '/protokolle',
  '/protokolle/',
]);

const site =
  process.env.SITE_URL ||
  (process.env.NETLIFY && process.env.CONTEXT !== 'production' && process.env.DEPLOY_PRIME_URL) ||
  'https://ok-lab-karlsruhe.de';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Static SFTP builds omit the Netlify adapter so Astro emits HTML redirect files in dist/.
  adapter: isNetlify ? netlify() : isDev ? node({ mode: 'standalone' }) : undefined,
  integrations: [
    react(),
    ...(useKeystatic ? [keystatic()] : []),
    sitemap({
      filter: (page) => !excludedSitemapPaths.has(new URL(page).pathname),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkMarkdocTable, remarkMarkdocVideo],
    rehypePlugins: [rehypeMarkdownImageMeta, rehypeMarkdownExternalLinks],
  },
  redirects: {
    '/portale': '/daten#portale',
    '/organisationen': '/daten#organisationen',
    '/veranstaltungen': '/events',
    '/ueber': '/about',
    '/mitmachen': '/about#mitmachen',
    '/grundsaetze': '/about#coc',
    '/en': '/',
    '/datenschutz': '/impressum#datenschutz',
    '/blog/2026-02-13-anmeldung-odd25': '/blog/2026-02-13-anmeldung-odd26',
    '/projekte/opendata-seminar': '/events/opendata-seminar-ws26-27',
  },
});
