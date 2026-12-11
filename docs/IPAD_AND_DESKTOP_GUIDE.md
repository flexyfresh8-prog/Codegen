# Running NTH Forge V2 on Desktop & iPad Safari

## Option 1: Single-File Offline Edition (Easiest for iPad & Desktop)
1. Open `dist/index.html` (or `nth-forge-v2.html`) directly in Chrome, Firefox, Safari, or Edge.
2. **On iPad Safari**:
   - Save `nth-forge-v2.html` to the **Files** app (iCloud Drive or "On My iPad").
   - Tap the file to open in Quick Look, then tap the Share icon → **Open in Safari** (or serve locally via a static file server).
   - Use **Add to Home Screen** in Safari for a full-screen, offline-capable workspace.
   - All touch targets are sized at $\ge 44\text{px}$ and the layout adapts to `100dvh` portrait/landscape orientations.

## Option 2: Modular Development & Benchmarks (Desktop)
- Run unit & integration tests: `node tests/run-tests.mjs`
- Run the 205-prompt capability benchmark: `node tests/benchmark-200.mjs`
- Rebuild the single-file offline distribution: `node scripts/build-dist.mjs`
