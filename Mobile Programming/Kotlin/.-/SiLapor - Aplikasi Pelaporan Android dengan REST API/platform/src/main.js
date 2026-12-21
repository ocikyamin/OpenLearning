import {
  getCourses,
  getCourseById,
  getDefaultCourseId,
  getActiveCourse,
  getActiveCourseId,
  getDocs,
  getGroups,
  getModuleDocs,
  getModuleIds,
  getDocById,
  getDocsByGroup,
  getGroup,
  parseHash,
  resolveRoute,
  courseRoute,
  getDocHref,
  loadCourse,
  loadDoc,
} from './loader.js';
import { renderMarkdown } from './renderer.js';
import { initSearch, openSearch, resetSearchIndex, setSearchNavigator } from './search.js';
import {
  isDone,
  toggleDone,
  completedCount,
  resetProgress,
  setLastDoc,
  getLastDoc,
} from './progress.js';
import { icon, hydrateIcons } from './icons.js';
import { initTheme, toggleTheme, toast, copyText, progressRing } from './ui.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const state = {
  main: null,
  mode: 'portal',
  courseId: '',
  doc: null,
  headings: [],
  section: '',
  ready: false,
  token: 0,
  scrollRaf: 0,
  lightboxItems: [],
  lightboxIndex: 0,
  snapshotNoticeShown: false,
  lastFocus: null,
};

function docHref(doc, section = '') {
  return getDocHref(state.courseId || getDefaultCourseId(), doc, section);
}

function displayTitle(doc) {
  return `${doc.number ? `Aktivitas ${Number(doc.number)}: ` : ''}${doc.title}`;
}

function getCourseContent(file) {
  const course = getActiveCourse();
  const payload = course ? window.SILAPOR_COURSE_DATA?.[course.id] : null;
  const contents = payload?.contents || {};
  const direct = contents[file] || contents[`${course?.path}/${file}`];
  if (direct) return direct;
  const suffix = `/${file}`.replace(/\/+/g, '/');
  const key = Object.keys(contents).find((k) => k === file || k.endsWith(suffix));
  return key ? contents[key] : '';
}

function countFromContent(file, patternSource, flags) {
  const content = getCourseContent(file);
  if (!content) return 0;
  const re = new RegExp(patternSource, flags);
  return (content.match(re) || []).length;
}

function countUniqueFromContent(file, patternSource, flags) {
  const content = getCourseContent(file);
  if (!content) return 0;
  const re = new RegExp(patternSource, flags);
  return new Set(content.match(re) || []).size;
}

function resolveStatValue(stat) {
  const course = getActiveCourse();
  const docs = getDocs();
  const moduleDocs = getModuleDocs();
  const value = stat.value;
  if (value === 'modules') return moduleDocs.length;
  if (value === 'docs') return docs.length;
  if (value === 'minutes') return moduleDocs.reduce((sum, d) => sum + (d.stats?.readingTime || 0), 0);
  if (typeof value === 'string' && value.startsWith('count:')) {
    const [, pattern, flags, file] = value.match(/^count:(.+?):([gimu]*):(.*)$/) || [];
    return pattern ? countFromContent(file, pattern, flags) : 0;
  }
  if (typeof value === 'string' && value.startsWith('countUnique:')) {
    const [, pattern, flags, file] = value.match(/^countUnique:(.+?):([gimu]*):(.*)$/) || [];
    return pattern ? countUniqueFromContent(file, pattern, flags) : 0;
  }
  if (typeof value === 'number') return value;
  return stat.fallback ?? '—';
}

function statsForCourse() {
  const course = getActiveCourse();
  const defs = Array.isArray(course?.stats) && course.stats.length
    ? course.stats
    : [
        { label: 'Modul', value: 'modules' },
        { label: 'Dokumen', value: 'docs' },
        { label: 'Estimasi', value: 'minutes', suffix: ' mnt' },
      ];
  return defs.map((stat) => ({ ...stat, resolved: resolveStatValue(stat) }));
}

function completeButton(doc, variant = '') {
  const done = isDone(state.courseId, doc.id);
  return `<button type="button" class="btn ${done ? 'btn-gold' : 'btn-primary'} ${variant}" data-complete aria-pressed="${done}">
    ${icon(done ? 'check-circle' : 'circle')}<span>${done ? 'Selesai' : 'Tandai selesai'}</span>
  </button>`;
}

function courseCard(course) {
  return `<a href="${courseRoute(course.id, '/')}" class="module-card group">
    <div class="flex items-start gap-3">
      <span class="module-icon" aria-hidden="true">${icon(course.icon || 'book-open')}</span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <span class="module-number">${esc(course.name || 'Mata Kuliah')}</span>
          <span class="chip chip-gold">${esc(course.meta || `${course.docCount || 0} dokumen`)}</span>
        </div>
        <h3 class="mt-1 text-[1.08rem] font-extrabold leading-snug tracking-tight">${esc(course.title)}</h3>
        <p class="mt-0.5 text-xs font-semibold text-brand">${esc(course.subtitle || '')}</p>
      </div>
    </div>
    <p class="text-[13px] leading-relaxed text-muted">${esc(course.description || '')}</p>
    <div class="mt-auto flex items-center justify-between border-t border-line pt-3 text-[12px] font-bold text-brand">
      <span>Buka mata kuliah</span>
      <span class="transition group-hover:translate-x-0.5" aria-hidden="true">${icon('arrow-right')}</span>
    </div>
  </a>`;
}

