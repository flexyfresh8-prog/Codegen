/**
 * NTH Forge V2 — Domain Knowledge Graph
 * Covers software engineering, UI/UX design, components, attributes, synonyms,
 * relationships, and compatibility rules.
 */

export const COLOR_PALETTES = Object.freeze({
  purple:     { accent: '#8b5cf6', accent2: '#a78bfa', darkBg: '#0c0a16', lightBg: '#faf8ff' },
  violet:     { accent: '#7c3aed', accent2: '#c084fc', darkBg: '#0d0917', lightBg: '#faf5ff' },
  indigo:     { accent: '#6366f1', accent2: '#818cf8', darkBg: '#090b1a', lightBg: '#f5f7ff' },
  blue:       { accent: '#3b82f6', accent2: '#60a5fa', darkBg: '#070d18', lightBg: '#f4f8ff' },
  sky:        { accent: '#0ea5e9', accent2: '#38bdf8', darkBg: '#061018', lightBg: '#f2faff' },
  cyan:       { accent: '#06b6d4', accent2: '#22d3ee', darkBg: '#061216', lightBg: '#f2fdff' },
  teal:       { accent: '#14b8a6', accent2: '#2dd4bf', darkBg: '#061312', lightBg: '#f2fbfa' },
  green:      { accent: '#22c55e', accent2: '#4ade80', darkBg: '#07130b', lightBg: '#f3fbf6' },
  emerald:    { accent: '#10b981', accent2: '#34d399', darkBg: '#06130f', lightBg: '#f2fbf7' },
  mint:       { accent: '#34d399', accent2: '#6ee7b7', darkBg: '#071410', lightBg: '#f3fcf8' },
  lime:       { accent: '#84cc16', accent2: '#a3e635', darkBg: '#0c1306', lightBg: '#f7fcf2' },
  red:        { accent: '#ef4444', accent2: '#f87171', darkBg: '#160808', lightBg: '#fff5f5' },
  crimson:    { accent: '#e11d48', accent2: '#fb7185', darkBg: '#17070c', lightBg: '#fff4f6' },
  rose:       { accent: '#f43f5e', accent2: '#fda4af', darkBg: '#16080c', lightBg: '#fff5f7' },
  orange:     { accent: '#f97316', accent2: '#fb923c', darkBg: '#160c06', lightBg: '#fff8f2' },
  amber:      { accent: '#f59e0b', accent2: '#fbbf24', darkBg: '#150f06', lightBg: '#fffaf0' },
  gold:       { accent: '#eab308', accent2: '#fde047', darkBg: '#141106', lightBg: '#fefce8' },
  yellow:     { accent: '#eab308', accent2: '#facc15', darkBg: '#141106', lightBg: '#fefce8' },
  pink:       { accent: '#ec4899', accent2: '#f472b6', darkBg: '#160711', lightBg: '#fff4fa' },
  magenta:    { accent: '#d946ef', accent2: '#e879f9', darkBg: '#150717', lightBg: '#fdf4ff' },
  mono:       { accent: '#a1a1aa', accent2: '#d4d4d8', darkBg: '#09090b', lightBg: '#fafafa' },
  monochrome: { accent: '#a1a1aa', accent2: '#d4d4d8', darkBg: '#09090b', lightBg: '#fafafa' },
  gray:       { accent: '#71717a', accent2: '#a1a1aa', darkBg: '#09090b', lightBg: '#f8fafc' },
  slate:      { accent: '#64748b', accent2: '#94a3b8', darkBg: '#0a0f18', lightBg: '#f8fafc' }
});

export const NUMBER_WORDS = Object.freeze({
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  single: 1, couple: 2, few: 3, several: 4
});

export const DESIGN_STYLES = Object.freeze([
  'minimalist', 'minimal', 'premium', 'futuristic', 'professional', 'brutalist',
  'glassmorphism', 'glass', 'liquid-glass', 'editorial', 'cyberpunk', 'apple-inspired',
  'monochromatic', 'soft', 'rounded', 'industrial', 'retro', 'playful', 'neon', 'gradient'
]);

