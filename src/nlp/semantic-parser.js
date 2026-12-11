/**
 * NTH Forge V2 — Compositional Deterministic Semantic NLU Engine
 * Performs tokenization, morphology, POS tagging, phrase chunking, intent
 * classification, entity-attribute binding, negation, conditionals, comparatives,
 * contextual/pronoun resolution, conflict detection, and ambiguity detection.
 */

import { fnv1a, levenshtein, tokenize } from '../core/hash-prng.js';
import {
  COLOR_PALETTES,
  NUMBER_WORDS,
  DESIGN_STYLES,
  ENTITY_SYNONYMS,
  ATTRIBUTE_KEYWORDS,
  NEGATION_WORDS,
  UNSUPPORTED_PATTERNS
} from './knowledge-graph.js';

const COLOR_KEYS = Object.keys(COLOR_PALETTES).sort((a, b) => b.length - a.length);

// Build fast lookup tables from knowledge graph
const SYNONYM_TO_CANONICAL = new Map();
const ALL_ENTITY_PHRASES = [];
for (const [canon, syns] of Object.entries(ENTITY_SYNONYMS)) {
  for (const s of syns) {
    const low = s.toLowerCase();
    SYNONYM_TO_CANONICAL.set(low, canon);
    ALL_ENTITY_PHRASES.push({ phrase: low, canon, len: low.split(/\s+/).length });
  }
}
ALL_ENTITY_PHRASES.sort((a, b) => b.phrase.length - a.phrase.length);

const ADJECTIVES = new Set([
  ...COLOR_KEYS,
  ...DESIGN_STYLES,
  'dark', 'light', 'animated', 'static', 'narrow', 'narrower', 'wide', 'wider',
  'large', 'larger', 'small', 'smaller', 'primary', 'secondary', 'responsive',
  'interactive', 'collapsible', 'sticky', 'floating', 'custom', 'modern', 'clean',
  'simple', 'complex', 'multi-page', 'multipage', 'single-page', 'offline'
]);

const VERBS = new Set([
  'create', 'build', 'make', 'generate', 'design', 'add', 'include', 'remove',
  'delete', 'drop', 'exclude', 'omit', 'change', 'replace', 'update', 'modify',
  'edit', 'fix', 'repair', 'undo', 'redo', 'show', 'hide', 'use', 'keep', 'make'
]);

const PREPOSITIONS = new Set(['with', 'without', 'for', 'in', 'on', 'of', 'to', 'from', 'by', 'using', 'into', 'as']);
const DETERMINERS = new Set(['a', 'an', 'the', 'this', 'that', 'these', 'those', 'my', 'our', 'existing', 'previous', 'same', 'last']);
const PRONOUNS = new Set(['it', 'its', 'them', 'they', 'that', 'this']);

export function tagPOS(tokens) {
  return tokens.map(t => {
    let pos = 'NOUN';
    if (t.type === 'PUNCT') pos = 'PUNCT';
    else if (t.type === 'QUOTED') pos = 'QUOTED';
    else if (t.type === 'NUMBER' || NUMBER_WORDS[t.lower] !== undefined) pos = 'NUM';
    else if (t.type === 'HEX') pos = 'HEX';
    else if (NEGATION_WORDS.has(t.lower) || NEGATION_WORDS.has(t.lemma)) pos = 'NEG';
    else if (PREPOSITIONS.has(t.lower)) pos = 'PREP';
    else if (DETERMINERS.has(t.lower)) pos = 'DET';
    else if (PRONOUNS.has(t.lower)) pos = 'PRON';
    else if (ADJECTIVES.has(t.lower) || ADJECTIVES.has(t.lemma)) pos = 'ADJ';
    else if (VERBS.has(t.lower) || VERBS.has(t.lemma)) pos = 'VERB';
    else if (t.lower === 'if' || t.lower === 'when' || t.lower === 'unless') pos = 'COND';
    else if (t.lower === 'and' || t.lower === 'or' || t.lower === 'but' || t.lower === 'plus') pos = 'CONJ';
    return { ...t, pos };
  });
}

function splitClauses(text) {
  return text
    .split(/(?:[.!?;]+|\b(?:and\s+do\s+not|but\s+do\s+not|but\s+without)\b)/i)
    .map(s => s.trim())
    .filter(Boolean);
}

