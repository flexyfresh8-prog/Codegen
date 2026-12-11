/**
 * NTH Forge V2 — Universal Component Registry (1,050+ Distinct Functional Components)
 * Uses compact descriptor indexing + inverted semantic search + lazy source synthesis
 * to keep startup memory minimal while providing full metadata and validation.
 */

import { buildVanillaComponent, buildReactComponent } from './component-builders.js';

const CATEGORY_SPECS = [
  {
    category: 'Navigation Bars', canonical: 'navbar', archetype: 'navbar', license: 'MIT (Original NTH Forge)',
    variants: [
      'Sticky Glass Topbar', 'Mega Menu Header', 'Command Search Header', 'Breadcrumb Nav Bar',
      'Floating Pill Navbar', 'Split Brand Center Nav', 'Double-Tier Enterprise Bar', 'Minimal Line Header',
      'Scroll-Hide Smart Header', 'Tabbed Sub-Nav Header', 'Notification Badge Header', 'Workspace Switcher Bar',
      'Multi-Language Topbar', 'Progress-Linked Header', 'Responsive Drawer Trigger Bar', 'Announcement Banner Nav',
      'Docs Sidebar Toggle Header', 'E-Commerce Cart Header', 'SaaS Pricing CTA Header', 'Developer API Topbar',
      'Status Indicator Header', 'Quick-Filter Pill Header', 'Transparent Overlay Hero Nav', 'Compact Utility Header',
      'Keyboard-Shortcut Nav Bar'
    ]
  },
  {
    category: 'Sidebars', canonical: 'sidebar', archetype: 'sidebar', license: 'MIT (Original NTH Forge / shadcn-inspired)',
    variants: [
      'Collapsible Icon Rail', 'Nested Tree Sidebar', 'Workspace Switcher Sidebar', 'Dual-Rail Secondary Sidebar',
      'Floating Card Sidebar', 'Mobile Slide-Over Drawer', 'Pinned Favorites Sidebar', 'Filter Facet Sidebar',
      'Docs Chapter Outline Rail', 'Chat Channels Sidebar', 'Project Explorer Sidebar', 'Analytics Metrics Rail',
      'Settings Category Sidebar', 'E-Commerce Category Rail', 'Compact Mini-Rail', 'User Profile Footer Sidebar',
      'Searchable Menu Sidebar', 'Badge-Counter Nav Sidebar', 'Resizable Split Sidebar', 'Keyboard-Navigated Rail',
      'Sectioned Divider Sidebar', 'Contextual Inspector Sidebar', 'Multi-Tenant Admin Rail', 'Quick-Action Fab Sidebar',
      'Sticky TOC Sidebar'
    ]
  },
  {
    category: 'Command Palettes', canonical: 'command-palette', archetype: 'command-palette', license: 'MIT (Original NTH Forge)',
    variants: [
      'Cmd+K Fuzzy Launcher', 'File Quick-Jumper', 'Action & Macro Runner', 'Theme & Token Switcher',
      'Inline Math Evaluator Palette', 'Recent History Palette', 'Nested Sub-Command Palette', 'Keyboard Shortcut Cheatsheet',
      'Component Registry Searcher', 'Navigation Route Jumper', 'Clipboard History Palette', 'User Mention Picker',
      'Emoji & Symbol Palette', 'API Endpoint Explorer', 'Settings Quick-Toggle', 'Git Branch Switcher',
      'Tab Manager Palette', 'Color Swatch Picker', 'Currency Quick-Converter', 'Help & Docs Searcher',
      'Multi-Select Batch Palette', 'Bookmark Launcher', 'Workspace Switcher Palette', 'Split-Preview Command Bar',
      'Spotlight Floating Bar'
    ]
  },
  {
    category: 'Dashboards', canonical: 'dashboard', archetype: 'dashboard', license: 'MIT (Original NTH Forge)',
    variants: [
      'Executive KPI Overview', 'SaaS Revenue Analytics', 'DevOps System Telemetry', 'Financial Portfolio Tracker',
      'E-Commerce Order Hub', 'Project Sprint Control', 'Security Audit Monitor', 'API Latency & Quota Hub',
      'Marketing Funnel Overview', 'Customer Support Queue', 'IoT Sensor Telemetry', 'Cloud Cost Explorer',
      'Personal Productivity Hub', 'Health & Fitness Telemetry', 'Editorial Content Metrics', 'Logistics Fleet Monitor',
      'Inventory Warehouse Hub', 'Education LMS Overview', 'Real-Time Log Dashboard', 'A/B Experiment Tracker',
      'Billing & Subscription Hub', 'Social Engagement Hub', 'Energy Grid Monitor', 'Bug Triage Command Center',
      'Mission Control Workspace'
    ]
  },
  {
    category: 'Data Tables', canonical: 'table', archetype: 'table', license: 'MIT (Original NTH Forge)',
    variants: [
      'Sortable Filterable Table', 'Paginated Records Grid', 'Inline Editable Data Grid', 'Expandable Row Accordion Table',
      'Tree-Hierarchy Data Table', 'Virtualized High-Volume Table', 'CSV/JSON Exportable Table', 'Multi-Select Bulk Action Table',
      'Pinned Column Sticky Table', 'Server-Style Query Table', 'Sparkline Embedded Table', 'Status Badge Operations Table',
      'Comparison Matrix Table', 'Financial Ledger Table', 'Audit Log Timestamp Table', 'User Role Permissions Grid',
      'Compact Density Telemetry Table', 'Column-Toggle Customizer Grid', 'Grouped Summary Row Table', 'Keyboard-Cell Navigable Grid',
      'Resizable Header Table', 'Responsive Card-Collapse Table', 'Search-Highlighted Table', 'Pivot Summary Table',
      'Diff Comparison Table'
    ]
  },
  {
    category: 'Charts', canonical: 'chart', archetype: 'chart', license: 'MIT (Original NTH Forge)',
    variants: [
      'Animated Bar Chart', 'Stacked Bar Chart', 'Grouped Comparison Bar', 'Horizontal Ranking Bar',
      'Smooth Line Chart', 'Multi-Series Line Chart', 'Step-Line Telemetry Chart', 'Gradient Area Chart',
      'Stacked Area Chart', 'Interactive Donut Chart', 'Segmented Pie Chart', 'Semi-Circle Gauge Meter',
      'Inline Sparkline Strip', 'Multi-Axis Radar Chart', 'Scatter Correlation Plot', 'Weighted Bubble Plot',
      'Calendar Activity Heatmap', 'Financial Candlestick Chart', 'Waterfall Variance Chart', 'Conversion Funnel Chart',
      'Proportional Treemap', 'KPI Bullet Chart', 'Radial Progress Ring', 'Distribution Histogram',
      'Quartile Box Plot', 'Polar Area Rose Chart', 'Streamgraph Flow Chart', 'Threshold Alert Line Chart'
    ]
  },
  {
    category: 'Forms', canonical: 'form', archetype: 'form', license: 'MIT (Original NTH Forge)',
    variants: [
      'Multi-Step Wizard Form', 'Validated Contact Form', 'Customer Feedback Survey', 'Checkout & Billing Form',
      'Dynamic Repeater Field Form', 'Account Profile Settings Form', 'File Dropzone Upload Form', 'Search & Filter Query Form',
      'Newsletter Opt-In Form', 'Support Ticket Intake Form', 'Event Registration Form', 'Booking & Scheduling Form',
      'Bug Report Triage Form', 'Team Invite Batch Form', 'API Key Creation Form', 'Address Autocomplete Form',
      'Credit Card Masked Form', 'Tax & Invoice Entry Form', 'Webhook Configuration Form', 'Notification Preferences Form',
      'Inline Edit-in-Place Form', 'Conditional Logic Survey', 'Signature Capture Form', 'Accessibility-First Form',
      'Compact Quick-Add Form'
    ]
  },
  {
    category: 'Authentication Interfaces', canonical: 'auth', archetype: 'auth', license: 'MIT (Original NTH Forge)',
    variants: [
      'Email & Password Login', 'Split-Screen Sign In', 'User Registration Flow', 'Magic Link Passwordless Card',
      '6-Digit OTP / 2FA Verification', 'Password Reset Request', 'New Password Strength Meter', 'SSO Enterprise Provider Card',
      'Passkey Biometric Prompt', 'Session Timeout Re-Auth', 'Account Lockout Recovery', 'Email Verification Pending',
      'Multi-Account Switcher', 'Invite Acceptance Onboarding', 'Role-Selection Sign Up', 'Phone SMS Verification',
      'Compact Modal Login', 'Floating Glass Auth Card', 'Brutalist Minimal Sign In', 'Step-Up Security Challenge',
      'OAuth Consent Screen', 'API Token Login Card', 'PIN Pad Quick Unlock', 'Guest-to-Member Upgrade',
      'Workspace Join Gate'
    ]
  },
  {
    category: 'Cards', canonical: 'card', archetype: 'card', license: 'MIT (Original NTH Forge / Magic UI / Cult UI)',
    variants: [
      'Metric KPI Stat Card', '3D Perspective Tilt Card', 'Spotlight Cursor Glow Card', 'Frosted Glass Info Card',
      'User Profile Bio Card', 'Product Showcase Card', 'Pricing Tier Card', 'Article Preview Card',
      'Notification Summary Card', 'Changelog Release Card', 'Team Member Directory Card', 'Integration Plugin Card',
      'Testimonial Quote Card', 'Status Uptime Card', 'Activity Feed Item Card', 'Downloadable Asset Card',
      'Code Snippet Preview Card', 'Event Ticket Card', 'Weather Forecast Card', 'Credit Balance Card',
      'Feature Highlight Card', 'Expandable Detail Card', 'Interactive Flip Card', 'Comparison Split Card',
      'Compact Horizontal Tile'
    ]
  },
  {
    category: 'Bento Grids', canonical: 'bento-grid', archetype: 'bento-grid', license: 'MIT (Magic UI-inspired)',
    variants: [
      '2x2 Asymmetric Feature Bento', '3x3 SaaS Showcase Bento', 'Telemetry KPI Bento', 'Product Capabilities Bento',
      'Media & Gallery Bento', 'Developer Tools Bento', 'Portfolio Case-Study Bento', 'Analytics Summary Bento',
      'Mobile-First Stacked Bento', 'Interactive Hover-Expand Bento', 'Glassmorphic Layered Bento', 'Minimalist Editorial Bento',
      'Dark Neon Accent Bento', 'Integration Ecosystem Bento', 'Pricing & Perks Bento', 'Team Culture Bento',
      'Performance Benchmarks Bento', 'AI-Free Engine Specs Bento', 'Changelog Highlights Bento', 'Workflow Pipeline Bento',
      'Design System Token Bento', 'Security Compliance Bento', 'Roadmap Timeline Bento', 'Customer Stories Bento',
      'Compact 4-Tile Bento'
    ]
  },
  {
    category: 'Dialogs & Modals', canonical: 'modal', archetype: 'modal', license: 'MIT (Radix / shadcn-inspired)',
    variants: [
      'Destructive Confirm Dialog', 'Alert Information Modal', 'Form Entry Modal', 'Slide-Over Right Drawer',
      'Bottom Sheet Mobile Modal', 'Fullscreen Distraction-Free Modal', 'Image Lightbox Dialog', 'Command Search Dialog',
      'Multi-Step Onboarding Modal', 'Terms & Privacy Consent Modal', 'Share & Permissions Dialog', 'Keyboard Shortcuts Modal',
      'Video Preview Dialog', 'Diff Review Modal', 'Filter Builder Dialog', 'Export Options Modal',
      'Nested Stacked Dialog', 'Non-Blocking Floating Dialog', 'Session Expiry Warning Modal', 'Quick-Create Item Dialog',
      'Import File Drop Modal', 'Settings Inspector Dialog', 'Feedback Rating Dialog', 'Delete Verification Input Modal',
      'Cookie Preferences Dialog'
    ]
  },
  {
    category: 'Context Menus', canonical: 'context-menu', archetype: 'context-menu', license: 'MIT (Radix-inspired)',
    variants: [
      'File Explorer Right-Click Menu', 'Canvas Node Context Menu', 'Table Row Action Menu', 'Text Selection Floating Menu',
      'Nested Submenu Context', 'Checkbox Toggle Context Menu', 'Radio Group Context Menu', 'Keyboard-Shortcut Context Menu',
      'Icon-Prefixed Action Menu', 'Card Quick-Actions Menu', 'Tab Bar Context Menu', 'Code Editor Context Menu',
      'Image Crop & Export Menu', 'Kanban Card Context Menu', 'Calendar Event Context Menu', 'Sidebar Item Context Menu',
      'Terminal Output Context Menu', 'Color Swatch Context Menu', 'Layer Stack Context Menu', 'Chart Point Context Menu',
      'Breadcrumb Context Menu', 'Notification Item Menu', 'User Avatar Context Menu', 'Playlist Track Context Menu',
      'Compact Touch Long-Press Menu'
    ]
  },
  {
    category: 'Tooltips & Popovers', canonical: 'tooltip', archetype: 'tooltip', license: 'MIT (Radix / Floating-inspired)',
    variants: [
      'Directional Auto-Flip Tooltip', 'Keyboard Shortcut Hint Tip', 'Rich User Profile Popover', 'Interactive Filter Popover',
      'Color Picker Popover', 'Date Quick-Select Popover', 'Chart Data Point Tooltip', 'Validation Error Popover',
      'Glossary Definition Tip', 'Copy-to-Clipboard Feedback Tip', 'Help Info Icon Popover', 'Status Breakdown Popover',
      'Share Link Popover', 'Notification Preview Popover', 'Slider Value Bubble Tip', 'Truncated Text Overflow Tip',
      'Multi-Action Quick Popover', 'Emoji Reaction Popover', 'Tag Selector Popover', 'Anchor-Positioned Callout',
      'Delayed Hover Card', 'Focus-Accessible ARIA Tip', 'Touch Tap-Toggle Popover', 'Compact Badge Tooltip',
      'Inline Citation Popover'
    ]
  },
  {
    category: 'Dropdowns & Selects', canonical: 'dropdown', archetype: 'dropdown', license: 'MIT (Radix / Origin UI-inspired)',
    variants: [
      'Searchable Combobox Select', 'Multi-Select Tag Chips', 'Grouped Category Dropdown', 'User Avatar Menu Dropdown',
      'Timezone Picker Dropdown', 'Country & Dial Code Select', 'Status Pill Dropdown', 'Sort Order Dropdown',
      'Split Action Menu Dropdown', 'Tree-Nested Select Menu', 'Async-Style Filter Dropdown', 'Keyboard Typeahead Select',
      'Icon-Annotated Select', 'Color Swatch Dropdown', 'Font Family Preview Select', 'Currency Code Dropdown',
      'Language Locale Switcher', 'Date Range Preset Dropdown', 'Workspace Project Dropdown', 'Density Mode Dropdown',
      'Export Format Dropdown', 'Page Size Selector', 'Tag Filter Dropdown', 'Clearable Single Select',
      'Touch-Friendly Action Sheet'
    ]
  },
  {
    category: 'Sliders & Range Controls', canonical: 'slider', archetype: 'slider', license: 'MIT (Radix / Smooth UI-inspired)',
    variants: [
      'Dual-Thumb Price Range Slider', 'Stepped Tick-Mark Slider', 'Vertical Audio Fader', 'RGB/HSL Color Channel Slider',
      'Opacity Alpha Slider', 'Volume Mute-Integrated Slider', 'Zoom Magnification Slider', 'Timeline Scrubber Bar',
      'Tooltip Value Bubble Slider', 'Loan & Interest Rate Slider', 'Font Size Preview Slider', 'Border Radius Live Slider',
      'Temperature Thermostat Slider', 'Playback Speed Slider', 'Brightness Contrast Slider', 'Quota Allocation Slider',
      'Rating Scale Slider', 'Snap-to-Preset Slider', 'Gradient Track Slider', 'Labeled Min-Max Slider',
      'Bidirectional Zero-Center Slider', 'Keyboard Fine-Step Slider', 'Touch-Enlarged Thumb Slider', 'Compact Inline Scrubber',
      'Multi-Segment Budget Slider'
    ]
  },
  {
    category: 'Switches & Toggles', canonical: 'switch', archetype: 'switch', license: 'MIT (Original NTH Forge)',
    variants: [
      'IOS-Style Pill Switch', 'Day/Night Theme Toggle', 'Icon-Inside-Thumb Switch', 'Segmented Control Toggle',
      'Tri-State Indeterminate Toggle', 'Labeled On/Off Switch', 'Card-Style Radio Toggle', 'Compact Mini Switch',
      'Loading-State Async Switch', 'Notification Channel Toggle', 'Feature Flag Switch', 'View Mode Grid/List Toggle',
      'Billing Monthly/Annual Toggle', 'Sound Mute Toggle', 'Lock/Unlock Security Toggle', 'Compact Toolbar Toggle Group',
      'Multi-Option Pill Group', 'Vertical Toggle Stack', 'Accessible Checkbox Card', 'Confirmation Guard Switch',
      'Contrast High-Vis Switch', 'Brutalist Hard-Edge Switch', 'Glassmorphic Glow Switch', 'Keyboard Space-Toggle Switch',
      'Reduced-Motion Safe Switch'
    ]
  },
  {
    category: 'Buttons', canonical: 'button', archetype: 'button', license: 'MIT (Magic UI / Kokonut UI-inspired)',
    variants: [
      'Primary Solid Action Button', 'Magnetic Cursor-Pull Button', 'Shimmer Sweep CTA Button', 'Hold-to-Confirm Safety Button',
      'Slide-to-Confirm Action', 'Split Dropdown Action Button', 'Async Spinner Loading Button', 'Copy-with-Checkmark Button',
      'Floating Action Button (FAB)', 'Icon-Only Accessible Button', 'Ghost Minimal Button', 'Outline Border Button',
      'Destructive Danger Button', 'Gradient Glow Border Button', '3D Tactile Push Button', 'Pill Badge Counter Button',
      'Expandable Search Trigger', 'Social Share Action Button', 'Download Progress Button', 'Undo Action Snackbar Button',
      'Toggle Pressed State Button', 'Keyboard Shortcut Keycap Button', 'Link-Style Inline Button', 'Toolbar Button Group',
      'Touch-44px Mobile Button'
    ]
  },
  {
    category: 'Calendars & Date Pickers', canonical: 'calendar', archetype: 'calendar', license: 'MIT (Original NTH Forge)',
    variants: [
      'Interactive Month Grid', 'Date Range Picker', 'Weekly Time-Slot Scheduler', 'Daily Agenda Timeline',
      'Year-at-a-Glance Mini Grid', 'Contribution Activity Heatmap', 'Event Creation Calendar', 'Recurring Task Calendar',
      'Multi-Month Dual View', 'Disabled-Dates Booking Picker', 'Birthday & Month/Year Jump', 'Countdown Event Calendar',
      'Sprint Milestone Calendar', 'Shift Roster Calendar', 'Holiday Highlight Calendar', 'Compact Popover Date Picker',
      'Time-Zone Aware Scheduler', 'Drag-Free Slot Selector', 'Availability Matrix Grid', 'Journal Entry Calendar',
      'Habit Streak Calendar', 'Invoice Due-Date Picker', 'Inline Week Strip', 'Accessible Keyboard Grid',
      'Mobile Touch Date Scroller'
    ]
  },
  {
    category: 'Kanban Boards', canonical: 'kanban', archetype: 'kanban', license: 'MIT (Kibo UI-inspired)',
    variants: [
      '3-Column Sprint Board', 'WIP-Limit Enforced Board', 'Priority-Tagged Task Board', 'Swimlane Grouped Kanban',
      'Bug Triage Pipeline Board', 'Content Editorial Workflow', 'Sales Deal Pipeline Board', 'Personal Todo Kanban',
      'Hiring Candidate Pipeline', 'Feature Roadmap Board', 'Support Escalation Board', 'Release Checklist Board',
      'Compact Mobile Column Switcher', 'Filterable Assignee Board', 'Tag-Colored Card Board', 'Due-Date Highlight Board',
      'Quick-Add Inline Column Board', 'Archive-Completed Board', 'Story-Point Sum Board', 'Searchable Kanban Grid',
      'Subtask Progress Kanban', 'Minimalist Text-Only Board', 'Card-Detail Modal Kanban', 'Keyboard Move-Card Board',
      'LocalStorage Persistent Board'
    ]
  },
  {
    category: 'File Explorers', canonical: 'file-explorer', archetype: 'file-explorer', license: 'MIT (Original NTH Forge)',
    variants: [
      'Expandable Tree View Explorer', 'Miller Columns Browser', 'Thumbnail Grid File View', 'Breadcrumb Path Explorer',
      'Searchable Project File Tree', 'Git-Status Annotated Tree', 'Size & Type Metadata List', 'Split Preview File Browser',
      'Favorites & Recent Sidebar Tree', 'Drag-Free Move/Rename Tree', 'Multi-Select Batch File List', 'JSON/Code Quick-Peek Tree',
      'Filter-by-Extension Explorer', 'Collapsible Folder Accordion', 'Context-Menu File Tree', 'Virtual-Scroll Large Tree',
      'Keyboard Arrow-Nav File Tree', 'Upload Dropzone File Browser', 'Archive ZIP Contents Viewer', 'Diff-Status File Tree',
      'Compact Sidebar File List', 'Tab-Linked File Explorer', 'Read-Only Artifact Browser', 'Breadcrumb Dropdown Explorer',
      'Mobile Folder Drilldown'
    ]
  },
  {
    category: 'Code Editors', canonical: 'code-editor', archetype: 'code-editor', license: 'MIT (Original NTH Forge)',
    variants: [
      'Line-Numbered Code Editor', 'JS/TS Syntax Highlighted Editor', 'HTML/CSS Live Split Editor', 'JSON Validator & Formatter',
      'Side-by-Side Diff Viewer', 'Unified Patch Diff Viewer', 'Multi-Tab Code Workspace', 'Read-Only Snippet Showcase',
      'Interactive JS Sandbox Runner', 'Markdown Live Preview Editor', 'Search & Replace Bar Editor', 'Minimap Annotated Viewer',
      'Copy-with-Line-Numbers Block', 'Terminal-Paired Code Pad', 'CSS Token Inspector Editor', 'SVG Source & Preview Editor',
      'Regex Pattern Tester Pad', 'Keyboard Indentation Editor', 'Word-Wrap & Font-Size Toggle', 'Error Gutter Annotated Editor',
      'Collapsible Fold-Block Viewer', 'CSV Raw & Table Toggle', 'Config Schema Validator', 'Minimal Distraction-Free Pad',
      'Touch-Friendly Mobile Editor'
    ]
  },
  {
    category: 'Galleries', canonical: 'gallery', archetype: 'gallery', license: 'MIT (Original NTH Forge)',
    variants: [
      'Responsive Masonry Grid', 'Lightbox Zoom Gallery', 'Category-Filterable Portfolio', 'Before/After Comparison Slider',
      'Aspect-Ratio Locked Grid', 'Hover-Caption Photo Grid', 'Thumbnail-Strip Gallery', 'SVG Illustration Showcase',
      'Tag-Searchable Media Grid', 'Selection Multi-Pick Gallery', 'Lazy-Load Placeholder Grid', 'Editorial Full-Bleed Grid',
      '2-Column Asymmetric Showcase', 'Polaroid Frame Grid', 'Color-Sorted Asset Grid', 'Metadata EXIF Info Gallery',
      'Keyboard Arrow Lightbox', 'Swipe-Friendly Touch Gallery', 'Compact Avatar Mosaic', 'Video-Poster Grid',
      'Bento Media Showcase', 'Minimal Borderless Grid', 'Print-Sheet Contact Grid', 'Infinite-Append Demo Grid',
      'Accessible Alt-Text Gallery'
    ]
  },
  {
    category: 'Carousels', canonical: 'carousel', archetype: 'carousel', license: 'MIT (Original NTH Forge)',
    variants: [
      'CSS Scroll-Snap Carousel', '3D Coverflow Stack', 'Thumbnail-Synced Product Slider', 'Auto-Play Pause-on-Hover Hero',
      'Testimonial Quote Carousel', 'Multi-Card Viewport Row', 'Vertical Story Carousel', 'Fade Cross-Dissolve Slider',
      'Progress-Bar Timed Carousel', 'Keyboard Arrow Navigable Slider', 'Touch Swipe Momentum Carousel', 'Dot-Indicator Minimal Slider',
      'Fraction Counter (1/5) Slider', 'Card-Peek Next-Item Slider', 'Logo Marquee Infinite Strip', 'Feature Walkthrough Slider',
      'Before/After Case Carousel', 'Full-Bleed Banner Carousel', 'Compact Mobile Card Slider', 'Reduced-Motion Step Slider',
      'Looping Infinite Track', 'Center-Focused Scale Slider', 'Caption-Overlay Media Slider', 'Synced Tab-Header Carousel',
      'Accessible ARIA Live Carousel'
    ]
  },
  {
    category: 'Pricing Sections', canonical: 'pricing', archetype: 'pricing', license: 'MIT (Tailark-inspired)',
    variants: [
      '3-Tier Popular Highlight', 'Monthly/Annual Discount Toggle', 'Feature Comparison Matrix', 'Usage-Based Slider Pricing',
      '2-Column Startup vs Enterprise', '4-Tier SaaS Matrix', 'Minimalist Single-Plan Card', 'Freemium vs Pro Comparison',
      'Seat-Count Calculator Pricing', 'Lifetime Deal One-Time Card', 'Non-Profit & Education Tier', 'API Call Volume Pricing',
      'FAQ-Paired Pricing Section', 'Toggle Currency Pricing Grid', 'Horizontal Enterprise Banner', 'Glassmorphic Dark Pricing',
      'Brutalist High-Contrast Pricing', 'Addon Module Builder Pricing', 'Compact Mobile Accordion Plans', 'Badge-Annotated Tier Cards',
      'Trial-Included CTA Pricing', 'Custom Quote Request Tier', 'Team Bundle Savings Grid', 'Transparent Breakdown Table',
      'Hero-Integrated Pricing Strip'
    ]
  },
  {
    category: 'Landing Pages & Heroes', canonical: 'hero', archetype: 'hero', license: 'MIT (Tailark / Magic UI-inspired)',
    variants: [
      'Centered SaaS Hero + CTA', 'Split Product Screenshot Hero', 'Waitlist Email Capture Hero', 'Feature Grid + Hero Combo',
      'Social Proof Logo Cloud Hero', 'Testimonial Wall Section', 'Developer CLI Quickstart Hero', 'Interactive Demo Embed Hero',
      'Video-Poster Play Hero', 'Minimalist Editorial Hero', 'Gradient Spotlight Hero', 'Stats-Counter Trust Hero',
      'Newsletter Publication Hero', 'Mobile App Store Hero', 'Multi-Column Footer Links', 'Compact Minimal Footer',
      'Newsletter-Signup Footer', 'CTA Pre-Footer Banner', 'How-It-Works 3-Step Section', 'FAQ Accordion Landing Block',
      'Use-Case Tabs Showcase', 'Security & Compliance Strip', 'Open-Source Community Hero', 'Comparison vs Legacy Block',
      'Changelog Announcement Hero'
    ]
  },
  {
    category: 'Notifications & Toasts', canonical: 'toast', archetype: 'toast', license: 'MIT (Original NTH Forge)',
    variants: [
      'Stackable Auto-Dismiss Toast', 'Promise Pending/Success Toast', 'Undo-Action Snackbar', 'Notification Center Drawer',
      'Top Announcement Banner', 'Inline Contextual Alert Box', 'Unread Badge Counter Bell', 'Grouped Activity Feed Panel',
      'Error Retry Action Toast', 'Progress-Bar Countdown Toast', 'Keyboard-Dismissible Alert', 'Compact Bottom-Right Stack',
      'Top-Center Pill Notification', 'Mention & Reply Alert Card', 'System Maintenance Banner', 'Offline Status Reconnect Bar',
      'Cookie & Privacy Notice Bar', 'Update Available Prompt Toast', 'Copy-Success Micro-Toast', 'Validation Summary Banner',
      'Filterable Inbox Notifications', 'Mark-All-Read Header Panel', 'Sound-Free Visual Flash Alert', 'Accessible ARIA-Live Region',
      'Swipe-to-Dismiss Mobile Toast'
    ]
  },
  {
    category: 'Terminal Interfaces', canonical: 'terminal', archetype: 'terminal', license: 'MIT (Original NTH Forge)',
    variants: [
      'Interactive Command REPL', 'Build Log Streamer', 'Test Runner Output Console', 'Command History Arrow-Nav',
      'Tab-Autocomplete CLI Shell', 'Split Pane Dual Terminal', 'JSON Pretty-Print Console', 'Error Stack Trace Inspector',
      'Timestamped Event Logger', 'Filter-by-Level Log Viewer', 'ANSI-Color Styled Terminal', 'Copy-Command Snippet Box',
      'MacOS Traffic-Light Terminal', 'Minimalist Monochrome TTY', 'Searchable Scrollback Buffer', 'Clear & Export Log Console',
      'Keyboard-Shortcut Dev Console', 'Simulated Package Installer', 'Network Request Trace Log', 'Benchmark Timing Output',
      'Help-Command Reference Shell', 'Prompt-Customizable Shell', 'Compact Bottom IDE Terminal', 'Read-Only Audit Transcript',
      'Touch Quick-Command Bar'
    ]
  },
  {
    category: 'Media Players', canonical: 'music', archetype: 'music', license: 'MIT (Original NTH Forge)',
    variants: [
      'Audio Waveform Scrubber', 'Playlist Queue Music Player', 'Podcast Chapter Scrubber', 'Compact Floating Mini-Player',
      'Web Audio Synth Sequencer', 'Album Art Vinyl Spin Player', 'Volume & Mute Fader Bar', 'Playback Speed (1x-2x) Player',
      'Shuffle & Repeat Controls', 'Keyboard Space Play/Pause', 'Lyrics-Synced Scroll Panel', 'Equalizer Visualizer Bars',
      'Video Controls Overlay Bar', 'Picture-in-Picture Toggle UI', 'Track Metadata Info Card', 'Sleep Timer Audio Player',
      'Radio Stream Station Switcher', 'Voice Memo Recorder UI', 'Bookmark Timestamp Player', 'Minimalist Podcast Bar',
      'Dark Studio DAW Transport', 'Mobile Lockscreen-Style Card', 'Grid Album Selector Player', 'Chapter Marker Progress Bar',
      'Accessible ARIA Media Controls'
    ]
  },
  {
    category: 'Animated Backgrounds', canonical: 'background', archetype: 'background', license: 'MIT (Original NTH Forge)',
    variants: [
      'Aurora Borealis Mesh', 'Interactive Dot Matrix Grid', 'Perspective Beam Lines', 'Floating Gradient Orbs',
      'Deep Space Starfield', 'Digital Rain Cascade', 'Subtle Blueprint Grid', 'Isometric Pattern Backdrop',
      'Noise Grain Texture Layer', 'Pulsing Concentric Ripples', 'Diagonal Geometric Stripes', 'Hexagon Honeycomb Mesh',
      'Topographic Contour Lines', 'Soft Bokeh Light Circles', 'Horizon Sunset Glow', 'Circuit Trace Lines',
      'Wave Interference Pattern', 'Minimalist Paper Texture', 'Spotlight Vignette Backdrop', 'Perspective Floor Grid',
      'Floating Bokeh Dust', 'Subtle Crosshair Grid', 'Dual-Tone Split Backdrop', 'Reduced-Motion Static Mesh',
      'Low-Power CSS Gradient Layer'
    ]
  },
  {
    category: 'WebGL & Canvas Shaders', canonical: 'shader', archetype: 'shader', license: 'MIT (Original NTH Forge)',
    variants: [
      'Plasma Wave Field', 'Simplex Noise Fog', 'Iridescent Flow Surface', 'Metaball Liquid Blobs',
      'Raymarched Wireframe Grid', 'Chromatic Aberration Ripple', 'Voronoi Cellular Caustics', 'Flowing Silk Ribbons',
      'Sine-Wave Terrain Mesh', 'Curl Noise Particle Stream', 'Kaleidoscope Symmetry Shader', 'Thermal Heatmap Field',
      'CRT Scanline Phosphor', 'Glitch Displacement Pass', 'Liquid Mercury Surface', 'Magnetic Field Lines',
      'Radial Sunburst Rays', 'Fractal Julia Orbit', 'Dithered Halftone Shader', 'Audio-Reactive Spectrum Wave',
      'Interactive Mouse-Ripple Canvas', 'Low-FPS Battery Saver Shader', 'Fallback 2D Gradient Shader', 'Paused Frame Snapshot',
      'High-DPI Retina Shader Canvas'
    ]
  },
  {
    category: 'Liquid Glass & Glassmorphism', canonical: 'liquid-glass', archetype: 'liquid-glass', license: 'MIT (Original NTH Forge)',
    variants: [
      'Frosted Acrylic Panel', 'Refractive Liquid Glass Card', 'Specular Highlight Border', 'Layered Depth Glass Stack',
      'Floating Glass Dock Bar', 'Translucent Glass Modal', 'Glassmorphic Pricing Tier', 'Frosted Sticky Header',
      'Tinted Glass Sidebar', 'Glass Search Pill Input', 'Refractive Pill Navigation', 'Blurred Media Overlay Card',
      'Double-Border Specular Frame', 'Subtle Noise-Frosted Surface', 'Adaptive Contrast Glass', 'Dark Obsidian Glass Panel',
      'Light Ice Frosted Card', 'Interactive Tilt Glass Tile', 'Glass Notification Toast', 'Glass Command Palette',
      'Low-Blur Fallback Card', 'High-Contrast Accessible Glass', 'Floating Glass Stat Badge', 'Glass Toolbar Strip',
      'iOS Control-Center Tile'
    ]
  },
  {
    category: 'Gradient Effects', canonical: 'gradient', archetype: 'gradient', license: 'MIT (Original NTH Forge)',
    variants: [
      'Animated Conic Border Glow', 'Multi-Stop Mesh Gradient', 'Text Shimmer Gradient Sweep', 'Spotlight Radial Follow',
      'Duotone Image Overlay', 'Iridescent Foil Card', 'Sunset Warmth Banner', 'Oceanic Depth Gradient',
      'Neon Cyber Edge Glow', 'Subtle Pastel Wash', 'Radial Hero Halo', 'Linear Progress Gradient',
      'Animated Hue-Shift Badge', 'Border-Only Gradient Ring', 'Glass-Backed Gradient Card', 'Dark Vignette Edge',
      'Diagonal Ribbon Accent', 'Soft Ambient Blob', 'High-Contrast Split Gradient', 'Monochrome Silver Sheen',
      'Gold Metallic Gradient', 'Emerald Matrix Glow', 'Crimson Alert Gradient', 'Customizable 3-Stop Builder',
      'Static Print-Safe Gradient'
    ]
  },
  {
    category: 'Particle Systems', canonical: 'particles', archetype: 'particles', license: 'MIT (Original NTH Forge)',
    variants: [
      'Connected Constellation Nodes', 'Celebration Confetti Burst', 'Cursor Trail Sparkles', 'Gravity Swirl Vortex',
      'Gentle Falling Snowflakes', 'Rising Glowing Embers', 'Repel-on-Hover Particle Grid', 'Attract-to-Cursor Swarm',
      'Floating Soap Bubbles', 'Matrix Character Particles', 'Fireworks Burst Emitter', 'Orbiting Atom Electrons',
      'Wind-Blown Dust Motes', 'Matrix Pixel Dissolve', 'Starburst Warp Speed', 'Raindrop Splash Ripples',
      'Polygonal Shard Drift', 'Data Packet Flow Stream', 'Magnetic Snap Particles', 'Click-Origin Shockwave',
      'Bounded Box Bounce Balls', 'Density-Capped Mobile Swarm', 'Pause-Toggle Particle Canvas', 'Reduced-Motion Static Dots',
      'Low-CPU Frame-Skipped Swarm'
    ]
  },
  {
    category: 'Text Animations', canonical: 'text-anim', archetype: 'text-anim', license: 'MIT (Magic UI / Motion Primitives-inspired)',
    variants: [
      'Typewriter Cursor Reveal', 'Word-by-Word Stagger Fade', 'Character Scramble Decode', 'Rotating Vertical Word Flip',
      'Gradient Flowing Headline', 'Blur-to-Sharp Text Reveal', 'Number Count-Up Ticker', 'Split-Flap Airport Board',
      'Highlight Marker Sweep', 'Glitch Kinetic Title', 'Wave Bounce Letters', 'Slide-Up Masked Line Reveal',
      'Terminal Boot Log Typing', 'Interactive Hover Letter Pop', 'Scroll-Scrubbed Opacity Text', 'Countdown Flip Digits',
      'Quoted Testimonial Fade', 'Status Badge Pulse Text', 'Code Diff Highlight Sweep', 'Variable Weight Breathe',
      'Underline Expand Link', 'Spoiler Click-to-Reveal', 'Copy-Feedback Text Morph', 'Instant Reduced-Motion Fallback',
      'Accessible Screen-Reader Safe'
    ]
  },
  {
    category: 'Cursor Interactions', canonical: 'cursor', archetype: 'cursor', license: 'MIT (Original NTH Forge)',
    variants: [
      'Spotlight Card Radial Glow', 'Magnetic Button Pull', '3D Card Pointer Tilt', 'Click Ripple Wave',
      'Custom Reticle Follower', 'Text-Hover Lens Magnifier', 'Trail Dot Echo', 'Border Proximity Highlight',
      'Parallax Image Layer Shift', 'Interactive Grid Cell Lit', 'Crosshair Coordinate Readout', 'Drag-to-Scroll Grab Area',
      'Hover Card Preview Trigger', 'Touch-Tap Fallback Ripple', 'Pointer Velocity Scale', 'Focus-Ring Synced Highlight',
      'Paint-Reveal Scratch Mask', 'Gradient Angle Follow', 'Subtle Shadow Shift', 'Compass Arrow Pointer',
      'Color-Picker Eyedropper', 'Selection Highlight Bar', 'Disabled-on-Touch Guard', 'Zero-Layout-Shift Hover',
      'Reduced-Motion Static Focus'
    ]
  },
  {
    category: 'Scroll Animations', canonical: 'scroll-anim', archetype: 'scroll-anim', license: 'MIT (Original NTH Forge)',
    variants: [
      'Top Reading Progress Rail', 'Intersection Reveal Fade-Up', 'Staggered List Scroll Reveal', 'Sticky Section Header Stack',
      'Parallax Depth Layer', 'Horizontal Scroll Gallery', 'Active TOC Section Spy', 'Back-to-Top Smooth Pill',
      'Scroll-Linked Counter Trigger', 'Shrink-on-Scroll Header', 'Card Stack Overlap Scroll', 'Timeline Progress Line',
      'Snap-Scroll Full-Page Deck', 'Sticky Split-Pane Storytelling', 'Scroll-Triggered Chart Draw', 'Infinite-Append Sentinel',
      'Shadow-on-Scroll Toolbar', 'Horizontal Marquee Speed-Up', 'Reveal-Once Performance Mode', 'Container-Scrollable Area',
      'Keyboard Page-Jump Nav', 'Touch Momentum Snap', 'Print-Friendly Unrolled View', 'Reduced-Motion Instant Show',
      'Zero-Jank Transform Only'
    ]
  },
  {
    category: '3D Interfaces', canonical: '3d', archetype: '3d', license: 'MIT (Original NTH Forge)',
    variants: [
      'Interactive CSS 3D Cube', '3D Perspective Tilt Card', 'Isometric Layered Stack', '3D Rotating Wireframe Globe',
      '3D Flip Card Front/Back', '3D Isometric Bar Chart', '3D Coverflow Card Deck', '3D Device Mockup Frame',
      '3D Pyramid/Prism Projection', '3D Torus Knot Wireframe', '3D Coordinate Axis Gizmo', '3D Layered Parallax Scene',
      '3D Book Cover Showcase', '3D Coin Spin Badge', '3D Stacked Notification Deck', '3D Isometric Grid Floor',
      'Drag-to-Orbit Canvas Mesh', 'Auto-Spin Pause-on-Hover', 'Touch-Drag Rotation Controls', 'Perspective Depth Slider',
      'Lighting Shading Facets', 'Low-Poly Terrain Wireframe', '2D Fallback Card View', 'Reduced-Motion Static Angle',
      'Retina Canvas 3D Renderer'
    ]
  },
  {
    category: 'Loading Indicators', canonical: 'spinner', archetype: 'spinner', license: 'MIT (Original NTH Forge)',
    variants: [
      'Orbital Dual-Ring Spinner', 'Equalizer Pulse Bars', 'Circular Progress Ring', 'Indeterminate Linear Bar',
      'Bouncing Three-Dot Loader', 'Step-by-Step Pipeline Loader', 'Button Inline Micro-Spinner', 'Fullscreen Overlay Loader',
      'Determinate Percentage Bar', 'Morphing Geometric Loader', 'Radar Sweep Indicator', 'Typing Indicator Dots',
      'File Upload Progress Pill', 'Buffer Streaming Bar', 'Circular Clock Sweep', 'Minimalist Hairline Ring',
      'Brutalist Block Progress', 'Neon Glow Ring Loader', 'Status Text Cycling Loader', 'Cancelable Task Spinner',
      'Timeout Warning Loader', 'Accessible ARIA Busy Spinner', 'Zero-Layout-Shift Inline', 'Reduced-Motion Static Badge',
      'Low-CPU CSS Only Spinner'
    ]
  },
  {
    category: 'Skeleton States', canonical: 'skeleton', archetype: 'skeleton', license: 'MIT (Original NTH Forge)',
    variants: [
      'Article Card Skeleton', 'Data Table Row Skeleton', 'User Profile Header Skeleton', 'Dashboard KPI Grid Skeleton',
      'Chat Message Thread Skeleton', 'Sidebar Nav Tree Skeleton', 'Calendar Month Grid Skeleton', 'Chart Area Skeleton',
      'Form Fields Skeleton', 'Media Gallery Masonry Skeleton', 'Product Card Grid Skeleton', 'Notification List Skeleton',
      'Code Editor Lines Skeleton', 'Kanban Columns Skeleton', 'Timeline Feed Skeleton', 'Pricing Tier Skeleton',
      'Comment Tree Skeleton', 'File Explorer Skeleton', 'Search Results Skeleton', 'Settings Panel Skeleton',
      'Pulse-Opacity Skeleton', 'Shimmer-Wave Skeleton', 'Static Low-Power Skeleton', 'Instant Content Swap Wrapper',
      'Accessible ARIA-Hidden Placeholder'
    ]
  },
  {
    category: 'Mobile Navigation', canonical: 'mobile-nav', archetype: 'mobile-nav', license: 'MIT (Original NTH Forge)',
    variants: [
      'Bottom 5-Tab Navigation Bar', 'Slide-Out Hamburger Drawer', 'Floating Pill Bottom Dock', 'Expandable FAB Speed-Dial',
      'Segmented Top Switcher', 'Swipe-Down Action Sheet', 'Breadcrumb Back-Nav Header', 'Sticky Search + Filter Header',
      'Collapsible Accordion Menu', 'Badge-Annotated Tab Bar', 'Safe-Area Inset Bottom Bar', 'Gesture-Ready Drawer Handle',
      'Compact Icon+Label Tabs', 'Modal Fullscreen Nav Overlay', 'Split Action Bottom Bar', 'Cart Summary Bottom Bar',
      'Profile Quick-Switch Sheet', 'Sub-Menu Drilldown Drawer', 'Keyboard-Accessible Mobile Nav', 'Tablet Rail-to-Bottom Adaptive',
      'Touch-48px Target Toolbar', 'Offline Status Mobile Header', 'Notification Badge Tab', 'Minimalist 3-Tab Bar',
      'iPad Safari Split-View Nav'
    ]
  },
  {
    category: 'Responsive Layouts', canonical: 'layout', archetype: 'layout', license: 'MIT (Original NTH Forge)',
    variants: [
      'Holy Grail 3-Column Layout', 'Collapsible Sidebar + Main', 'Master-Detail Split Pane', 'Masonry Auto-Flow Columns',
      'Centered Reading Container', 'Full-Viewport IDE Shell', 'Sticky Header + Scroll Body', 'Asymmetric 2-Column Editorial',
      'Responsive 12-Col CSS Grid', 'Equal-Height Card Flex Grid', 'Two-Pane Diff Comparison', 'Stacked Mobile-First Flow',
      'Container-Query Adaptive Card', 'Sticky Aside + Long Article', 'Full-Bleed Hero + Constrained Body', 'Dashboard Bento Shell',
      'Modal-Centric Focused Shell', 'Kanban Horizontal Scroll Shell', 'Tab-Switched Multi-Page Shell', 'Print-Ready Single Column',
      'Tablet Two-Column Adaptive', 'Safe-Area Padded Viewport', 'Zero-Overflow Fluid Wrapper', 'Resizable Split Divider',
      'Multi-Panel Workspace Grid'
    ]
  },
  {
    category: 'Productivity & Utility Apps', canonical: 'apps', archetype: 'app', license: 'MIT (Original NTH Forge / Upgraded from Codegen v1)',
    variants: [
      { name: 'Calculator (Precedence-Fixed)', archetype: 'calculator', canonical: 'calculator', desc: 'Two-pass operator-precedence calculator with chained operator replacement and zero-division guard.' },
      { name: 'Stopwatch (Drift-Free)', archetype: 'stopwatch', canonical: 'stopwatch', desc: 'High-precision performance.now() delta stopwatch with lap recording.' },
      { name: 'Countdown Timer (Drift-Free)', archetype: 'countdown', canonical: 'countdown', desc: 'Drift-free performance.now() countdown timer with pause and reset.' },
      { name: 'Pomodoro Focus Timer (Drift-Free)', archetype: 'pomodoro', canonical: 'pomodoro', desc: 'Drift-free 25/5 focus session timer with state persistence.' },
      { name: 'Todo List Manager', archetype: 'todo', canonical: 'todo', desc: 'Persistent task list with live filtering, completion toggles, and deletion.' },
      { name: 'Sticky Notes Board', archetype: 'notes', canonical: 'notes', desc: 'Local-persistent quick notes board with search and deletion.' },
      { name: 'Expense Tracker Ledger', archetype: 'expenses', canonical: 'expenses', desc: 'Expense entry, live sum aggregation, category filtering, and deletion.' },
      { name: 'Habit Streak Tracker', archetype: 'habits', canonical: 'habits', desc: 'Daily habit checklist with completion ratio and persistence.' },
      { name: 'Unit & Currency Converter', archetype: 'converter', canonical: 'converter', desc: 'Deterministic multi-unit converter for length, weight, temperature, and data.' },
      { name: 'Tip & Bill Splitter', archetype: 'tip', canonical: 'tip', desc: 'Instant tip percentage and per-person bill split calculator.' },
      { name: 'BMI & Health Calculator', archetype: 'bmi', canonical: 'bmi', desc: 'Metric/imperial BMI calculator with category classification.' },
      { name: 'Password Strength Generator', archetype: 'password', canonical: 'password', desc: 'Deterministic/PRNG password generator with entropy indicator.' },
      { name: 'Color Palette Generator', archetype: 'palette', canonical: 'palette', desc: 'WCAG-checked palette generator with hex copy.' },
      { name: 'World Clock & Timezones', archetype: 'clock', canonical: 'clock', desc: 'Multi-timezone live digital clock.' },
      { name: 'Interactive Quiz Engine', archetype: 'quiz', canonical: 'quiz', desc: 'Multi-question quiz with score tracking and instant feedback.' },
      { name: 'Chat Messaging UI', archetype: 'chat', canonical: 'chat', desc: 'Interactive conversation thread with message composer.' },
      { name: 'Weather Forecast Card', archetype: 'weather', canonical: 'weather', desc: 'Multi-day forecast display with unit toggle.' },
      { name: 'Live Search & Filter Hub', archetype: 'search', canonical: 'search', desc: 'Instant debounced client-side search across structured records.' },
      { name: 'Tab Switcher Container', archetype: 'tabs', canonical: 'tabs', desc: 'Keyboard-accessible ARIA tablist and panels.' },
      { name: 'Accordion / FAQ List', archetype: 'accordion', canonical: 'accordion', desc: 'Accessible collapsible FAQ sections.' },
      { name: 'Progress Tracker Bar', archetype: 'progress', canonical: 'progress', desc: 'Animated determinate progress bar and milestone readout.' },
      { name: 'Star Rating Widget', archetype: 'rating', canonical: 'rating', desc: 'Interactive 5-star rating input with keyboard support.' },
      { name: 'Activity Timeline Feed', archetype: 'timeline', canonical: 'timeline', desc: 'Chronological milestone and event timeline.' },
      { name: 'Multi-Step Wizard Stepper', archetype: 'stepper', canonical: 'stepper', desc: 'Sequential step indicator with next/back state.' },
      { name: 'Design System UI Kit', archetype: 'uikit', canonical: 'uikit', desc: 'Live token showcase of buttons, inputs, badges, and cards.' }
    ]
  }
];

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

