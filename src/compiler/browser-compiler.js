/**
 * NTH Forge V2 — Browser-Compatible TypeScript, JSX/React Compiler & Module Bundler
 * Zero external dependencies. Runs offline in Desktop browsers and iPad Safari.
 * Includes a lightweight local React-compatible runtime for genuine execution.
 */

/**
 * Strip TypeScript type annotations cleanly while preserving runtime JS semantics.
 */
export function transpileTypeScript(source) {
  let code = String(source || '');
  // Remove interface / type declarations (balanced-brace scanner)
  {
    const ifaceRe = /^\s*(?:export\s+)?interface\s+[A-Za-z0-9_$]+(?:\s+extends\s+[^{]+)?\s*\{/gm;
    let out = '';
    let last = 0;
    let m;
    while ((m = ifaceRe.exec(code)) !== null) {
      out += code.slice(last, m.index);
      let depth = 1;
      let idx = m.index + m[0].length;
      while (idx < code.length && depth > 0) {
        if (code[idx] === '{') depth++;
        else if (code[idx] === '}') depth--;
        idx++;
      }
      last = idx;
      ifaceRe.lastIndex = idx;
    }
    code = out + code.slice(last);
  }
  code = code.replace(/^\s*(?:export\s+)?type\s+[A-Za-z0-9_$]+(?:\s*<[^>]+>)?\s*=\s*[^;\n]+;?/gm, '');
  // Strip destructured param type annotations: `({ a, b }: PropsType)` -> `({ a, b })`
  code = code.replace(/(\{[^}]+\})\s*:\s*[A-Z][A-Za-z0-9_$]*(?:<[^>]+>)?/g, '$1');
  // Strip typed identifiers: `(x: string, y: number)` or `const x: string =`
  code = code.replace(/([a-zA-Z0-9_$]+)\s*:\s*(?:string|number|boolean|any|unknown|void|never|object|HTMLElement|React\.[A-Za-z0-9_<>]+|[A-Z][A-Za-z0-9_$]*(?:<[^>]+>)?(?:\[\])?)(?:\s*\|\s*(?:null|undefined|string|number|boolean|[A-Z][A-Za-z0-9_$]*))*/g, (m, ident, offset, str) => {
    const before = str.slice(Math.max(0, offset - 20), offset);
    if (/\b(?:const|let|var)\s+$/.test(before) || /[(,]\s*$/.test(before)) {
      return ident;
    }
    return m;
  });
  // Remove return type annotations before `{` or `=>`: `): ReturnType {` -> `) {`
  code = code.replace(/\)\s*:\s*[A-Za-z0-9_$<>\[\]|&\s.]+(?=\s*(?:\{|=>))/g, ')');
  // Remove `as Type` assertions
  code = code.replace(/\s+as\s+(?:const|[A-Za-z0-9_$<>\[\]|.]+)/g, '');
  return code;
}

/**
 * Deterministic JSX -> React.createElement transpiler.
 */
export function transpileJSX(source) {
  const code = String(source || '');
  let out = '';
  let i = 0;
  const len = code.length;

  function skipString(quote) {
    let s = quote;
    i++;
    while (i < len) {
      const ch = code[i];
      s += ch;
      if (ch === '\\' && i + 1 < len) {
        s += code[++i];
      } else if (ch === quote) {
        i++;
        break;
      }
      i++;
    }
    return s;
  }

  function skipComment(block) {
    let s = block ? '/*' : '//';
    i += 2;
    while (i < len) {
      if (block && code[i] === '*' && code[i + 1] === '/') {
        s += '*/';
        i += 2;
        break;
      }
      if (!block && code[i] === '\n') {
        s += '\n';
        i++;
        break;
      }
      s += code[i++];
    }
    return s;
  }

  function looksLikeJSXStart(pos) {
    // Check previous non-whitespace char to distinguish `<` comparison from JSX `<Tag>`
    let p = out.length - 1;
    while (p >= 0 && /\s/.test(out[p])) p--;
    const prev = p >= 0 ? out[p] : '';
    const prevAllowsJSX = !prev || '(=,:;!?&|{[return'.includes(prev) || /\b(return|=>)\s*$/.test(out.slice(-12));
    if (!prevAllowsJSX) return false;
    const rest = code.slice(pos);
    return /^<>/.test(rest) || /^<[A-Za-z][A-Za-z0-9_.]*(?:\s|\/?>)/.test(rest);
  }

  function readBalancedExpr() {
    let depth = 1;
    let expr = '';
    while (i < len && depth > 0) {
      const ch = code[i];
      if (ch === '"' || ch === "'" || ch === '`') {
        expr += skipString(ch);
        continue;
      }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) { i++; break; }
      } else if (ch === '<' && looksLikeJSXInExpr(expr)) {
        expr += parseJSXElement();
        continue;
      }
      expr += ch;
      i++;
    }
    return expr;
  }

  function looksLikeJSXInExpr(exprSoFar) {
    const trimmed = exprSoFar.trimEnd();
    const last = trimmed[trimmed.length - 1];
    if (!last || '(=,:;!?&|{['.includes(last) || /=>$/.test(trimmed)) {
      return /^<>|^<[A-Za-z][A-Za-z0-9_.]*(?:\s|\/?>)/.test(code.slice(i));
    }
    return false;
  }

  function parseJSXElement() {
    i++; // consume '<'
    let isFragment = false;
    let tag = '';
    if (code[i] === '>') {
      isFragment = true;
      tag = 'React.Fragment';
      i++;
    } else {
      while (i < len && /[A-Za-z0-9_.]/.test(code[i])) tag += code[i++];
    }

    const props = [];
    if (!isFragment) {
      while (i < len) {
        while (i < len && /\s/.test(code[i])) i++;
        if (code[i] === '/' && code[i + 1] === '>') {
          i += 2;
          const propsStr = props.length ? `{ ${props.join(', ')} }` : 'null';
          const tagExpr = /^[A-Z]/.test(tag) || tag.includes('.') ? tag : JSON.stringify(tag);
          return `React.createElement(${tagExpr}, ${propsStr})`;
        }
        if (code[i] === '>') { i++; break; }
        if (code[i] === '{' && code.slice(i, i + 4) === '{...') {
          i += 4;
          const spread = readBalancedExpr();
          props.push(`...${spread}`);
          continue;
        }
        let attr = '';
        while (i < len && /[A-Za-z0-9_-]/.test(code[i])) attr += code[i++];
        if (!attr) { i++; continue; }
        while (i < len && /\s/.test(code[i])) i++;
        if (code[i] === '=') {
          i++;
          while (i < len && /\s/.test(code[i])) i++;
          if (code[i] === '"' || code[i] === "'") {
            const val = skipString(code[i]);
            props.push(`${JSON.stringify(attr)}: ${val}`);
          } else if (code[i] === '{') {
            i++;
            const val = readBalancedExpr();
            props.push(`${JSON.stringify(attr)}: (${val})`);
          }
        } else {
          props.push(`${JSON.stringify(attr)}: true`);
        }
      }
    }

    // Parse children until </tag> or </>
    const children = [];
    let textBuf = '';
    const flushText = () => {
      const cleaned = textBuf.replace(/\s+/g, ' ');
      if (cleaned.trim()) children.push(JSON.stringify(cleaned));
      textBuf = '';
    };

    while (i < len) {
      if (isFragment && code.slice(i, i + 3) === '</>') {
        flushText();
        i += 3;
        break;
      }
      if (!isFragment && code.slice(i, i + 2) === '</') {
        flushText();
        i += 2;
        while (i < len && code[i] !== '>') i++;
        i++; // '>'
        break;
      }
      if (code[i] === '{') {
        flushText();
        i++;
        const expr = readBalancedExpr().trim();
        if (expr && !expr.startsWith('/*')) children.push(`(${expr})`);
        continue;
      }
      if (code[i] === '<' && /^<>|^<[A-Za-z]/.test(code.slice(i))) {
        flushText();
        children.push(parseJSXElement());
        continue;
      }
      textBuf += code[i++];
    }

    const propsStr = props.length ? `{ ${props.join(', ')} }` : 'null';
    const tagExpr = isFragment || /^[A-Z]/.test(tag) || tag.includes('.') ? tag : JSON.stringify(tag);
    const args = [tagExpr, propsStr, ...children].join(', ');
    return `React.createElement(${args})`;
  }

  while (i < len) {
    const ch = code[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      out += skipString(ch);
      continue;
    }
    if (ch === '/' && code[i + 1] === '/') {
      out += skipComment(false);
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      out += skipComment(true);
      continue;
    }
    if (ch === '<' && looksLikeJSXStart(i)) {
      out += parseJSXElement();
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

export function compileReactTSX(source) {
  const withoutTypes = transpileTypeScript(source);
  return transpileJSX(withoutTypes);
}

/**
 * Lightweight zero-dependency React-compatible runtime bundled locally
 * for offline execution in desktop browsers and iPad Safari.
 */
export const LOCAL_REACT_RUNTIME = `
const React = (() => {
  const Fragment = Symbol('Fragment');
  let currentStates = [];
  let hookIdx = 0;
  let rootRenderFn = null;
  let rootContainer = null;

  function createElement(type, props, ...children) {
    const flat = [];
    for (const c of children.flat(Infinity)) {
      if (c !== null && c !== undefined && c !== false && c !== true) {
        flat.push(typeof c === 'object' ? c : { type: '#text', props: { nodeValue: String(c) }, children: [] });
      }
    }
    return { type, props: props || {}, children: flat };
  }

  function useState(initial) {
    const idx = hookIdx++;
    if (currentStates[idx] === undefined) {
      currentStates[idx] = typeof initial === 'function' ? initial() : initial;
    }
    const setState = (val) => {
      currentStates[idx] = typeof val === 'function' ? val(currentStates[idx]) : val;
      rerender();
    };
    return [currentStates[idx], setState];
  }

  function useRef(initial) {
    const idx = hookIdx++;
    if (currentStates[idx] === undefined) currentStates[idx] = { current: initial };
    return currentStates[idx];
  }

  function useMemo(fn) { return fn(); }
  function useCallback(fn) { return fn; }
  function useEffect(fn) { try { queueMicrotask(fn); } catch { setTimeout(fn, 0); } }

  function renderVNode(vnode) {
    if (!vnode) return document.createTextNode('');
    if (vnode.type === '#text') return document.createTextNode(vnode.props.nodeValue);
    if (vnode.type === Fragment) {
      const frag = document.createDocumentFragment();
      for (const ch of vnode.children) frag.appendChild(renderVNode(ch));
      return frag;
    }
    if (typeof vnode.type === 'function') {
      return renderVNode(vnode.type({ ...vnode.props, children: vnode.children }));
    }
    const el = document.createElement(vnode.type);
    for (const [k, v] of Object.entries(vnode.props || {})) {
      if (k === 'children' || k === 'key') continue;
      if (k === 'className') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') {
        el.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v !== false && v !== null && v !== undefined) {
        el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const ch of vnode.children) el.appendChild(renderVNode(ch));
    return el;
  }

  function rerender() {
    if (!rootRenderFn || !rootContainer) return;
    hookIdx = 0;
    const tree = rootRenderFn();
    rootContainer.innerHTML = '';
    rootContainer.appendChild(renderVNode(tree));
  }

  function createRoot(container) {
    return {
      render(vnode) {
        rootContainer = container;
        rootRenderFn = () => vnode;
        rerender();
      }
    };
  }

  return { Fragment, createElement, useState, useRef, useMemo, useCallback, useEffect, createRoot };
})();
`;

/**
 * Bundle ES modules in a virtual file system into a single browser-runnable script.
 */
export function bundleVirtualProject(filesMap, entryPath = 'js/app.js') {
  const visited = new Set();
  const ordered = [];

  function resolveImport(fromFile, spec) {
    const clean = spec.replace(/^\.\//, '');
    const fromDir = fromFile.includes('/') ? fromFile.slice(0, fromFile.lastIndexOf('/')) : '';
    const joined = spec.startsWith('./') && fromDir ? `${fromDir}/${clean}` : clean;
    const parts = joined.split('/');
    const norm = [];
    for (const p of parts) {
      if (p === '..') norm.pop();
      else if (p !== '.' && p !== '') norm.push(p);
    }
    const candidate = norm.join('/');
    if (filesMap[candidate] !== undefined) return candidate;
    for (const ext of ['.js', '.ts', '.jsx', '.tsx']) {
      if (filesMap[candidate + ext] !== undefined) return candidate + ext;
    }
    return null;
  }

  function visit(path) {
    if (visited.has(path) || filesMap[path] === undefined) return;
    visited.add(path);
    const src = filesMap[path];
    const importRe = /import\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"]\s*;?/g;
    let m;
    while ((m = importRe.exec(src)) !== null) {
      if (m[1] === 'react' || m[1] === 'react-dom/client') continue;
      const target = resolveImport(path, m[1]);
      if (target) visit(target);
    }
    ordered.push({ path, src });
  }

  visit(entryPath);

  const chunks = [];
  const isReact = entryPath.endsWith('.tsx') || entryPath.endsWith('.jsx') || ordered.some(o => o.path.endsWith('.tsx') || o.path.endsWith('.jsx'));
  if (isReact) chunks.push(LOCAL_REACT_RUNTIME);

  for (const mod of ordered) {
    let body = mod.src;
    if (mod.path.endsWith('.ts') || mod.path.endsWith('.tsx') || mod.path.endsWith('.jsx')) {
      body = compileReactTSX(body);
    }
    body = body
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
      .replace(/^\s*import\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
      .replace(/^\s*export\s+default\s+/gm, '')
      .replace(/^\s*export\s+(?=(?:function|const|let|var|class|async)\b)/gm, '');
    chunks.push(`// --- ${mod.path} ---\n${body}`);
  }

  return chunks.join('\n\n');
}