function classifyIntent(text, tokens, projectContext) {
  const low = text.toLowerCase();
  if (/^\s*(undo|revert|roll\s*back)\b/.test(low)) return 'undo';
  if (/^\s*(redo)\b/.test(low)) return 'redo';
  if (/\b(fix|repair|debug|resolve\s+bug|broken|drift|precedence)\b/.test(low) && projectContext?.hasProject) {
    return 'fix_bug';
  }
  if (/\b(replace|change|make\s+the|only\s+change|narrower|wider|darker|lighter|update|modify|edit)\b/.test(low) && projectContext?.hasProject) {
    return 'modify_project';
  }
  if (/\b(add\s+another|add\s+a\s+new|add\s+an?\s+\w+|append|also\s+add)\b/.test(low) && projectContext?.hasProject) {
    return 'add_feature';
  }
  if (/\b(remove|delete|drop)\s+(the\s+)?\w+/.test(low) && projectContext?.hasProject) {
    return 'remove_feature';
  }
  if (/\b(explain|what\s+does|how\s+does|why)\b/.test(low) && !/\b(create|build|make|generate)\b/.test(low)) {
    return 'explain';
  }
  const hasCreateVerb = tokens.some(t => ['create', 'build', 'make', 'generate', 'design'].includes(t.lemma));
  if (hasCreateVerb || !projectContext?.hasProject) return 'create_app';
  return 'modify_project';
}

function extractNumberValue(tok) {
  if (!tok) return null;
  if (tok.type === 'NUMBER') return parseFloat(tok.text);
  if (NUMBER_WORDS[tok.lower] !== undefined) return NUMBER_WORDS[tok.lower];
  return null;
}

