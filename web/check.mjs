import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { exercises } from './exercises.js';
const catalog = JSON.parse(await readFile('dist/catalog.json','utf8'));
const paths = new Set(catalog.map(item=>item.path));
assert.equal(paths.size,catalog.length);
for(const dir of await readdir('..',{withFileTypes:true})) {
  if(!dir.isDirectory() || ['.git','web'].includes(dir.name)) continue;
  for(const file of await readdir('../'+dir.name,{recursive:true})) {
    const path=dir.name+'/'+file.replaceAll('\\','/');
    if(/\.(md|pdf|docx|xlsx)$/i.test(path) && (await stat('../'+path)).size && !paths.has(path)) {
      assert(!String(await readFile('../'+path)).trim(),`Tidak masuk katalog: ${path}`);
    }
  }
}
for(const {path,kind,title} of catalog){
  assert(title && path && kind);
  if(kind!=='md'){assert((await stat('dist/files/'+path)).isFile()); continue;}
  const html=await readFile(`dist/content/${path}.html`,'utf8');
  assert(!/<(?:script|iframe|object|embed|form)\b|<[^>]+\s(?:on\w+\s*=|href="javascript:)/i.test(html),path);
  assert(html.trim(),path);
  for(const [,link,anchor] of html.matchAll(/href="#read\/([^"/]+)(?:\/([^"]+))?"/g)) {
    const target=decodeURIComponent(link);
    assert(paths.has(target),path+' '+target);
    if(anchor && target.endsWith('.md')) {
      const page=target===path?html:await readFile(`dist/content/${target}.html`,'utf8');
      assert(page.includes(`id="${decodeURIComponent(anchor)}"`),`${path}: ${anchor}`);
    }
  }
  for(const [,url] of html.matchAll(/(?:src|href)="(files\/[^"]+)"/g)) assert((await stat('dist/'+decodeURIComponent(url))).isFile());
}
for(const [key,items] of Object.entries(exercises)){
  assert(catalog.some(c=>c.path.startsWith(key+'/')),key);
  for(const q of items)assert(q.question && q.why && Number.isInteger(q.answer) && q.options[q.answer]);
}
console.log(`${paths.size} dokumen, ${Object.values(exercises).flat().length} soal terverifikasi`);
