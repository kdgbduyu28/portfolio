import { existsSync, readFileSync } from 'node:fs';
import { SITE } from '../src/data/site.ts';

const read = (name: string) => {
  const file = new URL(`../dist/${name}`, import.meta.url);
  if (!existsSync(file)) throw new Error(`dist/${name} is missing. Run \`npm run build\` first.`);
  return readFileSync(file, 'utf8');
};

const locs = (name: string) => [...read(name).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

/** Every page in the built sitemap, as a path. */
export const PAGES = locs('sitemap-index.xml').flatMap((path) => locs(path.slice(1)));

/** Where the short links in public/_redirects go. */
export const REDIRECT_TARGETS = read('_redirects')
  .split('\n')
  .filter((line) => line.startsWith('/'))
  .map((line) => line.split(/\s+/)[1]);

/** The live address, which canonical links and the share image are written with. */
export const LIVE = SITE.url;
