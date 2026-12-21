const PREFIX = 'silapor.progress.v2';
const LAST_PREFIX = 'silapor.lastDoc.v2';

function key(courseId) { return `${PREFIX}.${courseId || 'default'}`; }
function lastKey(courseId) { return `${LAST_PREFIX}.${courseId || 'default'}`; }

function read(courseId) {
  try {
    const data = JSON.parse(localStorage.getItem(key(courseId)) || '{}');
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

function write(courseId, data) {
  try {
    localStorage.setItem(key(courseId), JSON.stringify(data));
  } catch {
    /* storage bisa diblokir */
  }
}

export function getProgress(courseId) {
  return read(courseId);
}

export function isDone(courseId, docId) {
  return Boolean(read(courseId)[docId]?.done);
}

export function setDone(courseId, docId, done) {
  const data = read(courseId);
  if (done) data[docId] = { done: true, updatedAt: new Date().toISOString() };
  else delete data[docId];
  write(courseId, data);
  return done;
}

export function toggleDone(courseId, docId) {
  return setDone(courseId, docId, !isDone(courseId, docId));
}

export function completedCount(courseId, docIds) {
  const data = read(courseId);
  return docIds.filter((id) => data[id]?.done).length;
}

export function resetProgress(courseId) {
  write(courseId, {});
}

export function setLastDoc(courseId, docId) {
  try {
    localStorage.setItem(lastKey(courseId), docId);
  } catch {
    /* noop */
  }
}

export function getLastDoc(courseId) {
  try {
    return localStorage.getItem(lastKey(courseId)) || '';
  } catch {
    return '';
  }
}
