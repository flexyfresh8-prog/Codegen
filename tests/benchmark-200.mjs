/**
 * NTH Forge V2 — 200+ Prompt Automated Capability Benchmark
 * Measures actual requirement extraction, constraint satisfaction, project generation,
 * compilation, functional validation, repair success, latency, and memory usage.
 */

import { AutonomousEngine } from '../src/reasoning/planner.js';
import { parseRequirements } from '../src/nlp/semantic-parser.js';
import { registry } from '../src/registry/component-registry.js';
import { VirtualFileSystem } from '../src/core/vfs.js';
import { diagnoseProject, repairProject } from '../src/repair/repair-engine.js';
import { instrumentHtmlForSandbox } from '../src/sandbox/sandbox-runner.js';

const BENCHMARK_CASES = [];

// 1. Simple websites (20)
const simpleThemes = ['dark', 'light', 'minimalist', 'glassmorphism', 'brutalist'];
const simpleEntities = ['hero', 'features', 'pricing', 'form', 'footer'];
for (let i = 0; i < 20; i++) {
  const th = simpleThemes[i % simpleThemes.length];
  const ent = simpleEntities[i % simpleEntities.length];
  BENCHMARK_CASES.push({
    category: 'simple_website',
    prompt: `Build a ${th} ${ent} website with ${simpleEntities[(i + 1) % 5]}`,
    check: (r) => r.status === 'completed' && r.files['index.html'] && r.validation.failed === 0
  });
}

// 2. Complex multi-page applications (20)
for (let i = 0; i < 20; i++) {
  const pages = 2 + (i % 4);
  BENCHMARK_CASES.push({
    category: 'multi_page',
    prompt: `Create a dark dashboard with sidebar, stats, chart, table and ${pages} pages`,
    check: (r) => r.status === 'completed' && r.ir.constraints.pageCount === pages && r.files['index.html'].includes(`page-${pages}`)
  });
}

// 3. Mathematical tools (20)
const mathPrompts = ['calculator', 'unit converter', 'tip calculator', 'bmi calculator', 'stopwatch'];
for (let i = 0; i < 20; i++) {
  const m = mathPrompts[i % mathPrompts.length];
  BENCHMARK_CASES.push({
    category: 'math_tools',
    prompt: `Create a ${i % 2 === 0 ? 'dark' : 'light'} ${m} tool`,
    check: (r) => r.status === 'completed' && r.execution.ok && r.components.length >= 1
  });
}

// 4. Data management apps (20)
const dataPrompts = ['expense tracker', 'todo list', 'kanban board', 'sticky notes', 'habit tracker'];
for (let i = 0; i < 20; i++) {
  const d = dataPrompts[i % dataPrompts.length];
  BENCHMARK_CASES.push({
    category: 'data_management',
    prompt: `Build a ${d} with search and stats`,
    check: (r) => r.status === 'completed' && r.files['js/logic.js'] && r.execution.ok
  });
}

// 5. Negation (20)
const negTargets = ['authentication', 'login', 'sidebar', 'footer', 'pricing'];
for (let i = 0; i < 20; i++) {
  const neg = negTargets[i % negTargets.length];
  BENCHMARK_CASES.push({
    category: 'negation',
    prompt: `Create a dark dashboard with chart and table. Do not include ${neg}.`,
    check: (r) => r.status === 'completed' && r.ir.negatedEntities.length >= 1 && !r.ir.entities.includes(r.ir.negatedEntities[0])
  });
}

// 6. Conflicting requirements (15)
for (let i = 0; i < 15; i++) {
  const prompt = i % 2 === 0
    ? 'Create a dark and light dashboard with chart'
    : 'Build a minimalist brutalist landing page with hero';
  BENCHMARK_CASES.push({
    category: 'conflicts',
    prompt,
    check: (r) => r.ir.conflicts.length >= 1 && r.status === 'completed'
  });
}

// 7. Attribute relationships (20)
const colors = ['red', 'blue', 'green', 'purple', 'amber'];
for (let i = 0; i < 20; i++) {
  const c1 = colors[i % colors.length];
  const c2 = colors[(i + 1) % colors.length];
  BENCHMARK_CASES.push({
    category: 'attribute_binding',
    prompt: `Create a dark dashboard with a ${c1} sidebar, ${c2} buttons and animated charts`,
    check: (r) => r.status === 'completed' && r.ir.entityBindings.sidebar?.color === c1 && r.ir.entityBindings.button?.color === c2 && r.ir.entityBindings.chart?.animated === true
  });
}

