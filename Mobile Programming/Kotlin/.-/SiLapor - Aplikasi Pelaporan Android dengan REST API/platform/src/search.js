import Fuse from 'fuse.js';
import { getDocs, loadDoc } from './loader.js';
import { icon } from './icons.js';
import { slugify } from './renderer.js';

const el = {};
let fuse = null;
let items = [];
let indexPromise = null;
let indexCourseId = '';
let selected = 0;
let visible = [];
let lastFocus = null;
let debounceTimer = null;
let navResolver = (item) => item.route;
let activeCourseId = '';

const plain = (text) =>
  text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function splitSections(markdown) {
  const lines = markdown.split(/\r?\n/);
  const sections = [];
  let current = { heading: 'Pengantar', slug: '', level: 0, buffer: [] };
  let inCode = false;

  for (const line of lines) {
    if (/^```/.test(line)) {
      inCode = !inCode;
      current.buffer.push('');
      continue;
    }
    const match = !inCode && line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      if (current.buffer.join(' ').trim()) sections.push(current);
      const heading = match[2].replace(/`/g, '').trim();
      current = {
        heading,
        slug: slugify(heading),
        level: match[1].length,
        buffer: [],
      };
    } else {
      current.buffer.push(line);
    }
  }
  if (current.buffer.join(' ').trim()) sections.push(current);
  return sections;
}

