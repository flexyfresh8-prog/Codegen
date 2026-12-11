/**
 * NTH Forge V2 — Real Sandboxed Execution Environment
 * Uses terminable Web Workers for isolated JS/TS execution and
 * sandboxed <iframe sandbox="allow-scripts"> (no allow-same-origin) for DOM/style/a11y inspection.
 */

export function validateSyntaxJS(code) {
  try {
    // Strip ESM import/export keywords for Function() syntax verification
    const clean = String(code || '')
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
      .replace(/^\s*import\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
      .replace(/^\s*export\s+default\s+/gm, '')
      .replace(/^\s*export\s+(?=(?:function|const|let|var|class|async)\b)/gm, '');
    // eslint-disable-next-line no-new-func
    new Function(clean);
    return { valid: true, error: null };
  } catch (err) {
    return { valid: false, error: err.message, line: err.lineNumber || null };
  }
}

export function executeInWorker(code, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
      // Fallback for non-browser unit tests (Node.js)
      const syn = validateSyntaxJS(code);
      return resolve({
        ok: syn.valid,
        stdout: [],
        errors: syn.valid ? [] : [{ message: syn.error }],
        durationMs: Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start) * 100) / 100,
        mode: 'static-syntax'
      });
    }

    const workerSrc = `
      const logs = [];
      const origLog = console.log;
      const origErr = console.error;
      console.log = (...a) => logs.push({ level: 'log', text: a.map(String).join(' ') });
      console.warn = (...a) => logs.push({ level: 'warn', text: a.map(String).join(' ') });
      console.error = (...a) => logs.push({ level: 'error', text: a.map(String).join(' ') });
      self.onmessage = (e) => {
        try {
          const fn = new Function(e.data.code);
          const result = fn();
          self.postMessage({ ok: true, logs, result: result !== undefined ? String(result) : null, errors: [] });
        } catch (err) {
          self.postMessage({ ok: false, logs, errors: [{ message: err.message, stack: err.stack || '' }] });
        }
      };
    `;

    const blob = new Blob([workerSrc], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ok: false,
        stdout: [],
        errors: [{ message: `Execution timed out after ${timeoutMs}ms (worker terminated)` }],
        durationMs: timeoutMs,
        timedOut: true,
        mode: 'web-worker'
      });
    }, timeoutMs);

    worker.onmessage = (e) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - start;
      resolve({
        ok: e.data.ok,
        stdout: e.data.logs || [],
        result: e.data.result || null,
        errors: e.data.errors || [],
        durationMs: Math.round(elapsed * 100) / 100,
        mode: 'web-worker'
      });
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ok: false,
        stdout: [],
        errors: [{ message: err.message || 'Worker runtime error' }],
        durationMs: Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start) * 100) / 100,
        mode: 'web-worker'
      });
    };

    worker.postMessage({ code });
  });
}

/**
 * Injects a lightweight inspection bridge into generated HTML for sandboxed iframe
 * DOM, computed style, overflow, accessibility, and automated interaction verification.
 */
export function instrumentHtmlForSandbox(html, runId = 'nf_run') {
  const probe = `
<script>
(function(){
  const RUN_ID = ${JSON.stringify(runId)};
  const logs = [];
  const errors = [];
  const origLog = console.log;
  const origErr = console.error;
  console.log = function(){ logs.push({level:'log', text:[].slice.call(arguments).map(String).join(' ')}); origLog && origLog.apply(console, arguments); };
  console.error = function(){ logs.push({level:'error', text:[].slice.call(arguments).map(String).join(' ')}); origErr && origErr.apply(console, arguments); };
  window.addEventListener('error', function(e){
    errors.push({ message: e.message || 'Runtime Error', line: e.lineno || 0, stack: e.error && e.error.stack ? e.error.stack : '' });
  });

  function inspect() {
    const components = [].slice.call(document.querySelectorAll('[data-component]')).map(el => el.getAttribute('data-component'));
    const buttons = [].slice.call(document.querySelectorAll('button'));
    const unlabeledButtons = buttons.filter(b => !b.textContent.trim() && !b.getAttribute('aria-label')).length;
    const imgs = [].slice.call(document.querySelectorAll('img'));
    const missingAlt = imgs.filter(img => !img.hasAttribute('alt')).length;
    const overflowX = document.documentElement.scrollWidth > window.innerWidth + 2;
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const bodyColor = getComputedStyle(document.body).color;
    return {
      runId: RUN_ID,
      components,
      elementCount: document.body ? document.body.querySelectorAll('*').length : 0,
      buttonCount: buttons.length,
      a11y: { unlabeledButtons, missingAlt, hasMain: !!document.querySelector('main, [role="main"]') },
      layout: { overflowX, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth },
      styles: { bodyBg, bodyColor },
      logs,
      errors
    };
  }

  window.addEventListener('load', function(){
    setTimeout(function(){
      try { window.parent.postMessage({ type: 'nf_sandbox_report', report: inspect() }, '*'); } catch {}
    }, 80);
  });

  window.addEventListener('message', function(ev){
    if (!ev.data || ev.data.runId !== RUN_ID) return;
    if (ev.data.type === 'nf_click_first_btn') {
      const btn = document.querySelector('button');
      if (btn) btn.click();
      setTimeout(function(){
        try { window.parent.postMessage({ type: 'nf_sandbox_report', report: inspect() }, '*'); } catch {}
      }, 40);
    }
  });
})();
</script>`;

  if (html.includes('</body>')) {
    return html.replace('</body>', probe + '\n</body>');
  }
  return html + probe;
}
