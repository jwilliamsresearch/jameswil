// @ts-check
import { defineConfig } from 'astro/config';
import { existsSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { rehypeBasePaths } from './src/lib/rehype-base-paths.mjs';
import privateThesis from './src/lib/private-thesis.mjs';

/**
 * The site is served from the jwilliamsresearch/jameswil project repo on the
 * jameswil.com custom domain, so the default build is root-relative. The same
 * source also builds for the project subpath it falls back to without a domain:
 *
 *   SITE_URL=https://jwilliamsresearch.github.io BASE_PATH=/jameswil npm run build
 *
 * Every internal link runs through withBase(), so nothing else has to change.
 */
const SITE_URL = process.env.SITE_URL ?? 'https://jameswil.com';
const BASE_PATH = process.env.BASE_PATH ?? '/';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'ignore',
  /* The four chapters and the index of the site before this one. */
  redirects: { '/walklines': '/work#walking', '/slavery-and-war': '/work#slavery-and-war', '/geospatial': '/work#geospatial', '/afoot': '/work', '/work/afoot': '/work', '/a-to-z': '/work', '/work/chora': '/work', '/work/transitwil': '/work', '/work/spatial-narrative': '/work', ...Object.fromEntries(['australia', 'canada', 'germany', 'netherlands', 'turkiye', 'uk'].map((c) => [`/publications/anything-poi-${c}2026`, '/publications/anything-poi2026'])) },
  integrations: [
    privateThesis(),
    sitemap({
      serialize(item) {
        const [, kind, id] = new URL(item.url).pathname.match(/\/(work|teaching|notes)\/([^/]+)\/$/) ?? [];
        const file = `./src/content/${kind}/${id}.md`;
        const date = id && existsSync(file) && readFileSync(file, 'utf8').match(/^(?:updated|date): *"?(\d{4}-\d\d-\d\d)/m)?.[1];
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],

  // Built-in asset pipeline. Everything imported through astro:assets gets
  // resized, converted to modern formats and content-hashed at build time.
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },

  markdown: {
    /* Content is authored with root-relative links. This puts the base back on
       them, so a note can keep saying /work/anythingpoi wherever it is served. */
    rehypePlugins: [rehypeBasePaths],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
    },
  },

  build: {
    inlineStylesheets: 'auto',
  },
});