function docCard(doc) {
  const done = isDone(state.courseId, doc.id);
  return `<a href="${docHref(doc)}" class="module-card group ${done ? 'is-done' : ''}">
    <div class="flex items-start gap-3">
      <span class="module-icon" aria-hidden="true">${icon(doc.icon || 'file-text')}</span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <span class="module-number">${esc(doc.number ? `AKTIVITAS ${doc.number}` : (getGroup(doc.group)?.label || 'Materi').toUpperCase())}</span>
          ${done ? `<span class="chip border-success/30 bg-success/10 text-success">${icon('check')} Selesai</span>` : ''}
        </div>
        <h3 class="mt-1 text-[1.02rem] font-extrabold leading-snug tracking-tight">${esc(doc.title)}</h3>
        <p class="mt-0.5 text-xs font-semibold text-brand">${esc(doc.subtitle || '')}</p>
      </div>
    </div>
    <p class="text-[13px] leading-relaxed text-muted">${esc(doc.focus || '')}</p>
    ${doc.prerequisites?.length ? `<p class="text-[11px] font-semibold text-muted">Prasyarat: ${doc.prerequisites.map(esc).join(', ')}</p>` : ''}
    <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-0.5">
      <span class="chip">${icon('clock')} ~${doc.stats?.readingTime || '—'} mnt</span>
      <span class="chip">${icon('layers')} ${doc.stats?.sections || '—'} bagian</span>
      <span class="chip">${icon('file-text')} ${doc.stats?.codeBlocks || 0} kode</span>
    </div>
    <div class="flex items-center justify-between border-t border-line pt-3 text-[12px] font-bold text-brand">
      <span>${done ? 'Buka kembali' : 'Buka materi'}</span>
      <span class="transition group-hover:translate-x-0.5" aria-hidden="true">${icon('arrow-right')}</span>
    </div>
  </a>`;
}

function refCard(doc) {
  return `<a href="${docHref(doc)}" class="ref-card group">
    <span class="module-icon shrink-0" aria-hidden="true">${icon(doc.icon || 'file-text')}</span>
    <span class="min-w-0 flex-1">
      <span class="flex items-start justify-between gap-2">
        <span class="text-sm font-extrabold leading-snug">${esc(doc.title)}</span>
        <span class="mt-1 shrink-0 text-muted transition group-hover:text-brand" aria-hidden="true">${icon('arrow-right')}</span>
      </span>
      <span class="mt-1 block text-xs leading-relaxed text-muted">${esc(doc.focus || '')}</span>
    </span>
  </a>`;
}

