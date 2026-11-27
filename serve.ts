// serve.ts — preview server for Pantry & Purse.
//
// Serves the app/ folder at http://localhost:8080 so the site can be
// browsed exactly as a static host would serve it:
//
//   node serve.ts
//
// Deliberately tiny: it maps "/" to index.html, answers with a content
// type guessed from the file extension, refuses paths that climb out
// of app/, and 404s anything that is not a file in the folder. The
// site itself needs nothing more — it makes no API calls.

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = resolve(fileURLToPath(new URL('./app/', import.meta.url)));
const PORT = 8080;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url ?? '/', `http://localhost:${PORT}`);
    const wanted = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
    const filePath = resolve(join(appRoot, '.' + wanted));

    if (filePath !== appRoot && !filePath.startsWith(appRoot + sep)) {
      response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('outside the site folder');
      return;
    }

    const info = await stat(filePath);
    if (!info.isFile()) throw new Error('not a file');

    const body = await readFile(filePath);
    response.writeHead(200, {
      'content-type': CONTENT_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
    });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('not found');
  }
});

server.listen(PORT, () => {
  console.log(`Pantry & Purse is being served at http://localhost:${PORT}`);
});