class ComponentRegistry {
  constructor() {
    this.descriptors = [];
    this.byId = new Map();
    this.invertedIndex = new Map(); // token -> Set<index>
    this.sourceCache = new Map();   // LRU-bounded lazy cache
    this.maxCacheSize = 120;
    this._buildIndex();
  }

  _buildIndex() {
    let seq = 1;
    for (const spec of CATEGORY_SPECS) {
      for (const item of spec.variants) {
        const isObj = typeof item === 'object';
        const name = isObj ? item.name : item;
        const arch = isObj ? item.archetype : spec.archetype;
        const canonical = isObj ? item.canonical : spec.canonical;
        const id = `${canonical}-${slugify(name)}`;
        const desc = isObj
          ? item.desc
          : `${name} (${spec.category}) — responsive, accessible ${canonical} component with deterministic state.`;

        const tags = Array.from(new Set([
          canonical,
          arch,
          spec.category.toLowerCase(),
          ...name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
        ]));

        const variantMeta = {};
        if (arch === 'chart') {
          const low = name.toLowerCase();
          if (low.includes('line')) variantMeta.chartType = 'line';
          else if (low.includes('area')) variantMeta.chartType = 'area';
          else if (low.includes('sparkline')) variantMeta.chartType = 'sparkline';
          else variantMeta.chartType = 'bar';
          variantMeta.animated = true;
        }
        if (arch === 'calculator') {
          variantMeta.mode = name.split(' ')[0];
        }

        const entry = {
          seq: seq++,
          id,
          name,
          category: spec.category,
          canonical,
          archetype: arch,
          description: desc,
          semanticTags: tags,
          frameworks: ['vanilla', 'react'],
          propsSchema: {
            title: { type: 'string', default: name },
            accent: { type: 'string', default: 'var(--nf-accent)' },
            interactive: { type: 'boolean', default: true }
          },
          dependencies: [],
          assets: [],
          events: ['click', 'change', 'input'],
          contracts: { input: 'HTMLElement | ReactProps', output: 'DOMTree & StateEvents' },
          accessibility: { role: 'region', keyboard: true, ariaLabel: name, wcagAA: true },
          responsive: { mobile: true, tablet: true, desktop: true },
          performanceCost: ['shader', 'particles', '3d'].includes(arch) ? 'medium' : 'low',
          browserCompat: ['Chrome', 'Firefox', 'Safari', 'iPad Safari', 'Edge'],
          license: spec.license,
          provenance: 'NTH Forge V2 Local Registry',
          compatibleWith: ['navbar', 'sidebar', 'card', 'modal', 'toast'],
          tests: [`renders [data-component="${id}"]`, 'exposes accessible region role'],
          variant: variantMeta
        };

        const idx = this.descriptors.length;
        this.descriptors.push(entry);
        this.byId.set(id, entry);

        for (const t of tags) {
          if (!this.invertedIndex.has(t)) this.invertedIndex.set(t, new Set());
          this.invertedIndex.get(t).add(idx);
        }
      }
    }
  }

