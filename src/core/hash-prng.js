/**
 * NTH Forge V2 — Deterministic Utilities, Hashing, PRNG & Morphology
 * Zero external dependencies. 100% offline deterministic execution.
 */

export function fnv1a(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[n];
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const IRREGULAR_LEMMAS = Object.freeze({
  mice: 'mouse', children: 'child', men: 'man', women: 'woman',
  people: 'person', data: 'data', indices: 'index', matrices: 'matrix',
  vertices: 'vertex', axes: 'axis', analyses: 'analysis',
  running: 'run', sitting: 'sit', making: 'make', creating: 'create',
  building: 'build', adding: 'add', removing: 'remove', deleting: 'delete',
  updating: 'update', changing: 'change', fixing: 'fix', repairing: 'repair',
  styling: 'style', animating: 'animate', animated: 'animate',
  built: 'build', made: 'make', wrote: 'write', written: 'write',
  broken: 'break', fixed: 'fix', narrower: 'narrow', wider: 'wide',
  larger: 'large', smaller: 'small', darker: 'dark', lighter: 'light',
  faster: 'fast', slower: 'slow', simpler: 'simple', cleaner: 'clean',
  buttons: 'button', charts: 'chart', tables: 'table', cards: 'card',
  pages: 'page', tabs: 'tab', modals: 'modal', forms: 'form',
  inputs: 'input', sliders: 'slider', switches: 'switch', icons: 'icon',
  navbars: 'navbar', sidebars: 'sidebar', dashboards: 'dashboard',
  galleries: 'gallery', carousels: 'carousel', calendars: 'calendar',
  timers: 'timer', calculators: 'calculator', trackers: 'tracker',
  notifications: 'notification', animations: 'animation',
  gradients: 'gradient', particles: 'particle', shaders: 'shader',
  layouts: 'layout', editors: 'editor', players: 'player',
  explorers: 'explorer', palettes: 'palette', skeletons: 'skeleton',
  loaders: 'loader', spinners: 'spinner', badges: 'badge',
  menus: 'menu', tooltips: 'tooltip', dropdowns: 'dropdown',
  dialogs: 'dialog', steps: 'step', features: 'feature',
  prices: 'price', profiles: 'profile', expenses: 'expense',
  habits: 'habit', notes: 'note', tasks: 'task', todos: 'todo'
});

export function lemmatize(word) {
  const w = word.toLowerCase().trim();
  if (!w) return '';
  if (IRREGULAR_LEMMAS[w]) return IRREGULAR_LEMMAS[w];
  if (w.length <= 3) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('sses') || w.endsWith('ches') || w.endsWith('shes') || w.endsWith('xes')) {
    return w.slice(0, -2);
  }
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is') && w.length > 3) {
    return w.slice(0, -1);
  }
  if (w.endsWith('ing') && w.length > 5) {
    const stem = w.slice(0, -3);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      return stem.slice(0, -1);
    }
    return stem;
  }
  if (w.endsWith('ed') && w.length > 4) {
    const stem = w.slice(0, -2);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      return stem.slice(0, -1);
    }
    return stem;
  }
  if (w.endsWith('er') && w.length > 4 && !['user', 'timer', 'player', 'slider', 'loader', 'header', 'footer', 'sidebar', 'navbar', 'tracker', 'converter', 'explorer', 'editor', 'picker', 'filter', 'render', 'shader', 'border', 'hover', 'layer', 'drawer', 'popover', 'banner', 'counter'].includes(w)) {
    return w.slice(0, -2);
  }
  return w;
}

export function stem(word) {
  let w = lemmatize(word);
  const suffixes = ['ation', 'ition', 'ment', 'ness', 'able', 'ible', 'ity', 'ous', 'ive', 'ful', 'less', 'ly'];
  for (const s of suffixes) {
    if (w.endsWith(s) && w.length - s.length >= 3) {
      w = w.slice(0, -s.length);
      break;
    }
  }
  return w;
}

export function tokenize(text) {
  const tokens = [];
  const re = /"([^"]*)"|'([^']*)'|([a-zA-Z0-9_#-]+(?:\.[a-zA-Z0-9_]+)?)|([.,!?;:+*/=()[\]{}])/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[1] !== undefined || m[2] !== undefined) {
      const val = m[1] !== undefined ? m[1] : m[2];
      tokens.push({
        raw: m[0],
        text: val,
        lower: val.toLowerCase(),
        lemma: val.toLowerCase(),
        stem: val.toLowerCase(),
        type: 'QUOTED',
        index: m.index
      });
    } else if (m[3] !== undefined) {
      const raw = m[3];
      const lower = raw.toLowerCase();
      const isNum = /^-?\d+(?:\.\d+)?$/.test(raw);
      const isHex = /^#[0-9a-f]{3,8}$/i.test(raw);
      tokens.push({
        raw,
        text: raw,
        lower,
        lemma: isNum || isHex ? lower : lemmatize(lower),
        stem: isNum || isHex ? lower : stem(lower),
        type: isNum ? 'NUMBER' : isHex ? 'HEX' : 'WORD',
        index: m.index
      });
    } else if (m[4] !== undefined) {
      tokens.push({
        raw: m[4],
        text: m[4],
        lower: m[4],
        lemma: m[4],
        stem: m[4],
        type: 'PUNCT',
        index: m.index
      });
    }
  }
  return tokens;
}
