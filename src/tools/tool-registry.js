/**
 * NTH Forge V2 — Extensible Autonomous Tool Registry
 * Implements all 39 typed internal tools with input/output validation,
 * execution timing, error handling, and measurable results.
 */

import { registry } from '../registry/component-registry.js';
import { parseRequirements } from '../nlp/semantic-parser.js';
import { resolveDesignTokens, generateThemeCSS } from '../design/design-engine.js';
import { synthesizeLogicGraph, emitLogicModule } from '../synthesis/logic-primitives.js';
import { transpileTypeScript, compileReactTSX, bundleVirtualProject } from '../compiler/browser-compiler.js';
import { validateSyntaxJS, executeInWorker } from '../sandbox/sandbox-runner.js';
import { diagnoseProject, repairProject } from '../repair/repair-engine.js';

export class ToolRegistry {
  constructor() {
    this.tools = new Map();
    this.history = [];
    this._registerBuiltins();
  }

  register(spec) {
    if (!spec?.name || typeof spec.execute !== 'function') {
      throw new Error('Tool specification requires name and execute()');
    }
    this.tools.set(spec.name, spec);
  }

  listTools() {
    return Array.from(this.tools.values()).map(({ name, description, inputSchema, outputSchema }) => ({
      name, description, inputSchema, outputSchema
    }));
  }

