/**
 * NTH Forge V2 — Deterministic Offline Distribution Builder
 * Bundles all modular ES source files into a single zero-dependency offline HTML
 * and packages the complete project into nth-forge-v2.zip.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildZip } from '../src/core/vfs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outputDir = path.resolve(rootDir, 'output');

const MODULE_ORDER = [
  'src/core/hash-prng.js',
  'src/core/vfs.js',
  'src/nlp/knowledge-graph.js',
  'src/nlp/semantic-parser.js',
  'src/design/design-engine.js',
  'src/registry/component-builders.js',
  'src/registry/component-registry.js',
  'src/synthesis/logic-primitives.js',
  'src/compiler/browser-compiler.js',
  'src/sandbox/sandbox-runner.js',
  'src/repair/repair-engine.js',
  'src/tools/tool-registry.js',
  'src/memory/project-memory.js',
  'src/reasoning/planner.js'
];

const bundledChunks = [];
for (const rel of MODULE_ORDER) {
  let code = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  code = code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
    .replace(/^\s*export\s+default\s+/gm, '')
    .replace(/^\s*export\s+(?=(?:function|const|let|var|class|async)\b)/gm, '');
  bundledChunks.push(`// === ${rel} ===\n${code}`);
}

const safeBundle = bundledChunks.join('\n\n').replace(/<\/script>/gi, '<\\/script>');
const engineBundle = `<script>
window.NTHForge = (function() {
${safeBundle}
  return {
    AutonomousEngine,
    registry,
    toolRegistry,
    instrumentHtmlForSandbox,
    buildCombinedHtml,
    VirtualFileSystem,
    parseRequirements,
    resolveDesignTokens,
    compileReactTSX
  };
})();
</script>`;

const template = fs.readFileSync(path.join(rootDir, 'src/ui/workspace-template.html'), 'utf8');
const finalHtml = template.split('<!-- INLINED_ENGINE_BUNDLE -->').join(engineBundle);

fs.mkdirSync(path.join(rootDir, 'dist'), { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });

fs.writeFileSync(path.join(rootDir, 'dist/index.html'), finalHtml, 'utf8');
fs.writeFileSync(path.join(outputDir, 'nth-forge-v2.html'), finalHtml, 'utf8');

// Package entire project into nth-forge-v2.zip
const filesForZip = {};
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (dir === rootDir && entry.name === 'output') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else {
      const rel = path.relative(rootDir, full).replace(/\\/g, '/');
      filesForZip[rel] = fs.readFileSync(full);
    }
  }
}
walk(rootDir);
const zipBytes = buildZip(filesForZip);
fs.writeFileSync(path.join(outputDir, 'nth-forge-v2.zip'), zipBytes);

console.log(`Built dist/index.html (${(finalHtml.length / 1024).toFixed(1)} KB) and nth-forge-v2.zip (${(zipBytes.length / 1024).toFixed(1)} KB, ${Object.keys(filesForZip).length} files)`);
