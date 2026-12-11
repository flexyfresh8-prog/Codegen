import assert from 'node:assert/strict';
import { registry } from '../src/registry/component-registry.js';
import { parseRequirements } from '../src/nlp/semantic-parser.js';
import { resolveDesignTokens } from '../src/design/design-engine.js';
import { compileReactTSX } from '../src/compiler/browser-compiler.js';
import { VirtualFileSystem } from '../src/core/vfs.js';
import { diagnoseProject, repairProject } from '../src/repair/repair-engine.js';
import { AutonomousEngine } from '../src/reasoning/planner.js';
import { toolRegistry } from '../src/tools/tool-registry.js';

const t0 = performance.now();

// 1. Registry count & uniqueness
assert.ok(registry.count() >= 1000, `Expected >= 1000 components, got ${registry.count()}`);
const uniqueIds = new Set(registry.descriptors.map(d => d.id));
assert.equal(uniqueIds.size, registry.count(), 'All component IDs must be unique');

// 2. Tool registry completeness (39 tools)
assert.ok(toolRegistry.listTools().length >= 39, `Expected >= 39 tools, got ${toolRegistry.listTools().length}`);

// 3. Complex NLU attribute binding + negation + numerical constraints
const ir = parseRequirements('Create a dark dashboard with a red sidebar, blue buttons, animated charts and three pages. Do not include authentication.');
assert.equal(ir.theme, 'dark');
assert.equal(ir.entityBindings.sidebar?.color, 'red');
assert.equal(ir.entityBindings.button?.color, 'blue');
assert.equal(ir.entityBindings.chart?.animated, true);
assert.equal(ir.constraints.pageCount, 3);
assert.ok(ir.negatedEntities.includes('auth'));
assert.ok(!ir.entities.includes('auth'));

// 4. Design engine WCAG & bound overrides
const tokens = resolveDesignTokens(ir);
assert.ok(tokens.wcag.passesAA, 'Design tokens must pass WCAG AA contrast');
assert.notEqual(tokens.sidebarBg, tokens.surfaceSolid, 'Red sidebar should override default surface');
assert.equal(tokens.buttonPrimaryBg, '#3b82f6', 'Blue buttons should bind to #3b82f6');

// 5. TypeScript & JSX compiler
const compiled = compileReactTSX(`
  interface Props { label: string; }
  export function Btn({ label }: Props) {
    return <button className="nf-btn">{label}</button>;
  }
`);
assert.ok(compiled.includes('React.createElement("button"'), 'JSX should compile to React.createElement');
assert.ok(!compiled.includes('interface Props'), 'TS interface should be stripped');

// 6. Repair engine fixes duplicate declarations & missing imports
const vfs = new VirtualFileSystem({
  'js/broken.js': `import './missing.js';\nconst x = 1;\nconst x = 2;\n`,
  'index.html': `<html><body><img src="a.png"></body></html>`
});
const issues = diagnoseProject(vfs);
assert.ok(issues.length >= 3, 'Should detect missing import, duplicate declaration, and missing alt');
const repaired = repairProject(vfs, issues);
assert.equal(repaired.repaired, true, 'Repair engine should resolve all errors');

// 7. End-to-end AutonomousEngine run (Vanilla + React + Follow-up)
const engine = new AutonomousEngine();
const res1 = await engine.run('Create a dark dashboard with a red sidebar, blue buttons, animated charts and three pages. Do not include authentication.');
assert.equal(res1.status, 'completed');
assert.ok(res1.files['index.html'].includes('page-3'), 'Should generate 3 pages');
assert.ok(res1.validation.failed === 0, 'All validation checks should pass');

// Follow-up modification: make sidebar narrower
const res2 = await engine.run('Make the sidebar narrower.');
assert.equal(res2.status, 'completed');
assert.ok(res2.tokens.sidebarWidth < res1.tokens.sidebarWidth, 'Sidebar width should decrease');

// Undo modification
const res3 = await engine.run('Undo the last modification.');
assert.equal(res3.status, 'completed');

// React TSX target
const engineReact = new AutonomousEngine();
const resReact = await engineReact.run('Build a React analytics dashboard with chart and table');
assert.equal(resReact.status, 'completed');
assert.ok(resReact.files['src/App.tsx'], 'Should generate src/App.tsx for React target');
assert.ok(resReact.execution.ok, 'Bundled React project should validate cleanly');

// Pure-JS ZIP export check
const zipBytes = engine.vfs.exportZip();
assert.equal(zipBytes[0], 0x50);
assert.equal(zipBytes[1], 0x4b);

const elapsed = (performance.now() - t0).toFixed(2);
console.log(`ALL TESTS PASSED in ${elapsed}ms | Registry: ${registry.count()} components | Tools: ${toolRegistry.listTools().length}`);
