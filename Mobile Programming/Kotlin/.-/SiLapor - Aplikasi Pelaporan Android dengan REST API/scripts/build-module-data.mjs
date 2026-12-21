import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const coursesIndexPath = path.join(root, 'courses/index.json');
const outDir = path.join(root, 'platform/data');

const coursesIndex = JSON.parse(await fs.readFile(coursesIndexPath, 'utf8'));
const warnings = [];
const allCourses = [];

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

const stripCodeFences = (md) => md.replace(/```[\s\S]*?```/g, '');
const wordsOf = (md) => (md.match(/[\p{L}\p{N}]+/gu) || []).length;

async function exists(file) {
  try { await fs.access(file); return true; } catch { return false; }
}

function normalizePath(file) {
  return file.replaceAll('\\', '/').replace(/^\.?\//, '');
}

function validateLinks(markdown, sourceAbs, sourceLabel) {
  const plain = stripCodeFences(markdown);
  const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = linkRe.exec(plain))) {
    const raw = m[1];
    if (/^(https?:|mailto:|tel:|data:|#)/i.test(raw)) continue;
    if (raw.startsWith('@')) continue;
    let target;
    try { target = decodeURIComponent(raw.split('#')[0].split('?')[0]); } catch { target = raw.split('#')[0].split('?')[0]; }
    if (!target) continue;
    if (target.endsWith('.md') === false && !path.extname(target)) continue;
    const resolved = path.resolve(path.dirname(sourceAbs), target);
    if (!resolved.startsWith(root)) {
      warnings.push(`${sourceLabel} -> keluar root: ${raw}`);
      continue;
    }
    return exists(resolved).then((ok) => { if (!ok) warnings.push(`${sourceLabel} -> ${raw}`); });
  }
}

for (const entry of coursesIndex.courses || []) {
  const courseDir = path.join(root, entry.path);
  const courseJsonPath = path.join(courseDir, 'course.json');
  const course = JSON.parse(await fs.readFile(courseJsonPath, 'utf8'));
  const courseId = course.id || entry.id || entry.slug;
  const courseSlug = course.slug || courseId;
  const contents = {};

  for (const doc of course.docs || []) {
    doc.file = normalizePath(path.join(entry.path, doc.file));
    if (doc.route && !doc.route.startsWith('/')) doc.route = `/${doc.route}`;
    const abs = path.join(root, doc.file);
    let markdown;
    try {
      markdown = await fs.readFile(abs, 'utf8');
    } catch {
      throw new Error(`File untuk dokumen "${courseId}:${doc.id}" tidak ditemukan: ${doc.file}`);
    }
    contents[doc.file] = markdown;

    const plain = stripCodeFences(markdown);
    const words = wordsOf(markdown);
    const headings = [...markdown.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim());
    const codeBlocks = (markdown.match(/^```/gm) || []).length / 2;
    const images = (markdown.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length;
    doc.stats = {
      words,
      readingTime: Math.max(1, Math.round(words / 200)),
      sections: headings.length,
      codeBlocks: Math.round(codeBlocks),
      images,
    };
    doc.headings = headings.map((heading) => ({ text: heading, slug: slugify(heading) }));
    doc.courseId = courseId;

    const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let m;
    while ((m = linkRe.exec(plain))) {
      const raw = m[1];
      if (/^(https?:|mailto:|tel:|data:|#)/i.test(raw)) continue;
      if (raw.startsWith('@')) continue;
      let target;
      try { target = decodeURIComponent(raw.split('#')[0].split('?')[0]); } catch { target = raw.split('#')[0].split('?')[0]; }
      if (!target || (target.endsWith('.md') === false && !path.extname(target))) continue;
      const resolved = path.resolve(path.dirname(abs), target);
      if (!(await exists(resolved))) warnings.push(`${doc.file} -> ${raw}`);
    }
  }

  const routes = new Set();
  for (const doc of course.docs || []) {
    if (routes.has(doc.route)) throw new Error(`Route duplikat ${courseId}: ${doc.route}`);
    routes.add(doc.route);
  }

  course.id = courseId;
  course.slug = courseSlug;
  course.path = normalizePath(entry.path);
  course.cover = course.cover ? normalizePath(path.join(entry.path, course.cover)) : (entry.cover ? normalizePath(entry.cover) : '');
  course.groups = (course.groups || []).sort((a, b) => a.order - b.order);
  course.docs = (course.docs || []).sort((a, b) => {
    const ga = course.groups.find((g) => g.id === a.group)?.order ?? 0;
    const gb = course.groups.find((g) => g.id === b.group)?.order ?? 0;
    return ga - gb || a.order - b.order;
  });

  const payload = {
    version: 2,
    generatedAt: new Date().toISOString(),
    course,
    contents,
  };
  const js = `window.SILAPOR_COURSE_DATA = window.SILAPOR_COURSE_DATA || {}; window.SILAPOR_COURSE_DATA[${JSON.stringify(courseId)}] = ${JSON.stringify(payload)};\n`.replace(/<\/script/gi, '<\\/script');
  const outPath = path.join(outDir, 'courses', `${courseId}.js`);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, js, 'utf8');

  allCourses.push({
    id: courseId,
    slug: courseSlug,
    name: course.name || entry.name || course.title,
    title: course.title || entry.title || course.name,
    subtitle: course.subtitle || entry.subtitle || '',
    description: course.description || entry.description || '',
    cover: course.cover,
    path: course.path,
    accent: course.accent || entry.accent || '#7B1E1E',
    icon: course.icon || entry.icon || 'book-open',
    meta: entry.meta || `${(course.docs || []).filter((d) => d.group === 'modul').length} modul`,
    docCount: (course.docs || []).length,
  });

  console.log(`course ${courseId}: ${(course.docs || []).length} dokumen, ${(js.length / 1024).toFixed(1)} KB`);
}

const indexPayload = {
  version: 2,
  generatedAt: new Date().toISOString(),
  courses: allCourses,
};
const indexJs = `window.SILAPOR_COURSES = ${JSON.stringify(indexPayload)};\n`;
await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(path.join(outDir, 'courses-index.js'), indexJs, 'utf8');

if (warnings.length) {
  console.warn(`\nPeringatan: ${warnings.length} tautan relatif tidak ditemukan:`);
  for (const warning of warnings) console.warn(`  - ${warning}`);
}
console.log(`courses-index.js dibuat: ${allCourses.length} mata kuliah, ${warnings.length} peringatan.`);