function renderPortal() {
  state.mode = 'portal';
  state.courseId = '';
  state.doc = null;
  state.headings = [];
  state.section = '';
  renderToc(null, []);
  setPrintVisible(false);
  setTocButtonVisible(false);
  updateBreadcrumb(null);
  const courses = getCourses();
  state.main.innerHTML = `<div class="space-y-8 fade-up">
    <section class="hero -mx-4 -mt-6 rounded-none p-6 sm:-mx-6 sm:p-8 lg:-mx-8 lg:-mt-10 lg:rounded-[1.6rem] lg:p-11" aria-labelledby="portal-title">
      <div class="relative z-10 max-w-[760px]">
        <p class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold backdrop-blur">${icon('sparkles')} AY.edu</p>
        <h1 id="portal-title" class="hero-title mt-4">Pilih <span class="hero-gold">Mata Kuliah</span><br>yang ingin dipelajari.</h1>
        <p class="mt-4 max-w-[56ch] text-[13.5px] leading-relaxed text-white/80 sm:text-sm">Satu portal untuk banyak mata kuliah. Setiap folder mata kuliah punya konten, navigasi, pencarian, dan progres belajarnya sendiri.</p>
      </div>
    </section>

    <section aria-labelledby="courses-title">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p class="section-kicker">Daftar mata kuliah</p>
          <h2 id="courses-title" class="mt-1 text-2xl font-extrabold tracking-tight">Mata Kuliah Tersedia</h2>
          <p class="mt-1 text-sm text-muted">Pilih mata kuliah untuk membuka modul digitalnya.</p>
        </div>
        <span class="chip chip-gold">${icon('book-open')} ${courses.length} mata kuliah</span>
      </div>
      <div class="mt-4 grid gap-3.5 sm:grid-cols-2 2xl:grid-cols-3">
        ${courses.map(courseCard).join('') || '<div class="empty-state">Belum ada mata kuliah. Tambahkan folder di <code>courses/</code>.</div>'}
      </div>
    </section>
  </div>`;
  updateSidebar();
  updateProgressUI();
  document.title = 'AY.edu';
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderLanding() {
  const course = getActiveCourse();
  const moduleDocs = getModuleDocs();
  const docs = getDocs();
  const moduleIds = getModuleIds();
  state.doc = null;
  state.ready = false;
  state.headings = [];
  state.section = '';
  state.token += 1;
  renderToc(null, []);
  setPrintVisible(false);
  setTocButtonVisible(false);

  const done = completedCount(state.courseId, moduleIds);
  const total = moduleIds.length || moduleDocs.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const lastDoc = getDocById(getLastDoc(state.courseId));
  const nextDoc = moduleDocs.find((doc) => !isDone(state.courseId, doc.id)) || moduleDocs[0] || docs[0];
  const resumeDoc = lastDoc && !isDone(state.courseId, lastDoc.id) ? lastDoc : nextDoc;
  const ctaLabel = done === 0 ? (course?.hero?.primaryCta?.label || 'Mulai belajar') : done >= total && total ? 'Ulangi dari awal' : `Lanjutkan: ${resumeDoc?.number ? `Aktivitas ${Number(resumeDoc.number)}` : (resumeDoc?.title || 'materi')}`;
  const progressHint = done === 0
    ? 'Belum ada modul yang ditandai selesai. Mulai dari materi pertama.'
    : done >= total && total
      ? 'Semua modul selesai. Ulangi kapan saja atau cetak modul untuk arsip.'
      : `${done} dari ${total} modul selesai. ${Math.max(total - done, 0)} lagi untuk menuntaskan.`;
  const refDocs = docs.filter((doc) => doc.group !== 'modul');
  const hero = course?.hero || {};
  const stats = statsForCourse();

  state.main.innerHTML = `<div class="space-y-8 fade-up">
    <section class="hero -mx-4 -mt-6 rounded-none p-6 sm:-mx-6 sm:p-8 lg:-mx-8 lg:-mt-10 lg:rounded-[1.6rem] lg:p-11" aria-labelledby="hero-title">
      <div class="relative z-10 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold backdrop-blur">${icon('sparkles')} ${esc(hero.eyebrow || course?.name || 'AY.edu')}</p>
          <h1 id="hero-title" class="hero-title mt-4">${hero.title || `Belajar <span class="hero-gold">${esc(course?.title || 'Mata Kuliah')}</span>`}</h1>
          <p class="mt-4 max-w-[56ch] text-[13.5px] leading-relaxed text-white/80 sm:text-sm">${esc(hero.lead || course?.description || '')}</p>
          <div class="mt-6 flex flex-wrap items-center gap-2.5">
            ${resumeDoc ? `<a href="${docHref(resumeDoc)}" class="btn btn-gold">${icon('play')} ${esc(ctaLabel)}</a>` : ''}
            ${hero.secondaryCta ? `<a href="${courseRoute(state.courseId, hero.secondaryCta.route || '/')}" class="btn border-white/25 bg-white/10 text-white hover:bg-white/20">${icon('plug')} ${esc(hero.secondaryCta.label || 'Lihat referensi')}</a>` : ''}
          </div>
          <div class="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            ${stats.map((stat) => `<div class="stat-card"><p class="text-2xl font-extrabold leading-none text-white">${esc(String(stat.resolved ?? '—'))}${stat.suffix ? `<span class="text-sm">${esc(stat.suffix)}</span>` : ''}</p><p class="mt-1 text-[10.5px] font-semibold uppercase tracking-wider text-white/65">${esc(stat.label)}</p></div>`).join('')}
          </div>
        </div>
        <div class="relative hidden lg:block">
          ${course?.cover ? `<img src="${esc(course.cover)}" alt="Cover ${esc(course.title || '')}" class="hero-cover w-full" width="800" height="450" loading="eager">` : ''}
        </div>
      </div>
    </section>

    <section class="grid items-center gap-5 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-[auto_1fr_auto] sm:p-6" aria-labelledby="progress-title">
      <div class="mx-auto sm:mx-0">${progressRing(percent)}</div>
      <div class="text-center sm:text-left">
        <p class="section-kicker">Progres belajar</p>
        <h2 id="progress-title" class="mt-1 text-xl font-extrabold tracking-tight">${done >= total && total ? 'Semua modul tuntas' : done ? 'Teruskan perjalananmu' : 'Siap memulai?'}</h2>
        <p class="mt-1 text-sm leading-relaxed text-muted">${esc(progressHint)}</p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
        ${done ? `<button type="button" class="btn btn-outline" data-reset-progress>${icon('rotate-ccw')} Reset progress</button>` : ''}
        ${resumeDoc ? `<a href="${docHref(resumeDoc)}" class="btn btn-primary">${done ? 'Lanjutkan' : 'Mulai belajar'} ${icon('arrow-right')}</a>` : ''}
      </div>
    </section>

    <section aria-labelledby="modules-title">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p class="section-kicker">Materi</p>
          <h2 id="modules-title" class="mt-1 text-2xl font-extrabold tracking-tight">Daftar Modul</h2>
          <p class="mt-1 text-sm text-muted">Pilih modul untuk membuka materi. Progress tersimpan per mata kuliah.</p>
        </div>
        <span class="chip chip-gold">${icon('book-open')} ${moduleDocs.length || docs.length} item</span>
      </div>
      <div class="mt-4 grid gap-3.5 sm:grid-cols-2 2xl:grid-cols-3">
        ${(moduleDocs.length ? moduleDocs : docs).map(docCard).join('')}
      </div>
    </section>

    ${refDocs.length ? `<section aria-labelledby="refs-title">
      <div>
        <p class="section-kicker">Pelengkap</p>
        <h2 id="refs-title" class="mt-1 text-2xl font-extrabold tracking-tight">Referensi & informasi</h2>
      </div>
      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        ${refDocs.map(refCard).join('')}
      </div>
    </section>` : ''}
  </div>`;

  updateActiveNav();
  updateBreadcrumb(null);
  updateProgressUI();
  updateReadingProgress(0);
  setPrintVisible(false);
  setTocButtonVisible(false);
  document.title = `${course?.title || 'AY.edu'} — ${course?.name || 'Mata Kuliah'}`;
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function docHeader(doc) {
  const group = getGroup(doc.group);
  const prereq = doc.prerequisites?.length
    ? `<span class="chip chip-brand">Prasyarat: ${doc.prerequisites.map(esc).join(' · ')}</span>`
    : '';
  return `<header class="doc-header fade-up">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="doc-eyebrow">${icon('book-open')} ${esc(group?.label || 'Materi')}${doc.number ? ` · Aktivitas ${Number(doc.number)}` : ''}</p>
        <h1 class="doc-title">${esc(doc.title)}</h1>
        <p class="doc-subtitle">${esc(doc.subtitle || '')}</p>
      </div>
      <div class="doc-actions">
        ${doc.group === 'modul' ? completeButton(doc) : ''}
        <button type="button" class="btn btn-outline" data-action="print">${icon('printer')} Cetak</button>
        <button type="button" class="btn btn-outline" data-copy-link>${icon('link')} Salin tautan</button>
      </div>
    </div>
    <p class="mt-3 max-w-[70ch] text-sm leading-relaxed text-muted">${esc(doc.focus || '')}</p>
    <div class="mt-3 flex flex-wrap items-center gap-1.5">
      <span class="chip">${icon('clock')} <span id="doc-reading-time">~${doc.stats?.readingTime || '—'} menit</span></span>
      <span class="chip">${icon('layers')} <span id="doc-sections">${doc.stats?.sections || '—'} bagian</span></span>
      ${(doc.tags || []).slice(0, 3).map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}
      ${prereq}
    </div>
  </header>`;
}

function renderDocNav(doc) {
  const moduleDocs = getModuleDocs();
  const index = moduleDocs.findIndex((item) => item.id === doc.id);
  const prev = index > 0 ? moduleDocs[index - 1] : null;
  const next = index >= 0 && index < moduleDocs.length - 1 ? moduleDocs[index + 1] : null;
  const completion = doc.group === 'modul'
    ? `<div class="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="section-kicker">Progres modul</p>
            <h2 class="mt-1 text-lg font-extrabold tracking-tight" data-completion-title>${isDone(state.courseId, doc.id) ? 'Modul ini sudah selesai' : 'Sudah menyelesaikan modul ini?'}</h2>
            <p class="mt-1 text-sm text-muted" data-completion-hint">${isDone(state.courseId, doc.id) ? 'Kamu bisa membuka kembali kapan saja atau lanjut ke materi berikutnya.' : 'Tandai selesai agar progres tersimpan di browser ini.'}</p>
          </div>
          ${completeButton(doc)}
        </div>`
      : '';
  const navCard = (target, direction) => {
    if (!target) return '<span class="hidden sm:block"></span>';
    const label = direction === 'prev' ? 'Sebelumnya' : 'Berikutnya';
    const align = direction === 'next' ? 'text-right' : '';
    const arrow = direction === 'prev' ? icon('arrow-left') : icon('arrow-right');
    return `<a href="${docHref(target)}" class="doc-nav-card ${align}">
      <span class="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted ${direction === 'next' ? 'sm:justify-end' : ''}">${direction === 'prev' ? arrow : ''} ${label} ${direction === 'next' ? arrow : ''}</span>
      <span class="text-sm font-bold leading-snug">${target.number ? `Aktivitas ${Number(target.number)}: ` : ''}${esc(target.title)}</span>
    </a>`;
  };
  return `<div class="mt-10 space-y-5 print:hidden">
    ${completion}
    <div class="grid gap-3 sm:grid-cols-2">${navCard(prev, 'prev')}${navCard(next, 'next')}</div>
  </div>`;
}

const TOC_VISIBLE_KEY = 'silapor.toc.v1';
function isTocVisible() { return localStorage.getItem(TOC_VISIBLE_KEY) !== '0'; }
function applyTocVisibility() {
  const panel = document.getElementById('toc-panel');
  const layout = document.getElementById('content-layout');
  const button = document.getElementById('btn-toc');
  const hasToc = panel?.dataset.available === '1';
  const visible = hasToc && isTocVisible();
  layout?.classList.toggle('xl:grid', visible);
  layout?.classList.toggle('xl:grid-cols-[minmax(0,1fr)_248px]', visible);
  if (panel) { panel.hidden = !visible; panel.classList.toggle('xl:block', visible); }
  if (button) {
    button.hidden = !hasToc;
    button.classList.toggle('hidden', !hasToc);
    button.setAttribute('aria-expanded', String(visible));
    button.setAttribute('aria-label', visible ? 'Sembunyikan daftar isi' : 'Tampilkan daftar isi');
    button.title = visible ? 'Sembunyikan daftar isi' : 'Tampilkan daftar isi';
    button.innerHTML = icon(visible ? 'panel-right-close' : 'panel-right-open');
  }
}
function toggleToc() { localStorage.setItem(TOC_VISIBLE_KEY, isTocVisible() ? '0' : '1'); applyTocVisibility(); }
function setTocButtonVisible(visible) {
  const button = document.getElementById('btn-toc');
  if (!button) return;
  button.hidden = !visible;
  button.classList.toggle('hidden', !visible);
  if (!visible) {
    const layout = document.getElementById('content-layout');
    layout?.classList.remove('xl:grid', 'xl:grid-cols-[minmax(0,1fr)_248px]');
    const panel = document.getElementById('toc-panel');
    if (panel) { panel.hidden = true; panel.classList.remove('xl:block'); panel.dataset.available = '0'; panel.innerHTML = ''; }
  }
}

function renderToc(doc, headings) {
  const panel = document.getElementById('toc-panel');
  if (!panel) return;
  if (!doc || !headings.length) {
    panel.dataset.available = '0';
    panel.innerHTML = '';
    applyTocVisibility();
    return;
  }
  panel.dataset.available = '1';
  panel.innerHTML = `<div class="toc-panel-inner">
    <div class="mb-3 flex items-center justify-between gap-2">
      <p class="toc-heading mb-0">Di halaman ini</p>
      <button type="button" class="btn-icon h-8 w-8" data-toggle-toc aria-label="Sembunyikan daftar isi" title="Sembunyikan daftar isi">${icon('panel-right-close')}</button>
    </div>
    <nav class="toc-list" aria-label="Daftar isi halaman">
      ${headings.map((heading) => `<a class="toc-link level-${heading.level}" href="${docHref(doc, heading.id)}" data-scroll="${heading.id}">${esc(heading.text)}</a>`).join('')}
    </nav>
    <button type="button" class="mt-4 flex items-center gap-1.5 px-1 text-[11px] font-semibold text-muted transition hover:text-brand" data-scroll-top>${icon('arrow-up')} Kembali ke atas</button>
  </div>`;
  applyTocVisibility();
}

function mobileToc(doc, headings) {
  if (!headings.length) return '';
  return `<details class="toc-mobile xl:hidden">
    <summary>${icon('list')} Daftar isi <span class="chip ml-auto">${headings.length} bagian</span>${icon('chevron-down')}</summary>
    <nav class="toc-list" aria-label="Daftar isi halaman">
      ${headings.map((heading) => `<a class="toc-link level-${heading.level}" href="${docHref(doc, heading.id)}" data-scroll="${heading.id}">${esc(heading.text)}</a>`).join('')}
    </nav>
  </details>`;
}

function updateBreadcrumb(doc) {
  const node = document.getElementById('breadcrumb');
  if (!node) return;
  if (state.mode === 'portal' || !state.courseId) {
    node.innerHTML = `<span class="breadcrumb-current">Portal Mata Kuliah</span>`;
    return;
  }
  const course = getActiveCourse();
  const courseLink = `<a href="${courseRoute(state.courseId, '/')}" class="breadcrumb-link">${esc(course?.title || 'Mata Kuliah')}</a>`;
  if (!doc) {
    node.innerHTML = `<a href="#/" class="breadcrumb-link">Portal</a><span class="breadcrumb-sep">/</span><span class="breadcrumb-current truncate">${esc(course?.title || 'Mata Kuliah')}</span>`;
    return;
  }
  const group = getGroup(doc.group);
  const current = doc.number ? `Aktivitas ${Number(doc.number)}` : doc.title;
  node.innerHTML = `<a href="#/" class="breadcrumb-link">Portal</a><span class="breadcrumb-sep">/</span>${courseLink}<span class="breadcrumb-sep">/</span><span class="hidden sm:inline text-muted">${esc(group?.label || 'Materi')}</span><span class="breadcrumb-sep hidden sm:inline">/</span><span class="breadcrumb-current truncate">${esc(current)}</span>`;
}

function updateActiveNav() {
  const activeRoute = state.doc ? state.doc.route : '/';
  $$('[data-nav-route]').forEach((link) => {
    const active = state.mode === 'course' && link.dataset.navCourse === state.courseId && link.dataset.navRoute === activeRoute;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $$('[data-course-link]').forEach((link) => {
    const active = link.dataset.courseLink === state.courseId;
    link.classList.toggle('is-active', active);
  });
}

function refreshSidebarDone() {
  $$('[data-nav-doc]').forEach((link) => {
    const done = isDone(state.courseId, link.dataset.navDoc);
    const marker = link.querySelector('.nav-done');
    if (marker) marker.hidden = !done;
  });
}

function updateProgressUI() {
  const moduleIds = getModuleIds();
  const done = completedCount(state.courseId, moduleIds);
  const total = moduleIds.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const label = document.getElementById('sidebar-progress-label');
  const bar = document.getElementById('sidebar-progress-bar');
  const hint = document.getElementById('sidebar-progress-hint');
  if (label) label.textContent = total ? `${done}/${total}` : '—';
  if (bar) bar.style.width = `${percent}%`;
  if (hint) {
    hint.textContent = !state.courseId
      ? 'Pilih mata kuliah untuk melihat progres.'
      : total === 0 ? 'Mata kuliah ini belum memiliki modul bertahap.'
      : done >= total ? 'Semua modul selesai. Kerja bagus!'
      : `${total - done} modul lagi untuk menuntaskan.`;
  }
  refreshSidebarDone();
  if (state.doc?.group === 'modul') {
    $$('[data-complete]').forEach((button) => {
      const isComplete = isDone(state.courseId, state.doc.id);
      button.className = `btn ${isComplete ? 'btn-gold' : 'btn-primary'}`;
      button.setAttribute('aria-pressed', String(isComplete));
      button.innerHTML = `${icon(isComplete ? 'check-circle' : 'circle')}<span>${isComplete ? 'Selesai' : 'Tandai selesai'}</span>`;
    });
  }
}

function docSortValue(doc) {
  if (doc.number) return doc.number;
  const m = (doc.file || '').match(/(\d+)/);
  return m ? m[1] : '999';
}

function updateSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  const courses = getCourses();
  const course = getActiveCourse();
  const groups = getGroups();
  const activeCourseId = state.courseId;

  const selectedValue = state.mode === 'portal' ? '__portal__' : (activeCourseId || '__portal__');
  const coursePicker = `<div class="mb-4">
    <label class="nav-group-label" for="course-select">Mata kuliah</label>
    <div class="relative mt-1.5">
      <select id="course-select" class="course-select" aria-label="Pilih mata kuliah">
        <option value="__portal__"${selectedValue === '__portal__' ? ' selected' : ''}>Semua mata kuliah</option>
        ${courses.map((c) => `<option value="${esc(c.id)}"${c.id === selectedValue ? ' selected' : ''}>${esc(c.title)}</option>`).join('')}
      </select>
      <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">${icon('chevron-down')}</span>
    </div>
  </div>`;

  if (!course || state.mode === 'portal') {
    nav.innerHTML = coursePicker;
    return;
  }

  const contentDocs = getDocs()
    .filter((doc) => (doc.file || '').includes('/content/'))
    .sort((a, b) => {
      const na = Number(docSortValue(a));
      const nb = Number(docSortValue(b));
      if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
      return (a.order || 0) - (b.order || 0);
    });

  const docsToShow = contentDocs.length ? contentDocs : getDocs();
  const listHtml = docsToShow.map((doc) => {
    const done = isDone(state.courseId, doc.id);
    const fileName = (doc.file || '').split('/').pop() || doc.title;
    const label = doc.number ? `${doc.number}. ${doc.title}` : (doc.title || fileName);
    return `<a href="${docHref(doc)}" data-nav-route="${esc(doc.route)}" data-nav-course="${esc(state.courseId)}" data-nav-doc="${esc(doc.id)}" class="sidebar-link ${state.doc?.id === doc.id ? 'is-active' : ''}" title="${esc(fileName)}">
      <span class="nav-icon" aria-hidden="true">${icon(doc.icon || 'file-text')}</span>
      <span class="nav-label nav-text">${esc(label)}</span>
      <span class="nav-done" ${done ? '' : 'hidden'} aria-label="Selesai">${icon('check')}</span>
    </a>`;
  }).join('');

  nav.innerHTML = `${coursePicker}
    <div class="mb-2">
      <a href="${courseRoute(state.courseId, '/')}" data-nav-route="/" data-nav-course="${esc(state.courseId)}" class="sidebar-link ${!state.doc ? 'is-active' : ''}">
        <span class="nav-icon" aria-hidden="true">${icon('home')}</span>
        <span class="nav-label nav-text">Beranda mata kuliah</span>
      </a>
    </div>
    <div class="nav-group">
      <p class="nav-group-label">Konten</p>
      <div class="space-y-1">
        ${listHtml || '<p class="px-3 py-2 text-xs text-muted">Belum ada file konten.</p>'}
      </div>
    </div>`;
}

function updateReadingProgress() {
  const bar = document.getElementById('reading-progress-bar');
  if (!bar) return;
  if (!state.doc) { bar.style.width = '0%'; return; }
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
  bar.style.width = `${pct}%`;
}

function setPrintVisible(visible) {
  const button = document.getElementById('btn-print');
  if (button) button.hidden = !visible;
}

async function renderDoc(doc, section = '') {
  const token = ++state.token;
  state.mode = 'course';
  state.doc = doc;
  state.section = section;
  state.ready = false;
  updateBreadcrumb(doc);
  updateActiveNav();
  setPrintVisible(true);
  setTocButtonVisible(true);
  renderToc(doc, []);
  setLastDoc(state.courseId, doc.id);
  state.main.innerHTML = `<div class="space-y-5">
    ${docHeader(doc)}
    <div class="doc-skeleton">
      <div class="skel-line w-2/3"></div><div class="skel-line w-full"></div><div class="skel-line w-5/6"></div><div class="skel-line w-full"></div>
      <div class="skel-line w-4/6"></div><div class="skel-line w-full"></div><div class="skel-line w-3/4"></div>
    </div>
  </div>`;

  try {
    const { text, source } = await loadDoc(doc);
    if (token !== state.token) return;
    const { article, headings } = renderMarkdown(text, doc);
    if (token !== state.token) return;

    state.headings = headings;
    const body = document.createElement('div');
    body.id = 'doc-body';
    body.className = 'fade-up';
    body.appendChild(article);

    state.main.innerHTML = '';
    state.main.appendChild(Object.assign(document.createElement('div'), { className: 'space-y-5' }));
    const wrap = state.main.firstElementChild;
    wrap.insertAdjacentHTML('beforeend', docHeader(doc));
    if (headings.length) wrap.insertAdjacentHTML('beforeend', mobileToc(doc, headings));
    wrap.appendChild(body);
    wrap.insertAdjacentHTML('beforeend', renderDocNav(doc));
    if (source === 'snapshot' && location.protocol !== 'file:' && !state.snapshotNoticeShown) {
      state.snapshotNoticeShown = true;
      toast('Menampilkan snapshot konten. Jalankan server lokal untuk versi live.', 'info');
    }

    renderToc(doc, headings);
    updateReadingProgress();
    hydrateIcons(wrap);
    state.ready = true;
    document.title = `${displayTitle(doc)} — ${getActiveCourse()?.title || 'AY.edu'}`;
    if (section) {
      requestAnimationFrame(() => scrollToId(section, false));
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  } catch (error) {
    if (token !== state.token) return;
    state.main.innerHTML = `<div class="empty-state">
      <p class="text-4xl">⚠️</p>
      <h1 class="mt-3 text-xl font-extrabold">Konten gagal dimuat</h1>
      <p class="mt-2 max-w-[48ch] text-sm text-muted">${esc(error.message || 'Terjadi kesalahan saat memuat dokumen.')}</p>
      <div class="mt-5 flex gap-2"><button type="button" class="btn btn-primary" data-retry>Buka ulang</button><a href="${courseRoute(state.courseId, '/')}" class="btn btn-outline">Kembali</a></div>
    </div>`;
  }
}

function renderNotFound() {
  state.mode = state.courseId ? 'course' : 'portal';
  state.doc = null;
  state.headings = [];
  setPrintVisible(false);
  setTocButtonVisible(false);
  renderToc(null, []);
  state.main.innerHTML = `<div class="empty-state">
    <p class="text-4xl">🧭</p>
    <h1 class="mt-3 text-xl font-extrabold">Halaman tidak ditemukan</h1>
    <p class="mt-2 max-w-[48ch] text-sm text-muted">Tautan modul tidak tersedia. Kembali ke halaman mata kuliah untuk memilih materi.</p>
    <a href="${state.courseId ? courseRoute(state.courseId,'/') : '#/'}" class="btn btn-primary mt-5">Kembali</a>
  </div>`;
  updateBreadcrumb(null);
  document.title = `Tidak ditemukan — AY.edu`;
}

function scrollToId(id, smooth = true) {
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}

function handleScroll() {
  if (state.scrollRaf) return;
  state.scrollRaf = requestAnimationFrame(() => {
    state.scrollRaf = 0;
    updateReadingProgress();
    syncToc();
  });
}

function syncToc() {
  if (!state.doc || !state.headings.length) return;
  const offset = 120;
  let active = state.headings[0]?.id || '';
  for (const heading of state.headings) {
    const el = document.getElementById(heading.id);
    if (!el) continue;
    if (el.getBoundingClientRect().top - offset <= 0) active = heading.id;
  }
  $$('.toc-link[data-scroll]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.scroll === active);
  });
}

function openSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar?.classList.add('is-open');
  overlay?.classList.remove('hidden');
  document.getElementById('btn-sidebar-open')?.setAttribute('aria-expanded', 'true');
}
function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar?.classList.remove('is-open');
  overlay?.classList.add('hidden');
  document.getElementById('btn-sidebar-open')?.setAttribute('aria-expanded', 'false');
}

async function ensurePrintableImages() {
  const images = [...document.querySelectorAll('#main-content img, footer img')];
  images.forEach((img) => { img.loading = 'eager'; });
  await Promise.all(images.map((img) => {
    if (img.complete) return null;
    return new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    });
  }));
}

