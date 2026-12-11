/**
 * NTH Forge V2 — Symbolic Reasoning & Autonomous Workflow Engine
 * Executes: Understand -> Clarify -> Plan -> Select -> Generate -> Execute -> Observe -> Validate -> Repair -> Retest -> Deliver
 */

import { escapeHtml } from '../core/hash-prng.js';
import { VirtualFileSystem } from '../core/vfs.js';
import { registry } from '../registry/component-registry.js';
import { bundleVirtualProject } from '../compiler/browser-compiler.js';
import { toolRegistry } from '../tools/tool-registry.js';
import { ProjectMemory } from '../memory/project-memory.js';

export function buildCombinedHtml(vfs) {
  let html = vfs.exists('index.html') ? vfs.readFile('index.html') : '<!doctype html><html><body></body></html>';
  if (vfs.exists('css/theme.css')) {
    const css = vfs.readFile('css/theme.css');
    html = html.replace(/<link[^>]*href=["']css\/theme\.css["'][^>]*>/i, `<style>\n${css}\n</style>`);
  }
  if (vfs.exists('src/App.tsx')) {
    const bundled = bundleVirtualProject(vfs.toPlainObject(), 'src/App.tsx');
    html = html.replace(/<script[^>]*src=["']js\/app\.js["'][^>]*><\/script>/i, `<script>\n${bundled}\n</script>`);
  } else if (vfs.exists('js/app.js')) {
    const bundled = bundleVirtualProject(vfs.toPlainObject(), 'js/app.js');
    html = html.replace(/<script[^>]*src=["']js\/app\.js["'][^>]*><\/script>/i, `<script>\n${bundled}\n</script>`);
  }
  return html;
}

function generateShellHtml(ir, components, tokens) {
  const title = escapeHtml(ir.appName || `${tokens.primaryStyle[0].toUpperCase() + tokens.primaryStyle.slice(1)} Workspace`);
  const pageCount = ir.constraints?.pageCount || 1;
  const hasSidebar = ir.entities.includes('sidebar') || ir.layout === 'dashboard' || pageCount > 1;
  const hasAuth = ir.entities.includes('auth') && !ir.negatedEntities.includes('auth');

  const pages = [];
  for (let i = 0; i < pageCount; i++) {
    const pName = i === 0 ? 'Overview' : i === 1 ? 'Analytics' : i === 2 ? 'Workspace' : `Page ${i + 1}`;
    pages.push({ id: `page-${i + 1}`, title: pName });
  }

  const navItemsHtml = pages.map((p, idx) =>
    `<button type="button" class="nf-nav-item ${idx === 0 ? 'active' : ''}" data-page="${p.id}">${escapeHtml(p.title)}</button>`
  ).join('\n        ');

  const pagesHtml = pages.map((p, idx) => `
      <section id="${p.id}" class="nf-page" style="display:${idx === 0 ? 'block' : 'none'}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px">
          <div>
            <h1 style="font-size:22px;margin:0">${title} — ${escapeHtml(p.title)}</h1>
            <p style="margin:2px 0 0;font-size:13px;color:var(--nf-text-muted)">Deterministic build · ${tokens.theme} · ${tokens.primaryStyle}${hasAuth ? '' : ' · no auth'}</p>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="nf-btn" id="nfPrimaryAction_${p.id}">Primary Action</button>
          </div>
        </div>
        <div class="nf-grid" id="mount_${p.id}"></div>
      </section>`).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="css/theme.css" />
</head>
<body>
  <div class="nf-shell">
    ${hasSidebar ? `
    <aside class="nf-sidebar" aria-label="Sidebar Navigation">
      <div style="font-weight:700;font-size:16px;padding:8px 12px 14px;display:flex;align-items:center;justify-content:space-between">
        <span>${title}</span>
        <span class="nf-badge">v2</span>
      </div>
      <nav style="display:flex;flex-direction:column;gap:4px">
        ${navItemsHtml}
      </nav>
    </aside>` : ''}
    <main class="nf-main">
      <div class="nf-content">
        ${pagesHtml}
      </div>
    </main>
  </div>
  <script type="module" src="js/app.js"></script>
</body>
</html>`;
}

function generateAppEntryJS(ir, components) {
  const pageCount = ir.constraints?.pageCount || 1;
  const imports = [
    `import { createRouter } from './logic.js';`
  ];
  const mounts = [];

  components.forEach((comp, idx) => {
    const fnName = `mount_${comp.id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
    const relPath = `./components/${comp.id}.js`;
    imports.push(`import { ${fnName} } from '${relPath}';`);
    const targetPage = (idx % pageCount) + 1;
    mounts.push(`
  {
    const host = document.getElementById('mount_page-${targetPage}');
    if (host) {
      const slot = document.createElement('div');
      host.appendChild(slot);
      ${fnName}(slot);
    }
  }`);
  });

  // Ensure every page has at least one mounted widget if pageCount > components.length
  for (let p = 1; p <= pageCount; p++) {
    if (components.length > 0 && p > components.length) {
      const comp = components[(p - 1) % components.length];
      const fnName = `mount_${comp.id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
      mounts.push(`
  {
    const host = document.getElementById('mount_page-${p}');
    if (host && host.children.length === 0) {
      const slot = document.createElement('div');
      host.appendChild(slot);
      ${fnName}(slot);
    }
  }`);
    }
  }

  return `${imports.join('\n')}

function boot() {
  const pages = Array.from(document.querySelectorAll('.nf-page')).map(el => ({ id: el.id }));
  if (typeof createRouter === 'function' && pages.length > 1) {
    const router = createRouter(pages, (activeId) => {
      document.querySelectorAll('.nf-page').forEach(el => {
        el.style.display = el.id === activeId ? 'block' : 'none';
      });
      document.querySelectorAll('.nf-nav-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === activeId);
      });
    });
    document.querySelectorAll('.nf-nav-item').forEach(btn => {
      btn.addEventListener('click', () => router.go(btn.dataset.page));
    });
  }
${mounts.join('\n')}
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
`;
}

function generateReactEntryTSX(ir, components) {
  const imports = [`import React, { useState } from 'react';`];
  const tags = [];
  for (const comp of components) {
    const compName = comp.id
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean)
      .map(w => w[0].toUpperCase() + w.slice(1))
      .join('') + 'Component';
    imports.push(`import ${compName} from './components/${comp.id}';`);
    tags.push(`<${compName} />`);
  }

  return `${imports.join('\n')}

export function App() {
  const [activePage, setActivePage] = useState(0);
  const pageCount = ${ir.constraints?.pageCount || 1};
  return (
    <div className="nf-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>${escapeHtml(ir.appName || 'NTH Forge React App')}</h1>
        {pageCount > 1 && (
          <div style={{ display: 'flex', gap: 8 }}>
            {Array.from({ length: pageCount }, (_, i) => (
              <button key={i} className="nf-btn nf-btn-secondary" onClick={() => setActivePage(i)}>
                Page {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="nf-grid">
        ${tags.join('\n        ')}
      </div>
    </div>
  );
}

const rootEl = document.querySelector('.nf-content') || document.body;
React.createRoot(rootEl).render(<App />);
`;
}

export class AutonomousEngine {
  constructor() {
    this.vfs = new VirtualFileSystem();
    this.memory = new ProjectMemory();
    this.lastPlan = null;
    this.lastTokens = null;
    this.lastReport = null;
  }

  async run(prompt, opts = {}) {
    const tStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const timeline = [];
    const ctx = {
      vfs: this.vfs,
      projectContext: this.memory.getContext(),
      prevTokens: this.lastTokens,
      generateShellHtml,
      buildCombinedHtml
    };

    const step = async (toolName, input) => {
      const res = await toolRegistry.invoke(toolName, input, ctx);
      timeline.push({ tool: toolName, ok: res.ok, durationMs: res.durationMs, summary: res.error || res.status });
      return res;
    };

    // 1. UNDERSTAND
    const parseRes = await step('parse_requirements', { prompt, opts });
    const ir = parseRes.output.ir;

    // Handle undo / redo intents directly
    if (ir.intent === 'undo') {
      const steps = ir.constraints?.undoSteps || 1;
      const undone = this.vfs.undo(steps);
      const preview = await step('preview_project', {});
      return {
        status: 'completed',
        state: 'Deliver',
        ir,
        undone,
        files: this.vfs.toPlainObject(),
        combinedHtml: preview.output.html,
        timeline,
        durationMs: Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tStart) * 100) / 100
      };
    }

    // 2. CLARIFY (if unsupported or critically ambiguous)
    if (ir.unsupported.length > 0) {
      return {
        status: 'unsupported',
        state: 'Clarify',
        ir,
        message: ir.unsupported.map(u => u.reason).join(' '),
        timeline,
        durationMs: Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tStart) * 100) / 100
      };
    }
    if (ir.ambiguities.length > 0 && !opts.force) {
      return {
        status: 'needs_clarification',
        state: 'Clarify',
        ir,
        questions: ir.ambiguities,
        timeline,
        durationMs: Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tStart) * 100) / 100
      };
    }

    // 3. PLAN
    const planRes = await step('create_plan', { ir });
    const plan = planRes.output.plan;
    await step('validate_plan', { ir });

    // Snapshot before modifying
    if (this.vfs.listFiles().length > 0) {
      await step('create_snapshot', { label: `before: ${prompt.slice(0, 32)}` });
    }

    // 4. DESIGN TOKENS
    const styleRes = await step('generate_styles', { ir });
    const tokens = styleRes.output.tokens;
    this.lastTokens = tokens;
    ctx.tokens = tokens;

    // Targeted modification path when updating an existing project
    const isTargetedEdit = (ir.intent === 'modify_project' || ir.intent === 'add_feature') &&
      this.memory.current.history.length > 0 &&
      this.vfs.exists('index.html');

    let selectedComponents = [];
    if (isTargetedEdit && ir.intent === 'modify_project' && ir.entities.every(e => ['sidebar', 'button', 'background', 'liquid-glass'].includes(e))) {
      // Preserve existing files & components; only theme/styles & targeted layout attributes updated!
      selectedComponents = (this.memory.current.components || [])
        .map(id => registry.getById(id))
        .filter(Boolean);
    } else {
      // 5. SELECT COMPONENTS
      if (isTargetedEdit && ir.intent === 'add_feature') {
        const existing = (this.memory.current.components || []).map(id => registry.getById(id)).filter(Boolean);
        const added = registry.selectForRequirements(ir, tokens);
        const merged = [...existing];
        for (const a of added) {
          if (!merged.some(m => m.id === a.id)) merged.push(a);
        }
        selectedComponents = merged;
      } else {
        selectedComponents = registry.selectForRequirements(ir, tokens);
      }

      // 6. GENERATE MULTI-FILE PROJECT
      await step('generate_logic', { ir });

      for (const comp of selectedComponents) {
        await step('install_local_component', {
          id: comp.id,
          framework: ir.framework === 'react' ? 'react' : 'vanilla',
          opts: { durationMinutes: ir.constraints?.durationMinutes }
        });
      }

      await step('generate_layout', { ir, components: selectedComponents, tokens });

      if (ir.framework === 'react') {
        const tsx = generateReactEntryTSX(ir, selectedComponents);
        await step('create_file', { path: 'src/App.tsx', content: tsx });
      } else {
        const appJs = generateAppEntryJS(ir, selectedComponents);
        await step('create_file', { path: 'js/app.js', content: appJs });
      }

      await step('create_file', {
        path: 'manifest.json',
        content: JSON.stringify({
          name: ir.appName || 'NTH Forge Project',
          seed: ir.seed,
          framework: ir.framework,
          theme: tokens.theme,
          style: tokens.primaryStyle,
          pages: ir.constraints.pageCount,
          components: selectedComponents.map(c => c.id),
          negated: ir.negatedEntities
        }, null, 2)
      });
    }

    // 7. VALIDATE & EXECUTE
    const syntaxRes = await step('validate_syntax', {});
    const testRes = await step('run_tests', {});
    const execRes = await step('execute_supported_program', {});

    // 8. REPAIR & RETEST (bounded loop)
    let repairRes = null;
    if (!syntaxRes.output.valid || testRes.output.failed > 0) {
      repairRes = await step('repair_code', { maxIterations: 3 });
      await step('run_tests', {});
    }

    // 9. PREVIEW & DELIVER
    const previewRes = await step('preview_project', {});
    const benchRes = await step('benchmark_performance', {});

    plan.steps.forEach(s => { s.status = 'done'; });
    this.lastPlan = plan;
    this.memory.recordTurn(prompt, ir, tokens, selectedComponents, testRes.output);

    return {
      status: 'completed',
      state: 'Deliver',
      ir,
      plan,
      tokens,
      components: selectedComponents,
      files: this.vfs.toPlainObject(),
      combinedHtml: previewRes.output.html,
      validation: testRes.output,
      execution: execRes.output,
      repair: repairRes?.output || null,
      benchmark: benchRes.output.metrics,
      timeline,
      durationMs: Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tStart) * 100) / 100
    };
  }
}
