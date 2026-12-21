import { promises as fs } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const notes = [];
const abs = (file) => path.join(root, file);

async function exists(file) { try { await fs.access(file); return true; } catch { return false; } }
async function read(file) { return fs.readFile(abs(file), 'utf8'); }

async function requireFile(file, minBytes = 0) {
  const target = abs(file);
  if (!(await exists(target))) { errors.push(`File hilang: ${file}`); return null; }
  const stat = await fs.stat(target);
  if (stat.size < minBytes) errors.push(`File terlalu kecil: ${file} (${stat.size} B < ${minBytes} B)`);
  return target;
}

const runtimeFiles = [
  ['index.html', 1000],
  ['platform/app.css', 20000],
  ['platform/app.js', 100000],
  ['platform/data/courses-index.js', 20],
  ['platform/fonts/inter-latin-wght-normal.woff2', 10000],
  ['platform/fonts/jetbrains-mono-latin-wght-normal.woff2', 10000],
  ['platform/brand/favicon.svg', 50],
  ['.htaccess', 50],
];
for (const [file, minBytes] of runtimeFiles) await requireFile(file, minBytes);

const indexHtml = await read('index.html');
for (const asset of ['platform/app.css', 'platform/data/courses-index.js', 'platform/app.js']) {
  if (!indexHtml.includes(asset)) errors.push(`index.html tidak memuat ${asset}`);
}

for (const svg of ['platform/brand/favicon.svg']) {
  if (await exists(abs(svg))) {
    const t = (await read(svg)).trim();
    if (!t.startsWith('<svg') || !t.endsWith('</svg>')) errors.push(`SVG tidak valid: ${svg}`);
  }
}

const htaccess = await read('.htaccess').catch(() => '');
for (const rule of ['Options -Indexes', 'AddType text/plain .md', 'AddType font/woff2 .woff2']) {
  if (!htaccess.includes(rule)) errors.push(`.htaccess tidak memuat aturan: ${rule}`);
}

const indexSource = await read('platform/data/courses-index.js');
const sandbox = { window: {} };
try { vm.runInNewContext(indexSource, sandbox, { timeout: 5000 }); } catch (e) { errors.push(`courses-index.js gagal dieksekusi: ${e.message}`); }
const catalog = sandbox.window.SILAPOR_COURSES;
if (!catalog || !Array.isArray(catalog.courses) || catalog.courses.length === 0) {
  errors.push('Katalog mata kuliah kosong/tidak valid');
} else {
  notes.push(`${catalog.courses.length} mata kuliah`);
  for (const entry of catalog.courses) {
    const bundlePath = `platform/data/courses/${entry.id}.js`;
    if (!(await exists(abs(bundlePath)))) { errors.push(`Bundle mata kuliah hilang: ${bundlePath}`); continue; }
    const source = await read(bundlePath);
    const box = { window: { SILAPOR_COURSE_DATA: {} } };
    try { vm.runInNewContext(source, box, { timeout: 5000 }); } catch (e) { errors.push(`${bundlePath} gagal dieksekusi: ${e.message}`); continue; }
    const payload = box.window.SILAPOR_COURSE_DATA?.[entry.id];
    if (!payload?.course) { errors.push(`Bundle ${entry.id} tidak berisi course payload`); continue; }
    const course = payload.course;
    const contents = payload.contents || {};
    if (!Array.isArray(course.docs) || course.docs.length === 0) errors.push(`Course ${entry.id} tidak punya dokumen`);
    const groupIds = new Set((course.groups || []).map((g) => g.id));
    const ids = new Set();
    const routes = new Set();
    let images = 0;
    for (const doc of course.docs || []) {
      if (!doc.id || !doc.route || !doc.file || !doc.title) { errors.push(`Metadata dokumen tidak lengkap: ${entry.id}:${doc.id || doc.file}`); continue; }
      if (!groupIds.has(doc.group)) errors.push(`Grup tidak dikenal: ${entry.id}:${doc.group}`);
      if (ids.has(doc.id)) errors.push(`ID dokumen duplikat: ${entry.id}:${doc.id}`);
      if (routes.has(doc.route)) errors.push(`Route duplikat: ${entry.id}:${doc.route}`);
      ids.add(doc.id); routes.add(doc.route);
      if (!doc.route.startsWith('/')) errors.push(`Route harus diawali "/": ${entry.id}:${doc.route}`);
      if (typeof contents[doc.file] !== 'string' || !contents[doc.file].trim()) errors.push(`Snapshot kosong: ${doc.file}`);
      if (!(await exists(abs(doc.file)))) errors.push(`Sumber Markdown hilang: ${doc.file}`);
      const markdown = contents[doc.file] || '';
      const imageRe = /!\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)|<img\b[^>]*\bsrc=["']([^"']+)["']/gi;
      let match;
      while ((match = imageRe.exec(markdown))) {
        const raw = match[1] || match[2];
        if (/^(?:https?:|data:|#)/i.test(raw)) continue;
        let target; try { target = decodeURIComponent(raw.split('#')[0].split('?')[0]); } catch { target = raw.split('#')[0].split('?')[0]; }
        images += 1;
        const resolved = target.startsWith('/') ? abs(target.replace(/^\/+/, '')) : path.resolve(path.dirname(abs(doc.file)), target);
        if (!(await exists(resolved))) errors.push(`Gambar hilang: ${doc.file} -> ${raw}`);
      }
    }
    if (course.cover && !(await exists(abs(course.cover)))) errors.push(`Cover hilang: ${course.cover}`);
    notes.push(`${entry.id}: ${course.docs.length} dokumen, ${images} gambar lokal, ${(source.length / 1024).toFixed(1)} KB`);
  }
}

const ignore = await read('.gitignore').catch(() => '');
if (!ignore.includes('node_modules')) errors.push('.gitignore tidak mengabaikan node_modules');

console.log('\nVerifikasi Portal Modul Digital');
console.log('================================');
for (const note of notes) console.log(`- ${note}`);
if (errors.length) {
  console.error(`\nGagal: ${errors.length} masalah ditemukan`);
  for (const error of errors) console.error(`  x ${error}`);
  process.exitCode = 1;
} else {
  console.log(`\nLulus: runtime, katalog, bundle mata kuliah, snapshot, gambar, SVG, dan .htaccess valid.`);
}
