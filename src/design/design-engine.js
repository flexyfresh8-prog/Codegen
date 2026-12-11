/**
 * NTH Forge V2 — Intelligent Visual Design Reasoning Engine
 * Translates aesthetic descriptions, theme polarity, and entity attribute bindings
 * into WCAG-validated design tokens and responsive CSS.
 */

import { COLOR_PALETTES } from '../nlp/knowledge-graph.js';

export function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.slice(0, 6);
  const num = parseInt(full, 16) || 0;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function relativeLuminance({ r, g, b }) {
  const f = c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickAccessibleTextColor(bgHex) {
  const whiteContrast = contrastRatio('#ffffff', bgHex);
  const darkContrast = contrastRatio('#0f172a', bgHex);
  return whiteContrast >= darkContrast ? '#ffffff' : '#0f172a';
}

const AESTHETIC_PROFILES = Object.freeze({
  minimalist: {
    fontHeading: "'Inter', system-ui, -apple-system, sans-serif",
    fontBody: "'Inter', system-ui, -apple-system, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '8px', radiusLg: '12px', borderWidth: '1px',
    shadow: '0 1px 3px rgba(0,0,0,0.08)',
    spacingUnit: 8, density: 'airy',
    motionCurve: 'cubic-bezier(0.22, 1, 0.36, 1)', motionMs: 180,
    material: 'flat', backdropBlur: '0px'
  },
  premium: {
    fontHeading: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '14px', radiusLg: '20px', borderWidth: '1px',
    shadow: '0 12px 36px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.08)',
    spacingUnit: 8, density: 'balanced',
    motionCurve: 'cubic-bezier(0.16, 1, 0.3, 1)', motionMs: 260,
    material: 'elevated', backdropBlur: '10px'
  },
  futuristic: {
    fontHeading: "'Space Grotesk', 'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '10px', radiusLg: '16px', borderWidth: '1px',
    shadow: '0 0 28px rgba(56,189,248,0.18)',
    spacingUnit: 8, density: 'balanced',
    motionCurve: 'cubic-bezier(0.2, 0.8, 0.2, 1)', motionMs: 220,
    material: 'translucent', backdropBlur: '14px'
  },
  professional: {
    fontHeading: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '8px', radiusLg: '12px', borderWidth: '1px',
    shadow: '0 4px 14px rgba(0,0,0,0.12)',
    spacingUnit: 8, density: 'compact',
    motionCurve: 'ease-out', motionMs: 160,
    material: 'matte', backdropBlur: '0px'
  },
  brutalist: {
    fontHeading: "'Space Mono', ui-monospace, monospace",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'Space Mono', ui-monospace, monospace",
    radius: '0px', radiusLg: '0px', borderWidth: '3px',
    shadow: '5px 5px 0px currentColor',
    spacingUnit: 8, density: 'compact',
    motionCurve: 'steps(3)', motionMs: 100,
    material: 'solid', backdropBlur: '0px'
  },
  glassmorphism: {
    fontHeading: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '16px', radiusLg: '24px', borderWidth: '1px',
    shadow: '0 16px 40px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.18)',
    spacingUnit: 8, density: 'balanced',
    motionCurve: 'cubic-bezier(0.22, 1, 0.36, 1)', motionMs: 240,
    material: 'glass', backdropBlur: '18px'
  },
  'liquid-glass': {
    fontHeading: "'SF Pro Display', 'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '20px', radiusLg: '28px', borderWidth: '1px',
    shadow: '0 20px 50px rgba(0,0,0,0.32), inset 0 1px 1px rgba(255,255,255,0.32), inset 0 -1px 1px rgba(255,255,255,0.08)',
    spacingUnit: 8, density: 'airy',
    motionCurve: 'cubic-bezier(0.16, 1, 0.3, 1)', motionMs: 320,
    material: 'liquid-glass', backdropBlur: '26px'
  },
  editorial: {
    fontHeading: "Georgia, 'Times New Roman', serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '4px', radiusLg: '8px', borderWidth: '1px',
    shadow: '0 2px 10px rgba(0,0,0,0.06)',
    spacingUnit: 10, density: 'airy',
    motionCurve: 'ease', motionMs: 220,
    material: 'paper', backdropBlur: '0px'
  },
  cyberpunk: {
    fontHeading: "'JetBrains Mono', ui-monospace, monospace",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '2px', radiusLg: '6px', borderWidth: '1px',
    shadow: '0 0 24px rgba(236,72,153,0.35), 0 0 8px rgba(34,211,238,0.25)',
    spacingUnit: 8, density: 'compact',
    motionCurve: 'cubic-bezier(0.19, 1, 0.22, 1)', motionMs: 170,
    material: 'neon', backdropBlur: '8px'
  },
  'apple-inspired': {
    fontHeading: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
    fontBody: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', sans-serif",
    fontMono: "'SF Mono', ui-monospace, monospace",
    radius: '14px', radiusLg: '22px', borderWidth: '1px',
    shadow: '0 8px 30px rgba(0,0,0,0.12)',
    spacingUnit: 8, density: 'airy',
    motionCurve: 'cubic-bezier(0.25, 0.1, 0.25, 1)', motionMs: 250,
    material: 'frosted', backdropBlur: '20px'
  },
  monochromatic: {
    fontHeading: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '6px', radiusLg: '10px', borderWidth: '1px',
    shadow: '0 2px 8px rgba(0,0,0,0.1)',
    spacingUnit: 8, density: 'balanced',
    motionCurve: 'ease-out', motionMs: 180,
    material: 'matte', backdropBlur: '0px'
  },
  soft: {
    fontHeading: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '18px', radiusLg: '26px', borderWidth: '1px',
    shadow: '0 10px 28px rgba(0,0,0,0.09)',
    spacingUnit: 9, density: 'airy',
    motionCurve: 'cubic-bezier(0.34, 1.56, 0.64, 1)', motionMs: 260,
    material: 'soft', backdropBlur: '6px'
  },
  industrial: {
    fontHeading: "'JetBrains Mono', ui-monospace, monospace",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '4px', radiusLg: '6px', borderWidth: '2px',
    shadow: '0 4px 12px rgba(0,0,0,0.22)',
    spacingUnit: 8, density: 'compact',
    motionCurve: 'linear', motionMs: 140,
    material: 'metallic', backdropBlur: '0px'
  },
  retro: {
    fontHeading: "'Courier New', ui-monospace, monospace",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'Courier New', ui-monospace, monospace",
    radius: '4px', radiusLg: '8px', borderWidth: '2px',
    shadow: '4px 4px 0px rgba(0,0,0,0.45)',
    spacingUnit: 8, density: 'balanced',
    motionCurve: 'steps(4)', motionMs: 150,
    material: 'retro', backdropBlur: '0px'
  },
  playful: {
    fontHeading: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '20px', radiusLg: '28px', borderWidth: '2px',
    shadow: '0 10px 24px rgba(0,0,0,0.14)',
    spacingUnit: 8, density: 'airy',
    motionCurve: 'cubic-bezier(0.34, 1.56, 0.64, 1)', motionMs: 280,
    material: 'glossy', backdropBlur: '4px'
  },
  neon: {
    fontHeading: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    radius: '12px', radiusLg: '18px', borderWidth: '1px',
    shadow: '0 0 24px rgba(139,92,246,0.32)',
    spacingUnit: 8, density: 'balanced',
    motionCurve: 'cubic-bezier(0.22, 1, 0.36, 1)', motionMs: 200,
    material: 'neon', backdropBlur: '10px'
  }
});

export function resolveDesignTokens(ir, prevTokens = null) {
  const theme = ir.theme || prevTokens?.theme || 'dark';
  const accentKey = ir.accentKey || prevTokens?.accentKey || 'purple';
  const pal = COLOR_PALETTES[accentKey] || COLOR_PALETTES.purple;

  const primaryStyle = ir.styles[0] || prevTokens?.primaryStyle || 'professional';
  const profile = AESTHETIC_PROFILES[primaryStyle] || AESTHETIC_PROFILES.professional;

  const isDark = theme === 'dark';
  const bg = isDark ? pal.darkBg : pal.lightBg;
  const surface = isDark ? 'rgba(20, 24, 38, 0.86)' : 'rgba(255, 255, 255, 0.92)';
  const surfaceSolid = isDark ? '#121624' : '#ffffff';
  const surfaceAlt = isDark ? '#191f33' : '#f1f5f9';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const textMuted = isDark ? '#94a3b8' : '#475569';
  const border = primaryStyle === 'brutalist'
    ? (isDark ? '#f8fafc' : '#0f172a')
    : (isDark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(15, 23, 42, 0.12)');

  // Per-element bound overrides (e.g., red sidebar, blue buttons)
  const sidebarBinding = ir.entityBindings?.sidebar || {};
  const buttonBinding = ir.entityBindings?.button || {};
  const bgBinding = ir.entityBindings?.background || {};

  let sidebarWidth = prevTokens?.sidebarWidth || 248;
  if (sidebarBinding.width === 'narrower') sidebarWidth = Math.max(168, sidebarWidth - 48);
  if (sidebarBinding.width === 'wider') sidebarWidth = Math.min(340, sidebarWidth + 48);

  const sidebarPal = sidebarBinding.color ? COLOR_PALETTES[sidebarBinding.color] : null;
  const sidebarBg = sidebarBinding.hex
    ? sidebarBinding.hex
    : sidebarPal
      ? (isDark ? shadeHex(sidebarPal.accent, -0.58) : shadeHex(sidebarPal.accent, 0.72))
      : surfaceSolid;
  const sidebarText = sidebarPal || sidebarBinding.hex ? pickAccessibleTextColor(sidebarBg) : text;

  const btnPal = buttonBinding.color ? COLOR_PALETTES[buttonBinding.color] : null;
  const buttonPrimaryBg = buttonBinding.hex
    ? buttonBinding.hex
    : btnPal
      ? btnPal.accent
      : pal.accent;
  const buttonPrimaryText = pickAccessibleTextColor(buttonPrimaryBg);

  const material = bgBinding.material || (ir.styles.includes('liquid-glass') ? 'liquid-glass' : profile.material);
  const backdropBlur = material === 'liquid-glass' ? '26px' : profile.backdropBlur;

  const wcagTextRatio = contrastRatio(text, surfaceSolid);
  const wcagBtnRatio = contrastRatio(buttonPrimaryText, buttonPrimaryBg);

  return {
    theme,
    accentKey,
    accent: pal.accent,
    accent2: pal.accent2,
    accentText: pickAccessibleTextColor(pal.accent),
    primaryStyle,
    styles: ir.styles.length ? ir.styles : [primaryStyle],
    bg,
    surface,
    surfaceSolid,
    surfaceAlt,
    text,
    textMuted,
    border,
    sidebarWidth,
    sidebarBg,
    sidebarText,
    sidebarAccent: sidebarPal ? sidebarPal.accent : pal.accent,
    buttonPrimaryBg,
    buttonPrimaryText,
    material,
    backdropBlur,
    fontHeading: profile.fontHeading,
    fontBody: profile.fontBody,
    fontMono: profile.fontMono,
    radius: profile.radius,
    radiusLg: profile.radiusLg,
    borderWidth: profile.borderWidth,
    shadow: profile.shadow,
    spacingUnit: profile.spacingUnit,
    density: profile.density,
    motionCurve: profile.motionCurve,
    motionMs: profile.motionMs,
    wcag: {
      textContrast: Number(wcagTextRatio.toFixed(2)),
      buttonContrast: Number(wcagBtnRatio.toFixed(2)),
      passesAA: wcagTextRatio >= 4.5 && wcagBtnRatio >= 3.0
    }
  };
}

function shadeHex(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  const adj = c => {
    const v = amount < 0 ? c * (1 + amount) : c + (255 - c) * amount;
    return Math.max(0, Math.min(255, Math.round(v)));
  };
  return '#' + [adj(r), adj(g), adj(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

export function generateThemeCSS(tokens) {
  const glassCSS = (tokens.material === 'liquid-glass' || tokens.material === 'glass')
    ? `
body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(circle at 18% 20%, ${tokens.accent}33 0%, transparent 45%),
    radial-gradient(circle at 82% 75%, ${tokens.accent2}2b 0%, transparent 48%);
  z-index: 0;
}
.nf-card, .nf-surface {
  backdrop-filter: blur(${tokens.backdropBlur}) saturate(165%);
  -webkit-backdrop-filter: blur(${tokens.backdropBlur}) saturate(165%);
}`
    : '';

  return `/* NTH Forge V2 Generated Design Tokens (${tokens.primaryStyle} / ${tokens.theme}) */
:root {
  --nf-bg: ${tokens.bg};
  --nf-surface: ${tokens.surface};
  --nf-surface-solid: ${tokens.surfaceSolid};
  --nf-surface-alt: ${tokens.surfaceAlt};
  --nf-text: ${tokens.text};
  --nf-text-muted: ${tokens.textMuted};
  --nf-border: ${tokens.border};
  --nf-accent: ${tokens.accent};
  --nf-accent-2: ${tokens.accent2};
  --nf-accent-text: ${tokens.accentText};
  --nf-sidebar-w: ${tokens.sidebarWidth}px;
  --nf-sidebar-bg: ${tokens.sidebarBg};
  --nf-sidebar-text: ${tokens.sidebarText};
  --nf-sidebar-accent: ${tokens.sidebarAccent};
  --nf-btn-bg: ${tokens.buttonPrimaryBg};
  --nf-btn-text: ${tokens.buttonPrimaryText};
  --nf-radius: ${tokens.radius};
  --nf-radius-lg: ${tokens.radiusLg};
  --nf-border-w: ${tokens.borderWidth};
  --nf-shadow: ${tokens.shadow};
  --nf-font-head: ${tokens.fontHeading};
  --nf-font-body: ${tokens.fontBody};
  --nf-font-mono: ${tokens.fontMono};
  --nf-ease: ${tokens.motionCurve};
  --nf-dur: ${tokens.motionMs}ms;
}

*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; min-height: 100%; }
body {
  background: var(--nf-bg);
  color: var(--nf-text);
  font-family: var(--nf-font-body);
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4 { font-family: var(--nf-font-head); margin: 0 0 0.5rem; letter-spacing: -0.02em; }
code, pre, .nf-mono { font-family: var(--nf-font-mono); }

.nf-shell { position: relative; z-index: 1; display: flex; min-height: 100vh; width: 100%; }
.nf-sidebar {
  width: var(--nf-sidebar-w);
  flex-shrink: 0;
  background: var(--nf-sidebar-bg);
  color: var(--nf-sidebar-text);
  border-right: var(--nf-border-w) solid var(--nf-border);
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.nf-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.nf-content { padding: 24px; max-width: 1320px; width: 100%; margin: 0 auto; display: grid; gap: 20px; }
.nf-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; }
.nf-card {
  background: var(--nf-surface);
  border: var(--nf-border-w) solid var(--nf-border);
  border-radius: var(--nf-radius-lg);
  box-shadow: var(--nf-shadow);
  padding: 20px;
  transition: transform var(--nf-dur) var(--nf-ease), border-color var(--nf-dur) var(--nf-ease);
}
.nf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 16px;
  min-height: 38px;
  border-radius: var(--nf-radius);
  border: var(--nf-border-w) solid transparent;
  background: var(--nf-btn-bg);
  color: var(--nf-btn-text);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: transform var(--nf-dur) var(--nf-ease), opacity var(--nf-dur) var(--nf-ease);
}
.nf-btn:hover { opacity: 0.92; transform: translateY(-1px); }
.nf-btn:active { transform: translateY(0); }
.nf-btn-secondary {
  background: var(--nf-surface-alt);
  color: var(--nf-text);
  border-color: var(--nf-border);
}
.nf-input, .nf-select {
  width: 100%;
  min-height: 38px;
  padding: 8px 12px;
  border-radius: var(--nf-radius);
  border: var(--nf-border-w) solid var(--nf-border);
  background: var(--nf-surface-alt);
  color: var(--nf-text);
  font-family: inherit;
  font-size: 14px;
}
.nf-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--nf-radius);
  color: inherit;
  text-decoration: none;
  cursor: pointer;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  font: inherit;
  opacity: 0.84;
}
.nf-nav-item:hover, .nf-nav-item.active {
  opacity: 1;
  background: rgba(255,255,255,0.12);
}
.nf-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: color-mix(in srgb, var(--nf-accent) 18%, transparent);
  color: var(--nf-accent-2);
}
${glassCSS}

@media (max-width: 768px) {
  .nf-shell { flex-direction: column; }
  .nf-sidebar { width: 100%; border-right: none; border-bottom: var(--nf-border-w) solid var(--nf-border); flex-direction: row; overflow-x: auto; padding: 12px; }
  .nf-content { padding: 14px; }
  .nf-grid { grid-template-columns: 1fr; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
}