function openLightbox(img) {
  const figures = [...document.querySelectorAll('#doc-body .figure-silapor img')];
  const items = figures.length ? figures : [img];
  state.lightboxItems = items.map((item) => ({ src: item.currentSrc || item.src, alt: item.alt || '' }));
  state.lightboxIndex = Math.max(0, items.indexOf(img));
  state.lastFocus = document.activeElement;
  renderLightbox();
  const modal = document.getElementById('lightbox');
  modal.hidden = false;
  document.body.classList.add('no-scroll');
  document.getElementById('lightbox-close')?.focus();
}
function renderLightbox() {
  const item = state.lightboxItems[state.lightboxIndex];
  if (!item) return;
  const image = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  image.src = item.src;
  image.alt = item.alt;
  caption.textContent = item.alt || '';
  const multi = state.lightboxItems.length > 1;
  document.getElementById('lightbox-prev').hidden = !multi;
  document.getElementById('lightbox-next').hidden = !multi;
}
function closeLightbox() {
  const modal = document.getElementById('lightbox');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (!document.getElementById('search-modal')?.hidden) return;
  document.body.classList.remove('no-scroll');
  if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
}
function shiftLightbox(delta) {
  if (!state.lightboxItems.length) return;
  state.lightboxIndex = (state.lightboxIndex + delta + state.lightboxItems.length) % state.lightboxItems.length;
  renderLightbox();
}