async function buildIndex(courseId) {
  const docs = getDocs();
  const perDoc = await Promise.all(
    docs.map(async (doc) => {
      const { text } = await loadDoc(doc);
      const docTitle = `${doc.number ? `Aktivitas ${doc.number} · ` : ''}${doc.title}`;
      const sections = splitSections(text);
      return sections.map((section) => {
        const body = plain(section.buffer.join('\n')).slice(0, 2400);
        return {
          docId: doc.id,
          route: doc.route,
          docTitle,
          subtitle: doc.subtitle || '',
          heading: section.heading,
          slug: section.slug,
          text: body,
        };
      });
    }),
  );

  items = perDoc.flat();
  fuse = new Fuse(items, {
    keys: [
      { name: 'heading', weight: 0.45 },
      { name: 'docTitle', weight: 0.25 },
      { name: 'subtitle', weight: 0.1 },
      { name: 'text', weight: 0.2 },
    ],
    threshold: 0.34,
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function snippet(text, query) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();
  const pos = lower.indexOf(query.toLowerCase());
  const start = pos > 60 ? pos - 60 : 0;
  const cut = clean.slice(start, start + 150).trim();
  const prefix = start > 0 ? '…' : '';
  const suffix = clean.length > start + 150 ? '…' : '';
  const safe = escapeHtml(prefix + cut + suffix);
  if (!query) return safe;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(escapedQuery, 'gi'), (match) => `<mark>${match}</mark>`);
}

function navHref(item) {
  return navResolver(item);
}

export function resetSearchIndex(courseId = '') {
  fuse = null; items = []; indexPromise = null; indexCourseId = ''; visible = []; selected = 0;
  if (courseId) activeCourseId = courseId;
}

export function setSearchNavigator(resolver) {
  navResolver = typeof resolver === 'function' ? resolver : navResolver;
}

function renderDefault() {
  visible = getDocs().map((doc) => ({
    docId: doc.id,
    route: doc.route,
    docTitle: `${doc.number ? `Aktivitas ${doc.number} · ` : ''}${doc.title}`,
    heading: doc.subtitle || '',
    slug: '',
    text: doc.focus || '',
  }));
  selected = 0;
  renderResults('', true);
}

function renderResults(query, isDefault = false) {
  const results = el.results;
  if (!visible.length) {
    results.innerHTML = `<div class="search-empty">${icon('search', 'mx-auto mb-2 h-7 w-7 text-muted')}<p>Tidak ada hasil untuk “${escapeHtml(query)}”.</p><p class="mt-1 text-xs">Coba kata kunci lain seperti <strong>login</strong>, <strong>retrofit</strong>, atau <strong>laporan</strong>.</p></div>`;
    el.count.textContent = '0 hasil';
    return;
  }

  if (isDefault) {
    results.innerHTML = `<p class="search-group-label">Jelajahi modul</p>${visible
      .map(
        (item, index) => `
        <a class="search-result ${index === selected ? 'is-selected' : ''}" role="option" aria-selected="${index === selected}" href="#${navHref(item)}" data-result-index="${index}">
          <span class="search-result-title"><span class="text-gold-ink">${icon(item.slug ? 'file-text' : 'book')}</span>${escapeHtml(item.docTitle)}</span>
          <span class="search-result-text">${escapeHtml(item.text || '')}</span>
        </a>`,
      )
      .join('')}`;
    el.count.textContent = `${visible.length} dokumen`;
    return;
  }

  const groups = new Map();
  visible.forEach((item, index) => {
    if (!groups.has(item.docId)) groups.set(item.docId, []);
    groups.get(item.docId).push({ item, index });
  });

  results.innerHTML = [...groups.values()]
    .map((group) => {
      const first = group[0].item;
      return `<p class="search-group-label">${escapeHtml(first.docTitle)}</p>${group
        .map(
          ({ item, index }) => `
          <a class="search-result ${index === selected ? 'is-selected' : ''}" role="option" aria-selected="${index === selected}" href="#${navHref(item)}" data-result-index="${index}">
            <span class="search-result-title">${icon('file-text')}${escapeHtml(item.heading)}</span>
            ${item.text ? `<span class="search-result-text">${snippet(item.text, query)}</span>` : ''}
          </a>`,
        )
        .join('')}`;
    })
    .join('');
  el.count.textContent = `${visible.length} hasil`;
}

function updateSelection() {
  el.results.querySelectorAll('.search-result').forEach((node) => {
    const index = Number(node.dataset.resultIndex);
    const active = index === selected;
    node.classList.toggle('is-selected', active);
    node.setAttribute('aria-selected', String(active));
    if (active) node.scrollIntoView({ block: 'nearest' });
  });
}

function runSearch(query) {
  if (!fuse) return;
  if (!query.trim()) {
    renderDefault();
    return;
  }
  const result = fuse.search(query.trim(), { limit: 24 });
  visible = result.map((entry) => entry.item);
  selected = 0;
  renderResults(query.trim());
}

async function ensureIndex() {
  if (fuse) return;
  if (!indexPromise) {
    indexPromise = buildIndex().catch((error) => {
      indexPromise = null;
      throw error;
    });
  }
  await indexPromise;
}

export async function openSearch(courseId) {
  activeCourseId = courseId || activeCourseId;
  if (!activeCourseId) return;
  lastFocus = document.activeElement;
  el.modal.hidden = false;
  document.body.classList.add('no-scroll');
  el.input.value = '';
  el.results.innerHTML = `<div class="search-empty"><span class="inline-block animate-pulse">Menyiapkan indeks pencarian…</span></div>`;
  el.count.textContent = '';
  requestAnimationFrame(() => el.input.focus());

  try {
    await ensureIndex();
    renderDefault();
  } catch {
    el.results.innerHTML = `<div class="search-empty">${icon('alert-triangle', 'mx-auto mb-2 h-7 w-7 text-danger')}<p>Pencarian tidak dapat dimuat.</p><p class="mt-1 text-xs">Pastikan file Markdown dapat diakses.</p></div>`;
  }
}

export function closeSearch() {
  if (el.modal.hidden) return;
  el.modal.hidden = true;
  document.body.classList.remove('no-scroll');
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
}

function choose(index) {
  const item = visible[index];
  if (!item) return;
  closeSearch();
  location.hash = `#${navHref(item)}`;
}

export function initSearch() {
  el.modal = document.getElementById('search-modal');
  el.input = document.getElementById('search-input');
  el.results = document.getElementById('search-results');
  el.count = document.getElementById('search-count');
  el.close = document.getElementById('search-close');
  if (!el.modal || !el.input || !el.results) return;

  el.close?.addEventListener('click', closeSearch);
  el.modal.querySelector('[data-close-search]')?.addEventListener('click', closeSearch);

  el.input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runSearch(el.input.value), 140);
  });

  el.input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!visible.length) return;
      selected = (selected + 1) % visible.length;
      updateSelection();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!visible.length) return;
      selected = (selected - 1 + visible.length) % visible.length;
      updateSelection();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(selected);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
    }
  });

  el.results.addEventListener('click', (event) => {
    const link = event.target.closest('[data-result-index]');
    if (!link) return;
    event.preventDefault();
    choose(Number(link.dataset.resultIndex));
  });

  el.results.addEventListener('mousemove', (event) => {
    const link = event.target.closest('[data-result-index]');
    if (!link) return;
    const index = Number(link.dataset.resultIndex);
    if (index !== selected) {
      selected = index;
      updateSelection();
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (el.modal.hidden) openSearch();
      else closeSearch();
    }
    if (event.key === '/' && el.modal.hidden) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      event.preventDefault();
      openSearch();
    }
    if (event.key === 'Escape' && !el.modal.hidden) closeSearch();
  });
}
