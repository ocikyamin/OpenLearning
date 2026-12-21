import { icon } from './icons.js';

const THEME_KEY = 'silapor.theme.v1';

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* noop */
  }
}

export function initTheme() {
  const saved = storageGet(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = saved ? saved === 'dark' : prefersDark;
  document.documentElement.classList.toggle('dark', dark);
  updateThemeUI(dark);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (storageGet(THEME_KEY)) return;
    document.documentElement.classList.toggle('dark', event.matches);
    updateThemeUI(event.matches);
  });
}

export function toggleTheme() {
  const dark = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', dark);
  storageSet(THEME_KEY, dark ? 'dark' : 'light');
  updateThemeUI(dark);
}

function updateThemeUI(dark) {
  document.querySelectorAll('[data-theme-icon]').forEach((node) => {
    node.hidden = node.dataset.themeIcon !== (dark ? 'dark' : 'light');
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#160607' : '#7B1E1E');
  const button = document.getElementById('btn-theme');
  if (button) button.setAttribute('aria-label', dark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap');
}

export function toast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const node = document.createElement('div');
  node.className = `toast${type === 'error' ? ' toast-error' : ''}`;
  node.innerHTML = `<span class="toast-icon">${icon(type === 'error' ? 'alert-triangle' : 'check-circle')}</span><span>${message}</span>`;
  container.appendChild(node);
  setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    node.style.transition = 'opacity .2s ease, transform .2s ease';
    setTimeout(() => node.remove(), 220);
  }, 2600);
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback */
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function progressRing(percent, size = 84) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, percent)) / 100);
  return `<svg width="${size}" height="${size}" viewBox="0 0 84 84" role="img" aria-label="Progres ${percent}%">
    <circle cx="42" cy="42" r="${radius}" fill="none" stroke="var(--line)" stroke-width="7"/>
    <circle cx="42" cy="42" r="${radius}" fill="none" stroke="url(#ringGold)" stroke-width="7" stroke-linecap="round"
      stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 42 42)"/>
    <defs><linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--brand)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>
    <text x="42" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="var(--ink)" font-family="Inter, sans-serif">${percent}%</text>
    <text x="42" y="54" text-anchor="middle" font-size="7" font-weight="700" letter-spacing="1" fill="var(--muted)" font-family="Inter, sans-serif">SELESAI</text>
  </svg>`;
}