export const ENTITY_SYNONYMS = Object.freeze({
  // Navigation & Layout
  navbar: ['navbar', 'navigation bar', 'topbar', 'top bar', 'header', 'nav', 'menu bar'],
  sidebar: ['sidebar', 'side bar', 'side menu', 'drawer', 'rail', 'left panel', 'nav rail'],
  'mobile-nav': ['mobile nav', 'mobile navigation', 'bottom bar', 'tab bar', 'hamburger menu'],
  'command-palette': ['command palette', 'cmd+k', 'spotlight', 'quick launcher', 'command bar'],
  layout: ['layout', 'grid', 'shell', 'split pane', 'master detail', 'responsive layout'],
  footer: ['footer', 'bottom bar', 'site footer'],
  // Dashboards & Data
  dashboard: ['dashboard', 'control panel', 'admin panel', 'mission control', 'analytics', 'overview'],
  table: ['table', 'data table', 'grid', 'spreadsheet', 'datagrid', 'records'],
  chart: ['chart', 'graph', 'plot', 'bar chart', 'line chart', 'area chart', 'pie chart', 'donut', 'sparkline', 'analytics chart', 'visualization'],
  stats: ['stat', 'stats', 'kpi', 'metric', 'metrics', 'counter', 'summary cards'],
  calendar: ['calendar', 'date picker', 'scheduler', 'agenda', 'schedule'],
  weather: ['weather', 'forecast', 'climate'],
  search: ['search', 'live search', 'filter', 'finder', 'search bar'],
  // Apps & Productivity
  todo: ['todo', 'to-do', 'task list', 'checklist', 'tasks'],
  notes: ['note', 'notes', 'sticky notes', 'memo', 'scratchpad', 'markdown notes'],
  kanban: ['kanban', 'board', 'trello', 'sprint board', 'columns'],
  expenses: ['expense', 'expenses', 'budget', 'spending', 'finance', 'ledger', 'money tracker'],
  habits: ['habit', 'habits', 'streak', 'daily tracker', 'routine'],
  pomodoro: ['pomodoro', 'focus timer', 'study timer', 'work timer'],
  quiz: ['quiz', 'trivia', 'test', 'flashcard', 'flashcards', 'exam'],
  chat: ['chat', 'messaging', 'messenger', 'inbox', 'dm', 'conversation'],
  music: ['music', 'audio player', 'media player', 'player', 'playlist', 'podcast'],
  // Tools
  calculator: ['calculator', 'calc', 'math', 'arithmetic', 'scientific calculator'],
  converter: ['converter', 'unit converter', 'currency converter', 'metric converter'],
  tip: ['tip', 'tip calculator', 'bill splitter'],
  bmi: ['bmi', 'body mass', 'health calculator'],
  password: ['password', 'password generator', 'keygen', 'passphrase'],
  palette: ['palette', 'color palette', 'swatch', 'color picker', 'theme generator'],
  countdown: ['countdown', 'timer', 'egg timer'],
  stopwatch: ['stopwatch', 'chronometer', 'lap timer'],
  clock: ['clock', 'world clock', 'digital clock', 'analog clock', 'time'],
  // Auth & Forms
  auth: ['auth', 'authentication', 'login', 'sign in', 'signin', 'signup', 'sign up', 'register', 'password reset', '2fa', 'sso'],
  form: ['form', 'contact form', 'survey', 'feedback form', 'input form', 'checkout'],
  // UI & Interactive
  button: ['button', 'buttons', 'btn', 'cta', 'action button', 'primary button', 'primary buttons'],
  card: ['card', 'cards', 'tile', 'panel'],
  'bento-grid': ['bento', 'bento grid', 'bento layout'],
  modal: ['modal', 'dialog', 'popup', 'pop-up', 'lightbox'],
  'context-menu': ['context menu', 'right click menu', 'right-click'],
  tooltip: ['tooltip', 'popover', 'hint', 'hover card'],
  dropdown: ['dropdown', 'select', 'combobox', 'menu'],
  slider: ['slider', 'range', 'scrubber', 'fader'],
  switch: ['switch', 'toggle', 'checkbox', 'segmented control'],
  tabs: ['tab', 'tabs', 'tabbed'],
  accordion: ['accordion', 'faq', 'collapsible', 'expander'],
  carousel: ['carousel', 'slideshow', 'slider', 'coverflow'],
  gallery: ['gallery', 'photo grid', 'masonry', 'portfolio'],
  toast: ['toast', 'notification', 'notifications', 'alert', 'snackbar', 'banner'],
  progress: ['progress', 'progress bar', 'progress ring'],
  rating: ['rating', 'star rating', 'review', 'stars'],
  timeline: ['timeline', 'activity feed', 'changelog', 'history'],
  stepper: ['stepper', 'wizard', 'multi-step', 'onboarding'],
  spinner: ['spinner', 'loader', 'loading', 'loading indicator'],
  skeleton: ['skeleton', 'shimmer', 'placeholder'],
  'file-explorer': ['file explorer', 'file tree', 'directory', 'finder'],
  'code-editor': ['code editor', 'editor', 'ide', 'syntax', 'playground'],
  terminal: ['terminal', 'console', 'cli', 'shell', 'repl'],
  // Marketing & Pages
  hero: ['hero', 'hero section', 'landing', 'landing page', 'banner'],
  features: ['feature', 'features', 'feature cards', 'capabilities'],
  pricing: ['pricing', 'plans', 'tiers', 'subscription'],
  profile: ['profile', 'user card', 'avatar', 'bio'],
  uikit: ['ui kit', 'uikit', 'design system', 'styleguide'],
  // Visual Effects & 3D
  background: ['background', 'animated background', 'aurora', 'dot grid', 'beams', 'starfield'],
  shader: ['shader', 'webgl', 'glsl', 'plasma', 'noise', 'raymarch'],
  'liquid-glass': ['liquid glass', 'frosted glass', 'glassmorphism', 'translucent', 'blur'],
  gradient: ['gradient', 'mesh gradient', 'conic', 'shimmer'],
  particles: ['particle', 'particles', 'confetti', 'constellation', 'snow'],
  'text-anim': ['text animation', 'typewriter', 'split text', 'scramble', 'kinetic text'],
  cursor: ['cursor', 'cursor effect', 'magnetic cursor', 'spotlight cursor'],
  'scroll-anim': ['scroll animation', 'parallax', 'scroll reveal'],
  '3d': ['3d', 'three', 'cube', 'isometric', 'perspective', 'tilt']
});

