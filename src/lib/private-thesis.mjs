/**
 * The thesis, at /thesis and /thesis-supporting.
 *
 * It is under embargo, so its pages, text and files live in private/thesis, which git ignores. They are served and built
 * only when that folder is there and THESIS=1 is set. GitHub, which builds the live site, has neither.
 */
import { cpSync, createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = resolve('private/thesis');
const FOLDERS = { '/assets/thesis/': join(DIR, 'assets'), '/thesis-supporting/files/': join(DIR, 'files') };
const TYPES = { '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.pdf': 'application/pdf' };

export const hasThesis = process.env.THESIS === '1' && existsSync(DIR);

export default function privateThesis() {
  return {
    name: 'private-thesis',
    hooks: {
      'astro:config:setup'({ injectRoute, logger }) {
        if (!hasThesis) return;
        logger.warn('The thesis is included. Do not put this build online while it is under embargo.');
        injectRoute({ pattern: '/thesis', entrypoint: join(DIR, 'index.astro') });
        injectRoute({ pattern: '/thesis/[slug]', entrypoint: join(DIR, 'chapter.astro') });
        injectRoute({ pattern: '/thesis-supporting', entrypoint: join(DIR, 'supporting.astro') });
      },
      'astro:server:setup'({ server }) {
        if (!hasThesis) return;
        server.middlewares.use((req, res, next) => {
          const path = decodeURIComponent((req.url ?? '').split('?')[0]), at = Object.keys(FOLDERS).find((k) => path.startsWith(k));
          if (!at) return next();
          const file = normalize(join(FOLDERS[at], path.slice(at.length)));
          if (!file.startsWith(FOLDERS[at]) || !existsSync(file) || !statSync(file).isFile()) return next();
          res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream'); createReadStream(file).pipe(res);
        });
      },
      'astro:build:done'({ dir }) {
        if (hasThesis) for (const [at, from] of Object.entries(FOLDERS)) cpSync(from, join(fileURLToPath(dir), at), { recursive: true });
      },
    },
  };
}
