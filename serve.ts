// Sunnyrow Acres — tiny local server for play-testing (Node 22, stdlib only).
// Serves game/ at http://localhost:8080 so the game can be played in desktop Chrome.
// Usage: node serve.ts
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript' };

createServer(async (req, res) => {
  const raw = (req.url ?? '/').split('?')[0];
  const path = raw === '/' ? '/index.html' : raw;
  try {
    const data = await readFile(join(here, 'game', path));
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
}).listen(8080, () => console.log('Sunnyrow Acres at http://localhost:8080'));