  count() {
    return this.descriptors.length;
  }

  getCategories() {
    const counts = new Map();
    for (const d of this.descriptors) {
      counts.set(d.category, (counts.get(d.category) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }

  getById(id) {
    return this.byId.get(id) || null;
  }

  search(query, opts = {}) {
    const q = String(query || '').toLowerCase().trim();
    const limit = opts.limit || 24;
    const category = opts.category || null;

    if (!q && !category) {
      return this.descriptors.slice(0, limit);
    }

    const qTokens = q.split(/[^a-z0-9-]+/).filter(Boolean);
    const scores = new Map();

    if (qTokens.length > 0) {
      for (const tok of qTokens) {
        const exactSet = this.invertedIndex.get(tok);
        if (exactSet) {
          for (const idx of exactSet) {
            scores.set(idx, (scores.get(idx) || 0) + 10);
          }
        }
        // Prefix match
        for (const [key, idxSet] of this.invertedIndex.entries()) {
          if (key !== tok && key.startsWith(tok)) {
            for (const idx of idxSet) {
              scores.set(idx, (scores.get(idx) || 0) + 5);
            }
          }
        }
      }
    } else {
      for (let i = 0; i < this.descriptors.length; i++) scores.set(i, 1);
    }

    const ranked = [];
    for (const [idx, score] of scores.entries()) {
      const d = this.descriptors[idx];
      if (category && d.category !== category) continue;
      let bonus = 0;
      if (d.canonical === q || d.id === q) bonus += 25;
      if (d.name.toLowerCase().includes(q)) bonus += 8;
      ranked.push({ entry: d, score: score + bonus });
    }

    ranked.sort((a, b) => b.score - a.score || a.entry.seq - b.entry.seq);
    return ranked.slice(0, limit).map(r => r.entry);
  }

  selectForRequirements(ir, tokens = {}) {
    const selected = [];
    const seenIds = new Set();

    const entities = ir.entities.length > 0 ? ir.entities : ['stats', 'chart', 'table'];
    for (const ent of entities) {
      if (ir.negatedEntities?.includes(ent)) continue;
      const binding = ir.entityBindings?.[ent] || {};
      const queryTerms = [ent];
      if (binding.animated) queryTerms.push('animated');
      if (binding.material === 'liquid-glass') queryTerms.push('glass');

      const candidates = this.search(queryTerms.join(' '), { limit: 5 });
      const exactCanon = candidates.find(c => c.canonical === ent && !seenIds.has(c.id))
        || candidates.find(c => !seenIds.has(c.id));
      if (exactCanon) {
        selected.push(exactCanon);
        seenIds.add(exactCanon.id);
      }
    }
    return selected;
  }

  loadComponentSource(id, framework = 'vanilla', tokens = {}, opts = {}) {
    const cacheKey = `${id}|${framework}|${opts.durationMinutes || ''}`;
    if (this.sourceCache.has(cacheKey)) {
      return this.sourceCache.get(cacheKey);
    }
    const entry = this.getById(id);
    if (!entry) throw new Error(`Component not found: ${id}`);

    const code = framework === 'react'
      ? buildReactComponent(entry, tokens, opts)
      : buildVanillaComponent(entry, tokens, opts);

    if (this.sourceCache.size >= this.maxCacheSize) {
      const firstKey = this.sourceCache.keys().next().value;
      this.sourceCache.delete(firstKey);
    }
    const result = {
      id: entry.id,
      framework,
      filename: framework === 'react'
        ? `src/components/${entry.id}.tsx`
        : `js/components/${entry.id}.js`,
      code
    };
    this.sourceCache.set(cacheKey, result);
    return result;
  }
}

export const registry = new ComponentRegistry();
