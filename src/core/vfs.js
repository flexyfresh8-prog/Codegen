/**
 * NTH Forge V2 — Virtual File System, Snapshots, Diff & Pure-JS ZIP Packager
 * Supports nested directories, dependency tracking, snapshots, and offline ZIP export.
 */

// Precompute CRC32 table once
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    t[i] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

const textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
const textDecoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

export function encodeUtf8(str) {
  if (textEncoder) return textEncoder.encode(str);
  const arr = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c < 0x80) arr.push(c);
    else if (c < 0x800) arr.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
    else arr.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
  }
  return new Uint8Array(arr);
}

export function decodeUtf8(bytes) {
  if (textDecoder) return textDecoder.decode(bytes);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

/**
 * Pure-JS deterministic ZIP archive builder (Store method, deterministic timestamp).
 */
export function buildZip(filesMap) {
  const entries = Object.entries(filesMap).sort(([a], [b]) => a.localeCompare(b));
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const [rawPath, content] of entries) {
    const path = rawPath.replace(/^\/+/, '');
    const nameBytes = encodeUtf8(path);
    const dataBytes = content instanceof Uint8Array ? content : encodeUtf8(String(content));
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + name)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true);      // Store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true); // Deterministic DOS date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, dataBytes);

    // Central directory header (46 bytes + name)
    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const ch of centralParts) centralSize += ch.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) { out.set(p, pos); pos += p.length; }
  for (const p of centralParts) { out.set(p, pos); pos += p.length; }
  out.set(eocd, pos);
  return out;
}

export function normalizePath(p) {
  return String(p || '')
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}

export function inferLanguage(path) {
  const ext = path.split('.').pop().toLowerCase();
  const map = {
    html: 'html', htm: 'html', css: 'css', js: 'javascript', mjs: 'javascript',
    ts: 'typescript', jsx: 'jsx', tsx: 'tsx', json: 'json', svg: 'svg',
    md: 'markdown', txt: 'text'
  };
  return map[ext] || 'text';
}

export class VirtualFileSystem {
  constructor(initialFiles = {}) {
    this.files = new Map();
    this.snapshots = [];
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = 40;
    for (const [k, v] of Object.entries(initialFiles)) {
      this.createFile(k, v, { recordHistory: false });
    }
  }

  _recordUndo(label) {
    const state = {};
    for (const [p, entry] of this.files.entries()) {
      state[p] = entry.content;
    }
    this.undoStack.push({ label, state, timestamp: Date.now() });
    if (this.undoStack.length > this.maxHistory) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  _restoreState(state) {
    this.files.clear();
    for (const [p, content] of Object.entries(state)) {
      this.files.set(p, {
        path: p,
        content,
        language: inferLanguage(p),
        binary: content instanceof Uint8Array,
        size: content instanceof Uint8Array ? content.length : encodeUtf8(String(content)).length,
        updatedAt: Date.now()
      });
    }
  }

  createFile(rawPath, content = '', opts = {}) {
    const path = normalizePath(rawPath);
    if (!path) throw new Error('Invalid file path');
    if (opts.recordHistory !== false) this._recordUndo(`create ${path}`);
    const binary = content instanceof Uint8Array;
    this.files.set(path, {
      path,
      content: binary ? content : String(content),
      language: inferLanguage(path),
      binary,
      size: binary ? content.length : encodeUtf8(String(content)).length,
      updatedAt: Date.now()
    });
    return this.files.get(path);
  }

  readFile(rawPath) {
    const path = normalizePath(rawPath);
    const f = this.files.get(path);
    if (!f) throw new Error(`File not found: ${path}`);
    return f.content;
  }

  exists(rawPath) {
    return this.files.has(normalizePath(rawPath));
  }

  editFile(rawPath, updater, opts = {}) {
    const path = normalizePath(rawPath);
    const existing = this.files.get(path);
    if (!existing) throw new Error(`Cannot edit missing file: ${path}`);
    if (opts.recordHistory !== false) this._recordUndo(`edit ${path}`);
    const nextContent = typeof updater === 'function' ? updater(existing.content) : String(updater);
    return this.createFile(path, nextContent, { recordHistory: false });
  }

  deleteFile(rawPath, opts = {}) {
    const path = normalizePath(rawPath);
    if (!this.files.has(path)) throw new Error(`File not found: ${path}`);
    if (opts.recordHistory !== false) this._recordUndo(`delete ${path}`);
    this.files.delete(path);
    return true;
  }

  renameFile(oldRaw, newRaw) {
    const oldPath = normalizePath(oldRaw);
    const newPath = normalizePath(newRaw);
    const existing = this.files.get(oldPath);
    if (!existing) throw new Error(`File not found: ${oldPath}`);
    this._recordUndo(`rename ${oldPath} -> ${newPath}`);
    this.files.delete(oldPath);
    this.createFile(newPath, existing.content, { recordHistory: false });
    return newPath;
  }

  moveFile(srcRaw, dstRaw) {
    return this.renameFile(srcRaw, dstRaw);
  }

  copyFile(srcRaw, dstRaw) {
    const src = normalizePath(srcRaw);
    const dst = normalizePath(dstRaw);
    const existing = this.files.get(src);
    if (!existing) throw new Error(`File not found: ${src}`);
    this._recordUndo(`copy ${src} -> ${dst}`);
    return this.createFile(dst, existing.content, { recordHistory: false });
  }

  listFiles(dirPrefix = '') {
    const prefix = normalizePath(dirPrefix);
    const out = [];
    for (const entry of this.files.values()) {
      if (!prefix || entry.path === prefix || entry.path.startsWith(prefix + '/')) {
        out.push({
          path: entry.path,
          language: entry.language,
          size: entry.size,
          binary: entry.binary
        });
      }
    }
    return out.sort((a, b) => a.path.localeCompare(b.path));
  }

  searchCode(query, opts = {}) {
    const q = String(query || '');
    const regex = opts.regex ? new RegExp(q, opts.caseSensitive ? 'g' : 'gi') : null;
    const results = [];
    for (const entry of this.files.values()) {
      if (entry.binary) continue;
      const lines = entry.content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const hit = regex
          ? regex.test(line)
          : (opts.caseSensitive ? line.includes(q) : line.toLowerCase().includes(q.toLowerCase()));
        if (regex) regex.lastIndex = 0;
        if (hit) {
          results.push({ path: entry.path, line: i + 1, text: line.trim() });
        }
      }
    }
    return results;
  }

