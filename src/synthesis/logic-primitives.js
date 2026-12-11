/**
 * NTH Forge V2 — Compositional Programming & Logic Synthesis Engine
 * Represents application behavior as composable typed logic primitives and
 * synthesizes Vanilla JS or React/TSX modules without relying on rigid templates.
 */

export const LOGIC_PRIMITIVES = Object.freeze({
  stateStore: {
    name: 'stateStore',
    inputs: ['initialState', 'storageKey'],
    outputs: ['getState', 'setState', 'subscribe'],
    emitVanilla: (key = 'nf_app_state') => `
export function createStore(initial, storageKey = '${key}') {
  let state = initial;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) state = { ...initial, ...JSON.parse(saved) };
  } catch {}
  const listeners = new Set();
  return {
    get: () => state,
    set: (updater) => {
      state = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
      try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
      listeners.forEach(fn => fn(state));
    },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); }
  };
}`
  },
  collectionOps: {
    name: 'collectionOps',
    inputs: ['items', 'predicate', 'sortKey'],
    outputs: ['filterItems', 'sortItems', 'searchItems'],
    emitVanilla: () => `
export function filterItems(items, query, category = 'all') {
  const q = String(query || '').toLowerCase().trim();
  return items.filter(it => {
    const catOk = category === 'all' || !it.category || it.category === category;
    const textOk = !q || JSON.stringify(it).toLowerCase().includes(q);
    return catOk && textOk;
  });
}
export function sortItems(items, key = 'id', dir = 'asc') {
  return [...items].sort((a, b) => {
    const av = a[key], bv = b[key];
    if (av === bv) return 0;
    const cmp = av < bv ? -1 : 1;
    return dir === 'asc' ? cmp : -cmp;
  });
}`
  },
  arithmeticAggregate: {
    name: 'arithmeticAggregate',
    inputs: ['numbers'],
    outputs: ['sum', 'average', 'min', 'max'],
    emitVanilla: () => `
export function aggregateNumbers(items, field = 'amount') {
  const vals = items.map(it => Number(typeof it === 'number' ? it : it[field]) || 0);
  const sum = vals.reduce((a, b) => a + b, 0);
  const avg = vals.length ? sum / vals.length : 0;
  return {
    count: vals.length,
    sum: Math.round(sum * 100) / 100,
    average: Math.round(avg * 100) / 100,
    min: vals.length ? Math.min(...vals) : 0,
    max: vals.length ? Math.max(...vals) : 0
  };
}`
  },
  mathEval: {
    name: 'mathEval',
    inputs: ['expression'],
    outputs: ['result'],
    emitVanilla: () => `
export function evaluateArithmetic(exprStr) {
  const tokens = String(exprStr || '').match(/-?\\d+(?:\\.\\d+)?|[+\\-*/()]/g) || [];
  const output = [];
  const ops = [];
  const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
  for (const t of tokens) {
    if (/^-?\\d/.test(t)) output.push(parseFloat(t));
    else if (t === '(') ops.push(t);
    else if (t === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') output.push(ops.pop());
      ops.pop();
    } else if (prec[t]) {
      while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) output.push(ops.pop());
      ops.push(t);
    }
  }
  while (ops.length) output.push(ops.pop());
  const stack = [];
  for (const tok of output) {
    if (typeof tok === 'number') stack.push(tok);
    else {
      const b = stack.pop() || 0, a = stack.pop() || 0;
      if (tok === '/' && b === 0) return NaN;
      stack.push(tok === '+' ? a + b : tok === '-' ? a - b : tok === '*' ? a * b : a / b);
    }
  }
  return Math.round((stack[0] || 0) * 1e10) / 1e10;
}`
  },
  navigationRouter: {
    name: 'navigationRouter',
    inputs: ['pages'],
    outputs: ['navigate', 'getCurrentPage'],
    emitVanilla: () => `
export function createRouter(pages, onNavigate) {
  let current = pages[0]?.id || 'page-1';
  function go(pageId) {
    if (!pages.some(p => p.id === pageId)) return;
    current = pageId;
    onNavigate(current);
  }
  return { go, getCurrent: () => current };
}`
  },
  validationEngine: {
    name: 'validationEngine',
    inputs: ['rules', 'data'],
    outputs: ['valid', 'errors'],
    emitVanilla: () => `
export function validateRecord(data, rules) {
  const errors = {};
  for (const [field, rule] of Object.entries(rules || {})) {
    const val = data[field];
    if (rule.required && (val === undefined || val === null || String(val).trim() === '')) {
      errors[field] = field + ' is required';
    } else if (rule.minLength && String(val || '').length < rule.minLength) {
      errors[field] = field + ' must be at least ' + rule.minLength + ' chars';
    } else if (rule.type === 'number' && Number.isNaN(Number(val))) {
      errors[field] = field + ' must be a number';
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}`
  }
});

export function synthesizeLogicGraph(ir) {
  const activePrimitives = new Set(['stateStore']);
  const entities = ir.entities || [];

  if (entities.some(e => ['expenses', 'todo', 'notes', 'habits', 'kanban', 'table', 'search'].includes(e))) {
    activePrimitives.add('collectionOps');
    activePrimitives.add('validationEngine');
  }
  if (entities.some(e => ['expenses', 'stats', 'chart', 'tip', 'bmi'].includes(e))) {
    activePrimitives.add('arithmeticAggregate');
  }
  if (entities.some(e => ['calculator', 'converter'].includes(e))) {
    activePrimitives.add('mathEval');
  }
  if ((ir.constraints?.pageCount || 1) > 1 || entities.includes('sidebar') || entities.includes('navbar')) {
    activePrimitives.add('navigationRouter');
  }

  const graph = {
    seed: ir.seed,
    nodes: Array.from(activePrimitives).map(name => ({
      id: name,
      inputs: LOGIC_PRIMITIVES[name].inputs,
      outputs: LOGIC_PRIMITIVES[name].outputs
    })),
    edges: []
  };

  if (activePrimitives.has('collectionOps') && activePrimitives.has('arithmeticAggregate')) {
    graph.edges.push({ from: 'collectionOps.filterItems', to: 'arithmeticAggregate.aggregateNumbers' });
  }
  if (activePrimitives.has('validationEngine') && activePrimitives.has('stateStore')) {
    graph.edges.push({ from: 'validationEngine.validateRecord', to: 'stateStore.set' });
  }

  return graph;
}

export function emitLogicModule(graph, appKey = 'nf_app') {
  const chunks = [
    `// NTH Forge V2 Synthesized Logic Primitives (${graph.nodes.map(n => n.id).join(', ')})`
  ];
  for (const node of graph.nodes) {
    const prim = LOGIC_PRIMITIVES[node.id];
    if (prim) {
      chunks.push(prim.emitVanilla(appKey));
    }
  }
  return chunks.join('\n');
}