// 8. Novel component combinations (25)
const combos = [
  'WebGL shader + terminal + command palette',
  '3D cube + particles + music player',
  'liquid glass bento grid + calendar + toast',
  'code editor + file explorer + terminal',
  'pomodoro + kanban + quiz + progress',
  'carousel + gallery + rating + modal',
  'slider + switch + dropdown + tooltip',
  'context menu + skeleton + spinner + table'
];
for (let i = 0; i < 25; i++) {
  const c = combos[i % combos.length];
  BENCHMARK_CASES.push({
    category: 'novel_combinations',
    prompt: `Build a ${i % 2 === 0 ? 'futuristic' : 'apple-inspired'} app with ${c}`,
    check: (r) => r.status === 'completed' && r.components.length >= 3 && r.execution.ok
  });
}

// 9. React / TypeScript compilation (20)
for (let i = 0; i < 20; i++) {
  const pages = 1 + (i % 3);
  BENCHMARK_CASES.push({
    category: 'react_ts_compile',
    prompt: `Create a React TypeScript dashboard with chart, table and ${pages} pages`,
    check: (r) => r.status === 'completed' && Boolean(r.files['src/App.tsx']) && r.execution.ok
  });
}

// 10. Contextual modifications & Undo (10)
for (let i = 0; i < 10; i++) {
  BENCHMARK_CASES.push({
    category: 'contextual_modify',
    isFollowUp: true,
    prompt: i % 2 === 0 ? 'Make the sidebar narrower' : 'Replace the background with liquid glass',
    check: (r) => r.status === 'completed' && r.validation.failed === 0
  });
}

// 11. Error repair (10)
for (let i = 0; i < 10; i++) {
  BENCHMARK_CASES.push({
    category: 'error_repair',
    isRepairTest: true,
    prompt: `repair_case_${i}`,
    check: () => {
      const vfs = new VirtualFileSystem({
        'js/a.js': `import './missing_${i}.js';\nconst dup = 1;\nconst dup = 2;\n`,
        'index.html': `<html><body><img src="x.png"></body></html>`
      });
      const issues = diagnoseProject(vfs);
      const res = repairProject(vfs, issues);
      return res.repaired === true;
    }
  });
}

// 12. Sandbox isolation & Offline check (5)
for (let i = 0; i < 5; i++) {
  BENCHMARK_CASES.push({
    category: 'sandbox_offline',
    prompt: `Create an offline minimalist calculator`,
    check: (r) => {
      const hasExternalCdn = /https?:\/\/(cdn\.|unpkg\.com|cdnjs\.)/i.test(r.combinedHtml);
      const instrumented = instrumentHtmlForSandbox(r.combinedHtml, `run_${i}`);
      return !hasExternalCdn && instrumented.includes('nf_sandbox_report');
    }
  });
}

async function runBenchmark() {
  const t0 = performance.now();
  const stats = {
    total: BENCHMARK_CASES.length,
    passed: 0,
    failed: 0,
    byCategory: {},
    latenciesMs: []
  };

  for (const tc of BENCHMARK_CASES) {
    const c0 = performance.now();
    let ok = false;
    try {
      if (tc.isRepairTest) {
        ok = tc.check();
      } else if (tc.isFollowUp) {
        const eng = new AutonomousEngine();
        await eng.run('Create a dark dashboard with a red sidebar and chart');
        const r2 = await eng.run(tc.prompt);
        ok = tc.check(r2);
      } else {
        const eng = new AutonomousEngine();
        const r = await eng.run(tc.prompt);
        ok = tc.check(r);
      }
    } catch {
      ok = false;
    }
    const dt = performance.now() - c0;
    stats.latenciesMs.push(dt);
    if (!stats.byCategory[tc.category]) stats.byCategory[tc.category] = { total: 0, passed: 0 };
    stats.byCategory[tc.category].total++;
    if (ok) {
      stats.passed++;
      stats.byCategory[tc.category].passed++;
    } else {
      stats.failed++;
    }
  }

  const totalMs = performance.now() - t0;
  const avgMs = stats.latenciesMs.reduce((a, b) => a + b, 0) / stats.latenciesMs.length;
  const maxMs = Math.max(...stats.latenciesMs);
  const memMB = (process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2);

  const report = {
    totalPrompts: stats.total,
    passed: stats.passed,
    failed: stats.failed,
    passRate: `${((stats.passed / stats.total) * 100).toFixed(2)}%`,
    registryComponents: registry.count(),
    totalDurationMs: Number(totalMs.toFixed(2)),
    avgLatencyMs: Number(avgMs.toFixed(2)),
    maxLatencyMs: Number(maxMs.toFixed(2)),
    heapUsedMB: Number(memMB),
    byCategory: stats.byCategory
  };

  console.log(JSON.stringify(report, null, 2));
}

runBenchmark();
