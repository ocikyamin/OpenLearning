const COURSES_INDEX = window.SILAPOR_COURSES || { courses: [] };
export const COURSE_LIST = Array.isArray(COURSES_INDEX.courses) ? COURSES_INDEX.courses : [];

const state = {
  courseId: '',
  course: null,
  docs: [],
  groups: [],
  contents: {},
  docsById: new Map(),
  docsByFile: new Map(),
  routesByLength: [],
};

const cache = new Map();

export function getCourses() {
  return COURSE_LIST;
}

export function getCourseById(id) {
  return COURSE_LIST.find((course) => course.id === id || course.slug === id) || null;
}

export function getDefaultCourseId() {
  return COURSE_LIST[0]?.id || '';
}

export function getActiveCourse() {
  return state.course;
}

export function getActiveCourseId() {
  return state.courseId;
}

export function getDocs() {
  return state.docs;
}

export function getGroups() {
  return state.groups;
}

export function getModuleDocs() {
  return state.docs.filter((doc) => doc.group === 'modul');
}

export function getModuleIds() {
  return getModuleDocs().map((doc) => doc.id);
}

export function getDocById(id) {
  return state.docsById.get(id) || null;
}

export function getDocsByGroup(groupId) {
  return state.docs.filter((doc) => doc.group === groupId).sort((a, b) => a.order - b.order);
}

export function getGroup(groupId) {
  return state.groups.find((group) => group.id === groupId) || null;
}

export function getDocByFile(file) {
  return state.docsByFile.get(file) || null;
}

export function isCourseLoaded(id) {
  return Boolean(window.SILAPOR_COURSE_DATA?.[id]);
}

export async function loadCourse(id) {
  const courseId = getCourseById(id)?.id || id;
  if (!courseId) throw new Error('Mata kuliah tidak ditemukan.');
  if (isCourseLoaded(courseId)) {
    activateCourse(courseId);
    return state.course;
  }

  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `platform/data/courses/${encodeURIComponent(courseId)}.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Gagal memuat data mata kuliah "${courseId}".`));
    document.head.appendChild(script);
  });

  if (!isCourseLoaded(courseId)) {
    throw new Error(`Data mata kuliah "${courseId}" tidak tersedia.`);
  }
  activateCourse(courseId);
  return state.course;
}

function activateCourse(courseId) {
  const payload = window.SILAPOR_COURSE_DATA?.[courseId];
  if (!payload) return;
  if (state.courseId === courseId) return;

  state.courseId = courseId;
  state.course = payload.course || getCourseById(courseId);
  state.docs = Array.isArray(payload.course?.docs) ? payload.course.docs : [];
  state.groups = Array.isArray(payload.course?.groups) ? payload.course.groups : [];
  state.contents = payload.contents || {};
  state.docsById = new Map(state.docs.map((doc) => [doc.id, doc]));
  state.docsByFile = new Map(state.docs.map((doc) => [doc.file, doc]));
  state.routesByLength = [...state.docs].sort((a, b) => b.route.length - a.route.length);
  cache.clear();
}

function decodePath(raw) {
  try { return decodeURIComponent(raw); } catch { return raw; }
}

export function parseHash(hash) {
  const raw = (hash || '#/').replace(/^#/, '');
  const clean = raw.startsWith('/') ? raw : `/${raw}`;
  const path = decodePath(clean.split('?')[0]).replace(/\/+/g, '/');
  const parts = path.split('/').filter(Boolean);

  if (parts.length === 0) return { kind: 'portal' };

  if (parts[0] === 'mk') {
    const courseId = parts[1] || '';
    const rest = `/${parts.slice(2).join('/')}`.replace(/\/$/, '') || '/';
    if (!courseId) return { kind: 'portal' };
    return { kind: 'course', courseId, path: rest };
  }

  // backward compat: old routes map to default course
  const defaultId = getDefaultCourseId();
  if (defaultId) return { kind: 'course', courseId: defaultId, path, legacy: true };
  return { kind: 'portal' };
}

export function resolveRoute(hashPath) {
  const raw = (hashPath || '/').split('?')[0];
  const clean = decodePath(raw.startsWith('/') ? raw : `/${raw}`);
  for (const doc of state.routesByLength) {
    if (clean === doc.route) return { doc, section: '' };
    if (clean.startsWith(`${doc.route}/`)) {
      return { doc, section: clean.slice(doc.route.length + 1) };
    }
  }
  return { doc: null, section: '' };
}

export function courseRoute(courseId, docRoute = '/') {
  const c = getCourseById(courseId)?.id || courseId;
  const suffix = !docRoute || docRoute === '/' ? '' : docRoute.startsWith('/') ? docRoute : `/${docRoute}`;
  return `#/mk/${encodeURIComponent(c)}${suffix}`;
}

export function courseDocRoute(courseId, doc, section = '') {
  const base = courseRoute(courseId, doc?.route || '/');
  if (!section) return base;
  return `${base}/${section}`.replace(/\/+/g, '/').replace('#/mk/', '#/mk/'); // keep hash
}

export function getRootUrl() {
  return new URL('./', document.baseURI);
}

export function getDocBaseUrl(doc) {
  const root = getRootUrl();
  const docUrl = new URL(doc.file, root);
  return new URL('.', docUrl);
}

export function filePathFromUrl(url, root = getRootUrl()) {
  let cleanPath;
  let rootPath;
  try {
    cleanPath = decodeURIComponent(url.pathname);
    rootPath = decodeURIComponent(root.pathname);
  } catch {
    cleanPath = url.pathname;
    rootPath = root.pathname;
  }
  if (cleanPath.startsWith(rootPath)) return cleanPath.slice(rootPath.length);
  return cleanPath.replace(/^\/+/, '');
}

export async function loadDoc(doc) {
  if (cache.has(doc.file)) return cache.get(doc.file);

  if (location.protocol !== 'file:') {
    try {
      const response = await fetch(encodeURI(doc.file), { cache: 'no-cache' });
      if (response.ok) {
        const text = await response.text();
        const result = { text, source: 'live' };
        cache.set(doc.file, result);
        return result;
      }
    } catch {
      /* fallback ke snapshot */
    }
  }

  const snapshot = state.contents?.[doc.file];
  if (typeof snapshot === 'string') {
    const result = { text: snapshot, source: 'snapshot' };
    cache.set(doc.file, result);
    return result;
  }

  throw new Error(`Konten untuk "${doc.title}" tidak tersedia.`);
}

export function clearDocCache() {
  cache.clear();
}

export function getDocHref(courseId, doc, section = '') {
  const cid = courseId || state.courseId || getDefaultCourseId();
  const base = courseRoute(cid, doc?.route || '/');
  return section ? `${base}/${section}` : base;
}