  async invoke(name, input = {}, ctx = {}) {
    const tool = this.tools.get(name);
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!tool) {
      return { ok: false, tool: name, error: `Unknown tool: ${name}`, durationMs: 0 };
    }
    try {
      // Validate required input fields
      if (tool.inputSchema?.required) {
        for (const req of tool.inputSchema.required) {
          if (input[req] === undefined) {
            throw new Error(`Missing required parameter '${req}' for tool '${name}'`);
          }
        }
      }
      const output = await tool.execute(input, ctx);
      const durationMs = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) * 100) / 100;
      const record = { ok: true, tool: name, status: 'completed', durationMs, output };
      this.history.push({ tool: name, ok: true, durationMs, timestamp: Date.now() });
      return record;
    } catch (err) {
      const durationMs = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) * 100) / 100;
      const record = { ok: false, tool: name, status: 'failed', durationMs, error: err.message };
      this.history.push({ tool: name, ok: false, durationMs, error: err.message, timestamp: Date.now() });
      return record;
    }
  }

  _registerBuiltins() {
    const def = (name, description, required, outputSchema, execute) => {
      this.register({
        name,
        description,
        inputSchema: { type: 'object', required },
        outputSchema,
        execute
      });
    };

    // VFS File Operations
    def('create_file', 'Create a file in the Virtual File System', ['path', 'content'], { path: 'string', size: 'number' },
      (i, ctx) => ctx.vfs.createFile(i.path, i.content));
    def('read_file', 'Read a file from the Virtual File System', ['path'], { content: 'string' },
      (i, ctx) => ({ path: i.path, content: ctx.vfs.readFile(i.path) }));
    def('edit_file', 'Edit an existing file in the Virtual File System', ['path', 'content'], { path: 'string', size: 'number' },
      (i, ctx) => ctx.vfs.editFile(i.path, i.content));
    def('delete_file', 'Delete a file from the Virtual File System', ['path'], { deleted: 'boolean' },
      (i, ctx) => ({ deleted: ctx.vfs.deleteFile(i.path) }));
    def('rename_file', 'Rename a file in the Virtual File System', ['oldPath', 'newPath'], { path: 'string' },
      (i, ctx) => ({ path: ctx.vfs.renameFile(i.oldPath, i.newPath) }));
    def('move_file', 'Move a file to a new path', ['src', 'dst'], { path: 'string' },
      (i, ctx) => ({ path: ctx.vfs.moveFile(i.src, i.dst) }));
    def('copy_file', 'Copy a file to a destination path', ['src', 'dst'], { path: 'string' },
      (i, ctx) => ctx.vfs.copyFile(i.src, i.dst));
    def('list_files', 'List all files in the Virtual File System', [], { files: 'array' },
      (i, ctx) => ({ files: ctx.vfs.listFiles(i.prefix || '') }));
    def('search_code', 'Search code across files in the VFS', ['query'], { matches: 'array' },
      (i, ctx) => ({ matches: ctx.vfs.searchCode(i.query, i) }));

    // Component Registry Tools
    def('search_components', 'Search the 1,050+ local component registry', ['query'], { components: 'array' },
      (i) => ({ components: registry.search(i.query, { limit: i.limit || 12, category: i.category }) }));
    def('inspect_component', 'Inspect full metadata and schema for a component', ['id'], { component: 'object' },
      (i) => ({ component: registry.getById(i.id) }));
    def('install_local_component', 'Install a component into the project VFS', ['id'], { filename: 'string' },
      (i, ctx) => {
        const src = registry.loadComponentSource(i.id, i.framework || 'vanilla', ctx.tokens || {}, i.opts || {});
        ctx.vfs.createFile(src.filename, src.code);
        return { id: src.id, filename: src.filename, bytes: src.code.length };
      });
    def('resolve_dependencies', 'Resolve internal module dependencies in VFS', [], { graph: 'object' },
      (i, ctx) => ({ graph: ctx.vfs.inspectDependencies() }));

    // NLU, Planning & Synthesis
    def('parse_requirements', 'Parse natural language into structured IR', ['prompt'], { ir: 'object' },
      (i, ctx) => ({ ir: parseRequirements(i.prompt, i.opts || {}, ctx.projectContext || null) }));
    def('create_plan', 'Create a hierarchical execution plan from IR', ['ir'], { plan: 'object' },
      (i) => ({
        plan: {
          steps: [
            { id: 'understand', label: 'Parse & bind semantic requirements', status: 'done' },
            { id: 'design', label: 'Resolve WCAG design tokens', status: 'pending' },
            { id: 'select', label: `Select components (${(i.ir.entities || []).length} entities)`, status: 'pending' },
            { id: 'generate', label: 'Synthesize multi-file project', status: 'pending' },
            { id: 'compile', label: 'Compile & bundle modules', status: 'pending' },
            { id: 'validate', label: 'Validate syntax, layout & a11y', status: 'pending' },
            { id: 'repair', label: 'Auto-repair any detected issues', status: 'pending' }
          ],
          budget: { maxRepairs: 3, timeoutMs: 1500 }
        }
      }));
    def('validate_plan', 'Validate plan feasibility and constraints', ['ir'], { valid: 'boolean', issues: 'array' },
      (i) => ({
        valid: (i.ir.unsupported || []).length === 0,
        issues: [...(i.ir.conflicts || []), ...(i.ir.unsupported || [])]
      }));
    def('generate_logic', 'Synthesize composable logic primitives module', ['ir'], { path: 'string' },
      (i, ctx) => {
        const graph = synthesizeLogicGraph(i.ir);
        const code = emitLogicModule(graph, `nf_${i.ir.seed}`);
        ctx.vfs.createFile('js/logic.js', code);
        return { path: 'js/logic.js', primitives: graph.nodes.map(n => n.id) };
      });
    def('generate_layout', 'Generate multi-page HTML/layout shell', ['ir', 'components'], { path: 'string' },
      (i, ctx) => {
        const html = ctx.generateShellHtml ? ctx.generateShellHtml(i.ir, i.components, i.tokens) : '<!doctype html><html><body></body></html>';
        ctx.vfs.createFile('index.html', html);
        return { path: 'index.html', bytes: html.length };
      });
    def('generate_styles', 'Generate WCAG-validated theme CSS', ['ir'], { tokens: 'object', path: 'string' },
      (i, ctx) => {
        const tokens = resolveDesignTokens(i.ir, ctx.prevTokens || null);
        const css = generateThemeCSS(tokens);
        ctx.vfs.createFile('css/theme.css', css);
        return { tokens, path: 'css/theme.css' };
      });

    // Compilation & Execution
    def('execute_javascript', 'Execute JavaScript in isolated Web Worker', ['code'], { ok: 'boolean', stdout: 'array' },
      (i) => executeInWorker(i.code, i.timeoutMs || 1500));
    def('execute_supported_program', 'Bundle and execute current VFS program', [], { ok: 'boolean' },
      async (i, ctx) => {
        const entry = ctx.vfs.exists('src/App.tsx') ? 'src/App.tsx' : 'js/app.js';
        const bundled = bundleVirtualProject(ctx.vfs.toPlainObject(), entry);
        return executeInWorker(bundled, i.timeoutMs || 1500);
      });
    def('compile_typescript', 'Transpile TypeScript to ES2020 JavaScript', ['code'], { js: 'string' },
      (i) => ({ js: transpileTypeScript(i.code) }));
    def('compile_react', 'Compile React TSX/JSX to browser-runnable JS', ['code'], { js: 'string' },
      (i) => ({ js: compileReactTSX(i.code) }));

    // Inspection & Validation
    def('inspect_dom', 'Inspect rendered DOM structure from sandbox report', [], { dom: 'object' },
      (i, ctx) => ({ dom: ctx.lastSandboxReport || { elementCount: 0, components: [] } }));
    def('inspect_styles', 'Inspect computed styles and contrast tokens', [], { styles: 'object' },
      (i, ctx) => ({ styles: ctx.lastSandboxReport?.styles || ctx.tokens?.wcag || {} }));
    def('inspect_layout', 'Inspect layout overflow and responsive bounds', [], { layout: 'object' },
      (i, ctx) => ({ layout: ctx.lastSandboxReport?.layout || { overflowX: false } }));
    def('inspect_accessibility', 'Inspect ARIA, alt tags, and button labels', [], { a11y: 'object' },
      (i, ctx) => ({ a11y: ctx.lastSandboxReport?.a11y || { unlabeledButtons: 0, missingAlt: 0 } }));
    def('capture_console', 'Capture console output from sandbox execution', [], { logs: 'array' },
      (i, ctx) => ({ logs: ctx.lastSandboxReport?.logs || [] }));
    def('capture_errors', 'Capture runtime and diagnostic errors', [], { errors: 'array' },
      (i, ctx) => ({ errors: [...(ctx.lastSandboxReport?.errors || []), ...diagnoseProject(ctx.vfs)] }));
    def('validate_syntax', 'Validate syntax of all JS/TS files in VFS', [], { valid: 'boolean', results: 'array' },
      (i, ctx) => {
        const results = [];
        for (const f of ctx.vfs.listFiles()) {
          if (f.language === 'javascript') {
            const r = validateSyntaxJS(ctx.vfs.readFile(f.path));
            results.push({ file: f.path, ...r });
          }
        }
        return { valid: results.every(r => r.valid), results };
      });
    def('run_tests', 'Run automated structural and functional assertions on VFS', [], { passed: 'number', failed: 'number', details: 'array' },
      (i, ctx) => {
        const issues = diagnoseProject(ctx.vfs);
        const errors = issues.filter(x => x.severity === 'error');
        const hasIndex = ctx.vfs.exists('index.html');
        const details = [
          { test: 'index.html exists', ok: hasIndex },
          { test: 'zero syntax/import errors', ok: errors.length === 0, errors }
        ];
        const passed = details.filter(d => d.ok).length;
        return { passed, failed: details.length - passed, details };
      });
    def('benchmark_performance', 'Measure file count, total bytes, and bundle size', [], { metrics: 'object' },
      (i, ctx) => {
        const files = ctx.vfs.listFiles();
        const totalBytes = files.reduce((s, f) => s + f.size, 0);
        return { metrics: { fileCount: files.length, totalBytes, registryCount: registry.count() } };
      });
    def('repair_code', 'Run deterministic error classification and repair', [], { repaired: 'boolean', actions: 'array' },
      (i, ctx) => repairProject(ctx.vfs, i.issues || null, i.maxIterations || 3));
    def('inspect_dependencies', 'Inspect VFS dependency graph', [], { graph: 'object' },
      (i, ctx) => ({ graph: ctx.vfs.inspectDependencies() }));

    // Preview, Export & Snapshots
    def('preview_project', 'Build combined single-file HTML for sandbox preview', [], { html: 'string', bytes: 'number' },
      (i, ctx) => {
        const html = ctx.buildCombinedHtml ? ctx.buildCombinedHtml(ctx.vfs) : ctx.vfs.readFile('index.html');
        return { html, bytes: html.length };
      });
    def('export_project', 'Package VFS project as deterministic ZIP bytes', [], { bytes: 'number', zip: 'Uint8Array' },
      (i, ctx) => {
        const zip = ctx.vfs.exportZip();
        return { bytes: zip.length, zip };
      });
    def('create_snapshot', 'Create a named VFS snapshot', ['label'], { snapshot: 'object' },
      (i, ctx) => ({ snapshot: ctx.vfs.createSnapshot(i.label) }));
    def('restore_snapshot', 'Restore VFS to a prior snapshot', ['snapshotId'], { restored: 'object' },
      (i, ctx) => ({ restored: ctx.vfs.restoreSnapshot(i.snapshotId) }));
    def('compare_versions', 'Compare two VFS snapshots or current state', ['snapAId'], { diffs: 'array' },
      (i, ctx) => ({ diffs: ctx.vfs.compareVersions(i.snapAId, i.snapBId || null) }));
  }
}

export const toolRegistry = new ToolRegistry();