export function parseRequirements(prompt, opts = {}, projectContext = null) {
  const raw = String(prompt || '').trim();
  const low = raw.toLowerCase();
  const tokens = tagPOS(tokenize(raw));
  const seed = fnv1a(`${raw}|${opts.framework || 'vanilla'}|${opts.theme || 'auto'}|${opts.style || 'auto'}`);

  const ir = {
    rawPrompt: raw,
    seed,
    intent: classifyIntent(raw, tokens, projectContext),
    framework: opts.framework || (/\b(react|tsx|jsx)\b/i.test(raw) ? 'react' : /\btypescript\b|\bts\b/i.test(raw) ? 'typescript' : 'vanilla'),
    mode: opts.mode || 'multi',
    appName: null,
    theme: opts.theme && opts.theme !== 'auto' ? opts.theme : null,
    accentKey: null,
    accentHex: null,
    styles: [],
    layout: null,
    entities: [],          // ordered list of canonical entity names
    negatedEntities: [],   // explicitly excluded entities
    entityBindings: {},    // { sidebar: { color: 'red', width: 'narrower' }, button: { color: 'blue' } }
    constraints: {
      pageCount: 1,
      itemCount: null,
      columnCount: null,
      durationMinutes: null,
      responsive: true,
      offline: true
    },
    comparatives: [],      // [{ target, attribute, direction }]
    conditionals: [],      // [{ condition, action }]
    contextualRefs: [],    // [{ phrase, resolvedTo }]
    conflicts: [],         // [{ type, a, b, message }]
    ambiguities: [],       // [{ reason, question, options }]
    unsupported: [],       // [{ reason }]
    unknownTokens: [],     // [{ token, suggestion }]
    confidence: 1.0,
    tokens
  };

  // 1. Check unsupported requests honestly
  for (const u of UNSUPPORTED_PATTERNS) {
    if (u.pattern.test(raw)) {
      ir.unsupported.push({ reason: u.reason });
    }
  }

  // 2. App name extraction
  const nameMatch = raw.match(/(?:called|named|titled)\s+["']?([A-Za-z0-9][A-Za-z0-9 _-]{1,32})["']?(?=\s+(?:with|and|for|that|in)\b|[,.!?]|$)/i);
  if (nameMatch) {
    ir.appName = nameMatch[1].trim();
  } else {
    const quoted = tokens.find(t => t.type === 'QUOTED' && t.text.length >= 2 && t.text.length <= 32);
    if (quoted && /\b(called|named|titled|title|app)\b/i.test(raw)) {
      ir.appName = quoted.text;
    }
  }

  // 3. Theme & style extraction + conflict detection
  const hasDark = /\b(dark|night|midnight|obsidian)\b/i.test(low);
  const hasLight = /\b(light|day|bright|white\s+background)\b/i.test(low);
  if (hasDark && hasLight && !/\b(toggle|switch|both)\b/i.test(low)) {
    ir.conflicts.push({
      type: 'theme_conflict',
      a: 'dark',
      b: 'light',
      message: 'Both "dark" and "light" themes were requested without a theme toggle.'
    });
  }
  if (!ir.theme) {
    if (hasDark) ir.theme = 'dark';
    else if (hasLight) ir.theme = 'light';
    else if (projectContext?.designTokens?.theme) ir.theme = projectContext.designTokens.theme;
    else ir.theme = 'dark';
  }

  if (opts.style && opts.style !== 'auto') {
    ir.styles.push(opts.style);
  }
  for (const st of DESIGN_STYLES) {
    if (new RegExp(`\\b${st.replace('-', '[- ]')}\\b`, 'i').test(low)) {
      const norm = st === 'minimal' ? 'minimalist' : st === 'glass' ? 'glassmorphism' : st;
      if (!ir.styles.includes(norm)) ir.styles.push(norm);
    }
  }
  if (ir.styles.includes('minimalist') && ir.styles.includes('brutalist')) {
    ir.conflicts.push({
      type: 'style_conflict',
      a: 'minimalist',
      b: 'brutalist',
      message: 'Minimalist and brutalist aesthetics conflict in border/contrast rules.'
    });
  }

  // 4. Clause-level parsing for negation, attribute binding, numbers, comparatives, conditionals
  const clauses = splitClauses(raw);
  const globalColors = [];

  for (const clause of clauses) {
    const cLow = clause.toLowerCase();
    const cTokens = tagPOS(tokenize(clause));

    // Conditional detection: "if <cond> [then] <action>"
    const condMatch = clause.match(/\b(?:if|when)\s+([^,]+?)(?:\s+then\s+|,\s*)(.+)$/i);
    if (condMatch) {
      ir.conditionals.push({
        condition: condMatch[1].trim(),
        action: condMatch[2].trim()
      });
    }

    // Check if entire clause is a negation clause ("Do not include authentication", "No login", "Without sidebar")
    const clauseStartsNeg = /^\s*(do\s+not|don't|never|no|without|exclude|omit|skip|except)\b/i.test(cLow);

    // Find entity mentions in clause with character positions
    const foundInClause = [];
    for (const item of ALL_ENTITY_PHRASES) {
      const escaped = item.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}(?:s|es)?\\b`, 'gi');
      let m;
      while ((m = re.exec(cLow)) !== null) {
        // Avoid overlapping shorter matches inside longer matches
        const overlaps = foundInClause.some(f => m.index >= f.start && m.index < f.end);
        if (!overlaps) {
          foundInClause.push({
            canon: item.canon,
            phrase: item.phrase,
            start: m.index,
            end: m.index + m[0].length
          });
        }
      }
    }
    foundInClause.sort((a, b) => a.start - b.start);

    // Check negation & attribute binding for each found entity
    for (const ent of foundInClause) {
      const prefix = cLow.slice(Math.max(0, ent.start - 36), ent.start);
      const isNegated = clauseStartsNeg || /\b(no|not|without|except|exclude|excluding|omit|omitting|skip|remove|delete|drop)\s+(?:\w+\s+){0,2}$/.test(prefix);

      if (isNegated) {
        if (!ir.negatedEntities.includes(ent.canon)) ir.negatedEntities.push(ent.canon);
        continue;
      }

      if (!ir.entities.includes(ent.canon)) {
        ir.entities.push(ent.canon);
      }

      // Bind preceding adjectives (colors, animations, sizes, primary/secondary, glass) within 30 chars
      const binding = ir.entityBindings[ent.canon] || {};
      const preWords = prefix.trim().split(/\s+/).slice(-4);
      for (const w of preWords) {
        const cleanW = w.replace(/[^a-z0-9#-]/g, '');
        if (COLOR_PALETTES[cleanW]) {
          binding.color = cleanW;
        } else if (/^#[0-9a-f]{3,8}$/i.test(cleanW)) {
          binding.hex = cleanW;
        }
        if (ATTRIBUTE_KEYWORDS.animated.includes(cleanW)) binding.animated = true;
        if (ATTRIBUTE_KEYWORDS.narrower.includes(cleanW)) {
          binding.width = 'narrower';
          ir.comparatives.push({ target: ent.canon, attribute: 'width', direction: 'decrease' });
        }
        if (ATTRIBUTE_KEYWORDS.wider.includes(cleanW)) {
          binding.width = 'wider';
          ir.comparatives.push({ target: ent.canon, attribute: 'width', direction: 'increase' });
        }
        if (ATTRIBUTE_KEYWORDS.larger.includes(cleanW)) {
          binding.size = 'larger';
          ir.comparatives.push({ target: ent.canon, attribute: 'size', direction: 'increase' });
        }
        if (ATTRIBUTE_KEYWORDS.smaller.includes(cleanW)) {
          binding.size = 'smaller';
          ir.comparatives.push({ target: ent.canon, attribute: 'size', direction: 'decrease' });
        }
        if (ATTRIBUTE_KEYWORDS.primary.includes(cleanW)) binding.variant = 'primary';
        if (ATTRIBUTE_KEYWORDS.secondary.includes(cleanW)) binding.variant = 'secondary';
      }

      // Also check trailing comparatives: "make the sidebar narrower"
      const suffix = cLow.slice(ent.end, Math.min(cLow.length, ent.end + 28));
      const postWords = suffix.trim().split(/\s+/).slice(0, 3);
      for (const w of postWords) {
        const cleanW = w.replace(/[^a-z0-9-]/g, '');
        if (ATTRIBUTE_KEYWORDS.narrower.includes(cleanW)) {
          binding.width = 'narrower';
          ir.comparatives.push({ target: ent.canon, attribute: 'width', direction: 'decrease' });
        }
        if (ATTRIBUTE_KEYWORDS.wider.includes(cleanW)) {
          binding.width = 'wider';
          ir.comparatives.push({ target: ent.canon, attribute: 'width', direction: 'increase' });
        }
        if (ATTRIBUTE_KEYWORDS.larger.includes(cleanW)) {
          binding.size = 'larger';
          ir.comparatives.push({ target: ent.canon, attribute: 'size', direction: 'increase' });
        }
        if (ATTRIBUTE_KEYWORDS.smaller.includes(cleanW)) {
          binding.size = 'smaller';
          ir.comparatives.push({ target: ent.canon, attribute: 'size', direction: 'decrease' });
        }
      }

      if (/\bliquid\s+glass\b/.test(prefix) || /\bliquid\s+glass\b/.test(suffix)) {
        binding.material = 'liquid-glass';
      }

      if (Object.keys(binding).length > 0) {
        ir.entityBindings[ent.canon] = binding;
      }
    }

    // Numerical constraints in clause
    for (let i = 0; i < cTokens.length - 1; i++) {
      const n = extractNumberValue(cTokens[i]);
      if (n !== null) {
        const nextLemma = cTokens[i + 1].lemma;
        if (nextLemma === 'page' || nextLemma === 'view' || nextLemma === 'screen') {
          ir.constraints.pageCount = Math.max(1, Math.min(12, Math.round(n)));
        } else if (nextLemma === 'column' || nextLemma === 'col') {
          ir.constraints.columnCount = Math.max(1, Math.min(6, Math.round(n)));
        } else if (nextLemma === 'minute' || nextLemma === 'min') {
          ir.constraints.durationMinutes = Math.max(1, Math.min(180, n));
        } else if (nextLemma === 'second' || nextLemma === 'sec') {
          ir.constraints.durationMinutes = Math.max(0.1, n / 60);
        } else if (['question', 'item', 'card', 'row', 'tab', 'step', 'modification'].includes(nextLemma)) {
          ir.constraints.itemCount = Math.max(1, Math.min(20, Math.round(n)));
          if (nextLemma === 'modification') {
            ir.constraints.undoSteps = Math.max(1, Math.min(10, Math.round(n)));
          }
        }
      }
    }

    // Global color detection (colors NOT bound exclusively to a child component)
    for (const ck of COLOR_KEYS) {
      const re = new RegExp(`\\b${ck}\\b`, 'i');
      const m = re.exec(cLow);
      if (m) {
        const boundToChild = foundInClause.some(ent =>
          ent.canon !== 'dashboard' && ent.canon !== 'hero' && ent.canon !== 'layout' &&
          ir.entityBindings[ent.canon]?.color === ck
        );
        if (!boundToChild && !globalColors.includes(ck)) {
          globalColors.push(ck);
        }
      }
    }
  }

  // Resolve global accent color
  if (globalColors.length > 0) {
    ir.accentKey = globalColors[0];
  } else if (projectContext?.designTokens?.accentKey) {
    ir.accentKey = projectContext.designTokens.accentKey;
  } else {
    const keys = ['purple', 'blue', 'teal', 'emerald', 'indigo', 'cyan', 'rose', 'amber'];
    ir.accentKey = keys[seed % keys.length];
  }
  ir.accentHex = COLOR_PALETTES[ir.accentKey]?.accent || '#8b5cf6';

  // Filter out negated entities from active entities, and detect direct include+exclude conflicts
  for (const neg of ir.negatedEntities) {
    const idx = ir.entities.indexOf(neg);
    if (idx !== -1) {
      ir.entities.splice(idx, 1);
    }
  }

  // Contextual / pronoun resolution when modifying an existing project
  if (projectContext?.hasProject) {
    if (/\b(existing\s+design|same\s+design|current\s+style|previous\s+page)\b/i.test(raw)) {
      ir.contextualRefs.push({ phrase: 'existing design', resolvedTo: projectContext.designTokens });
    }
    if (/\b(the\s+background|background)\b/i.test(raw) && /\bliquid\s+glass\b/i.test(raw)) {
      ir.entityBindings.background = { ...(ir.entityBindings.background || {}), material: 'liquid-glass' };
      if (!ir.styles.includes('liquid-glass')) ir.styles.push('liquid-glass');
    }
    if (/\b(it|that)\b/i.test(raw) && ir.entities.length === 0 && projectContext.lastTargetEntity) {
      ir.entities.push(projectContext.lastTargetEntity);
      ir.contextualRefs.push({ phrase: 'pronoun', resolvedTo: projectContext.lastTargetEntity });
    }
  }

  // Determine layout
  if (ir.entities.includes('sidebar') || ir.entities.includes('dashboard')) {
    ir.layout = 'dashboard';
  } else if (ir.entities.includes('hero') || ir.entities.includes('pricing')) {
    ir.layout = 'landing';
  } else if (ir.entities.includes('code-editor') && ir.entities.includes('file-explorer')) {
    ir.layout = 'ide';
  } else if (ir.constraints.pageCount > 1) {
    ir.layout = 'multipage';
  } else {
    ir.layout = 'app';
  }

  // Fuzzy match unknown nouns to help user with typos (like "counterclock")
  const knownWords = new Set([
    ...COLOR_KEYS, ...DESIGN_STYLES, ...VERBS, ...PREPOSITIONS, ...DETERMINERS, ...PRONOUNS,
    ...Object.keys(NUMBER_WORDS), ...Array.from(NEGATION_WORDS),
    'app', 'web', 'website', 'page', 'pages', 'site', 'tool', 'dark', 'light', 'only',
    'called', 'named', 'titled', 'include', 'including', 'with', 'and', 'or', 'do', 'not',
    'existing', 'design', 'previous', 'background', 'appearance', 'without', 'changing'
  ]);
  for (const syns of Object.values(ENTITY_SYNONYMS)) {
    for (const s of syns) {
      for (const w of s.split(/\s+/)) knownWords.add(w);
    }
  }

  const allEntityKeys = Array.from(SYNONYM_TO_CANONICAL.keys());
  for (const t of tokens) {
    if (t.type !== 'WORD' || t.lower.length < 4) continue;
    if (knownWords.has(t.lower) || knownWords.has(t.lemma)) continue;
    let bestKey = null;
    let bestDist = Infinity;
    for (const k of allEntityKeys) {
      if (k.includes(' ')) continue;
      const d = levenshtein(t.lower, k);
      const maxD = k.length >= 7 ? 2 : 1;
      if (d <= maxD && d < bestDist) {
        bestDist = d;
        bestKey = k;
      }
    }
    if (bestKey) {
      ir.unknownTokens.push({ token: t.raw, suggestion: bestKey, canonical: SYNONYM_TO_CANONICAL.get(bestKey) });
    }
  }

  // Ambiguity detection for underspecified prompts
  if (ir.unsupported.length === 0 && ir.entities.length === 0 && ir.intent === 'create_app') {
    const wordCount = tokens.filter(t => t.type === 'WORD').length;
    if (wordCount <= 3) {
      ir.confidence = 0.45;
      ir.ambiguities.push({
        reason: 'No specific application type or UI components were identified.',
        question: 'What kind of application or interface would you like to build?',
        options: ['Analytics Dashboard', 'Expense Tracker', 'Landing Page', 'Todo & Kanban Workspace']
      });
    } else {
      // Fallback: infer dashboard or utility workspace if general app words appear
      ir.confidence = 0.72;
      ir.entities.push('hero', 'features', 'card');
    }
  }

  if (ir.conflicts.length > 0) {
    ir.confidence = Math.min(ir.confidence, 0.65);
  }

  return ir;
}