async function handleRoute() {
  closeSidebar();
  const parsed = parseHash(location.hash);
  if (parsed.kind === 'portal') {
    state.mode = 'portal';
    state.courseId = '';
    renderPortal();
    return;
  }

  const course = getCourseById(parsed.courseId);
  if (!course) {
    state.mode = 'portal';
    state.courseId = '';
    renderPortal();
    toast(`Mata kuliah "${parsed.courseId}" tidak ditemukan.`, 'error');
    return;
  }

  try {
    await loadCourse(course.id);
  } catch (error) {
    state.mode = 'portal';
    renderPortal();
    toast(error.message || 'Gagal memuat mata kuliah.', 'error');
    return;
  }

  state.courseId = course.id;
  state.mode = 'course';
  setSearchNavigator((item) => docHref(item, item.slug));
  resetSearchIndex();
  updateSidebar();
  updateProgressUI();

  // normalize old hash to new hash
  if (parsed.legacy) {
    const target = courseRoute(course.id, parsed.path);
    history.replaceState(null, '', `${location.pathname}${location.search}${target}`);
  }

  const resolved = resolveRoute(parsed.path);
  if (parsed.path === '/' || parsed.path === '') {
    renderLanding();
    return;
  }
  if (!resolved.doc) {
    renderNotFound();
    return;
  }
  await renderDoc(resolved.doc, resolved.section);
}

