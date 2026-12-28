import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import { extname, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('./dist', import.meta.url)));
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.pdf':'application/pdf','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif'};
createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = decodeURIComponent(url.pathname);
    const file = await realpath(resolve(root, path === '/' ? 'index.html' : '.' + path));
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) throw Error();
    const asset = file.startsWith(root + sep + 'files' + sep);
    const type = types[extname(file).toLowerCase()] || 'application/octet-stream';
    res.setHeader('Content-Type', asset && !/^(image\/|application\/pdf)/.test(type) ? 'application/octet-stream' : type);
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cache-Control','no-cache');
    if (type !== 'application/pdf') res.setHeader('Content-Security-Policy', asset ? "default-src 'none'; sandbox" : "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  } catch { res.writeHead(404).end('Tidak ditemukan'); }
}).listen(4173,'127.0.0.1',()=>console.log('OpenLearning: http://127.0.0.1:4173/'));