  inspectDependencies() {
    const graph = {};
    const importRe = /(?:import\s+[^'"]*from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]|src=["']([^"']+)["']|href=["']([^"']+\.css)["'])/g;
    for (const entry of this.files.values()) {
      if (entry.binary) continue;
      const deps = new Set();
      let m;
      while ((m = importRe.exec(entry.content)) !== null) {
        const ref = m[1] || m[2] || m[3] || m[4];
        if (ref && !ref.startsWith('http') && !ref.startsWith('data:')) {
          deps.add(ref);
        }
      }
      graph[entry.path] = Array.from(deps);
    }
    return graph;
  }

  createSnapshot(label = 'snapshot') {
    const state = {};
    for (const [p, entry] of this.files.entries()) {
      state[p] = entry.content;
    }
    const snap = {
      id: `snap_${this.snapshots.length + 1}_${Date.now()}`,
      label,
      timestamp: Date.now(),
      fileCount: this.files.size,
      state
    };
    this.snapshots.push(snap);
    return snap;
  }

  restoreSnapshot(snapshotId) {
    const snap = this.snapshots.find(s => s.id === snapshotId);
    if (!snap) throw new Error(`Snapshot not found: ${snapshotId}`);
    this._recordUndo(`restore ${snap.id}`);
    this._restoreState(snap.state);
    return snap;
  }

  undo(steps = 1) {
    let applied = 0;
    for (let i = 0; i < steps; i++) {
      if (this.undoStack.length === 0) break;
      const current = {};
      for (const [p, entry] of this.files.entries()) current[p] = entry.content;
      const prev = this.undoStack.pop();
      this.redoStack.push({ label: prev.label, state: current, timestamp: Date.now() });
      this._restoreState(prev.state);
      applied++;
    }
    return applied;
  }

  redo(steps = 1) {
    let applied = 0;
    for (let i = 0; i < steps; i++) {
      if (this.redoStack.length === 0) break;
      const current = {};
      for (const [p, entry] of this.files.entries()) current[p] = entry.content;
      const next = this.redoStack.pop();
      this.undoStack.push({ label: next.label, state: current, timestamp: Date.now() });
      this._restoreState(next.state);
      applied++;
    }
    return applied;
  }

  compareVersions(snapAId, snapBId = null) {
    const snapA = this.snapshots.find(s => s.id === snapAId);
    if (!snapA) throw new Error(`Snapshot not found: ${snapAId}`);
    const stateA = snapA.state;
    const stateB = snapBId
      ? (this.snapshots.find(s => s.id === snapBId)?.state || {})
      : Object.fromEntries(Array.from(this.files.entries()).map(([k, v]) => [k, v.content]));

    const allPaths = new Set([...Object.keys(stateA), ...Object.keys(stateB)]);
    const diffs = [];
    for (const p of Array.from(allPaths).sort()) {
      const a = stateA[p];
      const b = stateB[p];
      if (a === undefined) diffs.push({ path: p, status: 'added', linesAdded: String(b).split('\n').length });
      else if (b === undefined) diffs.push({ path: p, status: 'deleted', linesRemoved: String(a).split('\n').length });
      else if (a !== b) {
        const linesA = String(a).split('\n');
        const linesB = String(b).split('\n');
        diffs.push({
          path: p,
          status: 'modified',
          linesBefore: linesA.length,
          linesAfter: linesB.length
        });
      }
    }
    return diffs;
  }

  toPlainObject() {
    const out = {};
    for (const [p, entry] of this.files.entries()) {
      out[p] = entry.content;
    }
    return out;
  }

  exportZip() {
    return buildZip(this.toPlainObject());
  }
}