function bindEvents() {
  document.getElementById('btn-theme')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-search')?.addEventListener('click', () => {
    if (!state.courseId) { toast('Pilih mata kuliah dulu untuk mencari materi.'); return; }
    openSearch(state.courseId);
  });
  document.getElementById('btn-print')?.addEventListener('click', async () => { await ensurePrintableImages(); window.print(); });
  document.getElementById('btn-sidebar-open')?.addEventListener('click', openSidebar);
  document.getElementById('btn-sidebar-close')?.addEventListener('click', closeSidebar);
  document.getElementById('btn-toc')?.addEventListener('click', toggleToc);
  document.getElementById('sidebar-overlay')?.addEventListener('click', closeSidebar);
  document.getElementById('sidebar-nav')?.addEventListener('click', (event) => { if (event.target.closest('a')) closeSidebar(); });
  document.getElementById('sidebar-nav')?.addEventListener('change', (event) => {
    const select = event.target.closest('#course-select');
    if (!select) return;
    const value = select.value;
    if (value === '__portal__') location.hash = '#/';
    else location.hash = courseRoute(value, '/');
  });

  window.addEventListener('beforeprint', () => { document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; }); });
  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('scroll', handleScroll, { passive: true });

  state.main.addEventListener('click', (event) => {
    const target = event.target;
    const scrollLink = target.closest('a[data-scroll]');
    if (scrollLink && state.doc) {
      const href = scrollLink.getAttribute('href') || '';
      if (href.startsWith('#')) {
        event.preventDefault();
        const slug = scrollLink.dataset.scroll;
        scrollLink.closest('details')?.removeAttribute('open');
        if (slug) {
          history.replaceState(null, '', `${location.pathname}${location.search}${docHref(state.doc, slug)}`);
          scrollToId(slug, true);
        }
        return;
      }
    }
    const scrollTop = target.closest('[data-scroll-top]');
    if (scrollTop) { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const copyCode = target.closest('[data-copy-code]');
    if (copyCode) {
      const code = copyCode.closest('.code-card')?.querySelector('pre code');
      if (!code) return;
      copyText(code.textContent).then((ok) => {
        if (!ok) { toast('Gagal menyalin kode.', 'error'); return; }
        const original = copyCode.innerHTML;
        copyCode.innerHTML = `${icon('check')} Tersalin`;
        copyCode.disabled = true;
        toast('Kode disalin ke clipboard.');
        setTimeout(() => { copyCode.innerHTML = original; copyCode.disabled = false; }, 1600);
      });
      return;
    }
    const expand = target.closest('[data-expand-code]');
    if (expand) {
      const card = expand.closest('.code-card');
      if (!card) return;
      const collapsed = card.classList.toggle('is-collapsed');
      expand.setAttribute('aria-expanded', String(!collapsed));
      const meta = card.querySelector('.code-meta')?.textContent || '';
      expand.innerHTML = collapsed ? `${icon('chevron-down')} Tampilkan semua (${meta})` : `${icon('chevron-down')} Ringkas kode`;
      return;
    }
    const lightboxTrigger = target.closest('[data-lightbox]');
    if (lightboxTrigger) {
      event.preventDefault();
      const img = lightboxTrigger.querySelector('img') || lightboxTrigger;
      if (img?.tagName === 'IMG') openLightbox(img);
      return;
    }
    const complete = target.closest('[data-complete]');
    if (complete && state.doc?.group === 'modul') {
      const done = toggleDone(state.courseId, state.doc.id);
      updateProgressUI();
      toast(done ? 'Modul ditandai selesai.' : 'Tanda selesai dibatalkan.');
      return;
    }
    const copyLink = target.closest('[data-copy-link]');
    if (copyLink) { copyText(location.href).then((ok) => toast(ok ? 'Tautan halaman disalin.' : 'Gagal menyalin tautan.', ok ? 'success' : 'error')); return; }
    const printButton = target.closest('[data-action="print"]');
    if (printButton) { ensurePrintableImages().then(() => window.print()); return; }
    const retry = target.closest('[data-retry]');
    if (retry && state.doc) { renderDoc(state.doc, state.section); return; }
    const toggle = target.closest('[data-toggle-toc]');
    if (toggle) { toggleToc(); return; }
    const reset = target.closest('[data-reset-progress]');
    if (reset) {
      if (window.confirm('Reset semua progress belajar mata kuliah ini?')) {
        resetProgress(state.courseId);
        updateProgressUI();
        renderLanding();
        toast('Progress belajar direset.');
      }
    }
  });

  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev')?.addEventListener('click', () => shiftLightbox(-1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => shiftLightbox(1));
  document.getElementById('lightbox')?.addEventListener('click', (event) => { if (event.target.id === 'lightbox') closeLightbox(); });
  document.addEventListener('keydown', (event) => {
    const lightbox = document.getElementById('lightbox');
    if (lightbox && !lightbox.hidden) {
      if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); shiftLightbox(-1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); shiftLightbox(1); }
      return;
    }
    if (event.key === 'Escape') closeSidebar();
  });
}

async function init() {
  state.main = document.getElementById('main-content');
  if (!state.main) return;
  hydrateIcons();
  initTheme();
  initSearch();
  bindEvents();
  updateSidebar();
  updateProgressUI();

  if (!getCourses().length) {
    renderPortal();
    return;
  }
  await handleRoute();
}

document.addEventListener('DOMContentLoaded', init);