export const ATTRIBUTE_KEYWORDS = Object.freeze({
  animated: ['animated', 'animate', 'motion', 'moving', 'live', 'dynamic', 'interactive'],
  static: ['static', 'still', 'frozen'],
  narrower: ['narrower', 'narrow', 'slimmer', 'thin', 'compact'],
  wider: ['wider', 'wide', 'broad', 'expanded'],
  larger: ['larger', 'bigger', 'large', 'big', 'tall', 'taller'],
  smaller: ['smaller', 'small', 'tiny', 'compact', 'mini'],
  darker: ['darker', 'dark', 'dim'],
  lighter: ['lighter', 'light', 'bright'],
  faster: ['faster', 'fast', 'quick', 'snappy'],
  slower: ['slower', 'slow', 'gentle', 'relaxed'],
  rounded: ['rounded', 'pill', 'soft', 'curved'],
  sharp: ['sharp', 'square', 'angular', 'flat'],
  primary: ['primary', 'main', 'cta'],
  secondary: ['secondary', 'ghost', 'outline'],
  liquidGlass: ['liquid glass', 'glass', 'frosted', 'translucent']
});

export const NEGATION_WORDS = new Set([
  'no', 'not', 'without', 'except', 'exclude', 'excluding', 'omit', 'omitting',
  'skip', 'skipping', 'remove', 'delete', 'drop', 'disable', 'never', 'dont', "don't"
]);

export const UNSUPPORTED_PATTERNS = [
  { pattern: /\b(python|django|flask|fastapi|pytorch|tensorflow|c\+\+|rust|cargo|golang|java\s+spring|kotlin|swift\s+ios|xcode|docker|kubernetes|postgresql|mysql|mongodb)\b/i, reason: 'Server-side or native compiled runtimes (Python/Rust/C++/Databases) cannot execute in a zero-backend offline browser sandbox; NTH Forge V2 targets Vanilla HTML/CSS/JS, TypeScript, and React.' },
  { pattern: /\b(openai|anthropic|claude\s+api|gemini\s+api|gpt-4|llm\s+inference|neural\s+network\s+weights)\b/i, reason: 'NTH Forge V2 strictly operates with zero LLM inference, zero neural weights, and zero external AI API calls.' }
];

export const KNOWLEDGE_GRAPH_RELATIONS = Object.freeze({
  dashboard: { recommends: ['navbar', 'sidebar', 'stats', 'chart', 'table'], layout: 'dashboard' },
  expenses:  { recommends: ['chart', 'stats', 'table', 'form'], primitives: ['stateStore', 'collection', 'arithmetic', 'filter', 'persistLocal', 'canvasRender'] },
  todo:      { recommends: ['stats', 'search'], primitives: ['stateStore', 'collection', 'filter', 'persistLocal'] },
  kanban:    { recommends: ['search', 'modal'], primitives: ['stateStore', 'collection', 'dragDrop', 'persistLocal'] },
  calculator:{ recommends: [], primitives: ['mathEval', 'eventHandler', 'stateStore'] },
  hero:      { recommends: ['navbar', 'features', 'pricing', 'footer'], layout: 'landing' },
  pricing:   { recommends: ['features', 'accordion', 'footer'], layout: 'landing' },
  auth:      { recommends: ['form', 'toast'], layout: 'centered' },
  'code-editor': { recommends: ['file-explorer', 'terminal'], layout: 'ide' }
});
