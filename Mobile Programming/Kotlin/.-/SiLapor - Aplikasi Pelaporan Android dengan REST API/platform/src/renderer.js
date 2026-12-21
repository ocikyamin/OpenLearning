import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/core';
import kotlin from 'highlight.js/lib/languages/kotlin';
import xml from 'highlight.js/lib/languages/xml';
import php from 'highlight.js/lib/languages/php';
import json from 'highlight.js/lib/languages/json';
import sql from 'highlight.js/lib/languages/sql';
import http from 'highlight.js/lib/languages/http';
import apache from 'highlight.js/lib/languages/apache';
import bash from 'highlight.js/lib/languages/bash';
import plaintext from 'highlight.js/lib/languages/plaintext';
import { icon } from './icons.js';
import { getDocBaseUrl, getDocByFile, getRootUrl, filePathFromUrl, getDocHref, getActiveCourseId } from './loader.js';

hljs.registerLanguage('kotlin', kotlin);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('php', php);
hljs.registerLanguage('json', json);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('http', http);
hljs.registerLanguage('apache', apache);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('plaintext', plaintext);

const marked = new Marked(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang }).value;
      return hljs.highlight(code, { language: 'plaintext' }).value;
    },
  }),
);

marked.setOptions({ gfm: true, breaks: false });

const LANG_LABELS = {
  kotlin: 'Kotlin',
  kt: 'Kotlin',
  xml: 'XML',
  php: 'PHP',
  json: 'JSON',
  sql: 'SQL',
  http: 'HTTP',
  apache: 'Apache',
  bash: 'Bash',
  sh: 'Shell',
  text: 'Teks',
  plaintext: 'Teks',
  javascript: 'JavaScript',
  js: 'JavaScript',
  java: 'Java',
};

const CALLOUT_RULES = [
  { type: 'screenshot', icon: 'camera', re: /^📸/u },
  { type: 'warning', icon: 'alert-triangle', re: /^(⚠|❗|🚨)/u },
  { type: 'tip', icon: 'lightbulb', re: /^💡/u },
  { type: 'success', icon: 'check-circle', re: /^✅/u },
  { type: 'danger', icon: 'x-circle', re: /^(❌|⛔)/u },
  { type: 'info', icon: 'info', re: /^(ℹ|📌)/u },
];

