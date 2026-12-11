# NTH Forge V2 — Architecture & Browser Isolation

## 1. Zero-LLM Deterministic Pipeline
NTH Forge V2 operates with **zero LLM inference, zero neural weights, and zero external AI API calls**. Every stage is deterministic, inspectable, and runs 100% offline after installation:

`Understand → Clarify → Plan → Select Components → Generate → Execute → Observe → Validate → Repair → Retest → Deliver`

- **Compositional Semantic NLU (`src/nlp/semantic-parser.js` & `knowledge-graph.js`)**: Tokenization, morphological lemmatization/stemming, rule-based POS tagging, clause splitting, entity-attribute binding (e.g., binding `red` to `sidebar`, `blue` to `buttons`), negation/exclusion, numerical constraints, comparatives, conditionals, conflict detection, and ambiguity detection.
- **Visual Design Reasoning (`src/design/design-engine.js`)**: Translates 14+ aesthetic profiles into structured CSS custom properties with WCAG 2.1 contrast ratio verification ($\ge 4.5:1$), responsive breakpoints, and `prefers-reduced-motion` fallbacks.
- **Universal Component Registry (`src/registry/component-registry.js` & `component-builders.js`)**: 1,053 distinct functional components across 42 categories, indexed via an inverted semantic search map and lazily synthesized on demand to keep startup memory low.
- **Compositional Logic Synthesis (`src/synthesis/logic-primitives.js`)**: Composes typed logic primitives (`stateStore`, `collectionOps`, `arithmeticAggregate`, `mathEval`, `navigationRouter`, `validationEngine`) into interconnected modules.
- **Browser TypeScript & React/JSX Compiler (`src/compiler/browser-compiler.js`)**: Strips TypeScript interfaces/type annotations, transpiles JSX to `React.createElement`, resolves local ES module imports, and bundles with a zero-dependency local React-compatible runtime.
- **Virtual File System & Snapshots (`src/core/vfs.js`)**: Nested directories, undo/redo stacks, version diffing, dependency graph inspection, and pure-JS CRC32 ZIP packaging.
- **Autonomous Tool Registry (`src/tools/tool-registry.js`)**: 39 typed tools with input/output schemas, validation, and timing telemetry.
- **Automatic Debugging & Repair (`src/repair/repair-engine.js`)**: Detects and repairs syntax errors, missing imports, duplicate declarations, timing drift, and accessibility gaps, with automatic snapshot rollback if a repair regresses.

## 2. Browser Sandbox Isolation & Limitations
- **Web Worker Execution**: User/generated JS runs inside an ephemeral `Blob` Web Worker with `console` interception and a strict timeout that calls `worker.terminate()` to prevent CPU exhaustion / infinite loops.
- **Sandboxed Iframe**: Live UI previews run inside `<iframe sandbox="allow-scripts">` (omitting `allow-same-origin`) so generated code cannot access parent `localStorage`, `IndexedDB`, cookies, or DOM. Communication uses a validated `postMessage` protocol (`nf_sandbox_report`).
- **Remaining Browser Limitations**: Because browsers share a single OS process per origin in some configurations (notably iPad Safari WebKit), `worker.terminate()` halts JS execution reliably, while heavy GPU/WebGL shaders still share the browser compositor. NTH Forge V2 mitigates this with `prefers-reduced-motion` checks, particle caps, and pause toggles.
