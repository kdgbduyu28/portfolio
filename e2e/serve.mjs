// Serves the built site (dist/) on this machine only, the way Cloudflare Pages does: folders are
// redirected to their trailing slash and unknown paths get 404.html. The functions aren't run;
// /api/track just answers 204, and the contact tests stub /api/contact in the browser.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../dist', import.meta.url));
const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.webp': 'image/webp',
  '.xml': 'application/xml',
};

if (!existsSync(join(ROOT, 'index.html'))) {
  console.error('dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (req.method === 'POST') {
    res.writeHead(url.pathname === '/api/track' ? 204 : 405).end();
    return;
  }

  let path = '';
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    // A malformed address is a 404, like any other unknown path.
  }
  let file = normalize(join(ROOT, path));
  let status = 200;
  if (path.endsWith('/')) file = join(file, 'index.html');
  else if (path && file.startsWith(ROOT + sep) && isFile(join(file, 'index.html'))) {
    res.writeHead(308, { location: `${url.pathname}/${url.search}` }).end();
    return;
  }
  if (!path || !file.startsWith(ROOT + sep) || !isFile(file)) {
    status = 404;
    file = join(ROOT, '404.html');
  }
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Portfolio on http://127.0.0.1:${PORT}`));