export function slugify(text) {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function resolveLink(href, doc) {
  if (!href) return null;
  const raw = href.trim();

  if (raw.startsWith('#')) {
    const slug = raw.slice(1);
    return {
      href: getDocHref(getActiveCourseId(), doc, slug),
      scroll: slug,
      sameDoc: true,
      external: false,
      internalDoc: false,
    };
  }

  if (/^(https?:)?\/\//i.test(raw) || /^(mailto:|tel:|data:)/i.test(raw)) {
    return {
      href: raw,
      scroll: '',
      sameDoc: false,
      external: /^(https?:)?\/\//i.test(raw),
      internalDoc: false,
    };
  }

  let url;
  try {
    url = new URL(raw, getDocBaseUrl(doc));
  } catch {
    return null;
  }

  const targetDoc = url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'file:'
    ? getDocByFile(filePathFromUrl(url))
    : null;

  if (targetDoc) {
    const slug = url.hash ? decodeURIComponent(url.hash.slice(1)) : '';
    return {
      href: getDocHref(getActiveCourseId(), targetDoc, slug),
      scroll: slug,
      sameDoc: targetDoc.id === doc.id,
      external: false,
      internalDoc: true,
    };
  }

  return { href: url.href, scroll: '', sameDoc: false, external: false, internalDoc: false };
}

function processLinks(article, doc) {
  article.querySelectorAll('a[href]').forEach((anchor) => {
    const result = resolveLink(anchor.getAttribute('href'), doc);
    if (!result) return;
    anchor.setAttribute('href', result.href);
    if (result.external) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
    if (result.internalDoc) anchor.classList.add('doc-link');
    if (result.scroll) anchor.dataset.scroll = result.scroll;
  });
}

function processImages(article, doc) {
  const base = getDocBaseUrl(doc);

  article.querySelectorAll('img').forEach((img) => {
    const raw = img.getAttribute('src') || '';
    if (!raw) return;
    if (!/^data:/i.test(raw)) {
      try {
        img.setAttribute('src', new URL(raw, base).href);
      } catch {
        /* biarkan src asli */
      }
    }
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');

    const alt = (img.getAttribute('alt') || '').trim();
    const isShield = /img\.shields\.io/i.test(raw);
    const isExternal = /^(https?:)?\/\//i.test(raw) && !raw.startsWith(location.origin);
    if (isShield || isExternal) {
      img.classList.add('badge-img');
      return;
    }
    const figure = document.createElement('figure');
    figure.className = 'figure-silapor';

    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', alt ? `Perbesar gambar: ${alt}` : 'Perbesar gambar');
    button.dataset.lightbox = '1';

    const caption = document.createElement('figcaption');
    caption.textContent = alt || 'Gambar';

    const parent = img.parentElement;
    if (parent && parent.tagName === 'A') {
      parent.replaceWith(figure);
    } else if (parent && parent.tagName === 'P' && parent.children.length === 1 && parent.textContent.trim() === '') {
      parent.replaceWith(figure);
    } else {
      img.replaceWith(figure);
    }

    img.removeAttribute('width');
    img.removeAttribute('height');
    button.appendChild(img);
    figure.appendChild(button);
    if (alt) figure.appendChild(caption);
    else caption.remove();

    img.addEventListener('error', () => {
      img.hidden = true;
      if (!figure.querySelector('.img-fallback')) {
        const fallback = document.createElement('div');
        fallback.className = 'img-fallback';
        fallback.innerHTML = `${icon('image')}<span>Gambar tidak tersedia: ${escapeAttr(alt || raw.split('/').pop() || '')}</span>`;
        figure.insertBefore(fallback, figure.firstChild);
      }
    });
  });
}

function processCallouts(article) {
  article.querySelectorAll('blockquote').forEach((bq) => {
    const text = (bq.textContent || '').trim();
    let rule = CALLOUT_RULES.find((item) => item.re.test(text));
    if (!rule && bq.querySelector('img')) rule = { type: 'screenshot', icon: 'camera' };
    const type = rule?.type || 'note';
    const iconName = rule?.icon || 'info';
    bq.classList.add('callout', `callout-${type}`);
    bq.insertAdjacentHTML('afterbegin', `<span class="callout-icon" aria-hidden="true">${icon(iconName)}</span>`);
  });
}

function processCode(article) {
  article.querySelectorAll('pre > code').forEach((code) => {
    const pre = code.parentElement;
    if (!pre || pre.closest('.code-card')) return;
    const parent = pre.parentElement;
    if (!parent) return;

    const langClass = [...code.classList].find((cls) => cls.startsWith('language-'));
    const lang = langClass ? langClass.slice('language-'.length) : 'text';
    const label = LANG_LABELS[lang] || lang.toUpperCase();
    const rawText = code.textContent.replace(/\n$/, '');
    const lines = rawText ? rawText.split('\n').length : 1;

    const card = document.createElement('div');
    card.className = 'code-card';
    const collapsible = lines > 30;
    if (collapsible) card.classList.add('is-collapsed');

    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = `
      <span class="code-lang">${icon('terminal')} ${escapeAttr(label)}</span>
      <span class="code-meta">${lines} baris</span>
      <div class="code-actions">
        <button type="button" class="code-btn" data-copy-code aria-label="Salin kode">${icon('copy')} Salin</button>
      </div>`;

    const body = document.createElement('div');
    body.className = 'code-body';
    body.tabIndex = 0;
    parent.replaceChild(card, pre);
    body.appendChild(pre);
    card.appendChild(head);
    card.appendChild(body);

    if (collapsible) {
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'code-expand';
      expand.dataset.expandCode = '1';
      expand.setAttribute('aria-expanded', 'false');
      expand.innerHTML = `${icon('chevron-down')} Tampilkan semua (${lines} baris)`;
      card.appendChild(expand);
    }
  });
}

function processTables(article) {
  article.querySelectorAll('table').forEach((table) => {
    if (table.closest('.table-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    wrap.tabIndex = 0;
    table.parentElement?.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

function processHeadings(article, doc) {
  article.querySelectorAll('h1').forEach((h) => h.remove());
  if (doc.stripIntroHeadings) article.querySelector('h2')?.remove();

  const used = new Map();
  const headings = [];

  article.querySelectorAll('h2, h3, h4').forEach((heading) => {
    const text = heading.textContent.trim();
    if (!text) return;
    let slug = slugify(text) || 'bagian';
    const count = used.get(slug) || 0;
    used.set(slug, count + 1);
    if (count > 0) slug = `${slug}-${count}`;
    heading.id = slug;

    if (heading.tagName === 'H2' || heading.tagName === 'H3') {
      headings.push({ level: heading.tagName === 'H2' ? 2 : 3, text, id: slug });
    }

    heading.insertAdjacentHTML(
      'beforeend',
      `<a class="heading-anchor" href="${getDocHref(getActiveCourseId(), doc, slug)}" data-scroll="${slug}" aria-label="Tautan ke bagian ${escapeAttr(text)}">${icon('link')}</a>`,
    );
  });

  return headings;
}

export function renderMarkdown(markdown, doc) {
  const rawHtml = marked.parse(markdown);
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ['target', 'rel', 'loading', 'decoding', 'colspan', 'rowspan', 'align', 'title'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'form', 'input', 'button', 'textarea', 'select'],
    FORBID_ATTR: ['style', 'onerror', 'onclick', 'onload'],
  });

  const article = document.createElement('article');
  article.className = 'prose-silapor';
  article.innerHTML = cleanHtml;

  processLinks(article, doc);
  processImages(article, doc);
  processCallouts(article);
  processCode(article);
  processTables(article);
  const headings = processHeadings(article, doc);

  const firstHeading = article.querySelector('h2, h3, h4');
  if (firstHeading && firstHeading.tagName !== 'H2') {
    const intro = document.createElement('h2');
    intro.className = 'sr-only';
    intro.textContent = 'Isi modul';
    article.prepend(intro);
  }

  const words = (markdown.match(/[\p{L}\p{N}]+/gu) || []).length;
  const readingTime = Math.max(1, Math.round(words / 200));

  return { article, headings, readingTime, words };
}

export { escapeAttr };
